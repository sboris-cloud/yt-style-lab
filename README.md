# yt-style-lab: venti siti italiani

Ricerca sui siti di attività e liberi professionisti italiani fatti meglio, e 25 proposte di sito per 20 attività inventate.

## Cosa c'è

- `ricerca/analisi-critica.md`: **l'analisi principale.** Cento siti reali di attività italiane, scelti e giudicati uno per uno, con numeri, migliori per nome, errori ricorrenti e cosa ho cambiato nelle proposte.
- `ricerca/provini/`: i provini per categoria (desktop e telefono) usati per giudicare; `ricerca/siti-reali.csv`: le misure di ogni sito.
- `ricerca/riferimenti.md`: la prima ricerca, basata su premi e classifiche (superata).
- `ricerca/brief.md`: le 20 attività inventate, l'idea di ogni sito, perché alcune hanno una variante B, le foto da commissionare.
- `siti/`: i 25 siti, ognuno un file HTML statico e autonomo. `siti/index.html` è il provino con tutte le anteprime.
- `siti/anteprime/`: le anteprime in WebP usate dall'indice.

## Le 20 attività

| | Attività | Dove | Varianti |
|---|---|---|---|
| 01 | Bagno Elvira, lido | Marina di Pietrasanta | A Riviera, B Orizzonte |
| 02 | Studio Dentistico Morandi | Bergamo | A Metodo, B Di famiglia |
| 03 | Tenuta Sciarelle, cantina | Etna nord | |
| 04 | Palazzo Vetrani, relais | Bevagna | |
| 05 | Ciasa Lersc, hotel | Val Badia | |
| 06 | Frantoio Calìa | Bitonto | |
| 07 | Forno Ventura | Torino | |
| 08 | Torrefazione Ancora | Trieste | |
| 09 | Gelateria Lunetta | Palermo | |
| 10 | Nassa, ristorante | Camogli | A Il menu è la home, B Sera |
| 11 | Ruoto, pizzeria | Napoli | |
| 12 | Sartoria Cennamo | Napoli | |
| 13 | Fioreria Malva | Firenze | |
| 14 | Ceramiche Terrarossa | Grottaglie | |
| 15 | Barberia Ilario | Bologna | |
| 16 | Ferri Lanza, studio legale | Roma | A Istituzionale, B Chiaro |
| 17 | Studio Bassi Conti, commercialisti | Padova | |
| 18 | Studio Adige, fisioterapia | Verona | |
| 19 | Arnò Vesco Architetti | Milano | A Indice, B Monografia |
| 20 | Ambulatorio Veterinario Brenta | Bassano del Grappa | |

Tutto è inventato: nomi, persone, indirizzi, prezzi. I telefoni contengono `000`, le partite IVA sono zeri.

## Come vederli

Aprite i file di `siti/` in un browser. Non c'è niente da installare: i caratteri sono in `siti/fonts/` (licenza OFL), e nessuna pagina fa richieste a servizi esterni, quindi nessun banner dei cookie è necessario.
`siti/index.html` è scritto come pagina Artifact (senza `<!doctype>`), quindi in locale si apre in modalità quirks: per sfogliarlo in locale funziona comunque.

## Regole seguite

- Le informazioni pratiche (orari, prezzi, prenotazione, dove) sono raggiungibili dalla prima schermata.
- Un'idea visiva per sito, presa dal suo mestiere e disegnata in SVG o CSS al posto della fotografia.
- Niente contatori, caroselli di recensioni, chatbot, popup, icone generiche, recensioni o premi inventati.
- Le poche parti interattive fanno un lavoro vero: prenotare un orario dal barbiere, scegliere la situazione nel sito legale, vedere la pianta di un progetto, il tramonto di oggi, l'infornata che sta per uscire, i gusti di stagione, la prossima scadenza fiscale.
- Funzionano da 360 px in su senza scroll orizzontale (verificato con Playwright a 390 e 1440 px).
- Pesano tra 48 e 235 KB, foto escluse, contro un peso mediano di 2,5 MB dei siti reali visti.
- Dove si prenota a voce (lido, forno, gelateria, ristorante, pizzeria, fioreria, barbiere) c'è una barra fissa sul telefono. Nel prototipo i pulsanti portano alla sezione contatti; in produzione diventano link `tel:` e WhatsApp.
