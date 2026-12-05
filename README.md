# QPC Text Fit

La proprietà CSS [`text-fit`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/text-fit) fa crescere o stringere il testo finché la riga non riempie esattamente il suo contenitore. È molto comoda, ma per ora c'è solo in Chrome ed Edge.
QPC Text Fit la emula in JavaScript, così funziona in tutti i browser: una utility leggera, 44 righe di codice, senza librerie. Dove `text-fit` esiste usa quella vera e non misura niente.

**Demo su CodePen:** https://codepen.io/qpcmos/pen/NPjJKwO

- **Stessa sintassi** della proprietà: `none`, `grow`, `shrink`, più il limite in percentuale (`grow 150%`, `shrink 80%`)
- **Il valore sta nel CSS**, in una variabile `--text-fit`, dentro le classi che si vogliono
- **Si riadatta da sola** quando cambia la larghezza (finestra o contenitore) e quando arrivano i font web

## Uso

```html
<p class="qpc-text-fit">
  <span class="qpc-text-fit__line qpc-text-fit__line--grow">Riempie la riga</span>
  <span class="qpc-text-fit__line qpc-text-fit__line--shrink">Una riga lunga che si stringe fino a starci</span>
</p>

<script>
  document.addEventListener('DOMContentLoaded', () => {
    QPC.textFit({ selector: '.qpc-text-fit__line' });
  });
</script>
```

```css
.qpc-text-fit__line { display: block; white-space: nowrap; }
.qpc-text-fit__line--grow { --text-fit: grow; }
.qpc-text-fit__line--shrink { --text-fit: shrink; }
.qpc-text-fit__line--grow-max { --text-fit: grow 150%; }   /* cresce, ma non oltre il 150% */
.qpc-text-fit__line--shrink-min { --text-fit: shrink 80%; } /* si stringe, ma non sotto l'80% */
```

Il valore va nella variabile `--text-fit` e non in `text-fit` perché i browser che non conoscono una proprietà la scartano, e da JS non si legge più; una variabile invece arriva ovunque. Quando `text-fit` sarà in tutti i browser basterà rinominare la variabile.

`DOMContentLoaded` serve perché lo script inline viene letto prima dello script dell'utility (in `dist/` è `defer`, su CodePen `script.js` sta in fondo): così la chiamata parte quando `QPC` esiste già.

### `QPC.textFit()`

| Opzione | Default | |
| --- | --- | --- |
| `selector` | `'.qpc-text-fit > *'` | gli elementi da adattare: devono essere blocchi, come per `text-fit` |
| `native` | `true` | dove `text-fit` esiste usa quella; con `false` emula sempre, utile per confrontare |

Restituisce `{ fit, native }`: `fit()` riadatta tutto (da chiamare se il testo cambia), `native` dice quale dei due motori sta lavorando.

## Come funziona

- **Misura del solo testo.** Per ogni elemento si toglie il `font-size` inline (si riparte da quello del CSS, che può cambiare con la finestra) e si misura la larghezza del testo con un `Range`: nessun clone, nessun elemento in più nel DOM.
- **Un fattore, come la proprietà vera.** Spazio disponibile diviso larghezza del testo; con `grow` non scende sotto 1, con `shrink` non sale sopra 1, e il limite in percentuale lo ferma. Il nuovo `font-size` è quello del CSS per il fattore.
- **Più misure, non una.** Il testo non scala in modo perfettamente lineare (kerning, spaziature in px, font con l'asse `opsz` che cambia forma con la grandezza, come Inter): si rimisura finché la riga non sta entro mezzo pixel, al massimo 4 volte.
- **ResizeObserver sulla larghezza.** Ogni elemento si riadatta quando cambia la sua larghezza; l'altezza, che cambia con il `font-size`, non fa ripartire il calcolo.
- **Font web.** Quando arrivano (`document.fonts.ready`) le larghezze cambiano, e si rimisura tutto.
- **Nativo dove c'è.** Con `CSS.supports('text-fit', 'grow')` il JS copia il valore di `--text-fit` nella proprietà vera e lascia fare al browser.

### Differenze dalla proprietà vera

- Ogni elemento è una riga sola: il caso tipico è uno span per riga, con `white-space: nowrap`. Le varianti `per-line` e `per-line-all` su testo che va a capo non sono emulate.
- `text-fit` non cambia il `font-size` calcolato, l'emulazione sì: chi legge `getComputedStyle().fontSize` vede la grandezza adattata.

Nella demo, in Chrome, nativo ed emulazione danno le stesse larghezze di riga con `grow` e `shrink`; con il limite in percentuale la differenza resta entro il 4%.

## Struttura

```
src/
  index.html       template unico della pagina
  js/app.js        entry: API window.QPC + helper mos() + initCode()
  js/modules/      text-fit.js (misura e adatta), info.js (icona info + modale con il link al repo)
  scss/style.scss  entry: @use di abstracts e components
  scss/abstracts/  _css-variables (colori), _reset (pagina)
  scss/components/ un parziale per blocco: _qpc-text-fit, _qpc-info
dist/              build del sito (generata, non nel repo)
codepen/           build per CodePen (generata, non nel repo)
```

## Comandi

```bash
npm install
npm run dev     # watch + BrowserSync su localhost:3000 (serve dist/)
npm run build   # dist/ (minificato) + codepen/ (leggibile)
```

## CodePen

`dist/` e `codepen/` non sono nel repo: si generano con `npm install && npm run build`.

`codepen/` contiene i tre file del pen, pronti per CodePen 2.0 o per essere copiati così come sono:

| File | Contenuto |
| --- | --- |
| `index.html` | documento completo: font, `style.css`, markup, chiamata all'API, `script.js` |
| `style.css` | CSS leggibile, compilato da `src/scss/style.scss` |
| `script.js` | JS leggibile, senza runtime di webpack |

## Licenza

Codice MIT. Font: Inter (SIL Open Font License), da Google Fonts.
