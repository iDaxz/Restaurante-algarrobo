package pe.algarrobo.seguridad;

import java.time.OffsetDateTime;

public record UsuarioAdmin(
        long id,
        String correo,
        String nombre,
        String hashClave,
        String rol,                // 'personal' o 'administrador'
        boolean activo,
        int intentosFallidos,
        OffsetDateTime bloqueadoHasta) {
    public record Publico(long id, String correo, String nombre, String rol) {
    }

    public Publico publico() {
        return new Publico(id, correo, nombre, rol);
    }
}
