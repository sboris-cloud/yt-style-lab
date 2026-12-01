# Analisi critica: cento siti italiani guardati uno per uno

Questa analisi sostituisce come base di lavoro la prima ricerca (`riferimenti.md`), che si appoggiava a premi e classifiche senza aver visto i siti.

## Metodo

- **Cento siti reali scelti da me**, cinque in media per ognuna delle venti categorie delle proposte: piccoli studi di provincia, botteghe, catene, nomi noti. Non vengono da classifiche: li ho presi da quello che conosco e da ricerche che escludevano portali e aggregatori.
- **Aperti con Chromium il 1° dicembre 2026**, fotografati a 1440×900 e su telefono a 390×844, **senza accettare i cookie**: è quello che vede un visitatore nuovo.
- **89 analizzati.** Gli altri 11 non si sono caricati, oppure il dominio era in vendita o apparteneva a un'attività con lo stesso nome.
- **Misure automatiche.** Peso trasferito e numero di richieste: il peso è una stima per difetto, perché alcuni server non lo dichiarano. Poi presenza di orari, prezzi, prenotazione e telefono nel testo della home, slider, video, banner dei cookie visibile, piattaforma, caratteri.
- **Giudizio a occhio** sui provini, che sono in `provini/`. I dati grezzi sono in `siti-reali.csv`.

Limiti: è una fotografia di un giorno solo, a dicembre (fuori stagione per lidi e gelaterie, piena stagione di promozioni natalizie). Il banner dei cookie è riconosciuto con una regola semplice, quindi il dato vero è probabilmente più alto.

## In numeri

| | |
|---|---|
| Aprono con un banner dei cookie che copre la prima schermata | **65%** |
| Peso mediano della home | **2,5 MB**, 79 richieste |
| Oltre 5 MB | 20 siti; oltre 10 MB: 8 (il più pesante 28,9 MB, uno studio legale) |
| Sotto 500 KB | 8 siti |
| Usano uno slider | 49% |
| Usano un video | 21% |
| Dicono gli orari da qualche parte nella home | 31% |
| Mostrano almeno un prezzo | 25% |
| Hanno un telefono nella home | 80% |
| WordPress | 46% |
| Caratteri dei titoli più usati | Roboto, Inter, Poppins, Montserrat, Open Sans |

Molti siti mettono **un popup promozionale sopra il banner dei cookie**: panettone, Capodanno, Black Friday, newsletter, scelta del paese di spedizione. Succede a Masseria Moroseta, Il Pellicano, Uliassi, Osteria Francescana, Frantoio Franci, Frantoio Gaudenzi, Clinica Strada Ovest e I Fiori nella Rete. Sul telefono, in metà dei casi, la prima schermata non mostra niente dell'attività.

## Le cose fatte meglio

1. **Panificio Bonci, Roma.** Una pagina sola: "Siamo tornati", un'illustrazione ironica, poi QUANDO (orari) e DOVE (indirizzo) già nella prima schermata. 255 KB, nessun banner. È il sito di quartiere perfetto, e costa pochissimo.
2. **Il Re della Sfumatura, Roma.** Prezzi nella prima schermata (taglio 15 €, taglio e barba 20 €), "Aperto ora, su appuntamento", indirizzo, pulsante Prenota. La grafica (oro, corone, corsivo) non è il mio gusto, ma l'informazione è impeccabile.
3. **Barberia Macrì, Milano.** Orari, telefono e indirizzo in tre colonne sotto il titolo, prima di qualunque altra cosa.
4. **Bagno Vittoria, Tirrenia.** Il desktop è affollato, ma sul telefono c'è una barra fissa in basso con Chiama, WhatsApp e Indicazioni, e a dicembre il sito dice che la stagione è chiusa. Risponde alle domande vere.
5. **Niko Romito.** Solo testo: un indice come quello di un libro (semplicità, bellezza, arte, creatività), il menu delle sezioni a destra, 199 KB. È il più originale tra i ristoranti, e non ha una foto in prima pagina.
6. **Arianna Occhipinti.** Appunti a mano in rosso, timbri, vecchie mappe: si sente la persona dietro il vino. **Gravner**: la navigazione per mesi e la luna, perché lavorano seguendo le fasi lunari. Le due cantine più memorabili sono quelle che mostrano un modo di pensare, non un vigneto ripreso dal drone.
7. **Il Pellicano.** Usa come identità l'archivio fotografico degli anni Sessanta e un carattere da macchina da scrivere. Nessun concorrente lo può copiare.
8. **Sartoria Solito, Napoli.** In bianco e nero, le mani del sarto che tracciano il gesso sulla stoffa con il righello. È l'immagine giusta del mestiere, e la stessa idea della mia proposta per la sartoria, ma con una fotografia vera.
9. **Badiani, Firenze.** Un'illustrazione della città riconoscibile, colori pieni, 846 KB. È l'unica gelateria che non sembra un template.
10. **Antico Caffè San Marco, Trieste.** Il logo secessionista e la sala storica: Trieste in una schermata.
11. **Gran Ander e Quellenhof, Alto Adige.** Gran Ander mette in foto la famiglia, con "Ladin hospitality since 1968". Quellenhof ha nella prima schermata date, persone e due pulsanti, **Anfragen** e **Buchen**: richiesta di offerta e prenotazione diretta. È una convenzione locale che i clienti si aspettano.
12. **Studio Dentistico Farina, Bergamo.** Il resto è un template, ma ha due cose giuste: un pulsante rosso "Emergenze" nel menu e una fascia Contattaci, Chiamaci, indirizzo.
13. **AniCura e Clinica Veterinaria Gran Sasso.** "Emergenza" e "24 ore su 24" sono la prima cosa che si vede.
14. **BonelliErede.** Una sola domanda in alto, "Che cosa cerchi?", e una fotografia. Tra gli studi legali è l'unico che parte dal bisogno di chi arriva.
15. **Fiscozen.** Non è uno studio tradizionale, ma ha fissato il livello per la categoria: frase chiara, prezzi nel menu, consulenza gratuita, recensioni verificabili. Gli studi di commercialisti tradizionali visti sono lontani da questo.

## Gli errori che si ripetono

- **La prima schermata è del consenso, non dell'attività.** I siti di lusso sono i peggiori: due o tre livelli sovrapposti.
- **Il peso.** Foto e video non ottimizzati. Una gelateria pesa 20 MB, uno studio legale 29 MB, uno studio dentistico 15 MB. Su una connessione mobile media sono decine di secondi.
- **Slogan intercambiabili**, che potrebbero stare su qualunque sito: "Per un sorriso verso il futuro", "Teniamo in forma il tuo sorriso", "Sapori autentici, radici profonde", "Non un semplice taglio. Un rituale.", "Caffè d'eccellenza, ogni giorno", "One word, many meanings", "Una squadra di professionisti per una riabilitazione su misura per te!".
- **Immagini stock o di categoria.** Ragazze sorridenti tra la lavanda nei dentisti, il kinesio tape nei fisioterapisti, la pizza vista dall'alto nelle pizzerie.
- **Mancano le risposte pratiche.** Due siti su tre non dicono gli orari, tre su quattro nessun prezzo. **Nessuna gelateria** mostra i gusti di oggi in home. **Nessun ristorante** mostra il menu in home.
- **Studi legali.** Premi Legal500 in carosello, notizie, bilanci di sostenibilità, slogan astratti. Nessuno spiega cosa succede a chi diventa cliente.
- **L'e-commerce al posto del racconto.** Frantoi, torrefazioni e forni aprono su Shopify con sconti e confezioni regalo, anche quando avrebbero una storia più forte (la molitura, la tostatura, il forno).
- **Tipografia di default.** I caratteri più usati sono quelli predefiniti dei temi. Scegliere un carattere con carattere costa zero ed è raro.

## Giudizio per categoria

| Categoria | Siti visti | Il migliore, e perché | Il problema ricorrente |
|---|---|---|---|
| Lidi | Bagni Fiore, Bagno Umberto, Bagno Vittoria | Bagni Fiore per l'immagine (Paraggi, verde e rosso, "Un'ode alla dolce vita"); Bagno Vittoria per l'utilità | Nessun prezzo; prenotazione solo "chiamaci"; fuori stagione quasi nessuno lo dice |
| Dentisti | Studio Brusco e altri cinque studi di provincia | Farina per il pulsante Emergenze; Brusco per il carattere enorme, rovinato da un consenso a tutto schermo | Foto stock, banner, pesi enormi, nessun prezzo |
| Cantine | Occhipinti, Benanti, Terre Nere, Cornelissen, Gravner, Franchetti, Pietradolce | Occhipinti e Gravner | Foto da drone tutte uguali; verifica dell'età prima di tutto |
| Relais | Reschio, Moroseta, Borgo Santo Pietro, Palazzo Seneca, Casa Mon, Il Pellicano | Il Pellicano per l'archivio, Casa Mon sul telefono | Consenso più popup promozionale |
| Hotel di montagna | Forestis, Vigilius, Gran Ander, Quellenhof | Gran Ander (le persone), Forestis (le Dolomiti rosa al tramonto, la stessa idea della mia proposta) | Pesi da 8–10 MB |
| Frantoi | Muraglia, Franci, Roi, Gaudenzi | Roi per la fotografia dell'olio che cola | Tre livelli di popup; nessun dato sull'olio in home |
| Forni | Brisa, Longoni, Bonci, The Olly, Marchesi | Bonci | Brisa 12 MB, Marchesi 17 MB; orari quasi mai visibili |
| Torrefazioni | Ditta Artigianale, Milani, San Marco, Gardelli | San Marco per l'identità, Ditta Artigianale per il colore | Si apre sul negozio online, non sul caffè |
| Gelaterie | Badiani, Gracchi, Dondoli, Otaleg | Badiani | Nessuna mostra i gusti del giorno |
| Ristoranti | Uliassi, Lido 84, Romito, Francescana, Da Vittorio, Dal Pescatore | Romito | Popup natalizi, menu mai in home |
| Pizzerie | 50 Kalò, Berberè, Da Michele, Dry, Sorbillo, Pepe in Grani | Da Michele e 50 Kalò per le sedi chiare; Berberè per prenota e asporto nel menu | Nessuna spiega l'attesa; la pizza dall'alto è l'immagine di tutti |
| Sartorie | Rubinacci, Attolini, Solito | Solito; Rubinacci per la fodera mostrata dentro la giacca | Pochissime informazioni su tempi e prezzi |
| Fiorai | I Fiori nella Rete, Las Flores, Studio M, The Flower Pot | Studio M per la composizione editoriale | Popup, chat e banner insieme; nessuno parla di stagionalità in home |
| Ceramiche | Bitossi, Mutina | Mutina per la frase e lo scaffale dello studio | Il prodotto fotografato come in un catalogo |
| Barbieri | Colla, Macrì, Il Re della Sfumatura, The Barber House, Machete | Il Re della Sfumatura e Macrì | "Un rituale", oro e nero ovunque |
| Studi legali | BonelliErede, Chiomenti, Portolano Cavallo, Legance, Orsingher Ortu, LCA | BonelliErede | Premi e notizie al posto dei clienti; fino a 29 MB |
| Commercialisti | Fiscozen, Il Commercialista Online, Pirola Pennuto Zei | Fiscozen per chiarezza; Pirola per la griglia tipografica | Gli studi tradizionali non pubblicano prezzi |
| Fisioterapisti | Isokinetic, Physiomove, Fisioterapia Milano | Physiomove per i contatti fissi (telefono, WhatsApp, email) | Kinesio tape e frasi generiche; 8–9 MB |
| Architetti | Dimore, Giopato & Coombes, Park, Studiopepe, Peregalli | Peregalli (una fotografia, 702 KB) e Studiopepe | Siti quasi vuoti, difficili da usare sul telefono |
| Veterinari | AniCura, Gran Sasso, Strada Ovest, Saint Joseph, San Francesco | AniCura e Gran Sasso per l'emergenza in evidenza | Popup di campagne vaccinali sopra il consenso |

## Cosa ho cambiato nelle proposte

1. **Nessun banner dei cookie, per costruzione.** I caratteri ora sono ospitati sul sito stesso: nessuna richiesta a Google o ad altri. Non ci sono servizi di terzi, e le mappe sono un link. Finché non si aggiungono strumenti di tracciamento, il consenso non serve; ogni footer lo dice.
2. **Barra delle azioni fissa sul telefono** (Chiama, WhatsApp o Prenota, Indicazioni) dove si prenota a voce: lido, pizzeria, forno, barbiere, gelateria, fioreria, ristorante.
3. **Il sito sa che giorno è.** Il lido dice che la stagione è chiusa e da quando si prenota. L'hotel dice quando riapre. Il ristorante annuncia la cena di fine anno in una riga del menu, non in un popup.
4. **"Aperto ora" nella prima schermata** del barbiere e del forno, come Il Re della Sfumatura e Bonci.
5. **Hotel: Richiesta e Prenota**, con date e persone, come si aspetta chi va in Alto Adige.
6. **Fisioterapia: via il kinesio tape dall'immagine principale**, perché è il cliché della categoria. Al suo posto il grafico del recupero della forza dopo il crociato, con la soglia del 90% per tornare allo sport: è quello che uno studio serio misura davvero.
7. **Fotografia.** Dove ho disegnato, il brief ora chiede soprattutto persone vere: i titolari, le mani al lavoro. Nei siti visti è la differenza più forte (Gran Ander, 50 Kalò, Solito, Occhipinti).
8. **Confermate le scelte controcorrente:** menu del giorno in home, gusti di oggi, prezzi pubblicati, situazioni e costi nel sito legale, urgenze in cima nel veterinario. Nessun sito reale lo fa, ed è proprio dove i clienti trovano meno risposte.

## Verifica di sicurezza (1° dicembre 2026)

Controlli fatti dopo la raccolta, su richiesta:

- **Siti visitati.** I 100 domini e gli 8 link in uscita dell'indice sono stati verificati con Google Safe Browsing. 94 risultano "nessun contenuto pericoloso". Per 6 siti piccoli Google non ha dati sufficienti: nessuna segnalazione, ma neanche una conferma. Nessuno risulta segnalato come pericoloso. Gli 8 link in uscita sono tutti puliti.
- **Come sono stati visitati.** Browser headless in un container isolato e usa e getta, senza credenziali, senza accettare cookie, senza compilare moduli e senza scaricare file. Gli script dei siti sono girati solo dentro il browser, come in una normale visita. Non è rimasto nessun file scaricato.
- **File scaricati.** Solo i 113 caratteri WOFF2, presi esclusivamente dal servizio ufficiale `fonts.gstatic.com` (licenza OFL). Hanno tutti la firma `wOF2` corretta. Le immagini nella repo sono screenshot fatti da noi, verificate come immagini valide.
- **Antivirus.** ClamAV 1.5.4 con firme aggiornate (3,6 milioni) sulla repo e sulla cartella di lavoro: 1.003 file analizzati, 0 infetti.
- **Pagine pubblicate.** Nessuna risorsa esterna (script, fogli di stile, immagini, caratteri) e solo script interni scritti per questo progetto.
