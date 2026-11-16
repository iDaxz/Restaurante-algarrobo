package pe.algarrobo.reservas;

public record ReservaPublica(
        String codigo,
        String fecha,
        String hora,
        int personas,
        String mesa,
        Integer mesaAsientos,
        String mesaNombre,
        String turno,
        String estado,
        String nombre,
        String contacto,
        String comentarios,
        String creada,
        boolean confirmadaSimulada,
        boolean modificable) {
}
