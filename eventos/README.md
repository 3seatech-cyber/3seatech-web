# 3SeaTech Events — despliegue aislado

Esta carpeta contiene exclusivamente un **portal estático de Eventos**. No modifica archivos fuera de `eventos/`; no toca `index.html`, `app.js`, `styles.css`, `dataai/` ni `institucional/`.

## Despliegue web

La página `eventos/index.html` puede servirse desde un **proyecto Cloudflare Pages independiente**, conectado a este repositorio, con ruta de salida `eventos` y sin comando de compilación. **No configure este proyecto para el dominio principal**.

El portal no pretende ser el backend: la gestión de jurados, votos, SQLite y Nacho IA requiere un servidor Python protegido. Si asigna `eventos.3seatech.com` a Cloudflare Pages, no puede simultáneamente asignar ese mismo hostname a un Tunnel sin configurar un enrutamiento adicional. Para el backend puede utilizar otro hostname privado, como `evaluacion.3seatech.com`, o servir el frontend desde el propio Flask mediante el Tunnel.

`config.js` no contiene credenciales y, por defecto, no redirige a ningún backend. No introduzca URL de pruebas públicas ni enlace a servicios sin autenticación.

## Base

Repositorio: https://github.com/3seatech-cyber/3seatech-web

Rama de revisión: `feature/eventos-capstone-scaleup-v9`

## Seguridad

**Nunca subir** `capstone.db`, `seed/capstone_seed.db`, `data/`, credenciales, claves, documentos privados o archivos RAG. El backend se prepara a partir del paquete V8 y se despliega por separado en Windows con Cloudflare Access y Tunnel. En esta rama solo se propone el portal estático para revisión.

Los 20 jurados Showcase y 4 Scale Up corresponden a configuraciones previstas, no a identidades oficiales verificadas. No se cargan datos personales en esta web.

## Integración sin afectar la página principal

Por solicitud del propietario, no se añadió un enlace al menú corporativo, porque ello implicaría modificar la página principal. Cuando se apruebe podrá agregarse de manera separada un solo enlace externo con `target="_blank"`.
