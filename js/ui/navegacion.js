
import { $, $$ } from './dom.js';

export function iniciarNavegacion() {
  iniciarMenuMovil();

  const cabecera = $('[data-cabecera]');
  const marcar = () => cabecera.setAttribute('data-scrolled', String(window.scrollY > 24));
  marcar();
  window.addEventListener('scroll', marcar, { passive: true });

  iniciarRedes();
}

function iniciarMenuMovil() {
  const boton = $('[data-abrir-menu]');
  const menu = $('[data-menu-movil]');
  if (!boton || !menu) return;
  const cabecera = $('[data-cabecera]');
  const duracionCierre = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 380);
  let temporizador;

  const abierto = () => boton.getAttribute('aria-expanded') === 'true';
  const enfocables = () => [boton, ...$$('a[href]:not([hidden]), button:not([disabled])', menu)];

  function marcarSeccionActual() {
    const enlaces = $$('[data-seccion]', menu);
    let actual = null;
    for (const enlace of enlaces) {
      const seccion = document.getElementById(enlace.dataset.seccion);
      if (seccion && seccion.getBoundingClientRect().top <= window.innerHeight / 3) actual = enlace;
    }
    enlaces.forEach((e) => (e === actual ? e.setAttribute('aria-current', 'location') : e.removeAttribute('aria-current')));
  }

  function abrir() {
    clearTimeout(temporizador);
    menu.style.setProperty('--menu-arriba', `${Math.max(0, cabecera.getBoundingClientRect().bottom)}px`);
    marcarSeccionActual();
    menu.hidden = false;
    document.body.style.overflow = 'hidden';
    document.body.dataset.menuAbierto = '';
    boton.setAttribute('aria-expanded', 'true');
    boton.setAttribute('aria-label', 'Cerrar menú');
    requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('abierto')));
    menu.focus({ preventScroll: true });
  }

  function cerrar({ devolverFoco = true } = {}) {
    menu.classList.remove('abierto');
    boton.setAttribute('aria-expanded', 'false');
    boton.setAttribute('aria-label', 'Abrir menú');
    document.body.style.overflow = '';
    delete document.body.dataset.menuAbierto;
    temporizador = setTimeout(() => { menu.hidden = true; }, duracionCierre());
    if (devolverFoco) boton.focus({ preventScroll: true });
  }

  boton.addEventListener('click', () => (abierto() ? cerrar() : abrir()));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => cerrar({ devolverFoco: false })));

  document.addEventListener('keydown', (e) => {
    if (!abierto()) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      cerrar();
      return;
    }
    if (e.key !== 'Tab') return;
    const lista = enfocables();
    const primero = lista[0];
    const ultimo = lista.at(-1);
    if (!lista.includes(document.activeElement)) {
      e.preventDefault();
      (e.shiftKey ? ultimo : lista[1] ?? primero).focus();
    } else if (e.shiftKey && document.activeElement === primero) {
      e.preventDefault();
      ultimo.focus();
    } else if (!e.shiftKey && document.activeElement === ultimo) {
      e.preventDefault();
      primero.focus();
    }
  });

  matchMedia('(min-width: 1024px)').addEventListener('change', (e) => {
    if (e.matches && abierto()) cerrar({ devolverFoco: false });
  });
}

function iniciarRedes() {
  $$('[data-red-demo]').forEach((enlace) =>
    enlace.addEventListener('click', (e) => {
      e.preventDefault();
      const nota = $('[data-redes-nota]');
      nota.textContent = 'Este perfil es de demostración: el restaurante no existe, así que no hay red social a la que ir.';
      nota.classList.add('text-blanco');
    }));
}
