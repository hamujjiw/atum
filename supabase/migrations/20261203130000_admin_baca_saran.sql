-- Admin (public.admins) boleh membaca tabel public.feedback dari dalam aplikasi.
-- Pengguna biasa dan tamu tetap hanya bisa menambah baris; tidak ada update atau delete.

create policy "Admin membaca semua saran" on public.feedback
  for select to authenticated
  using (exists (select 1 from public.admins where user_id = (select auth.uid())));

comment on table public.feedback is 'Saran dan kritik pengguna; bisa ditambah siapa saja, dibaca khusus admin.';
