# ROOMIX

ROOMIX è una piattaforma di conversazione originale, progettata per web e Android.

## Stato attuale: beta tecnica della chat testuale

Il repository ora include:
- Interfaccia web responsive con ingresso tramite nickname.
- Quattro stanze pubbliche: Generale, Internazionale, Musica e Tempo libero.
- Chat in tempo reale via WebSocket.
- Indicatore connessione e numero di utenti presenti.
- Cronologia volatile limitata agli ultimi 50 messaggi per stanza.
- Manifest PWA, service worker e icona per l'installazione dalla schermata Home.
- Configurazione Render gratuita (render.yaml) e istruzioni in docs/DEPLOY-BETA.md.

**La beta non è ancora pubblicata.** Per renderla raggiungibile da altri bisogna collegare il repository a un servizio di hosting e completare il deploy. Vedi la guida.

## Avvio locale

Richiede Node.js 20 o superiore.

```bash
npm install
npm start
```

Aprire http://localhost:3000. Per provare la chat in tempo reale, aprire la stessa pagina in due browser o dispositivi collegati allo stesso server.

## Limiti importanti

Questa è una beta tecnica, non un servizio pronto per uso pubblico su larga scala:
- I messaggi sono in memoria e si perdono al riavvio o alla sospensione del server.
- I nickname non sono account verificati e non garantiscono identità.
- Non sono ancora implementati moderazione, segnalazioni, blocchi, ruoli, login proprietario o MFA.
- Stanze private protette, verifica dell'età e area 18+, traduzione e videochat non sono attive.
- Non usare dati personali o sensibili e non presentare la beta come servizio sicuro o definitivo.

## Costi e hosting

La configurazione proposta usa il piano gratuito Render. Il piano può sospendere il servizio dopo inattività e ha limiti di utilizzo; Render dichiara che il traffico oltre le quote incluse può generare costi. Non aggiungere carta, upgrade o componenti a pagamento. Se il pannello mostra un costo o richiede un metodo di pagamento, fermare la procedura.

## Principi

- Nessuna attivazione di servizi a pagamento senza consenso esplicito.
- Nessuna sorveglianza nascosta o backdoor.
- Permessi amministrativi da implementare e verificare lato server.
- Informativa privacy, termini e conservazione dati da definire prima di un rilascio pubblico.
