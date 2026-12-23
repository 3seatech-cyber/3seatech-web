# DataAI — registro privado y demo Master

Frontend Cloudflare Pages (`dataai/`) → HTTPS API `api-data.3seatech.com` → túnel existente → FastAPI `127.0.0.1:8765` → SQLite local.

- Inicio de sesión conserva la identidad visual. El backend actualizado es obligatorio para las funciones de denuncia.
- Master: todos los reportes, gestión de usuarios, cambios de estado y demo sintética conservada en `demo-dashboard.*`.
- Usuario: sus reportes, seguimiento y mapa; controles de acceso aplicados en API, no solo en pantalla.
- Registro: tipo, distrito, GPS/coordenadas, comentarios, checklist, imágenes/audio (3 archivos de 8 MB), UUID idempotente.
- Offline: service worker de recursos públicos; IndexedDB AES-GCM por cuenta, contraseña derivada con PBKDF2, vencimiento offline de 7 días. El cliente reintenta los nuevos casos, nunca confirma recepción sin respuesta del backend. Cartografía base puede faltar offline. No almacena respuestas privadas en Cache Storage.
- Los datos y evidencias de denuncias se guardan en el servidor local, nunca en GitHub. Los archivos de demostración no se mezclan con los casos reales.
- Endpoints: `GET/POST /api/reports`, `POST /api/reports/{id}/updates`, `GET /api/reports/{id}/evidence/{eid}`, `GET/POST /api/users` (Master), `GET /api/simulation/saved` (Master).
- Migración: sustituir los archivos del backend con el paquete de servidor, manteniendo las carpetas `data`, `uploads`, `knowledge` y las credenciales existentes. Ejecutar `INICIAR_SERVIDOR_DATAAI.bat`; verificar `/health` con `reports:true`.
- Seguridad operativa: cifrado de disco, protección de copias, HTTPS, cuentas individuales, límites de archivos y política de retención antes de uso real. No constituye denuncia oficial.
