-- Pengguna bisa menghapus akunnya sendiri dari Pengaturan. Menghapus baris auth.users ikut menghapus
-- profiles, progress, dan srs lewat on delete cascade. Fungsi berjalan sebagai pemiliknya (security
-- definer) karena peran authenticated tidak boleh menyentuh skema auth, dan hanya menghapus akun pemanggil.

create function public.delete_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null then
    raise exception 'not authenticated';
  end if;
  delete from auth.users where id = (select auth.uid());
end;
$$;

revoke all on function public.delete_account() from public, anon;
grant execute on function public.delete_account() to authenticated;

comment on function public.delete_account() is 'Menghapus akun pemanggil beserta profil, progres, dan ulangannya.';
