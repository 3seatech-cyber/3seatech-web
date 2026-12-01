# Despliegue de staging
No conectar dominios productivos hasta superar pruebas.
Desde events-cloud, con Node y Wrangler:
1. npx wrangler login
2. npx wrangler d1 create 3seatech-events-cloud
3. Sustituir REPLACE_WITH_D1_ID en wrangler.toml.
4. npx wrangler d1 execute 3seatech-events-cloud --remote --file=schema.sql
5. npx wrangler secret put SESSION_SECRET (secreto aleatorio de al menos 32 caracteres).
6. Crear el primer Master mediante un procedimiento privado de aprovisionamiento; no guardar credenciales en Git.
7. npx wrangler deploy
8. Verificar /healthz, acceso, permisos, QR, duplicados, cierre y separación de rondas.
## Respaldo y restauración
Desde un equipo administrativo autorizado, exportar D1:
npx wrangler d1 export 3seatech-events-cloud --remote --output=backup.sql
Guardar cifrado fuera del repositorio. Incluye hashes de contraseñas y datos privados.
Restaurar primero en una D1 nueva de staging mediante wrangler d1 execute con --remote --file=backup.sql. Validar recuentos y permisos antes de cambiar bindings. No sobrescribir producción.
## Pendientes
Aprovisionamiento Master, limitación de intentos de login, auditoría, R2, pruebas de integración, agente Nacho y revisión de seguridad. No habilitar votaciones reales hasta completar estos puntos.
