# Pulido — centralización, marcas y tipografía

## Actualización: ecosistema y títulos · 12:30 UTC

Versión actual: `20260919T123002Z-aba0ddba`; release `landing-ecosystem-titles-20260919`. Se explicitan ecommerce, pagos, conversaciones, datos, ERP y CRM en la propuesta; sección «Todo tu ecosistema. Una operación centralizada.» y categoría «ERP y CRM». Se conserva el titular principal de menos tareas repetidas.

Título del navegador y metadatos sociales: «Simple — IA para el trabajo de todos los días» (EN equivalente). Gestión centralizada por ruta/idioma, conservando contexto legal y evitando volver a un título antiguo al navegar. Nueva tarjeta social `public/og-everyday-ai.png` (fuente SVG + `scripts/prepare-social-card.mjs`); quita mensaje/precio histórico de la tarjeta anterior. Los textos legales registrales no se modificaron.

Build, 4 unitarias y **72 pruebas de navegador locales y públicas aprobadas**. Revisadas capturas escritorio/móvil y tarjeta; imagen pública HTTP 200 image/png. Contactos interceptados, sin leads reales. Salud healthy, versión interna/pública coincidente.

- Imagen: `simple-landing:ecosystem-titles-20260919`, ID `sha256:e4eaf4f1bcc5a367742c990c3d9c8a3863b66df678aa4b38151489fcb80e3aa5`.
- Contenedor: `aba0ddba7fb1155b18947966e080d892e4e554a7514f275e1fc5cc47e7e53d0e`.
- Rollback previo a este ajuste: `simple-landing:rollback-before-titles-20260919`, imagen `sha256:2b3c063fe110f3eda5bdd249a8180c636a3052accbfc081a1cc1a66847a8f335`.
- Solo landing recreada, sin editar Compose/secretos ni dependencias; mismo procedimiento de rollback descrito abajo. Los identificadores siguientes son historia del pulido previo.

## Entrega anterior · 12:05 UTC

Publicado en https://simple.cumar.com.ar/ el 2026-09-19, 12:05 UTC. Continuación del pedido de mejoras sobre la release de tres loops.

## Cambios

- Se conserva «Menos tareas repetidas. Más tiempo para tu negocio.» como promesa principal. Se corrige el salto extra entre frases y se reserva espacio para descendentes. La forma de la g de Syne seguía pareciendo truncada incluso sin overflow; solo el h1 usa Outfit, ya disponible en el sitio, para mostrar un trazo completo.
- Bajada: canales digitales de América y gestión centralizada. Se evita prometer compatibilidad universal con todos los medios digitales.
- Integraciones: 32 marcas, 12 destacadas, búsqueda y categorías. Diez incorporaciones: Zoom, Mailchimp, Brevo, Odoo, Zendesk, Trello, Asana, ClickUp, Dropbox y Calendly.
- Se retiran logo, enlace y menciones comerciales a n8n de home/FAQ. Se conservan fuentes técnicas en el catálogo. Las etiquetas distinguen conexión Simple, conector a configurar y API a implementar; no se ocultan requisitos ni se presentan conexiones pendientes como activas.
- Gráfico de canales convergiendo hacia un centro, animación finita al entrar en pantalla, entrada escalonada de tarjetas y aparición suave del producto. Reduced-motion desactiva movimiento añadido.
- Footer: una sola documentación API; contacto y enlaces legales sin duplicados. Misma corrección ES/EN.
- Ajustes visuales de marcas: Odoo sin márgenes internos excesivos y Mailchimp con fondo oscuro para contraste.

## Validación

- Build y 4 unitarias aprobados; 70 pruebas desktop/móvil aprobadas localmente antes del último ajuste tipográfico.
- Ajuste tipográfico final: build y 8 regresiones específicas locales aprobados; **70 pruebas completas aprobadas contra la producción definitiva** (1,4 min).
- Capturas públicas revisadas: titular desktop/móvil, catálogo y footer; sitio público abierto en navegador. Verificación de letras, marcas, ancho, búsquedas, navegación, ES/EN, demo, interiores, axe y reduced-motion.
- No hubo envío real de leads: POST contacto interceptado. Demo continúa guiada, sin conversación libre ni ejecución de operaciones.
- Sin nueva medición Lighthouse ni prueba en dispositivo físico.

## Identificadores y rollback

| Dato | Valor |
|---|---|
| Release | `landing-centralized-polish-20260919-r2` |
| Versión interna/pública | `20260919T120519Z-256b44aa` |
| Alias de imagen | `simple-landing:centralized-polish-20260919-r2` |
| Imagen activa | `sha256:2b3c063fe110f3eda5bdd249a8180c636a3052accbfc081a1cc1a66847a8f335` |
| Contenedor | `256b44aa0a16309f6d175d162c1e3db9b8e14e0ef8455686c7ec0386eb827308` |
| Salud | healthy |
| Rollback previo al pedido | `simple-landing:rollback-before-polish-20260919` |
| Imagen conservada | `sha256:22deb6d9a6266648b8bf702cdaf106dd0076bd761080d05350dabec2bb384fde` |

Hubo una publicación inicial del pulido (`20260919T120157Z-1ef4339d`) y una corrección tipográfica inmediata; r2 es la definitiva. Solo se recreó `simple-landing`, sin dependencias, secretos ni cambios Compose. Build canónico sin pull, upload ni commit automático. El tag SHA del script no identifica por sí solo el working tree con cambios; usar ID/alias anteriores.

Rollback: con autorización operativa, retaggear la imagen conservada como `simple-landing:latest` y recrear únicamente `simple-landing`, proyecto Compose `docker`, archivo `/mnt/c/cumar/ops/docker-compose.yml`, con `--no-deps` y verificación de salud. Comprobar contenido y versión pública después; el hook genera una nueva versión runtime.