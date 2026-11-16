//
//   pendiente ──► confirmada ──► completada
//       │              │   └──► no_asistio
//       └──► cancelada ◄┘

import { RESERVAS } from '../config/restaurante.js';
import { aMinutos, diferenciaDias } from './fechas.js';
import { CODIGOS, ErrorReserva } from './errores.js';

export const ESTADOS = Object.freeze(['pendiente', 'confirmada', 'cancelada', 'completada', 'no_asistio']);

export const ESTADOS_QUE_OCUPAN = Object.freeze(['pendiente', 'confirmada', 'retenida']);

export const ESTADOS_ACTIVOS = Object.freeze(['pendiente', 'confirmada']);

const TRANSICIONES = Object.freeze({
  pendiente: ['confirmada', 'cancelada'],
  confirmada: ['completada', 'cancelada', 'no_asistio'],
  cancelada: [],
  completada: [],
  no_asistio: [],
});

export const puedeTransicionar = (desde, hacia) => TRANSICIONES[desde]?.includes(hacia) ?? false;

export function transicionar(reserva, hacia) {
  if (!puedeTransicionar(reserva.estado, hacia)) {
    throw new ErrorReserva(CODIGOS.TRANSICION_INVALIDA,
      `Una reserva ${reserva.estado} no puede pasar a ${hacia}.`);
  }
  return { ...reserva, estado: hacia };
}

export function minutosHastaLlegada(reserva, ahora) {
  return diferenciaDias(ahora.fecha, reserva.fecha) * 1440 + aMinutos(reserva.hora) - ahora.minutos;
}

export function estadoVisible(reserva, ahora, config = RESERVAS) {
  if (!ESTADOS_ACTIVOS.includes(reserva.estado)) return reserva.estado;
  return minutosHastaLlegada(reserva, ahora) + config.duracionMinutos <= 0 ? 'completada' : reserva.estado;
}

export function ordenarMisReservas(lista) {
  const grupo = (r) => (ESTADOS_ACTIVOS.includes(r.estado) ? 0 : 1);
  return lista
    .map((r, i) => [r, i])
    .sort(([a, i], [b, j]) => grupo(a) - grupo(b) || String(b.creada ?? '').localeCompare(String(a.creada ?? '')) || j - i)
    .map(([r]) => r);
}

export function sigueEnMisReservas(reserva, ahora, config = RESERVAS) {
  if (ESTADOS_ACTIVOS.includes(reserva.estado)) return true;
  return diferenciaDias(reserva.fecha, ahora.fecha) <= config.diasHistorialCliente;
}
