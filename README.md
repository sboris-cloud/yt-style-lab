# LiveVibe

**Ogni concerto. Un ricordo per sempre.**

Prototipo navigabile dell'app LiveVibe: il passaporto dei concerti di ogni fan, con diario degli eventi, video a tre livelli di privacy, playlist ufficiali al posto dell'audio registrato, mappa, badge, community per evento e pagine verificate per gli artisti.

È una web app mobile-first in HTML, CSS e JavaScript, senza build e senza dipendenze. Tutti i dati sono dimostrativi.

## Avvio

```bash
python3 -m http.server 8000
# poi apri http://localhost:8000
```

Funziona anche aprendo `index.html` direttamente nel browser. Su desktop l'app compare dentro una cornice da telefono; su smartphone occupa tutto lo schermo.

Lo stato della demo (like, post, video caricati, chat, recensioni…) resta salvato nel `localStorage` del browser. Per ricominciare: **Profilo → ⚙ Account → Ripristina i dati della demo**.

## Cosa c'è nel prototipo

| Brief | Dove si trova | Cosa fa |
|---|---|---|
| Onboarding e gusti musicali | primo avvio, `Account → Gusti musicali` | Splash, scelta dei generi e degli artisti da seguire, collegamento a Spotify / Apple Music |
| 1. Profilo / passaporto | `#profile` | Concerti, artisti, festival e città calcolati dallo storico; timbri delle città; artisti preferiti; statistiche (km percorsi, ore di live, foto, video, artista più visto, luogo del cuore) |
| 2. Diario dell'evento | `#event-e13` → Diario | Foto, video, recensione modificabile, persone con cui eri, posizione nello stadio, biglietto digitale con codice a barre |
| 3. Video su tre livelli | `#videos`, pulsante **+ → Un video** | Privato (archivio personale), Amici (scegli con chi), Pubblico con limite di 60 secondi (la durata viene letta dal file), conferma "non è un concerto completo", richiesta di rimozione per i titolari dei diritti |
| 4. Audio → playlist ufficiale | **+ → Riconosci brano**, tab Playlist dell'evento, icona ≋ sui post con clip | "Quale canzone c'è in questo video?": il brano viene riconosciuto, messo in coda su Spotify o aggiunto alla playlist del concerto. Nessun audio dei concerti viene estratto o distribuito |
| 5. Timeline | `#home` | Feed Per te / Amici / Seguiti con foto, clip, recensioni, setlist, playlist "Ascolta insieme", consigli sui luoghi e annunci ufficiali; storie, like, commenti, salvataggi, segnalazioni |
| 6. Mappa | `#map` | Mappa dell'Italia con i concerti per città (tutti, i miei, prossimi), ultimo concerto e fan presenti, foto, voto medio, storico eventi; concerti all'estero |
| 7. Badge | `#badges` | 12 badge calcolati in automatico (primo concerto, 10/100 concerti, festival, superfan, 15 città, 25.000 km, oltre confine, recensore, archivista, voce della community) |
| 8. Community | evento futuro → Community, `#inbox` | Chat per evento con risposte simulate, incontri tra fan (partecipa o proponine uno), consigli su trasporti, parcheggi e ingressi con voti |
| 9. Dopo il concerto | Diario → "Pagina ricordo" | Riepilogo generato automaticamente: brani, foto, video, km, ore di musica, fan presenti, playlist |
| My Concert History | `#history` | Cronologia anno per anno dal primo concerto, con aggiunta di concerti passati |
| Artisti e organizzatori | `#artist-coldplay` | Pagina verificata: segui, annunci, prossime date, ultima setlist ufficiale, merch |
| Store e contest | `#store` | Contest con premi (si partecipa con una clip pubblica) e merch ufficiale |
| Monetizzazione | evento futuro → Organizza, `#premium` | Link partner per biglietti, hotel, treni e merch; Premium a 4,99 €/mese o 49,99 €/anno |

Aggiungere un concerto (**+ → Un concerto**) crea il diario e aggiorna da solo passaporto, timbri, mappa, cronologia, statistiche e badge.

## Struttura

```
index.html              guscio dell'app
css/styles.css          stile (tema scuro, gradiente del logo arancio → magenta → viola)
js/data.js              dati dimostrativi: artisti, luoghi, eventi, post, video, chat, contest
js/italy.js             sagoma dell'Italia (Natural Earth, pubblico dominio) e coordinate delle città
js/art.js               grafica generata: scene di concerto, ritratti, icone, logo, badge, codici a barre
js/core.js              utilità, stato salvato, modello (statistiche, badge, mappa), sheet, toast, router
js/screens-social.js    timeline, storie, commenti, segnalazioni, creazione contenuti, notifiche
js/screens-events.js    eventi, pagina evento, community, artista, mappa
js/screens-me.js        profilo, storia, badge, video, playlist, store, premium, account, onboarding
assets/brand/           logo originale
docs/design/            mockup di riferimento
```

Le immagini sono SVG generati dal codice: nessuna foto di terzi.

## Cosa serve per la versione reale

- **Backend e account**: autenticazione, profili, grafo amici/seguiti, API per eventi e luoghi.
- **Archivio media**: upload su storage a oggetti, transcodifica, quote per piano, backup Premium.
- **Riconoscimento brani**: servizio di audio fingerprinting confrontato con la setlist dell'evento.
- **Spotify e Apple Music**: OAuth e API ufficiali per coda e playlist.
- **Moderazione e diritti**: controllo automatico della durata, coda di revisione, procedura di rimozione per i titolari dei diritti.
- **Dati eventi**: integrazione con ticketing e database di setlist; strumenti per artisti e organizzatori verificati.
- **Partner**: link di affiliazione per biglietti, hotel, treni e merch.
