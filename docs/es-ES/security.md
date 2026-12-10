# Seguridad

[Guías en español](README.md) · [Referencia completa en inglés](../security.md)

- Verifica la firma con los bytes originales de la solicitud antes de interpretar el JSON o ejecutar lógica de aplicación. Volver a serializar un objeto puede cambiar esos bytes.
- Limita el tamaño del cuerpo y valida los campos del evento tras verificar la firma. La verificación de la firma y la validación del contenido cumplen funciones distintas.
- Guarda las claves de firma en el servidor y evita que aparezcan en registros o en el navegador. Sigue las reglas de marcas de tiempo del [proveedor](providers.md). La [rotación de claves (en inglés)](../signing-secret-rotation.md) mantiene la ventana de tiempo original.
- Usa una [clave de idempotencia estable](idempotency.md) para detectar duplicados, incluso si la firma es válida.
