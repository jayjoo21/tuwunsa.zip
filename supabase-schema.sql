-- questions 테이블
create table if not exists questions (
  id uuid primary key default gen_random_uuid(),
  chapter text not null,
  topic text not null default '',
  question text not null,
  options jsonb not null,
  answer int not null,
  explanation text not null default '',
  difficulty int not null default 1 check (difficulty between 1 and 3),
  created_at timestamptz not null default now()
);

-- user_progress 테이블
create table if not exists user_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id uuid not null references questions(id) on delete cascade,
  is_correct boolean not null,
  attempted_at timestamptz not null default now()
);

-- RLS 활성화
alter table questions enable row level security;
alter table user_progress enable row level security;

-- questions: 누구나 읽기 가능
create policy "Anyone can read questions"
  on questions for select
  using (true);

-- questions: 인증 사용자만 삽입 (관리자)
create policy "Authenticated users can insert questions"
  on questions for insert
  with check (auth.role() = 'authenticated');

-- user_progress: 본인 기록만 접근
create policy "Users can access own progress"
  on user_progress for all
  using (auth.uid() = user_id);
