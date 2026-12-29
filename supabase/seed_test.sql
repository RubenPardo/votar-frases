-- =====================================================================
-- DATOS DE PRUEBA (ficticios). NO ejecutar durante una actividad real.
-- Crea 12 participantes falsos (marcados con raw_user_meta_data.test),
-- con votos y reacciones aleatorios sobre las frases 1, 2 y 3.
-- Al final deja la actividad en "finished" para ver el ranking.
-- Para borrarlos, ejecuta supabase/seed_cleanup.sql.
-- =====================================================================

-- 1) Participantes falsos (UUID deterministas, así se pueden borrar fácilmente)
insert into auth.users (id, aud, role, created_at, updated_at, raw_user_meta_data)
select cast(format('00000000-0000-4000-8000-%s', lpad(n::text, 12, '0')) as uuid),
       'authenticated', 'authenticated', now(), now(), '{"test": true}'::jsonb
from generate_series(1, 12) n
on conflict (id) do nothing;

-- 2) Los registran como participantes del evento 1
insert into participants (user_id, event_id)
select cast(format('00000000-0000-4000-8000-%s', lpad(n::text, 12, '0')) as uuid), 1
from generate_series(1, 12) n
on conflict do nothing;

-- 3) Votos y reacciones aleatorios (algo más de "me gusta" que de "no me gusta")
insert into answers (user_id, event_id, phrase_id, vote, emoji)
select u.id, 1, p.id,
       (array[1, 1, 1, 0, 0, -1])[floor(random() * 6 + 1)::int],
       case when random() < 0.5
            then (array['❤️', '😂', '🔥', '🤔', '😮', '💀'])[floor(random() * 6 + 1)::int]
       end
from (select cast(format('00000000-0000-4000-8000-%s', lpad(n::text, 12, '0')) as uuid) as id
      from generate_series(1, 12) n) u
cross join (values (1), (2), (3)) p(id)
on conflict do nothing;

-- 4) Pone la actividad en "finished" para probar el ranking
update events set status = 'finished', current_phrase_index = 2, current_phrase_id = 3 where id = 1;

-- Para probar la votación en directo en lugar del ranking, usa en su lugar:
-- update events set status = 'active', current_phrase_index = 0, current_phrase_id = 1 where id = 1;
