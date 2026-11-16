package pe.algarrobo.motor;

import java.time.LocalTime;

public record Ocupacion(String codigo, String mesaId, LocalTime hora) {
}
