package pe.algarrobo.motor;

import java.util.List;

public record Alternativas(List<Horario> mismoDia, List<OtroDia> otrosDias) {
    public record OtroDia(String fecha, String hora) {
    }
}
