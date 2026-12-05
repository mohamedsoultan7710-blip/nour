-- Nour : base de données Supabase
-- À coller une seule fois dans Supabase → SQL Editor → New query → Run.

create extension if not exists pgcrypto;

-- Tables -----------------------------------------------------------------
create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  level int not null default 3 check (level between 1 and 9),
  created_at timestamptz not null default now()
);

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null default auth.uid() references auth.users on delete cascade,
  class_id uuid not null references public.classes on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  code text not null unique check (code ~ '^[A-Z0-9]{6}$'),
  avatar int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.devoirs (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null default auth.uid() references auth.users on delete cascade,
  class_id uuid references public.classes on delete set null,
  title text not null check (char_length(title) between 1 and 80),
  level int not null default 3,
  questions jsonb not null default '[]'::jsonb,
  active boolean not null default true,
  due date,
  created_at timestamptz not null default now()
);

create table if not exists public.results (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references auth.users on delete cascade,
  student_id uuid not null references public.students on delete cascade,
  devoir_id uuid not null references public.devoirs on delete cascade,
  score int not null, max int not null, correct int not null, total int not null, secs int not null,
  created_at timestamptz not null default now()
);

create index if not exists results_student_idx on public.results(student_id);
create index if not exists results_devoir_idx on public.results(devoir_id);

-- Sécurité : chaque prof ne voit que ses propres données -----------------
alter table public.classes  enable row level security;
alter table public.students enable row level security;
alter table public.devoirs  enable row level security;
alter table public.results  enable row level security;

drop policy if exists prof_classes on public.classes;
create policy prof_classes on public.classes for all to authenticated
  using (teacher_id = auth.uid()) with check (teacher_id = auth.uid());

drop policy if exists prof_students on public.students;
create policy prof_students on public.students for all to authenticated
  using (teacher_id = auth.uid())
  with check (teacher_id = auth.uid() and exists (select 1 from public.classes c where c.id = class_id and c.teacher_id = auth.uid()));

drop policy if exists prof_devoirs on public.devoirs;
create policy prof_devoirs on public.devoirs for all to authenticated
  using (teacher_id = auth.uid())
  with check (teacher_id = auth.uid() and (class_id is null or exists (select 1 from public.classes c where c.id = class_id and c.teacher_id = auth.uid())));

drop policy if exists prof_results_read on public.results;
create policy prof_results_read on public.results for select to authenticated using (teacher_id = auth.uid());
drop policy if exists prof_results_delete on public.results;
create policy prof_results_delete on public.results for delete to authenticated using (teacher_id = auth.uid());

-- Fonctions pour l'élève (connexion avec son code personnel) -------------
create or replace function public.student_login(p_code text)
returns json language plpgsql security definer set search_path = public as $$
declare s public.students; c public.classes;
begin
  select * into s from public.students where code = upper(regexp_replace(coalesce(p_code,''), '[^A-Za-z0-9]', '', 'g'));
  if not found then return null; end if;
  select * into c from public.classes where id = s.class_id;
  return json_build_object(
    'student', json_build_object('id', s.id, 'name', s.name, 'avatar', s.avatar),
    'klass',   json_build_object('name', c.name, 'level', c.level),
    'devoirs', coalesce((select json_agg(json_build_object('id', d.id, 'title', d.title, 'level', d.level, 'questions', d.questions, 'due', d.due, 'created_at', d.created_at) order by d.created_at desc)
                         from public.devoirs d where d.class_id = s.class_id and d.active), '[]'::json),
    'results', coalesce((select json_agg(json_build_object('devoir_id', r.devoir_id, 'score', r.score, 'max', r.max, 'created_at', r.created_at))
                         from public.results r where r.student_id = s.id), '[]'::json)
  );
end $$;

create or replace function public.submit_result(p_code text, p_devoir uuid, p_score int, p_max int, p_correct int, p_total int, p_secs int)
returns boolean language plpgsql security definer set search_path = public as $$
declare s public.students; d public.devoirs; n int;
begin
  select * into s from public.students where code = upper(regexp_replace(coalesce(p_code,''), '[^A-Za-z0-9]', '', 'g'));
  if not found then raise exception 'code invalide'; end if;
  select * into d from public.devoirs where id = p_devoir and class_id = s.class_id and active;
  if not found then raise exception 'devoir introuvable'; end if;
  select count(*) into n from public.results where student_id = s.id and devoir_id = d.id;
  if n >= 20 then raise exception 'trop de tentatives'; end if;
  insert into public.results(teacher_id, student_id, devoir_id, score, max, correct, total, secs)
  values (s.teacher_id, s.id, d.id,
          greatest(0, least(p_score, p_max)), greatest(1, least(p_max, 10 * jsonb_array_length(d.questions))),
          greatest(0, least(p_correct, p_total)), greatest(1, p_total), greatest(0, least(p_secs, 86400)));
  return true;
end $$;

create or replace function public.set_avatar(p_code text, p_avatar int)
returns void language sql security definer set search_path = public as $$
  update public.students set avatar = greatest(0, least(p_avatar, 20))
  where code = upper(regexp_replace(coalesce(p_code,''), '[^A-Za-z0-9]', '', 'g'));
$$;

revoke all on function public.student_login(text) from public;
revoke all on function public.submit_result(text, uuid, int, int, int, int, int) from public;
revoke all on function public.set_avatar(text, int) from public;
grant execute on function public.student_login(text) to anon, authenticated;
grant execute on function public.submit_result(text, uuid, int, int, int, int, int) to anon, authenticated;
grant execute on function public.set_avatar(text, int) to anon, authenticated;
