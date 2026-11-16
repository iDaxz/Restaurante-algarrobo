// Configuración de demostración del restaurante.

export const RESTAURANTE = {
  nombre: 'Algarrobo',
  nombreLargo: 'Algarrobo · Cocina Norteña',
  zonaHoraria: 'America/Lima',
  direccion: 'Jr. Algarrobal 214, Barranco, Lima',
  telefono: '+51 900 000 000',
  telefonoHref: 'tel:+51900000000',
  correo: 'reservas@algarrobo.demo',
  mapaUrl: 'https://www.google.com/maps/search/?api=1&query=Barranco%2C+Lima%2C+Per%C3%BA',
  redes: [
    { nombre: 'Instagram', usuario: '@algarrobo.demo' },
    { nombre: 'Facebook', usuario: 'Algarrobo Cocina Norteña (demo)' },
    { nombre: 'TikTok', usuario: '@algarrobo.demo' },
  ],
};

export const MODO_RESERVAS = 'auto';

export const RESERVAS = {
  diasCerrados: [1],
  turnos: [
    { id: 'almuerzo', nombre: 'Almuerzo', inicio: '12:00', fin: '16:30' },
    { id: 'cena', nombre: 'Cena', inicio: '19:00', fin: '23:00' },
  ],
  duracionMinutos: 90,
  intervaloMinutos: 30,
  ventanaDias: 60,
  minPersonas: 1,
  maxPersonasEnLinea: 8,
  holguraAsientos: 2,
  horasParaCambios: 3,
  toleranciaMinutos: 15,
  umbralLimitado: 0.3,
  maxReservasActivasPorContacto: 3,
  diasHistorialCliente: 30,
  retencionMinutos: 5,
  confirmacionSimuladaSegundos: 8,
  mesas: [
    { id: 'M1', asientos: 2 }, { id: 'M2', asientos: 2 }, { id: 'M3', asientos: 2 },
    { id: 'M4', asientos: 2 }, { id: 'M5', asientos: 2 }, { id: 'M6', asientos: 2 },
    { id: 'M7', asientos: 4 }, { id: 'M8', asientos: 4 }, { id: 'M9', asientos: 4 },
    { id: 'M10', asientos: 4 }, { id: 'M11', asientos: 4 },
    { id: 'M12', asientos: 6 }, { id: 'M13', asientos: 6 },
    { id: 'M14', asientos: 8, nombre: 'Mesa larga' },
  ],
  feriados: ['01-01', '05-01', '06-29', '07-28', '07-29', '08-30', '10-08', '11-01', '12-08', '12-25'],
};
