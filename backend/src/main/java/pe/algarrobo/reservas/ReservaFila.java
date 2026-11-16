package pe.algarrobo.reservas;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.OffsetDateTime;

import pe.algarrobo.motor.EstadoReserva;

public record ReservaFila(
        String codigo,
        LocalDate fecha,
        LocalTime hora,
        int duracionMinutos,
        int personas,
        String mesaId,
        String turnoId,
        EstadoReserva estado,
        String nombre,
        String contacto,
        String contactoNormalizado,
        String comentarios,
        OffsetDateTime creada,
        String origen,              // 'web' o 'panel'
        String codigoPrincipal) {
    public ReservaFila(String codigo, LocalDate fecha, LocalTime hora, int duracionMinutos, int personas, String mesaId,
                       String turnoId, EstadoReserva estado, String nombre, String contacto, String contactoNormalizado,
                       String comentarios, OffsetDateTime creada) {
        this(codigo, fecha, hora, duracionMinutos, personas, mesaId, turnoId, estado, nombre, contacto,
                contactoNormalizado, comentarios, creada, "web", null);
    }

    public ReservaFila conEstado(EstadoReserva nuevo) {
        return new ReservaFila(codigo, fecha, hora, duracionMinutos, personas, mesaId, turnoId, nuevo,
                nombre, contacto, contactoNormalizado, comentarios, creada, origen, codigoPrincipal);
    }
}
