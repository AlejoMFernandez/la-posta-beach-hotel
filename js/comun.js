import { CRAB, LOGO } from './logo.js';

const MESES = ['ENE','FEB','MAR','ABR','MAY','JUN','JUL','AGO','SEP','OCT','NOV','DIC'];
export const hoy = () => { const d = new Date(); return `${String(d.getDate()).padStart(2,'0')} ${MESES[d.getMonth()]} ${d.getFullYear()}`; };

export function svgLogo(cls = '') {
  return `<svg class="${cls}" viewBox="${LOGO.vb}" role="img" aria-label="La Posta Beach Hotel"><path fill="currentColor" fill-rule="evenodd" d="${LOGO.d}"/></svg>`;
}
export function svgCrab(cls = '') {
  return `<svg class="${cls}" viewBox="${CRAB.vb}" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${CRAB.d}"/></svg>`;
}

let n = 0;
export function svgMatasellos({ ondas = true, texto = 'LA POSTA DEL CANGREJO · LA BARRA · URUGUAY · ' } = {}) {
  const id = 'arco' + (++n);
  const w = ondas ? 300 : 140;
  const onda = y => `M146 ${y} q12 -9 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0`;
  return `<svg viewBox="0 0 ${w} 140" aria-hidden="true">
    <defs><path id="${id}" d="M70,70 m-47,0 a47,47 0 1,1 94,0 a47,47 0 1,1 -94,0"/></defs>
    <g fill="none" stroke="currentColor"><circle cx="70" cy="70" r="64" stroke-width="2.4"/><circle cx="70" cy="70" r="57" stroke-width="1"/></g>
    <text font-family="Mulish" font-weight="700" font-size="9.6" letter-spacing="1.4" fill="currentColor"><textPath href="#${id}" textLength="290">${texto}</textPath></text>
    <svg x="49" y="44" width="42" height="33" viewBox="${CRAB.vb}"><path fill="currentColor" fill-rule="evenodd" d="${CRAB.d}"/></svg>
    <text x="70" y="94" text-anchor="middle" font-family="Mulish" font-weight="700" font-size="10" letter-spacing="1.2" fill="currentColor" class="ms-fecha">${hoy()}</text>
    ${ondas ? `<g class="ondas" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">${[42,60,78,96].map(y => `<path d="${onda(y)}"/>`).join('')}</g>` : ''}
  </svg>`;
}

/* fotos con loader: nunca grises ni vacías */
export function cargarFotos(root = document) {
  root.querySelectorAll('.ft img').forEach(img => {
    const ok = () => { img.classList.add('ok'); img.closest('.ft')?.classList.add('cargo'); };
    if (img.complete && img.naturalWidth) ok(); else img.addEventListener('load', ok, { once: true });
  });
}

/* intro: el matasellos estampa y se abre al hero */
export function intro(espera) {
  const html = document.documentElement;
  const el = document.querySelector('.intro');
  if (!html.classList.contains('con-intro') || !el) { html.classList.add('listo'); return Promise.resolve(); }
  el.querySelector('.intro__sello').innerHTML = svgMatasellos();
  requestAnimationFrame(() => el.classList.add('go'));
  const celu = matchMedia('(max-width: 767px)').matches;
  const min = new Promise(r => setTimeout(r, celu ? 1000 : 1500));
  const max = new Promise(r => setTimeout(r, 2600));
  return Promise.race([Promise.all([min, document.fonts.ready, espera || Promise.resolve()]), max]).then(() => {
    el.classList.add('fuera');
    html.classList.remove('con-intro');
    html.classList.add('listo');
    setTimeout(() => el.remove(), 800);
  });
}

export function entradas() {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); }
  }), { threshold: .18 });
  document.querySelectorAll('[data-rv]').forEach(x => io.observe(x));
}

export const esperarImg = img => new Promise(r => { if (!img || (img.complete && img.naturalWidth)) r(); else { img.addEventListener('load', r, { once: true }); img.addEventListener('error', r, { once: true }); } });
