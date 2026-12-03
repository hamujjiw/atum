-- Ringkasan harian Saran & kritik ke halo@atum.pet (keputusan pemilik, 3 Desember 2026).
-- Setiap hari pukul 08.07 WIB (01.07 UTC) pg_cron memanggil fungsi ini; kalau ada saran baru dalam 24 jam
-- terakhir, satu email dikirim lewat API Resend dari noreply@atum.pet. Kunci API Resend disimpan pemilik di
-- Vault dengan nama `resend_api_key`; tanpa kunci itu fungsi tidak mengirim apa pun.

create extension if not exists pg_cron;
create extension if not exists pg_net;

create function public.kirim_ringkasan_saran()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  api_key text;
  jumlah int;
  isi text;
begin
  select decrypted_secret into api_key from vault.decrypted_secrets where name = 'resend_api_key' limit 1;
  if api_key is null then
    return;
  end if;

  select count(*) into jumlah from public.feedback where created_at > now() - interval '24 hours';
  if jumlah = 0 then
    return;
  end if;

  select string_agg(
    format(
      '<li style="margin:0 0 12px"><div style="color:#6b7280;font-size:12px">%s WIB · %s · %s · versi %s</div><div style="white-space:pre-wrap">%s</div></li>',
      to_char(f.created_at at time zone 'Asia/Jakarta', 'DD Mon HH24:MI'),
      upper(f.locale),
      case when f.user_id is null then 'tamu' else 'akun' end,
      f.app_version,
      replace(replace(replace(f.note, '&', '&amp;'), '<', '&lt;'), '>', '&gt;')
    ),
    '' order by f.created_at
  ) into isi
  from public.feedback f
  where f.created_at > now() - interval '24 hours';

  perform net.http_post(
    url := 'https://api.resend.com/emails',
    headers := jsonb_build_object('Authorization', 'Bearer ' || api_key, 'Content-Type', 'application/json'),
    body := jsonb_build_object(
      'from', 'atum <noreply@atum.pet>',
      'to', jsonb_build_array('halo@atum.pet'),
      'subject', format('Ringkasan saran atum: %s saran baru', jumlah),
      'html', format(
        '<div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;color:#1f2430"><p style="font-size:16px">%s saran baru dalam 24 jam terakhir.</p><ul style="padding-left:18px">%s</ul><p style="font-size:12px;color:#6b7280">Semua saran ada di Supabase, tabel feedback.</p></div>',
        jumlah,
        isi
      )
    )
  );
end;
$$;

revoke all on function public.kirim_ringkasan_saran() from public, anon, authenticated;

select cron.schedule('ringkasan-saran', '7 1 * * *', 'select public.kirim_ringkasan_saran()');
