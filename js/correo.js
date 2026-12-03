import { svgMatasellos, svgCrab } from './comun.js';

/* El correo de La Posta: pegás una estampilla y la postal cuenta ese momento */
const MOMENTOS = [
  { id: 'desayuno', foto: 'w-desayuno', corto: 'Desayuno', titulo: 'Desayuno con vista al mar',
    msj: 'Medialunas de panadería artesanal, pan de masa madre y frutas frescas, mirando el mar. Viene incluido.' },
  { id: 'playa', foto: 'w-playa', corto: 'Playa', titulo: 'Servicio de playa',
    msj: 'Reposera, sombrilla y la toalla a rayas esperándote en la arena, a pasos del cuarto. Incluido.' },
  { id: 'dandy', foto: 'w-dandy', corto: 'Dandy', titulo: 'Almuerzo en Dandy Beach',
    msj: 'Nuestro restaurante de playa: almorzás frente al mar sin moverte del hotel.' },
  { id: 'snack', foto: 'w-snack', corto: 'Snack', titulo: 'Snack con beach service',
    msj: 'Una limonada fresca o algo para picar, y te lo llevan hasta la reposera.' },
  { id: 'atardecer', foto: 'w-atardecer', corto: 'Atardecer', titulo: 'Estos atardeceres te esperan',
    msj: 'El sol baja detrás de Punta del Este y el deck se pone naranja. Un trago y listo el día.' },
  { id: 'casa', foto: 'w-biblio', corto: 'La casa', titulo: 'Un escondite en La Barra',
    msj: 'La biblioteca y los rincones de la casa: un escondite único en La Posta del Cangrejo.' },
];

export function correo(raiz, { onReservar } = {}) {
  const postal = raiz.querySelector('.postal');
  const pliego = raiz.querySelector('.pliego');
  const box = raiz.querySelector('.postal__sellobox');
  const pegada = box.querySelector('.pegada');
  const ms = postal.querySelector('.postal__dorso .matasellos');
  const frente = postal.querySelector('.postal__frente .ft');
  const titulo = postal.querySelector('.postal__titulo');
  const msj = postal.querySelector('.postal__msj');
  const mandar = raiz.querySelector('[data-mandar]');
  raiz.querySelector('.saludos').insertAdjacentHTML('afterbegin', svgCrab());
  ms.innerHTML = svgMatasellos({ ondas: true });

  pliego.innerHTML = MOMENTOS.map((m, i) => `
    <button class="sello" data-i="${i}" aria-label="Pegar la estampilla ${m.titulo}">
      <div class="perf"><div class="perf-y"><div class="stamp__in"><img src="img/${m.foto}-t.webp" alt="" width="260" height="325" draggable="false" loading="lazy" decoding="async"></div></div></div>
      <span>${m.corto}</span>
    </button>`).join('');
  const precargar = () => MOMENTOS.forEach(m => { const im = new Image(); im.src = `img/${m.foto}.webp`; });
  new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); precargar(); } }, { rootMargin: '400px' }).observe(raiz);

  let actual = -1;
  const ponerTexto = (m) => {
    [titulo, msj].forEach(el => el.classList.add('out'));
    setTimeout(() => {
      titulo.textContent = m.titulo;
      msj.textContent = m.msj;
      [titulo, msj].forEach(el => el.classList.remove('out'));
    }, 260);
  };

  function pegar(i, desde) {
    if (i === actual) { ms.classList.remove('on'); void ms.offsetWidth; ms.classList.add('on'); return; }
    const m = MOMENTOS[i];
    const destino = box.getBoundingClientRect();
    // vuela la estampilla hasta el recuadro
    const f = fantasma(m, desde);
    requestAnimationFrame(() => {
      const r = f.getBoundingClientRect();
      const dx = destino.left + destino.width / 2 - (r.left + r.width / 2);
      const dy = destino.top + destino.height / 2 - (r.top + r.height / 2);
      const sc = destino.width / r.width;
      f.style.transition = 'transform .5s cubic-bezier(.3,1.1,.5,1)';
      f.style.transform = `translate(${dx}px,${dy}px) scale(${sc}) rotate(3deg)`;
    });
    setTimeout(() => {
      f.remove();
      pegada.innerHTML = `<div class="perf" style="position:absolute;inset:0;background:var(--postal)"><div class="perf-y"><div class="stamp__in"><img src="img/${m.foto}-t.webp" alt=""></div></div></div>`;
      pegada.classList.remove('on'); void pegada.offsetWidth; pegada.classList.add('on');
      ms.classList.remove('on'); void ms.offsetWidth; ms.classList.add('on');
      // el frente de la postal
      const img = new Image();
      img.alt = m.titulo; img.decoding = 'async';
      img.onload = () => { frente.querySelectorAll('img').forEach(x => x.remove()); frente.append(img); requestAnimationFrame(() => img.classList.add('ok')); frente.classList.add('cargo'); };
      frente.classList.remove('cargo');
      img.src = `img/${m.foto}.webp`;
      postal.classList.add('con');
      ponerTexto(m);
      pliego.querySelectorAll('.sello').forEach(s => s.classList.toggle('usado', +s.dataset.i === i));
      if (mandar) {
        const t = `Mirá esta postal de La Posta Beach Hotel (La Barra): ${m.titulo}. ${location.href.split('#')[0]}`;
        mandar.href = 'https://wa.me/?text=' + encodeURIComponent(t);
      }
    }, 520);
    actual = i;
  }

  function fantasma(m, rect) {
    const f = document.createElement('div');
    f.className = 'fantasma perf';
    f.innerHTML = `<div class="perf-y"><div class="stamp__in"><img src="img/${m.foto}-t.webp" alt=""></div></div>`;
    f.style.left = rect.left + 'px'; f.style.top = rect.top + 'px'; f.style.width = rect.width + 'px';
    document.body.append(f);
    return f;
  }

  /* arrastrar (dedo y mouse) o tocar */
  pliego.addEventListener('pointerdown', e => {
    const s = e.target.closest('.sello'); if (!s) return;
    const i = +s.dataset.i, m = MOMENTOS[i];
    const perf = s.querySelector('.perf');
    const r0 = perf.getBoundingClientRect();
    const x0 = e.clientX, y0 = e.clientY;
    let f = null, sobre = false, cancel = false;
    const tactil = e.pointerType !== 'mouse';
    const mover = ev => {
      const dx = ev.clientX - x0, dy = ev.clientY - y0;
      if (!f) {
        if (Math.hypot(dx, dy) < 7) return;
        if (tactil && Math.abs(dx) > Math.abs(dy)) { cancel = true; fin(); return; } // deja deslizar la tira
        f = fantasma(m, r0); s.classList.add('arrastrando');
        try { s.setPointerCapture(ev.pointerId); } catch {}
      }
      ev.preventDefault();
      f.style.transform = `translate(${dx}px,${dy}px) rotate(${Math.max(-12, Math.min(12, dx / 14))}deg) scale(1.08)`;
      const p = postal.getBoundingClientRect();
      sobre = ev.clientX > p.left && ev.clientX < p.right && ev.clientY > p.top && ev.clientY < p.bottom;
      postal.classList.toggle('apunta', sobre);
    };
    const fin = ev => {
      window.removeEventListener('pointermove', mover);
      window.removeEventListener('pointerup', fin);
      window.removeEventListener('pointercancel', fin);
      postal.classList.remove('apunta');
      if (cancel) return;
      if (!f) { if (ev && ev.type === 'pointerup') pegar(i, r0); return; }
      const rf = f.getBoundingClientRect();
      if (sobre) { f.remove(); pegar(i, rf); }
      else {
        f.style.transition = 'transform .35s var(--ease)';
        f.style.transform = 'none';
        setTimeout(() => f.remove(), 360);
      }
      s.classList.remove('arrastrando');
    };
    window.addEventListener('pointermove', mover, { passive: false });
    window.addEventListener('pointerup', fin);
    window.addEventListener('pointercancel', fin);
  });
  pliego.addEventListener('click', e => { if (e.detail === 0) { const s = e.target.closest('.sello'); if (s) pegar(+s.dataset.i, s.querySelector('.perf').getBoundingClientRect()); } });
  pliego.addEventListener('dragstart', e => e.preventDefault());

  // invitación: la primera estampilla "salta" hasta que alguien toca
  const inv = pliego.querySelector('.sello .perf');
  inv?.animate([{ transform: 'rotate(-2deg)' }, { transform: 'translateY(-8px) rotate(-6deg)' }, { transform: 'rotate(-2deg)' }], { duration: 900, iterations: 3, delay: 1200, easing: 'ease-in-out' });
}
