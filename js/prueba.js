import { svgLogo, svgMatasellos, cargarFotos, intro, entradas, esperarImg } from './comun.js';
import { correo } from './correo.js';

const celu = () => matchMedia('(max-width: 767px)').matches;
document.querySelectorAll('[data-logo]').forEach(el => el.innerHTML = svgLogo(el.dataset.logo));
document.querySelectorAll('.hero-ms').forEach(el => el.innerHTML = svgMatasellos({ ondas: el.dataset.ondas !== 'no' }));

/* HERO A: la estampilla, con las fotos que cambian */
const ha = document.querySelector('.ha');
let primera;
if (ha) {
  const FOTOS = celu()
    ? [['p-2', 'La entrada'], ['p-36', 'La pérgola'], ['p-44', 'La playa']]
    : [['ha-56', 'El hotel desde la playa'], ['ha-66', 'La terraza de Dandy'], ['ha-17', 'El atardecer en la arena']];
  const caja = ha.querySelector('.stamp__foto');
  const chip = ha.querySelector('.stamp__chip span');
  const num = ha.querySelector('.stamp__chip b');
  caja.innerHTML = FOTOS.map(([f, t], i) => `<img src="img/${f}.webp" alt="${t}" width="900" height="1125" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async">`).join('');
  const imgs = [...caja.querySelectorAll('img')];
  primera = imgs[0];
  imgs[0].classList.add('on'); chip.textContent = FOTOS[0][1];
  let i = 0;
  const ms = ha.querySelector('.matasellos');
  setInterval(() => {
    const prev = imgs[i]; i = (i + 1) % imgs.length;
    prev.classList.remove('on');
    imgs[i].classList.add('on');
    chip.style.opacity = 0;
    setTimeout(() => { chip.textContent = FOTOS[i][1]; num.textContent = 'N.º ' + (i + 1); chip.style.opacity = 1; }, 400);
    ms.classList.remove('re'); void ms.offsetWidth; ms.classList.add('re');
  }, 5500);
}

/* HERO B: el pliego, la de adelante va para atrás */
const hb = document.querySelector('.hb');
if (hb) {
  const FOTOS = celu() ? ['p-2', 'p-36', 'p-44'] : ['p-56', 'p-66', 'p-17'];
  const ss = [...hb.querySelectorAll('.sb')];
  ss.forEach((s, k) => { s.querySelector('img').src = `img/${FOTOS[k]}.webp`; });
  primera = ss[0].querySelector('img');
  const ms = hb.querySelector('.matasellos');
  setInterval(() => {
    ss.forEach(s => { const p = +s.dataset.pos; s.dataset.pos = p === 0 ? 2 : p === 2 ? 1 : 0; });
    ms.classList.remove('re'); void ms.offsetWidth; ms.classList.add('re');
  }, 5000);
}

cargarFotos();
intro(esperarImg(primera)).then(entradas);
const wow = document.querySelector('.correo');
if (wow) correo(wow);
