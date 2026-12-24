-- Pembayaran paket lewat DOKU (keputusan pemilik, 24 dan 25 Desember 2026). Mati selama `access_settings.shop` false:
-- sebelum itu hanya admin yang bisa membeli, untuk uji coba. Harga dan slot ditentukan di sini, tidak pernah dari
-- aplikasi. Ditulis Edge Function `bayar` dan `bayar-notifikasi` dengan kunci service_role.
-- Butuh 20261224130000_paket_berbayar.sql.

create table public.purchases (
  id uuid primary key default gen_random_uuid(),
  invoice text not null unique check (invoice ~ '^ATM-[0-9]{6}-[0-9A-F]{8}$'),
  -- Kosong sesudah akunnya dihapus: catatan transaksinya tetap ada tanpa identitas.
  user_id uuid references auth.users (id) on delete set null,
  kind text not null check (kind in ('pass', 'maneki')),
  months integer check (months in (1, 3, 12)),
  price integer not null check (price > 0),
  -- `attention`: uangnya masuk tetapi paketnya tidak bisa diaktifkan, jadi harus dikembalikan.
  status text not null default 'pending' check (status in ('pending', 'paid', 'attention', 'refunded')),
  problem text,
  -- Versi syarat yang disetujui dan waktunya.
  terms text not null check (terms ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'),
  agreed_at timestamptz not null default now(),
  locale text not null default 'id' check (locale in ('id', 'en')),
  checkout_url text,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  refunded_at timestamptz,
  check ((kind = 'pass') = (months is not null))
);
create index purchases_user_idx on public.purchases (user_id, created_at desc);
create index purchases_created_idx on public.purchases (created_at desc);
-- Slot Maneki yang sedang dibayar.
create index purchases_held_idx on public.purchases (expires_at) where kind = 'maneki' and status = 'pending';

alter table public.purchases enable row level security;
revoke all on table public.purchases from public, anon, authenticated;

-- Harga dalam rupiah, sama dengan `src/domain/plans.ts` (dijaga tes).
create function public._purchase_price(p_kind text, p_months integer)
returns integer
language sql
immutable
set search_path = ''
as $$
  select case
    when p_kind = 'maneki' and p_months is null then 49000
    when p_kind = 'pass' and p_months = 1 then 19000
    when p_kind = 'pass' and p_months = 3 then 49000
    when p_kind = 'pass' and p_months = 12 then 99000
  end;
$$;

-- Membuka pembelian. Pembelian paket yang sama yang belum dibayar dan masih berlaku dipakai lagi, jadi tombol yang
-- ditekan dua kali tidak membuat dua tagihan. Slot Maneki dipesan selama tagihannya berlaku.
create function public._purchase_open(p_user uuid, p_kind text, p_months integer, p_terms text, p_locale text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := pg_catalog.now();
  v_price integer := public._purchase_price(p_kind, p_months);
  v_shop boolean;
  v_row public.purchases;
  v_taken integer;
  v_held integer;
begin
  if v_price is null then
    raise exception 'invalid plan' using errcode = '22023';
  end if;
  -- Baris yang sama dikunci `_access_grant`, jadi hitungan slotnya selalu berurutan.
  select s.shop into v_shop from public.access_settings s where s.id for update;
  if not v_shop and not exists (select 1 from public.admins a where a.user_id = p_user) then
    raise exception 'shop closed' using errcode = '22023';
  end if;
  if exists (
    select 1 from public.entitlements e
    where e.user_id = p_user and e.kind <> 'pass' and e.revoked_at is null
  ) then
    raise exception 'already lifetime' using errcode = '22023';
  end if;

  select * into v_row from public.purchases b
  where b.user_id = p_user and b.kind = p_kind and b.months is not distinct from p_months
    and b.status = 'pending' and b.checkout_url is not null and b.terms = p_terms
    and b.expires_at > v_now + interval '10 minutes'
  order by b.created_at desc limit 1;
  if found then
    return pg_catalog.jsonb_build_object('invoice', v_row.invoice, 'price', v_row.price, 'url', v_row.checkout_url);
  end if;

  if (
    select count(*) from public.purchases b
    where b.user_id = p_user and b.created_at > v_now - interval '1 hour'
  ) >= 10 then
    raise exception 'too many' using errcode = '22023';
  end if;

  if p_kind = 'maneki' then
    select count(*) into v_taken from public.entitlements e where e.kind = 'maneki' and e.revoked_at is null;
    if v_taken >= public._maneki_slots() then
      raise exception 'slots full' using errcode = '22023';
    end if;
    select count(distinct b.user_id) into v_held from public.purchases b
    where b.kind = 'maneki' and b.status = 'pending' and b.expires_at > v_now and b.user_id <> p_user;
    if v_taken + v_held >= public._maneki_slots() then
      raise exception 'slots held' using errcode = '22023';
    end if;
  end if;

  insert into public.purchases (invoice, user_id, kind, months, price, terms, locale, expires_at)
  values (
    'ATM-' || pg_catalog.to_char(v_now at time zone 'Asia/Jakarta', 'YYMMDD') || '-'
      || pg_catalog.upper(pg_catalog.left(pg_catalog.replace(pg_catalog.gen_random_uuid()::text, '-', ''), 8)),
    p_user, p_kind, p_months, v_price, p_terms, case when p_locale = 'en' then 'en' else 'id' end,
    v_now + interval '60 minutes'
  )
  returning * into v_row;
  return pg_catalog.jsonb_build_object('invoice', v_row.invoice, 'price', v_row.price, 'url', null);
end;
$$;

-- Halaman bayar dari penyedia. Tanpa alamat berarti penyedianya menolak: tagihannya dihapus dan slotnya lepas.
create function public._purchase_url(p_invoice text, p_url text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_url is null then
    delete from public.purchases b where b.invoice = p_invoice and b.status = 'pending' and b.checkout_url is null;
  else
    update public.purchases b set checkout_url = p_url where b.invoice = p_invoice and b.status = 'pending';
  end if;
end;
$$;

-- Pembelian yang sudah selesai untuk satu akun tidak boleh diganggu kegagalan email, jadi semua galat di sini ditelan.
-- Jatah Resend gratis 100 email sehari dipakai bersama email akun; di atas 95 struknya cukup dibaca di aplikasi.
create function public._purchase_receipt(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  b public.purchases;
  v_key text;
  v_email text;
  v_sent integer;
  v_en boolean;
  v_plan text;
  v_until timestamptz;
  v_rows text;
begin
  select * into b from public.purchases where id = p_id;
  select decrypted_secret into v_key from vault.decrypted_secrets where name = 'resend_api_key' limit 1;
  select u.email into v_email from auth.users u where u.id = b.user_id;
  if v_key is null or v_email is null then
    return;
  end if;
  insert into public._auth_email_daily (day_utc, sent)
  values ((pg_catalog.now() at time zone 'utc')::date, 1)
  on conflict (day_utc) do update set sent = public._auth_email_daily.sent + 1
  returning sent into v_sent;
  if v_sent > 95 then
    return;
  end if;

  v_en := b.locale = 'en';
  select e.ends_at into v_until from public.entitlements e where e.source = b.invoice limit 1;
  v_plan := case
    when b.kind = 'maneki' then 'Maneki'
    when v_en then pg_catalog.format('Atum Pass, %s %s', b.months, case when b.months = 1 then 'month' else 'months' end)
    else pg_catalog.format('Atum Pass %s bulan', b.months)
  end;
  select pg_catalog.string_agg(
    pg_catalog.format(
      '<tr><td style="padding:6px 16px 6px 0;color:#6b7280">%s</td><td style="padding:6px 0">%s</td></tr>', r.label, r.value
    ), '' order by r.n
  ) into v_rows
  from (values
    (1, case when v_en then 'Purchase number' else 'Nomor pembelian' end, b.invoice),
    (2, case when v_en then 'Plan' else 'Paket' end, v_plan),
    (3, case when v_en then 'Paid' else 'Dibayar' end, 'Rp' || pg_catalog.replace(pg_catalog.to_char(b.price, 'FM999,999,999'), ',', '.')),
    (4, case when v_en then 'Date' else 'Tanggal' end,
      pg_catalog.to_char(b.paid_at at time zone 'Asia/Jakarta', 'DD/MM/YYYY HH24.MI') || ' WIB'),
    (5, case when v_en then 'Active until' else 'Aktif sampai' end,
      case
        when v_until is not null then pg_catalog.to_char(v_until at time zone 'Asia/Jakarta', 'DD/MM/YYYY')
        when v_en then 'For as long as atum runs'
        else 'Selama atum berjalan'
      end),
    (6, case when v_en then 'Refund by' else 'Batas pengembalian dana' end,
      pg_catalog.to_char((b.paid_at + interval '7 days') at time zone 'Asia/Jakarta', 'DD/MM/YYYY'))
  ) as r (n, label, value);

  perform net.http_post(
    url := 'https://api.resend.com/emails',
    headers := pg_catalog.jsonb_build_object('Authorization', 'Bearer ' || v_key, 'Content-Type', 'application/json'),
    body := pg_catalog.jsonb_build_object(
      'from', 'atum <noreply@atum.pet>',
      'to', pg_catalog.jsonb_build_array(v_email),
      'reply_to', 'halo@atum.pet',
      'subject', case when v_en then 'Your atum receipt ' else 'Bukti pembelian atum ' end || b.invoice,
      'html', pg_catalog.format(
        '<div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;color:#1f2430"><p style="font-size:16px">%s</p><table style="border-collapse:collapse;font-size:14px">%s</table><p style="font-size:12px;color:#6b7280">%s <a href="https://atum.pet/tentang/syarat">atum.pet/tentang/syarat</a></p></div>',
        case when v_en then 'Payment received, your plan is active. Thank you!'
          else 'Pembayaranmu sudah masuk dan paketmu aktif. Terima kasih!' end,
        v_rows,
        case when v_en then 'Questions or refunds: halo@atum.pet. Terms:' else 'Pertanyaan atau pengembalian dana: halo@atum.pet. Syaratnya:' end
      )
    )
  );
exception when others then
  raise warning 'receipt: %', sqlerrm;
end;
$$;

-- Pembayaran masuk. Aman dipanggil berkali-kali untuk tagihan yang sama; tagihan yang sudah lewat waktunya tetap
-- diterima karena uangnya sudah masuk. Jawabannya status akhir, atau null kalau nomornya tidak dikenal.
create function public._purchase_paid(p_invoice text, p_amount numeric)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  b public.purchases;
  v_problem text;
begin
  select * into b from public.purchases where invoice = p_invoice for update;
  if not found or b.status <> 'pending' then
    return b.status;
  end if;
  if b.user_id is null then
    v_problem := 'no account';
  elsif p_amount is distinct from b.price then
    v_problem := 'wrong amount';
  else
    begin
      perform public._access_grant(b.user_id, b.kind, b.months, b.invoice);
    exception when sqlstate '22023' or unique_violation then
      v_problem := sqlerrm;
    end;
  end if;
  update public.purchases
  set status = case when v_problem is null then 'paid' else 'attention' end,
    problem = v_problem, paid_at = pg_catalog.now()
  where id = b.id;
  if v_problem is null then
    perform public._purchase_receipt(b.id);
    return 'paid';
  end if;
  return 'attention';
end;
$$;

-- Tagihan yang masih menunggu, untuk ditanyakan ke penyedia: satu nomor (milik akun ini, atau mana pun untuk admin), atau
-- tanpa nomor semua milik akun ini dari tiga hari terakhir. Penyedia hanya mengulang notifikasi tiga kali dalam 12 jam,
-- jadi pembayaran yang kabarnya hilang tetap ketemu lewat sini. Status baru bisa ditanya semenit sesudah dibayar.
create function public._purchase_unpaid(p_user uuid, p_invoice text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(pg_catalog.jsonb_agg(r.invoice), '[]'::jsonb)
  from (
    select b.invoice from public.purchases b
    where b.status = 'pending' and b.checkout_url is not null
      and case
        when p_invoice is null then b.user_id = p_user
          and b.created_at between pg_catalog.now() - interval '3 days' and pg_catalog.now() - interval '1 minute'
        else b.invoice = p_invoice
          and (b.user_id = p_user or exists (select 1 from public.admins a where a.user_id = p_user))
      end
    order by b.created_at desc limit 5
  ) r;
$$;

-- Riwayat pembelian akun yang memanggil. Tagihan yang lewat waktunya tanpa dibayar tidak ditampilkan.
create function public.purchase_mine()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(pg_catalog.jsonb_agg(row_to_json(r)::jsonb order by r."createdAt" desc), '[]'::jsonb)
  from (
    select b.invoice, b.kind, b.months, b.price, b.status,
      b.created_at as "createdAt", b.paid_at as "paidAt",
      case when b.status = 'pending' and b.expires_at > pg_catalog.now() then b.checkout_url end as url,
      -- Tujuh hari tanpa alasan, sekali per akun.
      case when b.status = 'paid' and not exists (
        select 1 from public.purchases o
        where o.user_id = b.user_id and o.status = 'refunded' and o.problem is null
      ) then b.paid_at + interval '7 days' end as "refundUntil"
    from public.purchases b
    where b.user_id = auth.uid()
      -- Tagihan yang lewat waktu ikut tanpa url: tidak ditampilkan, tetapi aplikasi jadi tahu masih ada yang perlu ditanyakan.
      and (b.status <> 'pending'
        or (b.checkout_url is not null and b.created_at > pg_catalog.now() - interval '3 days'))
    order by b.created_at desc limit 30
  ) r;
$$;

-- Admin: hitungan dan pembelian terbaru, atau satu pembelian menurut nomornya. Tanpa ID atau email akun.
create function public.admin_purchases(p_invoice text default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public._admin_assert();
  return pg_catalog.jsonb_build_object(
    'paid', (select count(*) from public.purchases b where b.status = 'paid'),
    'revenue', (select coalesce(sum(b.price), 0) from public.purchases b where b.status = 'paid'),
    'attention', (select count(*) from public.purchases b where b.status = 'attention'),
    'rows', (
      select coalesce(pg_catalog.jsonb_agg(row_to_json(r)::jsonb order by r.urgent desc, r."createdAt" desc), '[]'::jsonb)
      from (
        select b.invoice, b.kind, b.months, b.price, b.status, b.problem, b.status = 'attention' as urgent,
          b.created_at as "createdAt", b.paid_at as "paidAt", b.refunded_at as "refundedAt",
          exists (
            select 1 from public.purchases o
            where o.user_id = b.user_id and o.id <> b.id and o.status = 'refunded' and o.problem is null
          ) as "refundedBefore"
        from public.purchases b
        where case
          when nullif(pg_catalog.btrim(p_invoice), '') is null then b.status <> 'pending'
          else b.invoice = pg_catalog.upper(pg_catalog.btrim(p_invoice))
        end
        order by urgent desc, b.created_at desc limit 30
      ) r
    )
  );
end;
$$;

-- Admin: catat dana sudah dikembalikan dan cabut paketnya. Pass lain yang mengantre di belakangnya maju, jadi tidak
-- ada hari yang hilang.
create function public.admin_purchase_refund(p_invoice text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  b public.purchases;
  e public.entitlements;
  v_now timestamptz := pg_catalog.now();
begin
  perform public._admin_assert();
  select * into b from public.purchases where invoice = p_invoice for update;
  if not found or b.status not in ('paid', 'attention') then
    raise exception 'not refundable' using errcode = '22023';
  end if;
  update public.purchases set status = 'refunded', refunded_at = v_now where id = b.id;
  update public.entitlements set revoked_at = v_now
  where source = b.invoice and revoked_at is null
  returning * into e;
  if e.ends_at > v_now then
    update public.entitlements n
    set starts_at = n.starts_at - (e.ends_at - greatest(e.starts_at, v_now)),
      ends_at = n.ends_at - (e.ends_at - greatest(e.starts_at, v_now))
    where n.user_id = e.user_id and n.kind = 'pass' and n.revoked_at is null and n.starts_at >= e.ends_at;
  end if;
end;
$$;

revoke all on function public._purchase_price(text, integer) from public, anon, authenticated;
revoke all on function public._purchase_open(uuid, text, integer, text, text) from public, anon, authenticated;
revoke all on function public._purchase_url(text, text) from public, anon, authenticated;
revoke all on function public._purchase_receipt(uuid) from public, anon, authenticated;
revoke all on function public._purchase_paid(text, numeric) from public, anon, authenticated;
revoke all on function public._purchase_unpaid(uuid, text) from public, anon, authenticated;
revoke all on function public.purchase_mine() from public, anon;
revoke all on function public.admin_purchases(text) from public, anon;
revoke all on function public.admin_purchase_refund(text) from public, anon;
grant execute on function public._purchase_open(uuid, text, integer, text, text) to service_role;
grant execute on function public._purchase_url(text, text) to service_role;
grant execute on function public._purchase_paid(text, numeric) to service_role;
grant execute on function public._purchase_unpaid(uuid, text) to service_role;
grant execute on function public.purchase_mine() to authenticated;
grant execute on function public.admin_purchases(text) to authenticated;
grant execute on function public.admin_purchase_refund(text) to authenticated;

comment on table public.purchases is 'Pembelian paket lewat DOKU. Ditulis Edge Function bayar dan bayar-notifikasi, dibaca pemiliknya lewat purchase_mine. user_id kosong sesudah akunnya dihapus.';
