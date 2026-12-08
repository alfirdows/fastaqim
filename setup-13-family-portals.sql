-- 8 Dec 2026: family portals. Applied to Supabase as migration "family_portals_caregiver".
-- Caregiver role + read-only schedule view (fam_people, fam_peek). fam_get now also returns role.
alter table public.fastaqim_profiles add column if not exists role text not null default 'member';
alter table public.fastaqim_profiles add constraint fastaqim_profiles_role_chk check (role in ('member','carer'));
-- fam_sched_of(state): returns only {sch, fam, me, wk:{ov,off,act}} from state.v6.state (never salah, notes, money, to-dos)
-- fam_people(p_token): caregiver only; names of the other profiles of the same owner
-- fam_peek(p_token, p_id): caregiver only; {id, name, sched} of one profile of the same owner
-- Full bodies: see Supabase migrations list.
