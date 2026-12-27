# Sicurezza e privacy — requisiti

Questo documento definisce requisiti da implementare; non certifica che siano già attivi.

## Requisiti minimi
- HTTPS obbligatorio per ogni ambiente accessibile via rete.
- Segreti e chiavi API esclusi dal repository; usare variabili d'ambiente o un secret manager.
- Autorizzazione verificata dal backend per ogni operazione privilegiata.
- MFA e password robuste per proprietario e moderatori.
- Rate limiting, protezione da spam, bot e tentativi ripetuti.
- Validazione e normalizzazione degli input.
- Log di sicurezza minimizzati, protetti e con tempi di conservazione definiti.
- Accessi amministrativi ai dati limitati allo scopo, tracciati e documentati.
- Backup cifrati e prove periodiche di ripristino.

## Privacy
ROOMIX non deve promettere che nessun dato venga mai conservato. Server, provider e obblighi applicabili possono richiedere il trattamento di dati tecnici. Prima del lancio occorrono una valutazione legale, informativa privacy, termini e una politica chiara di conservazione e cancellazione.

## Aree riservate agli adulti
L'accesso a eventuali aree 18+ richiede una valutazione legale e misure di verifica dell'età proporzionate. Un semplice pulsante di autocertificazione non deve essere presentato come verifica robusta.

## Screenshot e registrazioni
Le limitazioni tecniche disponibili su alcune piattaforme non possono impedire in assoluto fotografie dello schermo o registrazioni tramite dispositivi esterni. Non va promessa una protezione totale.

## Costi
Nessun servizio a pagamento, API a consumo o infrastruttura con addebito automatico deve essere attivato senza approvazione esplicita. Definire budget, quote, allarmi e interruttori di arresto prima dell'attivazione.
