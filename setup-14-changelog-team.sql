-- 26 Dec 2026 (applied with the Supabase connector): the admin can read the change log too, not only the owner.
create policy "team reads changelog" on public.fastaqim_changelog for select to authenticated using (public.is_team());
