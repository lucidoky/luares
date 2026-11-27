-- Luares: execute no Supabase > SQL Editor
create table profiles (id uuid primary key references auth.users on delete cascade, username text unique not null, avatar_url text, is_public boolean default false, created_at timestamptz default now());
create table playlists (id uuid primary key default gen_random_uuid(), owner_id uuid not null references profiles on delete cascade, name text not null, description text, cover_url text, is_public boolean default false, created_at timestamptz default now());
create table playlist_tracks (id uuid primary key default gen_random_uuid(), playlist_id uuid not null references playlists on delete cascade, track_id text not null, title text not null, artist text not null, cover text, duration int, position int not null, added_at timestamptz default now());
create table liked_tracks (user_id uuid not null references profiles on delete cascade, track_id text not null, title text not null, artist text not null, cover text, duration int, liked_at timestamptz default now(), primary key (user_id, track_id));
create table play_history (id uuid primary key default gen_random_uuid(), user_id uuid not null references profiles on delete cascade, track_id text not null, title text not null, artist text not null, cover text, duration int, listened_seconds int not null, counted boolean not null default false, played_at timestamptz default now());
create table jam_rooms (id uuid primary key default gen_random_uuid(), code text unique not null, name text not null, host_id uuid not null references profiles on delete cascade, is_public boolean default false, guests_can_queue boolean default true, host_only_control boolean default true, state jsonb default '{}', created_at timestamptz default now());
create table jam_participants (room_id uuid references jam_rooms on delete cascade, user_id uuid references profiles on delete cascade, joined_at timestamptz default now(), primary key (room_id, user_id));
create table jam_queue (id uuid primary key default gen_random_uuid(), room_id uuid not null references jam_rooms on delete cascade, added_by uuid references profiles, track_id text not null, title text not null, artist text not null, cover text, duration int, position int not null);
alter table profiles enable row level security; alter table playlists enable row level security; alter table playlist_tracks enable row level security;
alter table liked_tracks enable row level security; alter table play_history enable row level security; alter table jam_rooms enable row level security;
alter table jam_participants enable row level security; alter table jam_queue enable row level security;
create policy "perfil: ler" on profiles for select using (is_public or id = auth.uid());
create policy "perfil: escrever" on profiles for all using (id = auth.uid()) with check (id = auth.uid());
create policy "playlist: ler" on playlists for select using (is_public or owner_id = auth.uid());
create policy "playlist: escrever" on playlists for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "faixas: ler" on playlist_tracks for select using (exists (select 1 from playlists p where p.id = playlist_id and (p.is_public or p.owner_id = auth.uid())));
create policy "faixas: escrever" on playlist_tracks for all using (exists (select 1 from playlists p where p.id = playlist_id and p.owner_id = auth.uid())) with check (exists (select 1 from playlists p where p.id = playlist_id and p.owner_id = auth.uid()));
create policy "curtidas: dono" on liked_tracks for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "historico: dono" on play_history for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "jam: ler" on jam_rooms for select using (auth.uid() is not null);
create policy "jam: criar" on jam_rooms for insert with check (host_id = auth.uid());
create policy "jam: host edita" on jam_rooms for update using (host_id = auth.uid());
create policy "jam: host apaga" on jam_rooms for delete using (host_id = auth.uid());
create policy "participantes: ler" on jam_participants for select using (auth.uid() is not null);
create policy "participantes: entrar" on jam_participants for insert with check (user_id = auth.uid());
create policy "participantes: sair" on jam_participants for delete using (user_id = auth.uid());
create policy "fila: ler" on jam_queue for select using (exists (select 1 from jam_participants jp where jp.room_id = jam_queue.room_id and jp.user_id = auth.uid()));
create policy "fila: adicionar" on jam_queue for insert with check (added_by = auth.uid() and exists (select 1 from jam_rooms r join jam_participants jp on jp.room_id = r.id where r.id = room_id and jp.user_id = auth.uid() and (r.guests_can_queue or r.host_id = auth.uid())));
create policy "fila: host remove" on jam_queue for delete using (exists (select 1 from jam_rooms r where r.id = room_id and r.host_id = auth.uid()));
alter publication supabase_realtime add table jam_rooms, jam_participants, jam_queue;

-- Etapa 4: perfil automático no cadastro e bucket de avatares
create function handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
declare u text := coalesce(nullif(new.raw_user_meta_data->>'username',''), 'luar_' || substr(new.id::text,1,6));
begin
  begin insert into profiles (id, username) values (new.id, u);
  exception when unique_violation then insert into profiles (id, username) values (new.id, u || '_' || substr(new.id::text,1,4)); end;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();
insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true) on conflict do nothing;
create policy "avatar: ver" on storage.objects for select using (bucket_id = 'avatars');
create policy "avatar: enviar" on storage.objects for insert with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatar: trocar" on storage.objects for update using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
