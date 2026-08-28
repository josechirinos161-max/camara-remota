# Cámara remota V1

Sistema WebRTC para:
- iPhone como cámara (usa cámara trasera por defecto)
- Otro teléfono/PC como visor
- Código de acceso de 6 caracteres
- Audio opcional
- Conexión directa WebRTC con STUN público

## Ejecutar localmente

Requiere Node.js 18+.

```bash
npm install
npm start
```

Después abre `http://localhost:3000`.

IMPORTANTE: para acceder a la cámara desde un iPhone mediante Internet necesitas HTTPS. En producción, despliega este proyecto en un servicio que proporcione HTTPS.

## Despliegue

El proyecto incluye `package.json` y `server.js`, por lo que puede desplegarse en servicios que soporten Node.js.

## Limitación de V1

Esta versión usa servidores STUN, pero NO incluye un servidor TURN. En algunas redes móviles, Wi‑Fi corporativas o NAT estrictos, WebRTC puede no conseguir una conexión directa. Para máxima compatibilidad, la siguiente versión debería añadir TURN.

## Seguridad

El código de 6 caracteres no sustituye una autenticación fuerte. No compartas el código públicamente. La señalización se limita a la sala indicada y no guarda el video en el servidor.
