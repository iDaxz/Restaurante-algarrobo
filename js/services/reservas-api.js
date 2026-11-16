//
//

import { RESERVAS } from '../config/restaurante.js';
import { mesasCompatibles, normalizarContacto } from '../core/disponibilidad.js';
import { CODIGOS, ErrorReserva } from '../core/errores.js';
import { ESTADOS_ACTIVOS, ordenarMisReservas, sigueEnMisReservas } from '../core/estados.js';
import { ahoraLima } from '../core/fechas.js';

export const CLAVE_MIS_RESERVAS = 'algarrobo.mis-reservas-api.v1';
const ESPERA_MAXIMA_MS = 12_000;

function idDeSesion(almacenSesion) {
  const nuevo = () => `s-${Math.random().toString(36).slice(2, 12)}`;
  try {
    let id = almacenSesion?.getItem('algarrobo.sesion');
    if (!id || !/^[A-Za-z0-9-]{6,64}$/.test(id)) {
      id = nuevo();
      almacenSesion?.setItem('algarrobo.sesion', id);
    }
    return id;
  } catch {
    return nuevo();
  }
}

/** "12:00:00" → "12:00" */
const hhmm = (hora) => String(hora).slice(0, 5);

export function aplicarConfiguracion(config, destino = RESERVAS) {
  Object.assign(destino, {
    turnos: config.turnos.map((t) => ({ id: t.id, nombre: t.nombre, inicio: hhmm(t.inicio), fin: hhmm(t.fin) })),
    mesas: config.mesas.map((m) => (m.nombre ? { id: m.id, asientos: m.asientos, nombre: m.nombre } : { id: m.id, asientos: m.asientos })),
    diasCerrados: [...config.diasCerrados],
    fechasCerradas: [...(config.fechasCerradas ?? [])],
    duracionMinutos: config.duracionMinutos,
    intervaloMinutos: config.intervaloMinutos,
    ventanaDias: config.ventanaDias,
    minPersonas: config.minPersonas,
    maxPersonasEnLinea: config.maxPersonasEnLinea,
    holguraAsientos: config.holguraAsientos,
    horasParaCambios: config.horasParaCambios,
    toleranciaMinutos: config.toleranciaMinutos,
    umbralLimitado: config.umbralLimitado,
    maxReservasActivasPorContacto: config.maxReservasActivasPorContacto,
    retencionMinutos: config.retencionMinutos,
    diasHistorialCliente: config.diasHistorialCliente ?? destino.diasHistorialCliente ?? 30,
  });
  return destino;
}

export function crearServicioApi({
  base = '/api/v1',
  fetch: pedir = globalThis.fetch?.bind(globalThis),
  almacen = globalThis.localStorage,
  almacenSesion = globalThis.sessionStorage,
  reloj = ahoraLima,
  config = RESERVAS,
} = {}) {
  const sesion = idDeSesion(almacenSesion);
  const oyentes = new Set();
  const avisar = (motivo) => oyentes.forEach((fn) => fn({ motivo }));
  let retencionActual = null;

  /* ---------- HTTP ---------- */

  async function llamar(metodo, ruta, { cuerpo, keepalive = false } = {}) {
    const controlador = new AbortController();
    const temporizador = setTimeout(() => controlador.abort(), ESPERA_MAXIMA_MS);
    let respuesta;
    try {
      respuesta = await pedir(base + ruta, {
        method: metodo,
        headers: { Accept: 'application/json', 'X-Sesion': sesion, ...(cuerpo ? { 'Content-Type': 'application/json' } : {}) },
        body: cuerpo ? JSON.stringify(cuerpo) : undefined,
        signal: keepalive ? undefined : controlador.signal,
        keepalive,
        credentials: 'same-origin',
      });
    } catch {
      throw new ErrorReserva(CODIGOS.SIN_CONEXION, 'No pudimos conectar con el restaurante. Revisa tu conexión y vuelve a intentarlo.');
    } finally {
      clearTimeout(temporizador);
    }
    if (respuesta.status === 204) return null;
    let datos = null;
    try {
      datos = await respuesta.json();
    } catch {
      datos = null;
    }
    if (!respuesta.ok) {
      const codigo = datos?.codigo && datos.codigo in CODIGOS ? datos.codigo : CODIGOS.ERROR_INTERNO;
      const mensaje = datos?.mensaje ?? 'Tuvimos un problema al procesar la solicitud. Vuelve a intentarlo en un momento.';
      throw new ErrorReserva(codigo, mensaje, { errores: datos?.errores ?? {}, alternativas: datos?.alternativas ?? null });
    }
    return datos;
  }

  const consulta = (params) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v != null && v !== '') q.set(k, v);
    return q.toString();
  };

  /* ---------- Códigos propios (para "Mis reservas") ---------- */

  function leerPropias() {
    try {
      const lista = JSON.parse(almacen?.getItem(CLAVE_MIS_RESERVAS) ?? '[]');
      return Array.isArray(lista) ? lista.filter((x) => x && typeof x.codigo === 'string' && typeof x.contacto === 'string') : [];
    } catch {
      return [];
    }
  }

  function guardarPropias(lista) {
    try {
      almacen?.setItem(CLAVE_MIS_RESERVAS, JSON.stringify(lista));
    } catch {
    }
  }

  function recordar(codigo, contacto) {
    const lista = leerPropias().filter((x) => x.codigo !== codigo);
    guardarPropias([...lista, { codigo, contacto }]);
  }

  function olvidar(codigo) {
    guardarPropias(leerPropias().filter((x) => x.codigo !== codigo));
  }

  /* ---------- Interfaz pública ---------- */
  return {
    esDemo: false,
    sesion,
    get maxPersonas() { return config.maxPersonasEnLinea; },
    mesasPara: (personas) => mesasCompatibles(personas, config).length,
    ahora: () => reloj(),

    escuchar(fn) {
      oyentes.add(fn);
      return () => oyentes.delete(fn);
    },
    notificarCambioExterno(clave) {
      if (clave === CLAVE_MIS_RESERVAS || clave === null) avisar('otra-pestana');
    },
    refrescar() {
      avisar('otra-pestana');
    },

    consultarMes: (fechaDelMes, personas, { excluir } = {}) =>
      llamar('GET', `/disponibilidad/mes?${consulta({ mes: fechaDelMes.slice(0, 7), personas, excluir })}`),

    consultarHorarios: (fecha, personas, { excluir } = {}) =>
      llamar('GET', `/disponibilidad/dia?${consulta({ fecha, personas, excluir })}`),

    resumenDeHoy: () => llamar('GET', '/disponibilidad/hoy'),

    alternativas: (fecha, hora, personas, { excluir } = {}) =>
      llamar('GET', `/disponibilidad/alternativas?${consulta({ fecha, hora, personas, excluir })}`),

    consultarMesas: (fecha, hora, personas, { excluir } = {}) =>
      llamar('GET', `/disponibilidad/mesas?${consulta({ fecha, hora, personas, excluir })}`),

    async retenerMesa(fecha, hora, personas, { excluir, mesa } = {}) {
      const retencion = await llamar('POST', '/retenciones', { cuerpo: { fecha, hora, personas, excluir: excluir ?? null, mesa: mesa ?? null } });
      retencionActual = retencion.id;
      return retencion;
    },

    liberarRetencion() {
      if (!retencionActual) return;
      retencionActual = null;
      llamar('DELETE', '/retenciones', { keepalive: true }).catch(() => {});
    },

    async crearReserva(solicitud) {
      const reserva = await llamar('POST', '/reservas', { cuerpo: solicitud });
      retencionActual = null;
      recordar(reserva.codigo, reserva.contacto);
      avisar('reservas');
      return reserva;
    },

    async buscarReserva(codigo, contacto) {
      const reserva = await llamar('POST', '/reservas/consultar', { cuerpo: { codigo, contacto } });
      recordar(reserva.codigo, reserva.contacto);
      return reserva;
    },

    async listarMisReservas() {
      const ahora = reloj();
      const propias = leerPropias().slice(-20);
      if (!propias.length) return [];
      const { reservas, noEncontradas } = await llamar('POST', '/reservas/consultar-varias', { cuerpo: { reservas: propias } });
      noEncontradas.forEach(olvidar);
      const vigentes = reservas.filter((r) => sigueEnMisReservas(r, ahora, config));
      reservas.filter((r) => !vigentes.includes(r)).forEach((r) => olvidar(r.codigo));
      const posicion = new Map(propias.map((x, i) => [x.codigo, i]));
      return ordenarMisReservas(vigentes.sort((x, y) => (posicion.get(x.codigo) ?? 0) - (posicion.get(y.codigo) ?? 0)));
    },

    async olvidarReserva(codigo, estado) {
      if (ESTADOS_ACTIVOS.includes(estado)) {
        throw new ErrorReserva(CODIGOS.TRANSICION_INVALIDA, 'Esta reserva sigue activa: cancélala antes de quitarla de la lista.');
      }
      olvidar(codigo);
      avisar('reservas');
    },

    async modificarReserva(codigo, contacto, cambios) {
      const reserva = await llamar('PATCH', `/reservas/${encodeURIComponent(codigo)}`, { cuerpo: { contacto, cambios } });
      retencionActual = null;
      if (normalizarContacto(reserva.contacto) !== normalizarContacto(contacto)) recordar(reserva.codigo, reserva.contacto);
      avisar('reservas');
      return reserva;
    },

    async cancelarReserva(codigo, contacto) {
      const reserva = await llamar('POST', `/reservas/${encodeURIComponent(codigo)}/cancelar`, { cuerpo: { contacto } });
      avisar('reservas');
      return reserva;
    },
  };
}

export async function conectarApi({ base = '/api/v1', espera = 2500, fetch: pedir = globalThis.fetch?.bind(globalThis), ...resto } = {}) {
  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), espera);
  try {
    const respuesta = await pedir(`${base}/configuracion`, { headers: { Accept: 'application/json' }, signal: controlador.signal });
    const tipo = respuesta.headers.get('content-type') ?? '';
    if (!respuesta.ok || !tipo.includes('application/json')) return null;
    aplicarConfiguracion(await respuesta.json(), resto.config ?? RESERVAS);
    return crearServicioApi({ base, fetch: pedir, ...resto });
  } catch {
    return null;
  } finally {
    clearTimeout(temporizador);
  }
}
