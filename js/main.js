
import { MODO_RESERVAS } from './config/restaurante.js';
import { conectarApi } from './services/reservas-api.js';
import { reservasDemo } from './services/reservas-demo.js';
import { CATEGORIAS, PLATOS } from './data/carta.js';
import { CREDITOS } from './data/creditos.js';
import { iniciarCarta } from './ui/carta.js';
import { iniciarGestion } from './ui/gestion.js';
import { iniciarMisReservas } from './ui/mis-reservas.js';
import { iniciarNavegacion } from './ui/navegacion.js';
import { iniciarAntojo } from './ui/antojo.js';
import { iniciarNosotros } from './ui/nosotros.js';
import { iniciarPortada } from './ui/portada.js';
import { iniciarEstadoLocal } from './ui/estado-local.js';
import { iniciarReserva } from './ui/reserva.js';
import { iniciarTitular } from './ui/titular.js';
import { iniciarRevelado } from './ui/revelar.js';
import { iniciarDetalle } from './ui/plato-detalle.js';
import { $, $$, h } from './ui/dom.js';

try {
  iniciarTitular();
} catch {
  document.documentElement.classList.add('titular-listo');
}
iniciarNavegacion();
iniciarNosotros();
iniciarPortada();
iniciarDetalle();

let ultimaCarta = '';
const servicio = await elegirServicio();
aplicarTextosDelModo(servicio);
if (!servicio.esDemo) await cargarCartaDelServidor();
const carta = iniciarCarta();
if (!servicio.esDemo) mantenerCartaAlDia();
iniciarAntojo();

let gestion;
const reserva = iniciarReserva(servicio, { alVerGestion: (codigo, contacto) => gestion.abrir(codigo, contacto) });
gestion = iniciarGestion(servicio, reserva);
iniciarMisReservas(servicio, reserva);

window.addEventListener('storage', (e) => servicio.notificarCambioExterno(e.key));

iniciarEstadoLocal(servicio);
iniciarRevelado();

$('[data-creditos]').replaceChildren(...CREDITOS.map((c) =>
  h('li', {},
    h('a', { class: 'underline', href: c.fuente, target: '_blank', rel: 'noopener' }, c.titulo),
    ` · ${c.autor} · `,
    c.licenciaUrl ? h('a', { class: 'underline', href: c.licenciaUrl, target: '_blank', rel: 'noopener license' }, c.licencia) : c.licencia,
  )));

async function elegirServicio() {
  const pedido = new URLSearchParams(location.search).get('modo');
  const modo = ['auto', 'demo', 'api'].includes(pedido) ? pedido : MODO_RESERVAS;
  if (modo === 'demo') return reservasDemo;
  const api = await conectarApi();
  if (api) return api;
  if (modo === 'api') {
    document.documentElement.dataset.sinServidor = '';
    console.warn('Modo API sin servidor: se usa la demostración.');
  }
  return reservasDemo;
}

function aplicarTextosDelModo(s) {
  document.documentElement.dataset.modoReservas = s.esDemo ? 'demo' : 'api';
  if (s.esDemo) return;
  $$('[data-texto-api]').forEach((el) => { el.textContent = el.dataset.textoApi; });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') s.refrescar();
  });
}

async function cargarCartaDelServidor() {
  try {
    const respuesta = await fetch('/api/v1/carta', { headers: { Accept: 'application/json' }, cache: 'no-store' });
    if (!respuesta.ok) return false;
    const texto = await respuesta.text();
    if (texto === ultimaCarta) return false;
    ultimaCarta = texto;
    const carta = JSON.parse(texto);
    CATEGORIAS.splice(0, CATEGORIAS.length, ...carta.categorias);
    PLATOS.splice(0, PLATOS.length, ...carta.platos.map((p) => ({ ...p, precio: Number(p.precio) })));
    return true;
  } catch {
    return false;
  }
}

function mantenerCartaAlDia() {
  const revisar = async () => {
    if (document.visibilityState === 'visible' && (await cargarCartaDelServidor())) {
      carta.repintar();
    }
  };
  document.addEventListener('visibilitychange', revisar);
  setInterval(revisar, 60_000);
}
