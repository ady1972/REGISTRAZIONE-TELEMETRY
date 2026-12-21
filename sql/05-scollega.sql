-- Dopo 04-attivazioni.sql. L'installazione non scollega alcun dispositivo.
begin;
create or replace function public.goats_unlink(p_serial text,p_owner uuid,p_event bigint)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if public.goats_admin() is not true then raise exception 'Accesso riservato'; end if;
 perform 1 from public.goats_rlcd where serial=p_serial and owner_id=p_owner for update;
 if not found or p_event is distinct from
   (select max(id) from public.goats_events where serial=p_serial and event='Registrazione')
 then raise exception 'Associazione cambiata'; end if;
 update public.goats_rlcd set owner_id=null where serial=p_serial;
 delete from goats_private.activations where serial=p_serial;
 delete from goats_private.delivery where serial=p_serial;
 perform goats_private.save_code(p_serial);
 insert into public.goats_events(serial,event) values(p_serial,'Scollegamento account');
 return true;
end $$;
revoke all on function public.goats_unlink(text,uuid,bigint) from public,anon,authenticated;
grant execute on function public.goats_unlink(text,uuid,bigint) to authenticated;
commit;
select 'GOATS 1.8 pronto' as esito;
