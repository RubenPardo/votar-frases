-- Borra los participantes de prueba (sus votos y reacciones se borran en cascada)
delete from auth.users where raw_user_meta_data->>'test' = 'true';
-- Devuelve la actividad al estado inicial
update events set status = 'waiting', current_phrase_index = 0, current_phrase_id = null where id = 1;
