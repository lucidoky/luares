-- Luares: login com Discord. Execute no Supabase > SQL Editor (pode rodar mais de uma vez).
-- Troca a função que cria o perfil: usa o nome e a foto do Discord quando existirem.
create or replace function handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
declare
  m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  base text := left(lower(regexp_replace(coalesce(nullif(m->>'username',''), nullif(m->>'user_name',''), nullif(m->>'preferred_username',''), nullif(m->>'full_name',''), nullif(m->>'name',''), ''), '[^a-zA-Z0-9_]', '_', 'g')), 20);
  u text := case when length(base) >= 3 then base else 'luar_' || substr(new.id::text, 1, 6) end;
  av text := nullif(m->>'avatar_url', '');
begin
  begin insert into profiles (id, username, avatar_url) values (new.id, u, av);
  exception when unique_violation then insert into profiles (id, username, avatar_url) values (new.id, left(u, 15) || '_' || substr(new.id::text, 1, 4), av); end;
  return new;
end $$;
