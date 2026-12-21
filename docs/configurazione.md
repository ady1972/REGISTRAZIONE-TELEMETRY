# Configurazione del portale 1.8

Questa guida è per chi amministra il progetto. Per aggiungere un dispositivo a un registro già pronto segui la [procedura di registrazione](registrazione.md).

## Database Supabase

Prima di una migrazione su un progetto in uso verifica di avere una copia di sicurezza. Nel **SQL Editor** esegui ogni script necessario separatamente. Procedi solo se il precedente è riuscito.

| Situazione iniziale | Script da eseguire in ordine |
|---|---|
| Progetto nuovo | [01](../sql/01-registro.sql), [02](../sql/02-vault.sql), [03](../sql/03-modelli.sql), [04](../sql/04-attivazioni.sql), [05](../sql/05-scollega.sql) |
| Registro iniziale senza Vault | [02](../sql/02-vault.sql), [03](../sql/03-modelli.sql), [04](../sql/04-attivazioni.sql), [05](../sql/05-scollega.sql) |
| Versione 1.3 | [03](../sql/03-modelli.sql), [04](../sql/04-attivazioni.sql), [05](../sql/05-scollega.sql) |
| Versione 1.6 | [04](../sql/04-attivazioni.sql), [05](../sql/05-scollega.sql) |
| Versione 1.7 già installata | [05](../sql/05-scollega.sql) |
| Versione 1.8 già installata | Nessuna migrazione |

Lo script 01 crea le tabelle iniziali e va usato una sola volta. Lo script 02 richiede Supabase Vault. Lo script 04 restituisce **GOATS 1.7 pronto**. I codici precedenti a Vault disponibili solo come impronta non possono essere ricostruiti.

Per il primo amministratore crea un utente verificato in **Authentication → Users**. In una copia privata dello [script amministratore](../sql/amministratore.sql.example) sostituisci `admin@example.invalid` con l’email confermata ed esegui il codice nel SQL Editor. Verifica l’identità del destinatario prima di assegnargli accesso all’intero registro. Per i clienti usa gli account ordinari.

## Configurazione locale

Usa `goats_project.json` dalla cartella del Manager preconfigurato, oppure copia il [modello di configurazione](../goats_project.example.txt) fuori dal repository e salvalo con quel nome. Compila `project` con il Project URL HTTPS di Supabase e `publishable` con la Publishable key. Escludi chiavi segrete, service_role e password. Usa solo file forniti da una fonte fidata e verifica il progetto visualizzato prima di inserire la password.

Apri [GOATS-Admin-1.8.html](../GOATS-Admin-1.8.html) dal disco e seleziona il JSON. Se scegli di ricordare il progetto, il browser salva localmente URL e chiave pubblica dopo l’accesso. L’archiviazione dei file locali dipende dal browser. Per cambiare progetto esci e apri **Cambia progetto**. Se hai scaricato il Manager generico metti una copia del JSON accanto al launcher.

## Invio facoltativo con Brevo

1. Verifica il mittente e abilita l’invio transazionale in Brevo.
2. In Supabase, **Edge Functions → Secrets**, salva la chiave API Brevo in `BREVO_API_KEY` e l’indirizzo mittente verificato in `GOATS_SENDER`.
3. Crea o aggiorna la funzione **goats-invia** con il contenuto di [index.ts](../supabase/functions/goats-invia/index.ts) e premi **Deploy**. Servono anche le variabili standard di Supabase `SUPABASE_URL` e `SUPABASE_ANON_KEY`.
4. Usa insieme il portale 1.8, lo script 04 e la funzione 1.7. Il pulsante **Invia codice** spedisce il codice reale dopo conferma. Verifica il recapito prima dell’invio. Una risposta positiva di Brevo indica accettazione. Controlla lo stato di consegna nel registro transazionale.

Mantieni privati le esportazioni del registro, le email, le chiavi e i codici di attivazione. Non caricarli nelle issue o nei commit.
