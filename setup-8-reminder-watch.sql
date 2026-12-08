-- Fastaqim: daily reminder safety check (7 Dec 2026). Applied by Claude through the Supabase connector. Safe to run twice.
alter table public.push_subs add column if not exists plan_until timestamptz;  -- last reminder this phone has queued
alter table public.push_subs add column if not exists lang text not null default 'en' check (char_length(lang) <= 12);
alter table public.push_subs add column if not exists nudged_at timestamptz;   -- last "open once" note
select cron.unschedule('fastaqim-push-watch') where exists (select 1 from cron.job where jobname = 'fastaqim-push-watch');
select cron.schedule('fastaqim-push-watch', '0 17 * * *', $$
  select net.http_post(
    url := 'https://xnxqibdjjrgjqpszvdbe.supabase.co/functions/v1/push',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron', (select v from public.push_cfg where k = 'cron')),
    body := '{"watch":1}'::jsonb,
    timeout_milliseconds := 30000
  );
$$);
-- result of the last check: select v from public.push_cfg where k = 'watch';
