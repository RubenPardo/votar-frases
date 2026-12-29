create table events(id int primary key, name text not null, status text not null default 'waiting' check(status in('waiting','active','finished')),
 current_phrase_index int not null default 0, current_phrase_id int, created_at timestamptz default now());
insert into events(id,name) values(1,'Vota la frase');
create table admins(user_id uuid primary key references auth.users on delete cascade);
create table participants(user_id uuid references auth.users on delete cascade, event_id int references events, joined_at timestamptz default now(), primary key(user_id,event_id));
-- Voto y reacción son columnas independientes; la clave primaria impide duplicados.
create table answers(user_id uuid, event_id int, phrase_id int, vote smallint check(vote in(-1,0,1)),
 emoji text check(emoji in('❤️','😂','🔥','🤔','😮','💀')), created_at timestamptz default now(),
 primary key(user_id,event_id,phrase_id), foreign key(user_id,event_id) references participants on delete cascade);

create function is_admin() returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from admins where user_id=auth.uid()) $$;

alter table events enable row level security; alter table admins enable row level security;
alter table participants enable row level security; alter table answers enable row level security;
create policy read_event on events for select to authenticated using(true);
create policy admin_event on events for update to authenticated using(is_admin()) with check(is_admin());
create policy read_participants on participants for select to authenticated using(user_id=auth.uid() or is_admin());
create policy read_answers on answers for select to authenticated using(user_id=auth.uid() or is_admin());
revoke all on events,admins,participants,answers from anon,authenticated;
grant select,update on events to authenticated; grant select on participants,answers to authenticated;

create function join_event() returns void language sql security definer set search_path=public as
$$ insert into participants(user_id,event_id) values(auth.uid(),1) on conflict do nothing $$;

create function respond(p_phrase int,p_vote int,p_emoji text) returns void language plpgsql security definer set search_path=public as $$
begin
 -- "for share" evita que la frase cambie mientras se guarda el voto
 perform 1 from events where id=1 and status='active' and current_phrase_id=p_phrase for share;
 if not found then raise exception 'La frase ya no está activa'; end if;
 insert into answers(user_id,event_id,phrase_id,vote,emoji) values(auth.uid(),1,p_phrase,p_vote,p_emoji)
 on conflict(user_id,event_id,phrase_id) do update set vote=coalesce(excluded.vote,answers.vote), emoji=coalesce(excluded.emoji,answers.emoji);
end $$;

create function results() returns json language plpgsql security definer set search_path=public as $$
begin
 if not exists(select 1 from events where id=1 and status='finished') then raise exception 'Aún no disponible'; end if;
 return (select coalesce(json_agg(t),'[]') from (
  select a.phrase_id, count(*) filter(where vote=1) up, count(*) filter(where vote=0) neutral, count(*) filter(where vote=-1) down,
   coalesce((select json_object_agg(emoji,n) from (select emoji,count(*) n from answers r where r.phrase_id=a.phrase_id and emoji is not null group by emoji) e),'{}') reactions
  from answers a group by a.phrase_id) t);
end $$;

create function reset_event() returns void language plpgsql security definer set search_path=public as $$
begin
 if not is_admin() then raise exception 'No autorizado'; end if;
 delete from answers where event_id=1;
 update events set status='waiting',current_phrase_index=0,current_phrase_id=null where id=1;
end $$;

revoke execute on function join_event(),respond(int,int,text),results(),reset_event() from public,anon;
grant execute on function join_event(),respond(int,int,text),results(),reset_event(),is_admin() to authenticated;
alter publication supabase_realtime add table events,answers;
