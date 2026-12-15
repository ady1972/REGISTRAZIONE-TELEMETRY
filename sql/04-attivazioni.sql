-- Dopo il registro 1.6. Non modifica seriali, codici o proprietari.
begin;
create table if not exists goats_private.activations (
 serial text primary key references public.goats_rlcd(serial),
 account_id uuid not null, email text, historical boolean not null
);
revoke all on goats_private.activations from public, anon, authenticated;
create or replace function goats_private.remember_activation() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if new.owner_id is not null and old.owner_id is null then
  insert into goats_private.activations(serial,account_id,email,historical)
  select new.serial,new.owner_id,u.email,true from auth.users u where u.id=new.owner_id
  on conflict(serial) do nothing;
 end if;
 return new;
end $$;
revoke all on function goats_private.remember_activation() from public,anon,authenticated;
create or replace trigger goats_activated after update of owner_id on public.goats_rlcd
for each row execute function goats_private.remember_activation();

insert into goats_private.activations(serial,account_id,email,historical)
 select d.serial,u.id,u.email,false from public.goats_rlcd d join auth.users u on u.id=d.owner_id
 on conflict(serial) do nothing;

create or replace function public.goats_activation_accounts() returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin
 if not public.goats_admin() then raise exception 'Accesso riservato'; end if;
 return coalesce((select jsonb_object_agg(serial,jsonb_build_object('email',email,'historical',historical))
 from goats_private.activations),'{}'::jsonb);
end $$;

create or replace function public.goats_activation_mail(p_serial text,p_email text,p_used boolean) returns jsonb
language plpgsql security definer set search_path='' as $$
declare c text; used boolean; rid uuid:=gen_random_uuid();
begin
 if not public.goats_admin() then raise exception 'Accesso riservato'; end if;
 perform 1 from goats_private.codes where serial=p_serial for update;
 select owner_id is not null into strict used from public.goats_rlcd where serial=p_serial for update;
 if used is distinct from p_used then raise exception 'Stato cambiato. Aggiorna il registro.'; end if;
 c:=public.goats_code(p_serial,false);
 if c is null then raise exception 'Codice non disponibile in Vault. Nessun invio.'; end if;
 if not used and not exists(select from goats_private.codes where serial=p_serial and digest=sha256(convert_to(c,'UTF8')))
 then raise exception 'Codice non valido. Nessun invio.'; end if;
 update goats_private.delivery set last_request=now(),request_id=rid where serial=p_serial and email=p_email
 and (last_request is null or last_request<now()-interval '60 seconds');
 if not found then raise exception 'Verifica il recapito salvato e attendi 60 secondi tra gli invii.'; end if;
 insert into public.goats_events(serial,event) values(p_serial,case when used then 'Richiesta copia codice utilizzato' else 'Invio codice richiesto' end);
 return jsonb_build_object('email',p_email,'code',c,'request_id',rid,'used',used);
end $$;
revoke all on function public.goats_activation_accounts(),public.goats_activation_mail(text,text,boolean) from public,anon,authenticated;
grant execute on function public.goats_activation_accounts(),public.goats_activation_mail(text,text,boolean) to authenticated;
notify pgrst,'reload schema';
commit;
select 'GOATS 1.7 pronto' as esito;
