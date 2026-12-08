-- Fastaqim "Qur'an circles" (8 Dec 2026): family khatm, Surah al-Baqarah khatm together, a reading leaderboard, family messages.
-- A circle is a private group joined with a 6-letter code. Members are signed-in accounts or family PIN profiles
-- (identified by their family session token). Everything goes through the functions below; the tables have RLS on and no policies.
create table if not exists fqc_circle(id uuid primary key default gen_random_uuid(), name text not null, code text unique not null,
  created_by uuid, created_at timestamptz default now());
create table if not exists fqc_member(id uuid primary key default gen_random_uuid(), circle_id uuid not null references fqc_circle(id) on delete cascade,
  user_id uuid, profile_id uuid, name text not null, joined_at timestamptz default now(), left_at timestamptz,
  constraint fqc_member_who check ((user_id is not null) <> (profile_id is not null)));
create unique index if not exists fqc_member_u on fqc_member(circle_id, coalesce(user_id, profile_id));
create table if not exists fqc_khatm(id uuid primary key default gen_random_uuid(), circle_id uuid not null references fqc_circle(id) on delete cascade,
  kind text not null check (kind in ('quran','baqarah')), parts jsonb not null, created_at timestamptz default now(), done_at timestamptz);
create table if not exists fqc_part(khatm_id uuid not null references fqc_khatm(id) on delete cascade, idx int not null,
  member_id uuid references fqc_member(id) on delete set null, done_at timestamptz, primary key(khatm_id, idx));
create table if not exists fqc_read(circle_id uuid not null references fqc_circle(id) on delete cascade, member_id uuid not null references fqc_member(id) on delete cascade,
  day date not null default current_date, ayat int not null default 0, letters int not null default 0, primary key(circle_id, member_id, day));
create table if not exists fqc_msg(id bigserial primary key, circle_id uuid not null references fqc_circle(id) on delete cascade,
  member_id uuid references fqc_member(id) on delete set null, body text not null check (length(body) between 1 and 1000), created_at timestamptz default now());
create index if not exists fqc_msg_c on fqc_msg(circle_id, created_at desc);
alter table fqc_circle enable row level security; alter table fqc_member enable row level security; alter table fqc_khatm enable row level security;
alter table fqc_part enable row level security; alter table fqc_read enable row level security; alter table fqc_msg enable row level security;

-- who is calling: a signed-in account, or a family profile by its session token
create or replace function fqc_who(p_tok text, out uid uuid, out pid uuid) language plpgsql security definer set search_path=public stable as $$
begin
  if p_tok is not null then select s.profile_id into pid from fastaqim_fam_sessions s where s.token = p_tok; end if;
  if pid is null then uid := auth.uid(); end if;
end $$;
create or replace function fqc_mem(p_tok text, p_circle uuid) returns fqc_member language plpgsql security definer set search_path=public stable as $$
declare w record; m fqc_member;
begin select * into w from fqc_who(p_tok);
  select * into m from fqc_member where circle_id = p_circle and left_at is null and ((w.uid is not null and user_id = w.uid) or (w.pid is not null and profile_id = w.pid));
  return m; end $$;

create or replace function fqc_create(p_tok text, p_name text, p_me text) returns jsonb language plpgsql security definer set search_path=public,extensions as $$
declare w record; c fqc_circle; a text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; k text; i int;
begin select * into w from fqc_who(p_tok); if w.uid is null and w.pid is null then raise exception 'sign in first'; end if;
  if (select count(*) from fqc_member where (user_id = w.uid or profile_id = w.pid) and left_at is null) >= 10 then raise exception 'too many circles'; end if;
  loop k := ''; for i in 1..6 loop k := k || substr(a, 1 + (get_byte(gen_random_bytes(1),0) % length(a)), 1); end loop;
    exit when not exists(select 1 from fqc_circle where code = k); end loop;
  insert into fqc_circle(name, code, created_by) values (left(coalesce(nullif(trim(p_name),''),'Family'),40), k, w.uid) returning * into c;
  insert into fqc_member(circle_id, user_id, profile_id, name) values (c.id, w.uid, w.pid, left(coalesce(nullif(trim(p_me),''),'Me'),30));
  return jsonb_build_object('id', c.id, 'code', c.code); end $$;

create or replace function fqc_join(p_tok text, p_code text, p_me text) returns jsonb language plpgsql security definer set search_path=public as $$
declare w record; c fqc_circle;
begin select * into w from fqc_who(p_tok); if w.uid is null and w.pid is null then raise exception 'sign in first'; end if;
  select * into c from fqc_circle where code = upper(replace(trim(p_code),' ',''));
  if not found then return jsonb_build_object('ok', false); end if;
  if (select count(*) from fqc_member where circle_id = c.id and left_at is null) >= 40 then return jsonb_build_object('ok', false, 'err', 'full'); end if;
  insert into fqc_member(circle_id, user_id, profile_id, name) values (c.id, w.uid, w.pid, left(coalesce(nullif(trim(p_me),''),'Me'),30))
    on conflict (circle_id, coalesce(user_id, profile_id)) do update set left_at = null, name = excluded.name;
  return jsonb_build_object('ok', true, 'id', c.id); end $$;

create or replace function fqc_leave(p_tok text, p_circle uuid) returns boolean language plpgsql security definer set search_path=public as $$
declare m fqc_member; begin m := fqc_mem(p_tok, p_circle); if m.id is null then return false; end if;
  update fqc_member set left_at = now() where id = m.id; update fqc_part set member_id = null where member_id = m.id and done_at is null; return true; end $$;

create or replace function fqc_list(p_tok text) returns jsonb language plpgsql security definer set search_path=public stable as $$
declare w record; begin select * into w from fqc_who(p_tok);
  return coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name, 'code', c.code, 'n', (select count(*) from fqc_member x where x.circle_id = c.id and x.left_at is null)) order by m.joined_at)
    from fqc_member m join fqc_circle c on c.id = m.circle_id where m.left_at is null and ((w.uid is not null and m.user_id = w.uid) or (w.pid is not null and m.profile_id = w.pid))), '[]'::jsonb); end $$;

create or replace function fqc_get(p_tok text, p_circle uuid) returns jsonb language plpgsql security definer set search_path=public stable as $$
declare m fqc_member; begin m := fqc_mem(p_tok, p_circle); if m.id is null then return null; end if;
  return jsonb_build_object(
   'me', m.id,
   'circle', (select jsonb_build_object('id', id, 'name', name, 'code', code) from fqc_circle where id = p_circle),
   'members', (select jsonb_agg(jsonb_build_object('id', id, 'name', name) order by joined_at) from fqc_member where circle_id = p_circle and left_at is null),
   'khatms', coalesce((select jsonb_agg(jsonb_build_object('id', k.id, 'kind', k.kind, 'parts', k.parts, 'done_at', k.done_at, 'created_at', k.created_at,
       'st', (select jsonb_agg(jsonb_build_object('i', p.idx, 'm', p.member_id, 'd', p.done_at is not null) order by p.idx) from fqc_part p where p.khatm_id = k.id)) order by k.created_at desc)
     from fqc_khatm k where k.circle_id = p_circle and (k.done_at is null or k.done_at > now() - interval '30 days')), '[]'::jsonb),
   'board', coalesce((select jsonb_agg(jsonb_build_object('m', r.member_id, 'ayat', r.ayat, 'letters', r.letters, 'wk', r.wk) order by r.ayat desc)
     from (select member_id, sum(ayat)::int ayat, sum(letters)::int letters, coalesce(sum(ayat) filter (where day > current_date - 7),0)::int wk from fqc_read where circle_id = p_circle group by member_id) r), '[]'::jsonb),
   'msgs', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'm', member_id, 'b', body, 't', created_at) order by id) from (select * from fqc_msg where circle_id = p_circle order by id desc limit 60) z), '[]'::jsonb)); end $$;

create or replace function fqc_khatm_start(p_tok text, p_circle uuid, p_kind text, p_parts jsonb) returns uuid language plpgsql security definer set search_path=public as $$
declare m fqc_member; k uuid; n int; begin m := fqc_mem(p_tok, p_circle); if m.id is null then raise exception 'not a member'; end if;
  n := jsonb_array_length(p_parts); if n < 1 or n > 120 then raise exception 'parts'; end if;
  if (select count(*) from fqc_khatm where circle_id = p_circle and done_at is null) >= 4 then raise exception 'too many'; end if;
  insert into fqc_khatm(circle_id, kind, parts) values (p_circle, p_kind, p_parts) returning id into k;
  insert into fqc_part(khatm_id, idx) select k, g from generate_series(0, n-1) g; return k; end $$;

create or replace function fqc_part_set(p_tok text, p_khatm uuid, p_idx int, p_act text) returns boolean language plpgsql security definer set search_path=public as $$
declare c uuid; m fqc_member; p fqc_part; begin select circle_id into c from fqc_khatm where id = p_khatm; m := fqc_mem(p_tok, c); if m.id is null then return false; end if;
  select * into p from fqc_part where khatm_id = p_khatm and idx = p_idx for update; if not found then return false; end if;
  if p_act = 'claim' then if p.member_id is not null and p.member_id <> m.id then return false; end if; update fqc_part set member_id = m.id where khatm_id = p_khatm and idx = p_idx;
  elsif p_act = 'unclaim' then if p.member_id is distinct from m.id or p.done_at is not null then return false; end if; update fqc_part set member_id = null where khatm_id = p_khatm and idx = p_idx;
  elsif p_act = 'done' then if p.member_id is not null and p.member_id <> m.id then return false; end if; update fqc_part set member_id = m.id, done_at = now() where khatm_id = p_khatm and idx = p_idx;
  elsif p_act = 'undo' then if p.member_id is distinct from m.id then return false; end if; update fqc_part set done_at = null where khatm_id = p_khatm and idx = p_idx;
  else return false; end if;
  update fqc_khatm set done_at = case when not exists(select 1 from fqc_part where khatm_id = p_khatm and done_at is null) then coalesce(done_at, now()) else null end where id = p_khatm;
  return true; end $$;

create or replace function fqc_read_add(p_tok text, p_circle uuid, p_ayat int, p_letters int) returns boolean language plpgsql security definer set search_path=public as $$
declare m fqc_member; begin m := fqc_mem(p_tok, p_circle); if m.id is null then return false; end if;
  if p_ayat = 0 or abs(p_ayat) > 1300 or abs(p_letters) > 80000 then return false; end if;
  insert into fqc_read(circle_id, member_id, ayat, letters) values (p_circle, m.id, greatest(p_ayat,0), greatest(p_letters,0))
    on conflict (circle_id, member_id, day) do update set ayat = greatest(0, fqc_read.ayat + p_ayat), letters = greatest(0, fqc_read.letters + p_letters);
  return true; end $$;

create or replace function fqc_msg_add(p_tok text, p_circle uuid, p_body text) returns boolean language plpgsql security definer set search_path=public as $$
declare m fqc_member; b text := trim(p_body); begin m := fqc_mem(p_tok, p_circle); if m.id is null or b = '' then return false; end if;
  if (select count(*) from fqc_msg where member_id = m.id and created_at > now() - interval '1 minute') >= 10 then return false; end if;
  if exists(select 1 from fastaqim_blocklist bl where position(lower(bl.word) in lower(b)) > 0) then return false; end if;
  insert into fqc_msg(circle_id, member_id, body) values (p_circle, m.id, left(b, 1000)); return true; end $$;

create or replace function fqc_msg_del(p_tok text, p_id bigint) returns boolean language plpgsql security definer set search_path=public as $$
declare c uuid; m fqc_member; begin select circle_id into c from fqc_msg where id = p_id; m := fqc_mem(p_tok, c); if m.id is null then return false; end if;
  delete from fqc_msg where id = p_id and member_id = m.id; return found; end $$;

-- Functions keep Postgres' default EXECUTE for everyone: the site calls them as a visitor (family PIN profiles) or signed in.
