-- Penghitung harian email Auth (konfirmasi daftar, atur ulang sandi, ganti email) untuk rem darurat
-- kuota Resend paket gratis (100 email/hari, reset 00:00 UTC / 07:00 WIB).
--
-- Catatan: di Supabase paket gratis, `auth.audit_log_entries` ("Write audit logs to the database")
-- nonaktif secara bawaan agar tidak memenuhi batas penyimpanan 500 MB dengan log login/refresh.
-- Karena itu penghitungan memakai trigger `auth.users` (pola sama dengan `auth_users_record_login`
-- di 20261212120000_dashboard_admin_tables.sql) ke tabel internal 1 baris per hari tanpa data pribadi.
-- Akun Google OAuth membiarkan kolom `*_sent_at` tetap NULL sehingga tidak ikut terhitung.

create table if not exists public._auth_email_daily (
  day_utc date primary key,
  sent integer not null default 0 check (sent >= 0)
);

alter table public._auth_email_daily enable row level security;
revoke all on table public._auth_email_daily from public, anon, authenticated;

comment on table public._auth_email_daily is 'Penghitung internal jumlah email Auth terkirim per hari UTC (tanpa data pribadi) untuk rem kuota pendaftaran email.';

-- Isi awal baris hari ini (UTC) dari cap waktu terbaru di `auth.users` agar hitungan langsung akurat saat migrasi dijalankan.
-- Ganti email dihitung konservatif +2 (alamat lama & baru saat Secure email change aktif).
insert into public._auth_email_daily (day_utc, sent)
select
  (now() at time zone 'utc')::date as day_utc,
  coalesce(
    sum(
      case
        when confirmation_sent_at >= date_trunc('day', now() at time zone 'utc') at time zone 'utc' then 1
        else 0
      end +
      case
        when recovery_sent_at >= date_trunc('day', now() at time zone 'utc') at time zone 'utc' then 1
        else 0
      end +
      case
        when email_change_sent_at >= date_trunc('day', now() at time zone 'utc') at time zone 'utc' then 2
        else 0
      end
    ),
    0
  )::integer as sent
from auth.users
where confirmation_sent_at >= date_trunc('day', now() at time zone 'utc') at time zone 'utc'
   or recovery_sent_at >= date_trunc('day', now() at time zone 'utc') at time zone 'utc'
   or email_change_sent_at >= date_trunc('day', now() at time zone 'utc') at time zone 'utc'
on conflict (day_utc) do update
  set sent = greatest(public._auth_email_daily.sent, excluded.sent);

create or replace function public.record_auth_email_sent()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_delta integer := 0;
begin
  if new.confirmation_sent_at is not null
     and (tg_op = 'INSERT' or old.confirmation_sent_at is distinct from new.confirmation_sent_at) then
    v_delta := v_delta + 1;
  end if;

  if new.recovery_sent_at is not null
     and (tg_op = 'INSERT' or old.recovery_sent_at is distinct from new.recovery_sent_at) then
    v_delta := v_delta + 1;
  end if;

  if new.email_change_sent_at is not null
     and (tg_op = 'INSERT' or old.email_change_sent_at is distinct from new.email_change_sent_at) then
    v_delta := v_delta + 2;
  end if;

  if v_delta = 0 then
    return new;
  end if;

  -- Pencatatan kuota tidak boleh menggagalkan daftar, masuk, atau reset sandi.
  begin
    insert into public._auth_email_daily (day_utc, sent)
    values ((now() at time zone 'utc')::date, v_delta)
    on conflict (day_utc) do update
      set sent = public._auth_email_daily.sent + excluded.sent;
  exception when others then
    null;
  end;

  return new;
end;
$$;

revoke all on function public.record_auth_email_sent() from public, anon, authenticated;

drop trigger if exists auth_users_record_email_sent on auth.users;
create trigger auth_users_record_email_sent
  after insert or update of confirmation_sent_at, recovery_sent_at, email_change_sent_at on auth.users
  for each row execute function public.record_auth_email_sent();

-- RPC publik yang hanya mengembalikan boolean (tanpa membocorkan jumlah pendaftar harian).
-- Batas 85 menyisakan buffer 15 email/hari untuk reset sandi, ganti email, dan ringkasan harian Saran & kritik.
-- Ubah angka `85` lewat `create or replace function` bila perlu menyesuaikan batas tanpa deploy ulang aplikasi.
create or replace function public.email_signup_open()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (
      select d.sent < 85
      from public._auth_email_daily d
      where d.day_utc = (now() at time zone 'utc')::date
    ),
    true
  );
$$;

revoke all on function public.email_signup_open() from public;
grant execute on function public.email_signup_open() to anon, authenticated;
