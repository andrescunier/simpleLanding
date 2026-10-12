# Release: módulos de negocio y recorridos

## Corrección de etiquetas móviles · versión vigente 23:55 UTC

- Se reprodujo el recorte de «Reservas» en el selector de escenarios a 320px: la fila móvil forzada superaba el contenedor. La prueba nueva falló antes del cambio (304px de contenido para 288px disponibles).
- Selector en dos columnas por debajo de 768px, letra de 13px y altura flexible. Sin abreviaciones, elipsis ni eliminación de escenarios; escritorio conserva su fila.
- Regresión ES/EN en 320/360/390/768/1440px: mide bordes del contenedor, botones y rangos de texto, y comprueba selección de pedidos/reservas. Build, 5 unitarias y **118 pruebas de navegador locales y públicas aprobadas**. Capturas desktop/móvil revisadas tras publicación. Contactos interceptados, sin leads reales.
- Release `landing-scenario-labels-20260919`; runtime interno/público `20260919T235541Z-57878f4d`; alias `simple-landing:scenario-labels-20260919`.
- Imagen `sha256:83e2b6a354600d041c0b1a3129d0e18ef8e1b57ffda9a0c4bdb7699d2b913691`; contenedor healthy `57878f4dadd10fe5d4b72872f49f179564e17da6a92927857ecaf5e6e43f4034`.
- Rollback `simple-landing:rollback-before-scenario-labels-20260919` → `sha256:764c2332a03fa265dff0b5fde255a5ac7f5666cb978d9ec9f2db0a7f3c93b408`. Solo se recreó landing, con el procedimiento canónico de abajo; sin cambios backend, Compose ni secretos.

## Refinamiento de diseño · 22:28 UTC

Pedido posterior: revisión con agente especializado de diseño para una presentación más profesional. Se hizo crítica inicial y segunda revisión de capturas reales desktop/móvil. Se preservan 35 módulos, seis áreas, ES/EN, límites y consentimiento.

- Explorador integrado con fondo neutro, una sola estructura, navegación agrupada, iconos vectoriales por área y selección verde discreta; reemplaza la cuadrícula de tarjetas oscuras/lima.
- Jerarquía tipográfica mayor, títulos con Outfit, texto más corto de introducción, búsqueda integrada y contador secundario. Estados vacíos orientan al visitante.
- Recorrido de cada módulo como línea de pasos sin cuatro cajas repetidas. Operación completa horizontal en escritorio y vertical en móvil, con movimiento finito/reduced-motion conservado.
- Primer control automatizado señaló contraste 4.21 del numerador decorativo; se oscureció y amplió antes de publicación. Suite final: **116 pruebas locales y públicas aprobadas**, 5 unitarias aprobadas. Capturas públicas de módulos y recorridos revisadas en escritorio y móvil; sin nuevos errores del editor.
- Publicación acotada a landing, sin dependencias nuevas, cambios backend, secretos, Compose ni leads reales.

Identidad de esa entrega: `landing-design-refinement-20260919`, runtime interno/público `20260919T222851Z-3befa600`, alias `simple-landing:design-refinement-20260919`.

- Imagen: `sha256:764c2332a03fa265dff0b5fde255a5ac7f5666cb978d9ec9f2db0a7f3c93b408`.
- Contenedor healthy: `3befa6000a3d3d9887d0be098f0261ea5032761063df82afa23662d5233963bd`.
- Rollback: `simple-landing:rollback-before-design-20260919` → `sha256:754b7f32f9786290e07cf827b9f2391f8552873323f5daa3b4315a0f3c76dda7`.
- Mismo procedimiento canónico descrito al final. Identificadores siguientes conservados como historia de la entrega anterior.

## Entrega inicial de módulos · 22:07 UTC

Publicado el 2026-09-19, 22:07 UTC en https://simple.cumar.com.ar/.

## Negocio y evidencia

- Revisión del esquema público: 351 operaciones GET/POST/PUT/PATCH/DELETE; sin consultar datos de clientes ni ejecutar operaciones.
- 35 módulos editoriales en seis áreas. Se agrupan routers relacionados, no se presentan 35 microservicios independientes.
- Fuente, contratos, capacidades de chat declaradas y límites por módulo: [MAPA_MODULOS.md](MAPA_MODULOS.md).
- RMA, campañas, compras, créditos y suscripciones tienen APIs de escritura aunque no todas tengan capacidad específica por chat. No se confunde esa ausencia con un backend simulado.
- Se distinguen disponibilidad de API, habilitación por cuenta y alcance de agente. Sin afirmaciones de certificación fiscal, scoring/KYC verificado ni automatización universal.

## Diseño y experiencia

- Explorador bilingüe compacto: seis filtros, búsqueda sin sensibilidad a acentos, 35 módulos y detalle de cuatro pasos. Lista desplazable para no multiplicar tarjetas de detalle.
- Recorrido integral de venta a cobro, con reportes y control del equipo. Se elimina la lista de pasos que duplicaba el gráfico anterior. Las tres conversaciones guiadas siguen disponibles.
- Animación secuencial al entrar en pantalla, una sola reproducción menor a tres segundos y replay explícito. Cambios de módulo suaves; reduced-motion desactiva el movimiento.
- Herramientas, módulo y plan se conservan durante navegación SPA. El formulario resuelve IDs contra catálogos y solo adjunta la selección con checkbox explícito. Cambiar idioma/selección revoca consentimiento. Contexto de demo y selección son independientes.
- Hero distingue demo guiada de contacto humano; API queda en footer; menú móvil cierra con Escape y devuelve foco. Salto al contenido usable por teclado.
- Avisos de alcance en perfiles del elenco y correcciones puntuales de promesas comerciales ES/EN.

## Verificación

- Build y 5 pruebas unitarias aprobados.
- 114 pruebas Playwright desktop/móvil aprobadas localmente y contra la release pública. Incluyen 35 módulos, filtros, ES/EN, consentimiento, errores de contacto, teclado, reduced-motion, navegación, imágenes, interiores y axe.
- La primera suite pública tuvo cuatro fallos de sincronización del test: Cloud y On-Premise tienen el mismo nombre ES/EN y el test marcaba consentimiento antes de cargar inglés. La aplicación lo revocaba correctamente al cambiar de idioma. Se corrigió la espera por la etiqueta inglesa del checkbox y la suite completa pasó sin modificar la release.
- Capturas públicas escritorio/móvil revisadas. La revisión local detectó un enlace de salto visible sin foco; se corrigió con clip-path y prueba de regresión antes de publicar.
- Todos los POST de contacto interceptados. No se enviaron leads ni se acredita entrega real, rendimiento backend o ejecución de los módulos.
- Sin certificación WCAG, nueva medición Lighthouse ni dispositivos físicos. No se corrieron tests backend.
- Solo landing recreada. Salud healthy de landing y lectura de estado healthy de FastAPI, MCP, nginx, n8n y túnel. No se ejecutó el verificador global que crea contenedores temporales y consulta DB: validación acotada al cambio frontend.

## Identidad y rollback

| Dato | Valor |
|---|---|
| Release | `landing-business-modules-20260919` |
| Runtime interno/público | `20260919T220709Z-e31a322f` |
| Alias | `simple-landing:business-modules-20260919` |
| Imagen | `sha256:754b7f32f9786290e07cf827b9f2391f8552873323f5daa3b4315a0f3c76dda7` |
| Contenedor | `e31a322fd136ae53d6c866ec7c874a2840a5d05003dbe5651c6894b0d532a55b` |
| Rollback | `simple-landing:rollback-before-modules-20260919` |
| Imagen conservada | `sha256:e4eaf4f1bcc5a367742c990c3d9c8a3863b66df678aa4b38151489fcb80e3aa5` |

Build canónico con SKIP_SAVE=1, GIT_PULL=0, UPLOAD=0; sin commit automático. Se preservó el working tree existente. El tag SHA del script no identifica todos los cambios locales: usar el ID de imagen.

Rollback bajo autorización operativa: retaggear la imagen conservada como `simple-landing:latest`, recrear exclusivamente `simple-landing` en proyecto Compose `docker`, configuración canónica de ops, con `--no-deps --wait`. Verificar salud, contenido y versión pública; el hook genera otra versión runtime. No modificar secretos ni servicios dependientes.