
export const CODIGOS = Object.freeze({
  DATOS_INVALIDOS: 'DATOS_INVALIDOS',
  GRUPO_GRANDE: 'GRUPO_GRANDE',
  FECHA_PASADA: 'FECHA_PASADA',
  FECHA_FUERA_DE_PLAZO: 'FECHA_FUERA_DE_PLAZO',
  DIA_CERRADO: 'DIA_CERRADO',
  HORARIO_INVALIDO: 'HORARIO_INVALIDO',         // fuera de los turnos
  HORARIO_PASADO: 'HORARIO_PASADO',
  HORARIO_LLENO: 'HORARIO_LLENO',
  CONTACTO_DUPLICADO: 'CONTACTO_DUPLICADO',
  LIMITE_RESERVAS: 'LIMITE_RESERVAS',
  NO_ENCONTRADA: 'NO_ENCONTRADA',
  FUERA_DE_PLAZO_CAMBIOS: 'FUERA_DE_PLAZO_CAMBIOS',
  TRANSICION_INVALIDA: 'TRANSICION_INVALIDA',   // cambio de estado no permitido
  RETENCION_VENCIDA: 'RETENCION_VENCIDA',
  MESA_INVALIDA: 'MESA_INVALIDA',
  MESA_OCUPADA: 'MESA_OCUPADA',
  ALMACENAMIENTO: 'ALMACENAMIENTO',
  DEMASIADAS_PETICIONES: 'DEMASIADAS_PETICIONES', // límite por IP del servidor
  SIN_CONEXION: 'SIN_CONEXION',
  ERROR_INTERNO: 'ERROR_INTERNO',               // fallo inesperado del servidor
});

export class ErrorReserva extends Error {
  constructor(codigo, mensaje, { errores = {}, alternativas = null } = {}) {
    super(mensaje);
    this.name = 'ErrorReserva';
    this.codigo = codigo;
    this.errores = errores;
    this.alternativas = alternativas;
  }

  toJSON() {
    return { codigo: this.codigo, mensaje: this.message, errores: this.errores, alternativas: this.alternativas };
  }
}
