import { svgLogo, svgMatasellos, svgCrab, cargarFotos, entradas, esperarImg } from './comun.js';
import { correo } from './correo.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const H = document.documentElement;
const celu = () => matchMedia('(max-width: 767px)').matches;

$$('[data-logo]').forEach(el => el.innerHTML = svgLogo(el.dataset.logo));
$$('.hero-ms').forEach(el => el.innerHTML = svgMatasellos({ ondas: el.dataset.ondas !== 'no' }));

/* ---------- HERO: el pliego, la de adelante va para atrás ---------- */
const hb = $('.hb');
let primera = null;
if (hb) {
  const FOTOS = celu() ? ['p-2', 'p-36', 'p-44'] : ['p-56', 'p-66', 'p-17'];
  const ss = $$('.sb', hb);
  ss.forEach((s, k) => { s.querySelector('img').src = `img/${FOTOS[k]}.webp`; });
  primera = ss[0].querySelector('img');
  const ms = $('.matasellos', hb);
  const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!calma) setInterval(() => {
    if (document.hidden) return;
    ss.forEach(s => { const p = +s.dataset.pos; s.dataset.pos = p === 0 ? 2 : p === 2 ? 1 : 0; });
    ms.classList.remove('re'); void ms.offsetWidth; ms.classList.add('re');
  }, 5000);
}

cargarFotos();
/* intro: el logo se arma grande en el centro, sube, la estampilla del frente se pega, cae el matasellos y se abre el pliego */
(async () => {
  const fin = () => { H.classList.remove('con-intro', 'i0', 'i1', 'i2', 'i3'); H.classList.add('listo'); entradas(); };
  if (!H.classList.contains('con-intro')) { H.classList.add('listo'); entradas(); return; }
  const r = celu() ? .8 : 1;
  const espera = (ms) => new Promise(ok => setTimeout(ok, ms * r));
  await Promise.race([document.fonts.ready, new Promise(ok => setTimeout(ok, 900))]);
  await espera(60);
  H.classList.replace('i0', 'i1');            // se arma el logo
  await Promise.all([espera(950), Promise.race([esperarImg(primera), new Promise(ok => setTimeout(ok, 1400))])]);
  H.classList.replace('i1', 'i2');            // el logo sube y se pega la estampilla
  await espera(760);
  H.classList.replace('i2', 'i3');            // matasellos
  await espera(560);
  fin();                                      // se abre el pliego
})();
const wow = $('.correo');
if (wow) correo(wow);

/* ---------- fotos de las tarjetas: se piden cuando la tarjeta se acerca; loader hasta que carga cada una ---------- */
const ponerSrc = (img) => {
  if (!img.dataset.src) return;
  const ok = () => { img.classList.add('ok'); img.parentElement.classList.add('cargo'); };
  img.addEventListener('load', ok, { once: true });
  img.src = img.dataset.src; img.removeAttribute('data-src');
};
const cargarCar = (car, todas) => $$('img[data-src]', car).slice(0, todas ? 99 : 2).forEach(ponerSrc);
const ioCar = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { cargarCar(e.target, false); ioCar.unobserve(e.target); } }), { rootMargin: '200px 0px' });
$$('[data-car]').forEach(car => {
  ioCar.observe(car);
  const todas = () => cargarCar(car, true);
  car.addEventListener('pointerenter', todas, { once: true });
  car.addEventListener('touchstart', todas, { once: true, passive: true });
  $('[data-pista]', car).addEventListener('scroll', todas, { once: true, passive: true });
});

/* ---------- arrastre con mouse en pistas con scroll-snap (con el dedo ya es nativo) ---------- */
const finoMouse = matchMedia('(hover:hover) and (pointer:fine)').matches;
const indice = (pista) => Math.round(pista.scrollLeft / Math.max(1, pista.clientWidth));
function arrastre(pista, cont) {
  if (!finoMouse) return;
  let id = null, x0 = 0, s0 = 0, mov = false, ultX = 0, ultT = 0, vel = 0;
  pista.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    id = e.pointerId; x0 = ultX = e.clientX; ultT = performance.now(); s0 = pista.scrollLeft; mov = false; vel = 0;
  });
  addEventListener('pointermove', (e) => {
    if (id === null || e.pointerId !== id) return;
    const dx = e.clientX - x0;
    if (!mov && Math.abs(dx) > 5) { mov = true; cont.classList.add('arrastra'); }
    if (mov) {
      e.preventDefault(); pista.scrollLeft = s0 - dx;
      const t = performance.now(); vel = (e.clientX - ultX) / Math.max(1, t - ultT); ultX = e.clientX; ultT = t;
    }
  });
  addEventListener('pointerup', (e) => {
    if (id === null || e.pointerId !== id) return; id = null;
    if (!mov) return;
    const w = pista.clientWidth, dx = e.clientX - x0;
    let i = Math.round(s0 / w);
    if (dx < -40 || vel < -.4) i++; else if (dx > 40 || vel > .4) i--;
    i = Math.max(0, Math.min(i, pista.children.length - 1));
    const izq = pista.scrollLeft;
    cont.classList.remove('arrastra');
    pista.scrollLeft = izq; pista.scrollTo({ left: i * w, behavior: 'smooth' });
    setTimeout(() => { mov = false; }, 0);
  });
  pista.addEventListener('click', (e) => { if (mov) { e.preventDefault(); e.stopPropagation(); } }, true);
  pista.addEventListener('dragstart', (e) => e.preventDefault());
}

/* ---------- diálogos ---------- */
let scrollY0 = 0;
const abrir = (d) => {
  if (d.open) return;
  scrollY0 = scrollY;
  d.showModal(); H.classList.add('dialogo');
};
$$('dialog').forEach(d => {
  d.addEventListener('close', () => { if (!$$('dialog').some(x => x.open)) { H.classList.remove('dialogo'); } actualizarFijo(); });
  d.addEventListener('click', (e) => {
    if (e.target.closest('[data-cerrar-dialogo]')) { d.close(); return; }
    if (e.target === d) {
      const r = d.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
    }
  });
});

/* ---------- visor de fotos ---------- */
const visor = $('#visor');
const vPista = $('[data-visor-pista]', visor), vTit = $('[data-visor-tit]', visor), vN = $('[data-visor-n]', visor);
let vTotal = 0, vHab = null;
function verFotos(fotos, i, titulo, hab) {
  vTotal = fotos.length; vTit.textContent = titulo; vHab = hab;
  vPista.innerHTML = fotos.map((f, k) => `<figure><img src="${f.grande}" alt="${f.alt}" width="${f.w}" height="${f.h}" ${Math.abs(k - i) > 1 ? 'loading="lazy"' : ''} decoding="async" draggable="false"></figure>`).join('');
  abrir(visor);
  vPista.style.scrollBehavior = 'auto';
  requestAnimationFrame(() => { vPista.scrollLeft = i * vPista.clientWidth; vPista.style.scrollBehavior = ''; marcarVisor(); vPista.focus({ preventScroll: true }); });
}
function marcarVisor() {
  const i = indice(vPista); vN.textContent = `${i + 1} / ${vTotal}`;
  $('[data-visor-paso="-1"]', visor).disabled = i <= 0;
  $('[data-visor-paso="1"]', visor).disabled = i >= vTotal - 1;
}
vPista.addEventListener('scroll', () => requestAnimationFrame(marcarVisor), { passive: true });
$$('[data-visor-paso]', visor).forEach(b => b.addEventListener('click', () => {
  vPista.scrollTo({ left: (indice(vPista) + Number(b.dataset.visorPaso)) * vPista.clientWidth, behavior: 'smooth' });
}));
visor.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    vPista.scrollTo({ left: (indice(vPista) + (e.key === 'ArrowRight' ? 1 : -1)) * vPista.clientWidth, behavior: 'smooth' });
  }
});
arrastre(vPista, visor);
$('[data-visor-fechas]', visor).addEventListener('click', () => { visor.close(); abrirFechas(vHab); });

/* ---------- habitaciones: carrusel tipo Booking ---------- */
const VISOR_HAB = {};
$$('[data-car]').forEach(car => {
  const pista = $('[data-pista]', car), total = Number(car.dataset.total);
  const dots = $$('.car__dots i', car), num = $('[data-i]', car);
  const fl = $$('.car__fl', car);
  const hab = car.closest('.hab').dataset.hab;
  const marcar = () => {
    const i = Math.min(total - 1, indice(pista));
    num.textContent = i + 1;
    dots.forEach((d, k) => d.classList.toggle('on', k === i));
    fl[0].disabled = i <= 0; fl[1].disabled = i >= total - 1;
  };
  pista.addEventListener('scroll', () => requestAnimationFrame(marcar), { passive: true });
  fl.forEach(b => b.addEventListener('click', (e) => {
    e.stopPropagation();
    pista.scrollTo({ left: (indice(pista) + Number(b.dataset.paso)) * pista.clientWidth, behavior: 'smooth' });
  }));
  pista.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); pista.scrollTo({ left: (indice(pista) + (e.key === 'ArrowRight' ? 1 : -1)) * pista.clientWidth, behavior: 'smooth' }); }
    if (e.key === 'Enter') abrirVisorHab(indice(pista));
  });
  arrastre(pista, car);
  const fotos = $$('img', pista).map(im => ({ grande: (im.getAttribute('src') || im.dataset.src).replace('-800.webp', '-1400.webp'), alt: im.alt, w: im.width, h: im.height }));
  const abrirVisorHab = (i) => verFotos(fotos, i, car.dataset.nombre, hab);
  VISOR_HAB[hab] = abrirVisorHab;
  pista.addEventListener('click', () => abrirVisorHab(indice(pista)));
  $$('[data-grande]', car.closest('.hab')).forEach(b => b.addEventListener('click', () => abrirVisorHab(0)));
  marcar();
});

/* filtro: atenúa las que no van (nada se mueve) */
$$('[data-filtro]').forEach(b => b.addEventListener('click', () => {
  $$('[data-filtro]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  const f = b.dataset.filtro;
  $$('.hab').forEach(h => h.classList.toggle('fuera', !!f && !h.dataset.tags.split(' ').includes(f)));
  // en el celu las habitaciones van en fila: se desliza hasta la primera que coincide
  const fila = $('.habs__grilla');
  if (fila && fila.scrollWidth > fila.clientWidth + 4) {
    const primera = $$('.hab', fila).find(h => !h.classList.contains('fuera'));
    if (primera) fila.scrollTo({ left: primera.offsetLeft - $$('.hab', fila)[0].offsetLeft, behavior: 'smooth' });
  }
}));

/* ---------- fechas: tocás llegada y salida, sale la cuenta y el WhatsApp ---------- */
const HABS = window.HABS;
const WA = '59892001179';
const MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const DS = ['dom','lun','mar','mié','jue','vie','sáb'];
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const deIso = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const masDias = (s, n) => { const d = deIso(s); d.setDate(d.getDate() + n); return iso(d); };
const hoy = iso(new Date());
const dinero = n => 'US$ ' + n.toLocaleString('es-UY');
const fCorta = f => { const d = deIso(f); return `${DS[d.getDay()]} ${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}`; };

// ocupación de ejemplo (temporada 2026-27), fija por habitación
const OCC = {
  master:   [['12-04','12-07'],['12-19','12-23'],['12-28','01-05'],['01-14','01-18'],['01-30','02-06'],['02-20','02-24']],
  deluxe:   [['12-06','12-09'],['12-24','01-03'],['01-09','01-12'],['01-22','01-29'],['02-12','02-16']],
  junior:   [['12-11','12-14'],['12-26','01-02'],['01-16','01-21'],['02-05','02-09']],
  superior: [['12-05','12-08'],['12-18','12-21'],['12-29','01-06'],['01-11','01-15'],['01-27','02-02'],['02-14','02-17']],
  doblesup: [['12-12','12-15'],['12-23','12-27'],['12-30','01-04'],['01-19','01-24'],['02-08','02-13']],
  doblemat: [['12-09','12-12'],['12-20','12-26'],['12-31','01-07'],['01-17','01-20'],['02-02','02-07']],
};
const ocupadas = {};
Object.entries(OCC).forEach(([k, rs]) => {
  const s = new Set();
  rs.forEach(([a, b]) => {
    const ya = a.startsWith('12') ? 2026 : 2027, yb = b.startsWith('12') ? 2026 : 2027;
    for (let f = `${ya}-${a}`; f < `${yb}-${b}`; f = masDias(f, 1)) s.add(f);
  });
  ocupadas[k] = s;
});

const dlg = $('#fechas');
const grilla = $('[data-grilla]', dlg), titulo = $('[data-mes-titulo]', dlg);
const guia = $('[data-guia]', dlg), num = $('[data-num]', dlg), paso = $('[data-paso]', dlg), sub = $('[data-sub]', dlg);
const cuenta = $('[data-cuenta]', dlg);
$('.cuenta__ms', dlg).innerHTML = svgMatasellos();
const MES_MIN = hoy.slice(0, 7) < '2026-12' ? '2026-12' : hoy.slice(0, 7), MES_MAX = '2027-03';
const st = { hab: 'doblemat', mes: MES_MIN, ini: null, sal: null, vista: null };

function pintar() {
  const [y, m] = st.mes.split('-').map(Number);
  titulo.textContent = `${MESES[m - 1]} ${y}`;
  $('[data-mes="-1"]', dlg).disabled = st.mes <= MES_MIN;
  $('[data-mes="1"]', dlg).disabled = st.mes >= MES_MAX;
  const primero = new Date(y, m - 1, 1), dias = new Date(y, m, 0).getDate();
  const off = (primero.getDay() + 6) % 7;
  const occ = ocupadas[st.hab], P = HABS[st.hab].precio;
  let html = '';
  for (let k = 0; k < off; k++) html += '<span class="dia vacio"></span>';
  for (let d = 1; d <= dias; d++) {
    const f = `${y}-${pad(m)}-${pad(d)}`;
    const c = ['dia'];
    if (f < hoy) c.push('pasado'); else if (occ.has(f)) c.push('occ');
    const hasta = st.sal || st.vista;
    if (st.ini && f >= st.ini && (hasta ? f < hasta : f === st.ini)) c.push('sel');
    if (f === st.ini) c.push('ini');
    if (hasta && f === hasta) c.push('fin');
    const etiqueta = f === st.ini ? 'llega' : (hasta && f === hasta ? 'se va' : (f < hoy || occ.has(f) ? '' : P));
    html += `<span class="${c.join(' ')}" data-f="${f}" role="button" tabindex="${c.includes('pasado') || c.includes('occ') ? -1 : 0}" aria-label="${fCorta(f)}${occ.has(f) ? ', ocupada' : ''}"><b>${d}</b><small>${etiqueta}</small></span>`;
  }
  for (let k = off + dias; k < 42; k++) html += '<span class="dia vacio"></span>';
  grilla.innerHTML = html;
}
const valido = f => f && f >= hoy && !ocupadas[st.hab].has(f);
const libres = (a, b) => { for (let f = a; f < b; f = masDias(f, 1)) if (!valido(f)) return false; return true; };
const noches = (a, b) => Math.round((deIso(b) - deIso(a)) / 864e5);
const PASOS = { 1: ['1', 'Tocá el día que llegás', 'Después, el día que te vas'], 2: ['2', 'Ahora, el día que te vas', 'La noche de la salida no se cuenta'] };
const decir = (p, aviso) => {
  const [n, t, s] = typeof p === 'number' ? PASOS[p] : ['!', p, aviso];
  num.textContent = n; paso.textContent = t; sub.textContent = s;
  guia.classList.toggle('aviso', typeof p !== 'number');
  if (typeof p !== 'number') { paso.style.animation = 'none'; void paso.offsetWidth; paso.style.animation = ''; }
};
function mostrarCuenta() {
  const h = HABS[st.hab], n = noches(st.ini, st.sal), total = n * h.precio;
  $('[data-c-hab]', dlg).textContent = h.nombre;
  $('[data-c-fechas]', dlg).textContent = `${fCorta(st.ini)} → ${fCorta(st.sal)} · ${n} ${n === 1 ? 'noche' : 'noches'}`;
  $('[data-c-total]', dlg).textContent = dinero(total);
  $('[data-c-noche]', dlg).textContent = `${dinero(h.precio)} la noche · desayuno y servicio de playa incluidos`;
  const txt = `¡Hola La Posta! Quería reservar la ${h.nombre} del ${fCorta(st.ini)} al ${fCorta(st.sal)} (${n} ${n === 1 ? 'noche' : 'noches'}, 2 personas). ¿Está disponible?`;
  $('[data-c-wa]', dlg).href = `https://wa.me/${WA}?text=${encodeURIComponent(txt)}`;
  guia.hidden = true; cuenta.hidden = false;
  if (celu()) requestAnimationFrame(() => cuenta.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
}
function reiniciar() { st.ini = st.sal = st.vista = null; cuenta.hidden = true; guia.hidden = false; decir(1); pintar(); }

function tocar(f) {
  if (!st.ini || st.sal) {
    if (!valido(f)) { decir('Esa noche ya está tomada', 'Elegí otro día de llegada'); return; }
    st.ini = f; st.sal = null; st.vista = null; cuenta.hidden = true; guia.hidden = false; decir(2); pintar(); return;
  }
  if (f <= st.ini) { if (valido(f)) { st.ini = f; st.vista = null; decir(2); pintar(); } return; }
  if (!libres(st.ini, f)) {
    if (valido(f)) { st.ini = f; st.vista = null; pintar(); decir('Había noches ocupadas', `Nueva llegada: ${fCorta(f)}. Tocá tu salida`); }
    else decir('Hay noches ocupadas en el medio', 'Elegí una salida antes de las rayadas');
    return;
  }
  st.sal = f; st.vista = null; pintar(); mostrarCuenta();
}
grilla.addEventListener('click', (e) => {
  const el = e.target.closest('.dia[data-f]'); if (!el) return;
  tocar(el.dataset.f);
});
grilla.addEventListener('keydown', (e) => {
  const el = e.target.closest('.dia[data-f]'); if (!el) return;
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tocar(el.dataset.f); }
});
if (matchMedia('(hover:hover)').matches) {
  grilla.addEventListener('pointerover', (e) => {
    if (!st.ini || st.sal) return;
    const el = e.target.closest('.dia[data-f]'); if (!el) return;
    const f = el.dataset.f;
    const v = f > st.ini && libres(st.ini, f) ? f : null;
    if (v !== st.vista) { st.vista = v; pintar(); }
  });
  grilla.addEventListener('pointerleave', () => { if (st.vista) { st.vista = null; pintar(); } });
}
$$('[data-mes]', dlg).forEach(b => b.addEventListener('click', () => {
  const [y, m] = st.mes.split('-').map(Number); const d = new Date(y, m - 1 + Number(b.dataset.mes), 1);
  st.mes = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; pintar();
}));
function elegirHab(k) {
  st.hab = k;
  $$('.fh', dlg).forEach(x => x.setAttribute('aria-checked', String(x.dataset.hab === k)));
  reiniciar();
}
$$('.fh', dlg).forEach(b => b.addEventListener('click', () => { if (b.dataset.hab !== st.hab) elegirHab(b.dataset.hab); }));
$('[data-otra]', dlg).addEventListener('click', reiniciar);
$('[data-ver-hab]', dlg).addEventListener('click', () => { const k = st.hab; dlg.close(); VISOR_HAB[k]?.(0); });

function abrirFechas(k) {
  elegirHab(k && HABS[k] ? k : st.hab);
  abrir(dlg); dlg.scrollTop = 0;
  requestAnimationFrame(() => $(`.fh[data-hab="${st.hab}"]`, dlg)?.scrollIntoView({ inline: 'center', block: 'nearest' }));
  actualizarFijo();
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-fechas]'); if (!b) return;
  abrirFechas(b.dataset.fechas);
});

/* ---------- botón fijo Reservar: aparece pasado el hero, se esconde en las habitaciones ---------- */
const fijo = $('.fijo');
const vis = { hero: true, habs: false, pie: false };
function actualizarFijo() { fijo.classList.toggle('ve', !vis.hero && !vis.pie && !tapaWow() && !$$('dialog').some(d => d.open)); }
const ioF = new IntersectionObserver(es => es.forEach(e => { vis[e.target.dataset.zona] = e.isIntersecting; }) || actualizarFijo(), { threshold: [0, .15] });
const zona = (el, z) => { if (el) { el.dataset.zona = z; ioF.observe(el); } };
zona(hb, 'hero'); zona($('.habs__grilla'), 'habs'); zona($('.pie'), 'pie');
// sobre los botones del WOW se esconde solo si quedarían tapados (franja de abajo de la pantalla)
const zonasTapables = () => $$(innerWidth >= 768 ? '.correo__acc, .hab, .filtro, .pliego, .postal, .mos, .galeria__todas, .mapa, .llegar__acc' : '.correo__acc, .hab__acc, .filtro, .pliego, .postal, .galeria__lugares, .galeria__todas, .llegar__acc');
function tapaWow() {
  const fr = fijo.getBoundingClientRect(), x0 = innerWidth / 2 - 140, x1 = innerWidth / 2 + 140, dentro = innerWidth < 768;
  return zonasTapables().some(a => { const r = a.getBoundingClientRect(); const enX = dentro ? (r.right > x0 && r.left < x1) : (r.right > innerWidth - 260); return enX && r.top < innerHeight - 4 && r.bottom > innerHeight - 120; });
}
let rafF = 0; addEventListener('scroll', () => { if (!rafF) rafF = requestAnimationFrame(() => { rafF = 0; actualizarFijo(); }); }, { passive: true });
new IntersectionObserver(() => actualizarFijo()).observe(document.body);

/* celu: las habitaciones en fila, puntitos abajo */
const fila = $('.habs__grilla'), pasos = $$('.habs__pasos i');
if (fila && pasos.length) fila.addEventListener('scroll', () => requestAnimationFrame(() => {
  const w = ($('.hab', fila)?.offsetWidth || 1) + 14;
  const i = Math.min(pasos.length - 1, Math.round(fila.scrollLeft / w));
  pasos.forEach((p, k) => p.classList.toggle('on', k === i));
}), { passive: true });


/* ---------- galería de la casa, por lugar ---------- */
const GAL = window.GAL || {};
const NOMBRES = { playa: 'La playa', dandy: 'Deck y Dandy', casa: 'La casa', desayuno: 'Desayuno', atardecer: 'Atardeceres' };
const mos = $('[data-mos]'), todas = $('[data-gal-todas]');
let lugar = 'playa';
const fotosLugar = (k) => (GAL[k] || []).map(([w, h], i) => ({ chica: `img/g/${k}-${String(i + 1).padStart(2, '0')}-700.webp`, grande: `img/g/${k}-${String(i + 1).padStart(2, '0')}-1600.webp`, alt: `${NOMBRES[k]}, foto ${i + 1}`, w, h }));
function pintarGaleria(k, animar) {
  const fs = fotosLugar(k);
  const poner = () => {
    mos.innerHTML = fs.map((f, i) => `<figure data-i="${i}"><img src="${f.chica}" alt="${f.alt}" width="${f.w}" height="${f.h}" loading="lazy" decoding="async" draggable="false">${i === 4 && fs.length > 5 ? `<span class="mas">+${fs.length - 5}</span>` : ''}</figure>`).join('');
    $$('img', mos).forEach(img => { const ok = () => { img.classList.add('ok'); img.parentElement.classList.add('cargo'); }; if (img.complete && img.naturalWidth) ok(); else img.addEventListener('load', ok, { once: true }); });
    todas.textContent = `Ver las ${fs.length} fotos de ${NOMBRES[k].toLowerCase()}`;
    mos.scrollLeft = 0;
    mos.classList.remove('cambia');
  };
  if (animar) { mos.classList.add('cambia'); setTimeout(poner, 230); } else poner();
}
if (mos) {
  pintarGaleria(lugar, false);
  $$('[data-lugar]').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.lugar === lugar) return;
    lugar = b.dataset.lugar;
    $$('[data-lugar]').forEach(x => x.setAttribute('aria-selected', String(x === b)));
    pintarGaleria(lugar, true);
  }));
  mos.addEventListener('click', (e) => { const f = e.target.closest('figure'); if (f) verFotos(fotosLugar(lugar), Number(f.dataset.i), NOMBRES[lugar], null); });
  todas.addEventListener('click', () => verFotos(fotosLugar(lugar), 0, NOMBRES[lugar], null));
  arrastre(mos, mos);
}

/* ---------- cómo llegar: mapa con el pin de La Posta, anclado al hotel ---------- */
const mapa = $('[data-mapa]');
if (mapa) {
  const P = [-34.915853, -54.857928];
  const cargar = () => new Promise((ok, mal) => {
    if (window.L) return ok();
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'; document.head.appendChild(l);
    const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'; s.onload = ok; s.onerror = mal; document.head.appendChild(s);
  });
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return; o.disconnect();
    cargar().then(() => {
      const L = window.L;
      const m = L.map($('[data-lienzo]', mapa), { center: [-34.9150, -54.8565], zoom: 15, scrollWheelZoom: false, dragging: !L.Browser.mobile, tap: false, zoomControl: true, attributionControl: true });
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(m);
      const icono = L.divIcon({ className: '', html: `<div class="pin"><span class="pin__onda"></span><span class="pin__pata"></span><span class="pin__placa perf">${svgCrab()}</span></div>`, iconSize: [64, 84], iconAnchor: [32, 84] });
      L.marker(P, { icon: icono, title: 'La Posta Beach Hotel', keyboard: false }).addTo(m);
    }).catch(() => { mapa.innerHTML = '<a class="link" style="position:absolute;inset:0;display:grid;place-items:center" href="https://www.google.com/maps/search/?api=1&query=-34.915853%2C-54.857928" target="_blank" rel="noopener">Ver el mapa en Google Maps</a>'; });
  }, { rootMargin: '400px 0px' }).observe(mapa);
}
