/**
 * QPC Text Fit — la proprietà CSS text-fit, emulata in JS per tutti i browser.
 *
 * Il valore si scrive in CSS con la stessa sintassi della proprietà vera, ma in
 * una variabile: i browser che non conoscono text-fit la scartano e da JS non si
 * legge più, una variabile invece arriva ovunque.
 *
 *   .titolo { display: block; --text-fit: grow; }
 *   .nota   { display: block; --text-fit: shrink 80%; white-space: nowrap; }
 *
 * Ogni elemento è una riga sola (uno span per riga): le varianti per-line e
 * per-line-all su testo che va a capo non sono emulate.
 */

/**
 * Adatta il testo alla larghezza della riga
 * @param {Object} [opts]
 * @param {string} [opts.selector='.qpc-text-fit > *'] - gli elementi da adattare (blocchi, non inline)
 * @param {boolean} [opts.native=true] - dove text-fit esiste, usa quello e non misura niente
 * @returns {{ fit: Function, native: boolean }} fit() riadatta tutto, se il testo cambia
 */
export function textFit({ selector = '.qpc-text-fit > *', native = true } = {}) {
  native = native && CSS.supports('text-fit', 'grow');

  const els = [];
  mos(selector, el => els.push(el));

  const range = document.createRange();
  const widths = new WeakMap(); // l'ultima larghezza vista: si riadatta solo se cambia

  // larghezza del solo testo: il Range misura i nodi, non il box dell'elemento
  const measure = el => {
    range.selectNodeContents(el);
    return range.getBoundingClientRect().width;
  };

  function fitOne(el) {
    const value = getComputedStyle(el).getPropertyValue('--text-fit').trim();

    if (native) {
      el.style.setProperty('text-fit', value || 'none');
      return;
    }

    el.style.fontSize = ''; // si riparte dalla grandezza del CSS, che può cambiare con la finestra
    const mode = (value.match(/grow|shrink/) || [])[0];
    if (!mode) return;

    const cs = getComputedStyle(el);
    const space = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const base = parseFloat(cs.fontSize);
    const pct = value.match(/([\d.]+)%/);
    const limit = pct ? pct[1] / 100 : null;

    // il testo non scala in modo perfettamente lineare (kerning, spaziature in px,
    // font con l'asse opsz che cambia forma con la grandezza): si rimisura
    // finché la riga non sta entro mezzo pixel, al massimo 4 volte
    let k = 1;
    for (let i = 0; i < 4; i++) {
      const width = measure(el);
      if (!width || (i && Math.abs(space - width) < .5)) break;
      k *= space / width;
      k = mode === 'grow' ? Math.max(1, k) : Math.min(1, k);
      if (limit) k = mode === 'grow' ? Math.min(k, Math.max(1, limit)) : Math.max(k, Math.min(1, limit));
      el.style.fontSize = base * k + 'px';
    }
  }

  const fit = () => els.forEach(fitOne);

  // a ogni cambio di larghezza (finestra, contenitore ridimensionato);
  // l'altezza cambia con il font-size e non deve far ripartire il calcolo
  const ro = new ResizeObserver(entries => entries.forEach(({ target, contentRect }) => {
    if (widths.get(target) === contentRect.width) return;
    widths.set(target, contentRect.width);
    fitOne(target);
  }));
  els.forEach(el => ro.observe(el));

  // i font web cambiano le larghezze: si rimisura quando sono arrivati
  document.fonts.ready.then(fit);

  return { fit, native };
}
