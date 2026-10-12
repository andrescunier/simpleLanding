# Release — tres loops de ecosistema

**Historial:** esta release fue sucedida por el [pulido posterior](RELEASE_PULIDO_2026-09-19.md): 32 marcas, footer simplificado y versión `20260919T120519Z-256b44aa`. Los identificadores siguientes corresponden a la entrega original de tres loops.

Estado: **publicado y verificado** en https://simple.cumar.com.ar/ el 2026-09-19 a las 03:07 UTC (00:07 UTC−3). Autorización explícita del usuario para publicar el resultado de tres loops.

## Los tres loops

1. **Contenido y estructura:** quitar precio de hero/FAQ/cierre y bloques repetidos; concentrar condiciones en precios. Home: Hero → automatizaciones → integraciones → escala/datos → staff → FAQ → cierre. Explicar la operación más allá de ERP/CRM, con multitenant, multimoneda y análisis.
2. **Catálogo y composición:** 22 conexiones, seis categorías, búsqueda y ocho destacadas ampliables. Shopify, WooCommerce, Mercado Libre, Tiendanube, VTEX, BigCommerce y PrestaShop; pagos, CRM, mensajería y datos. Logos locales con fuentes registradas. Acceso al catálogo completo de n8n. Plataforma sin catálogo duplicado y navegación al ancla corregida.
3. **Movimiento y revisión final:** flujo evento → datos → agente → control, animación finita y repetible, respeto por reduced-motion. Subrayado animado sin salto de layout; wordmark WooCommerce recortado; acceso móvil a demo compacto y accesible; retiro de otro bloque redundante.

Las tarjetas distinguen **conexión Simple**, **vía n8n · configurar** y **vía API · a implementar**. No se afirma que todos los conectores estén implementados o habilitados. Cada conexión necesita credenciales, permisos, pruebas y alcance; pueden existir costes de terceros.

Multitenant y monedas se sustentan en contratos y endpoints existentes de cuentas/memberships y tipos de cambio. No se promete contabilidad empresarial multimoneda completa ni consolidación indiscriminada. Los tableros, flujos y conversación pública siguen siendo ejemplos rotulados, no datos reales ni chat IA libre.

## Verificación

- Build Vite y build Docker Linux/Node 20/nginx: aprobados.
- 4 pruebas unitarias de aceptación de contacto: aprobadas.
- 68 pruebas Chromium desktop/móvil: aprobadas localmente y nuevamente contra el dominio público (1,4 min).
- Cobertura: rutas principales, 19 actores, cuatro casos, 12 diapositivas, galería, filtros, catálogo, búsqueda, ES/EN, foco/Escape, anclas SPA, animación/reduced-motion, imágenes y límites responsive. Axe sin violaciones en las vistas auditadas; no certificación WCAG integral.
- Capturas de producción revisadas visualmente en escritorio y móvil. Artefactos regenerables en `test-results/`; generar las hojas con `npm run review:captures` después de la suite, que limpia ese directorio.
- `npm audit`: cero vulnerabilidades detectadas al cierre local.
- Contacto interceptado en todos los tests: **no se enviaron leads ni se verificó entrega real en n8n/WhatsApp**.
- No se repitió Lighthouse; métricas anteriores no describen esta release. Dispositivo móvil físico pendiente.

Para apuntar la suite a producción, establecer `LANDING_BASE_URL=https://simple.cumar.com.ar` antes de ejecutar Playwright; en ese modo no se inicia preview local.

## Publicación e identidad

| Dato | Valor |
|---|---|
| Release pública `/release.json` | `landing-ecosystem-3loops-20260918` |
| Versión interna y pública `/version.json` | `20260919T030732Z-b78f478b` |
| Imagen | `simple-landing:ecosystem-3loops-20260918` y `simple-landing:latest` |
| ID de imagen activa | `sha256:22deb6d9a6266648b8bf702cdaf106dd0076bd761080d05350dabec2bb384fde` |
| Contenedor | `b78f478b5c8adbe2c34651147ff4e4569a46224c30446fa1f4292096e5be7e66` |
| Salud | `healthy` tras despliegue |
| Compose | proyecto `docker`, `/mnt/c/cumar/ops/docker-compose.yml` |
| Rollback conservado | `simple-landing:rollback-before-ecosystem-20260918` |
| Imagen anterior | `sha256:41b251fd3f2fa03a8c0385df53099d1e8dda15d3e3788f08d57b33409617aa8a` |

Construcción mediante `ops/scripts/deploy/build_save_image.sh landing`, con `SKIP_SAVE=1`, `GIT_PULL=0`, `UPLOAD=0` y alias de release. Working tree con cambios intencionados, sin commit automático; el tag `sha-6fb2c69` del script **no representa por sí solo el contenido nuevo**, por eso se registra ID y alias de release.

Solo se recreó `simple-landing`, con `--no-deps --force-recreate --wait --wait-timeout 90`. No se editaron secretos/Compose ni se recrearon otros servicios. Compose necesitó ejecución como root en WSL para resolver un env_file protegido de otro servicio; no se leyeron contenidos ni cambiaron permisos.

Rollback operativo: volver a etiquetar la imagen conservada como `simple-landing:latest` y recrear únicamente `simple-landing` con el mismo proyecto/archivo Compose y `--no-deps`; luego comprobar salud, versión y dominio público. Requiere autorización operativa. El hook de arranque generará una versión runtime nueva aunque se restaure contenido anterior.

## Pendientes que no bloquean esta release

- Backend público aislado para conversación libre (la demo no consulta herramientas ni acepta texto libre).
- Credenciales y puesta en marcha específica de las conexiones n8n/API del catálogo.
- Datos legales registrales, condiciones comerciales definitivas, testimonio autorizado y capturas reales de mayor resolución.