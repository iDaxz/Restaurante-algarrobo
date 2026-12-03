-- La cuenta de administración creada al desplegar pasa a llamarse como su dueño.
UPDATE usuarios_admin SET nombre = 'Daxz' WHERE rol = 'administrador' AND nombre = 'Administración';
