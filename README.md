# ROOMIX

ROOMIX è una piattaforma social di conversazione progettata per web e Android. Il progetto parte da una base originale e modulare: nessun codice, marchio o contenuto proprietario di altri servizi viene copiato.

## Stato del progetto

**Fase iniziale — fondazione e prototipo web.**

La prima versione contiene una UI dimostrativa responsive. Non è ancora collegata a un server: nickname, stanze e messaggi mostrati nel prototipo non vengono condivisi con altri utenti e non costituiscono un servizio di chat reale.

## Funzioni previste

- Ingresso rapido con nickname, senza password per gli utenti ordinari.
- Stanze pubbliche, private su invito, internazionali e aree soggette a regole specifiche.
- Chat in tempo reale e traduzione dei messaggi, con visualizzazione dell'originale.
- Videochat e stanze live.
- Ruoli separati: proprietario, moderatori autorizzati e utenti.
- Strumenti di segnalazione, moderazione e sicurezza.
- Interfaccia web e successiva applicazione Android.

## Principi di progetto

1. **Privacy:** raccogliere solo i dati necessari e spiegare chiaramente cosa viene trattato e per quanto tempo.
2. **Sicurezza:** autenticazione amministrativa robusta, autorizzazioni lato server, protezione anti-abuso e registri di audit.
3. **Nessuna sorveglianza nascosta:** gli accessi amministrativi ai dati devono essere autorizzati, limitati e tracciabili.
4. **Costi sotto controllo:** nessun servizio a pagamento o API a consumo va attivato senza approvazione esplicita. Le soglie e i limiti devono essere configurabili.
5. **Trasparenza:** non promettere anonimato assoluto, cancellazione istantanea da ogni sistema o blocco totale degli screenshot.

## Struttura

- `web/` — prototipo web statico.
- `docs/` — architettura, sicurezza e piano di sviluppo.
- `android/` — destinazione prevista per l'app Android; verrà inizializzata in una fase successiva.

## Avvio del prototipo

Aprire `web/index.html` in un browser moderno. Non richiede installazione di dipendenze.

## Prima di un rilascio pubblico

Serviranno almeno: backend, database, autenticazione amministrativa con MFA, moderazione, policy privacy e termini d'uso, controlli di sicurezza, test di carico e valutazione dei costi di hosting e traffico.

## Licenza

La licenza del progetto verrà definita prima della distribuzione. Fino ad allora, la pubblicazione del repository non concede automaticamente diritti di riutilizzo del codice.
