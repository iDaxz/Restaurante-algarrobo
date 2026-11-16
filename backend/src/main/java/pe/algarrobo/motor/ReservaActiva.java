package pe.algarrobo.motor;

import java.time.LocalDate;
import java.time.LocalTime;

public record ReservaActiva(String codigo, LocalDate fecha, LocalTime hora, EstadoReserva estado) {
}
