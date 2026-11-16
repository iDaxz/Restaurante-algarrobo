package pe.algarrobo.motor;

public record Solicitud(String nombre, String contacto, String fecha, String hora, Integer personas, String comentarios, String mesa) {
    public Solicitud(String nombre, String contacto, String fecha, String hora, Integer personas, String comentarios) {
        this(nombre, contacto, fecha, hora, personas, comentarios, null);
    }

    public String mesaElegida() {
        return mesa == null || mesa.isBlank() ? null : mesa.strip().toUpperCase();
    }
}
