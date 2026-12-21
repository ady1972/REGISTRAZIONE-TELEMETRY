# GOATS Racing · Registrazione LapTimer

Il portale **GOATS Admin 1.8** serve a censire ogni LapTimer prima della consegna. Il proprietario completa l’attivazione dal Manager Windows con il codice monouso. Le due operazioni sono separate.

**[Scarica il portale HTML](https://raw.githubusercontent.com/ady1972/REGISTRAZIONE-TELEMETRY/main/GOATS-Admin-1.8.html)** · [Guida alla registrazione](docs/registrazione.md) · [Configurazione Supabase](docs/configurazione.md) · [Manager Windows V5.4.15.30](https://github.com/ady1972/TELEMETRY/releases/tag/manager-v5.4.15.30)

## Scollegare un dispositivo

Con registro 1.7 esegui una sola volta [05-scollega.sql](sql/05-scollega.sql) nel SQL Editor di Supabase. L’installazione lascia invariate le associazioni. Per i progetti precedenti segui la guida di configurazione.

In **Gestisci → Scollega dall’account** verifica seriale e account, poi conferma oppure annulla. Solo un amministratore può scollegare. Il dispositivo torna **Da registrare**. Restano seriale, MAC, categoria, permesso firmware e storico. Il registro rimuove il contatto di consegna e genera un nuovo codice senza inviare email. Recuperalo con **Mostra codice**. Per inviarlo salva prima il nuovo indirizzo. L’account resta attivo e gli altri dispositivi associati restano al loro proprietario.

## Data registrazione

La colonna accanto allo stato mostra il giorno di attivazione con codice (GG/MM/AAAA, ora italiana). Un trattino indica un dispositivo da registrare. N/D indica un dispositivo associato senza una data disponibile nello storico. Il CSV separa la registrazione dall’emissione del seriale e lascia vuota la data mancante. Il database 1.7 resta compatibile.

## Primo accesso dell’amministratore

1. Salva il file HTML sul PC. Se il browser mostra il sorgente, premi **Ctrl+S** e conserva l’estensione `.html`. Aprilo con Chrome o Edge per Windows.
2. In **Configura il progetto** seleziona `goats_project.json` dalla cartella estratta del Manager GOATS Racing preconfigurato. Controlla il progetto visualizzato. Su un PC personale puoi selezionare **Ricorda il progetto su questo browser**.
3. Inserisci email e password dell’amministratore e premi **Apri registro**. Se usi già il database 1.8, puoi procedere senza eseguire SQL.

Se devi configurare il database o disponi solo dello ZIP generico del Manager, segui la [guida di configurazione](docs/configurazione.md).

## Percorso per modello

| Modello | Prefisso | Dopo l’emissione |
|---|---|---|
| RLCD 4.2 monocromatico | `GOATS-R42-` | Sincronizza il seriale via USB nella pagina Info dispositivo con RC3.9.6-PitWall. |
| Guition 4.3 | `GOATS-G43-` | Consegna seriale e codice. Il Manager verifica il MAC in modalità BOOT. |
| Osptek RLCD 4.2 colori touch | `GOATS-T42-` | Consegna seriale e codice. Il Manager verifica il MAC in modalità BOOT. |

Per un’unità destinata alla vendita, **fermati allo stato Da registrare**. Il cliente userà il proprio account per l’attivazione. La [guida operativa](docs/registrazione.md) descrive i passaggi e i controlli in caso di errore.

## Contenuto e verifiche

- [Portale HTML](GOATS-Admin-1.8.html) con librerie USB e QR incorporate, ricerca, storico, permessi firmware ed email.
- [Migrazioni SQL](sql) e [funzione email goats-invia](supabase/functions/goats-invia/index.ts).
- [Test del registro](tests/registro.mjs). Con Node.js 22 o successivo esegui `npm ci` e `npm test` nella radice. Il test usa un database temporaneo con Auth e Vault simulati. Non invia email e non modifica il progetto reale.

Il portale richiede Internet per il registro e una porta USB dati per il censimento. Manager e firmware rimangono nel repository [TELEMETRY](https://github.com/ady1972/TELEMETRY). Questa pubblicazione non esegue migrazioni né distribuisce servizi su Supabase.
