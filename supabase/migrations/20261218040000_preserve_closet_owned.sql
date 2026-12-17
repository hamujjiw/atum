-- Menjaga kepemilikan kostum (`closet.owned`) beserta total belanjanya (`closet.spent`) agar tab klien dari
-- build lama yang masih terbuka tidak menghapus set kostum baru atau menimpa `spent` dengan angka lebih rendah
-- saat sinkronisasi berjalan (mis. karena `normalizeCloset` pada build lama membuang id yang belum dikenal
-- katalognya, atau ada pembelian di perangkat lain di antara `pull` dan `push`).
--
-- Migrasi lemari lama (`migrated < 4`), migrasi lemari masa depan yang menaikkan versi (`new.migrated > old.migrated`),
-- reset kurikulum N5 (`content_version` naik melewati `RESET_BEFORE_VERSION = 12`), serta pemeliharaan non-klien
-- (mis. service_role / restore pg_dump) tetap dibiarkan menulis apa adanya.

create or replace function public.profiles_preserve_closet_owned()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  is_client boolean :=
    current_user in ('anon', 'authenticated')
    or coalesce(pg_catalog.current_setting('request.jwt.claim.role', true), '') in ('anon', 'authenticated');
  old_migrated numeric;
  new_migrated numeric;
  old_owned jsonb;
  new_owned jsonb;
  merged_owned jsonb;
  old_spent numeric;
  new_spent numeric;
  added_shop numeric := 0;
  merged_spent numeric;
  old_wear text;
begin
  if not is_client then
    return new;
  end if;

  if new.closet is not distinct from old.closet then
    return new;
  end if;

  if pg_catalog.jsonb_typeof(old.closet) is distinct from 'object'
     or pg_catalog.jsonb_typeof(new.closet) is distinct from 'object' then
    return new;
  end if;

  -- Biarkan reset kurikulum rilis N5 (RESET_BEFORE_VERSION = 12) mengosongkan lemari; `null` tidak direset di store.ts.
  if old.content_version is not null
     and old.content_version < 12
     and new.content_version is not null
     and new.content_version >= 12 then
    return new;
  end if;

  if pg_catalog.jsonb_typeof(old.closet -> 'migrated') is distinct from 'number'
     or pg_catalog.jsonb_typeof(new.closet -> 'migrated') is distinct from 'number' then
    return new;
  end if;

  old_migrated := (old.closet ->> 'migrated')::numeric;
  new_migrated := (new.closet ->> 'migrated')::numeric;

  if old_migrated < 4 or new_migrated < 4 or new_migrated > old_migrated then
    return new;
  end if;

  if pg_catalog.jsonb_typeof(old.closet -> 'owned') is distinct from 'object'
     or pg_catalog.jsonb_typeof(new.closet -> 'owned') is distinct from 'object' then
    return new;
  end if;

  old_owned := old.closet -> 'owned';
  new_owned := new.closet -> 'owned';
  old_spent := case
    when pg_catalog.jsonb_typeof(old.closet -> 'spent') = 'number'
      then greatest(0, pg_catalog.floor((old.closet ->> 'spent')::numeric))
    else 0
  end;
  new_spent := case
    when pg_catalog.jsonb_typeof(new.closet -> 'spent') = 'number'
      then greatest(0, pg_catalog.floor((new.closet ->> 'spent')::numeric))
    else 0
  end;

  -- Pulihkan `wear` hanya ketika penulis menghilangkan set yang sedang dipakai dari `owned` (tanda katalog lama),
  -- sehingga melepas kostum secara sengaja di build baru tetap bekerja.
  if old.closet ? 'wear'
     and pg_catalog.jsonb_typeof(old.closet -> 'wear') = 'string'
     and not (new.closet ? 'wear') then
    old_wear := old.closet ->> 'wear';
    if (old_owned ? old_wear) and not (new_owned ? old_wear) then
      new.closet := pg_catalog.jsonb_set(new.closet, '{wear}', old.closet -> 'wear', true);
    end if;
  end if;

  merged_owned := old_owned || new_owned;
  if merged_owned is distinct from new_owned then
    new.closet := pg_catalog.jsonb_set(new.closet, '{owned}', merged_owned, true);
  end if;

  -- Selaraskan `spent` saat ada kepemilikan yang dipulihkan atau `spent` turun akibat snapshot basi.
  -- Hanya menjumlahkan pembelian toko yang benar-benar baru di `new_owned` (belum ada di `old_owned`)
  -- agar klien lama yang sudah membawa biaya set tak dikenal di `new_spent` tidak ditagih dua kali.
  if merged_owned is distinct from new_owned or new_spent < old_spent then
    select coalesce(
      pg_catalog.sum(
        case
          when pg_catalog.jsonb_typeof(entry.item) = 'object'
               and entry.item ->> 'from' = 'shop'
               and pg_catalog.jsonb_typeof(entry.item -> 'price') = 'number'
            then greatest(0, pg_catalog.floor((entry.item ->> 'price')::numeric))
          else 0
        end
      ),
      0
    )
    into added_shop
    from pg_catalog.jsonb_each(new_owned) as entry(id, item)
    where not (old_owned ? entry.id);

    merged_spent := greatest(old_spent + added_shop, new_spent);
    if merged_spent > new_spent then
      new.closet := pg_catalog.jsonb_set(new.closet, '{spent}', pg_catalog.to_jsonb(merged_spent), true);
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists profiles_preserve_closet_owned on public.profiles;
create trigger profiles_preserve_closet_owned
  before update of closet on public.profiles
  for each row execute function public.profiles_preserve_closet_owned();
