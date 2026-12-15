# Come registrare un nuovo LapTimer

[Portale e primo accesso](../README.md) · [Configurazione tecnica](configurazione.md)

## 1. Censimento prima della consegna

Operazione riservata all’amministratore. Ferma la sessione in pista, chiudi il Manager e gli altri programmi che usano la porta COM. Collega un solo LapTimer con un cavo USB dati. La lettura riavvia la scheda.

1. Accedi al portale e apri **Nuovo LapTimer e sincronizzazione USB**.
2. Premi **Leggi MAC via USB** e scegli la porta del LapTimer. Il portale verifica il chip ESP32-S3, legge due volte il MAC di fabbrica e lo cerca nel registro.
3. Se il MAC è già associato, cerca il seriale indicato nell’elenco e apri **Gestisci**. Evita una seconda emissione.
4. Per un MAC nuovo seleziona il modello fisico. Controlla bene la variante del display. Il chip è comune a più modelli. R42 identifica il monocromatico, G43 il Guition e T42 l’Osptek a colori touch.
5. Imposta **Consenti aggiornamenti firmware** e, se disponibile, l’email del destinatario. Questo indirizzo serve alla consegna del codice. Il proprietario verrà identificato al momento dell’attivazione.
6. Spunta la conferma del modello. Premi **Genera seriale e codice** e ricontrolla modello e MAC nella finestra di conferma.
7. Premi **Nascondi** dopo aver letto il codice. Verifica che la riga mostri il modello previsto, il MAC letto e **Da registrare**. La categoria iniziale è DEV. In **Gestisci** scegli DEV per prototipi, BETA per collaudo o PRODUCTION per vendita e premi **Salva categoria**. Il permesso firmware si gestisce separatamente.

## 2. Preparazione del dispositivo

### RLCD 4.2 monocromatico

Con RC3.9.6-PitWall avvia normalmente il LapTimer. Se dopo la lettura del MAC è rimasto in BOOT premi RESET. Apri **MENU → INFO DISPOSITIVO** e lascia la schermata aperta.

Nel portale scegli **Sincronizza identità USB** nella sezione del monocromatico già censito. Seleziona la COM e confronta seriale, MAC e categoria con il registro. Conferma la scrittura. Attendi **Identità verificata**, riavvia e verifica il seriale sul display. Se cambi la categoria ripeti la sincronizzazione. Se compare un seriale diverso interrompi la procedura e verifica la scheda.

### Guition 4.3 e Osptek RLCD 4.2 colori touch

Dopo il censimento passa direttamente alla consegna. Questi modelli conservano l’associazione fra seriale e MAC nel registro. La funzione di sincronizzazione del monocromatico non si applica. Il Manager deve poter riconoscere modello e firmware GOATS tramite USB.

## 3. Consegna del codice

- Apri **Gestisci → Etichetta PDF** per stampare il seriale o salvarlo in PDF. Il QR contiene il seriale. Consegna il codice separatamente.
- Per l’invio email, salva l’indirizzo con **Salva permesso ed email**. Premi **Invia codice**, controlla destinatario e seriale e conferma. Serve la [funzione email configurata](configurazione.md). Se manca, usa **Mostra codice** e consegnalo in modo riservato.
- Consegnare al cliente il Manager preconfigurato, il seriale e il codice. Lasciare lo stato **Da registrare** fino all’attivazione da parte del proprietario. Chiudere il portale per liberare la porta USB.

## 4. Attivazione da parte del proprietario

1. Estrai la copia preconfigurata del Manager V5.4.15.30 e avvia `AVVIA_GOATS_RT_MANAGER_V5.bat`. Apri **Account GOATS**.
2. Accedi con email e password. Se necessario usa **Crea account** e conferma l’email se richiesto. Se le iscrizioni sono disabilitate, rivolgiti all’amministratore.
3. Ferma la sessione e collega il dispositivo. Premi **Registra LapTimer via USB**, scegli porta COM e modello.
4. Sul monocromatico lascia aperta **INFO DISPOSITIVO**. Verifica il seriale proposto e inserisci il codice. Per Guition e Osptek inserisci prima il seriale completo dell’etichetta e poi il codice. La lettura in BOOT può riavviare la scheda.
5. Premi **Aggiorna elenco**. La voce **Mio** conferma l’associazione. Nel portale l’amministratore vedrà **Registrato**, l’account e l’evento di registrazione nello **Storico**.

Per i nuovi dispositivi il registro 1.7 conserva l’email al momento dell’attivazione. Per le unità precedenti registra l’email presente alla migrazione. Passa il puntatore sulla colonna account per distinguerle.

## Problemi frequenti

| Problema | Controllo |
|---|---|
| Porta assente o occupata | Usa un cavo dati, chiudi gli altri programmi USB e riseleziona la COM. Se necessario per Guition o Osptek entra in BOOT secondo le istruzioni della scheda e riprova. |
| Seriale mancante sul monocromatico | Ripeti il punto 2 con il dispositivo in modalità normale e il firmware compatibile. |
| Codice perso prima dell’attivazione | Usa **Mostra codice**. Se serve invalidare quello precedente scegli **Rigenera** e consegna il nuovo codice. |
| Codice già usato | Il reinvio restituisce una copia per archivio. Non cambia il proprietario e non abilita una seconda attivazione. |
| Risposta incerta dopo un’operazione | Aggiorna il registro e controlla MAC e storico prima di riprovare. Per le email verifica il registro di Brevo e attendi almeno 60 secondi tra le richieste. |
| Aggiornamenti disabilitati | L’amministratore modifica il permesso in **Gestisci** e salva. Il Manager 5.4.15.30 richiede Internet per verificarlo. I MAC sconosciuti sono abilitati. I vecchi Manager possono ignorare il controllo. |
