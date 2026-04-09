-- NoteDesk schema: single `notes` table with RLS scoped per user.

create table notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  title text not null,
  content text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index notes_user_id_updated_at_idx on notes (user_id, updated_at desc);

alter table notes enable row level security;

create policy "users can view their own notes"
  on notes for select
  using (auth.uid() = user_id);

create policy "users can insert their own notes"
  on notes for insert
  with check (auth.uid() = user_id);

create policy "users can update their own notes"
  on notes for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "users can delete their own notes"
  on notes for delete
  using (auth.uid() = user_id);
