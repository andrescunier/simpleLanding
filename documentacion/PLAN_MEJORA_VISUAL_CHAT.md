# Plan de mejora visual y chat público — Simple

Fecha inicial: 2026-09-18. **Actualización 2026-09-19:** rediseño, demo guiada y tres loops de ecosistema publicados con autorización explícita; 68 pruebas públicas aprobadas. Versión `20260919T030732Z-b78f478b`. [Release, alcance y rollback](RELEASE_ECOSISTEMA_2026-09-19.md). El chat de IA libre no está habilitado. Las secciones siguientes conservan el historial de validación previo al despliegue.

## Segunda pasada visual · alcance de todo el sitio

Implementada sobre el mismo working tree y publicada junto con la release de ecosistema. Detalle y reproducción de esa pasada: [REVISION_VISUAL_GLOBAL_2026-09-18.md](REVISION_VISUAL_GLOBAL_2026-09-18.md).

- Logos locales de Tango y Xubio desde sus sitios oficiales; símbolo WhatsApp de Simple Icons y marca propia. Sustituyen listas tipográficas, sin atribuir clientes ni avales.
- 57 variantes WebP de 19 retratos y 12 capturas optimizadas; archivos originales conservados. Tarjetas más compactas, filtros por especialidad, tres actores relacionados en lugar de repetir todo el catálogo.
- Interiores con composición compartida; tablero HTML legible y explícitamente ilustrativo, casos con capturas del producto, galería ampliable con Escape/restauración del foco, CTA por plan, índice legal móvil y pitch desplazable sin recortes.
- Plataforma más corta; detalle técnico preservado en un desplegable. Corrección del contraste de colores heredados y pie móvil simplificado.
- Validación ampliada: 4 unitarias + 62 Playwright aprobadas; axe A/AA en las vistas auditadas, 19 fichas y cuatro casos recorridos, 12 diapositivas, galería completa, ES/EN y 360 px. Capturas desktop/móvil revisadas visualmente. No equivale a certificación WCAG ni prueba en dispositivo físico.

**Importante:** las cifras Lighthouse y la imagen Docker mencionadas en la primera entrega de abajo corresponden a esa entrega anterior. La release actual fue reconstruida y publicada; no se desplegó la imagen antigua de preview.

## Entrega implementada · 2026-09-18

| Área | Estado verificado |
|---|---|
| Formulario | Ya no confirma errores HTTP/red, HTML de fallback ni respuestas JSON negativas/desconocidas. Timeout de 15 s, bloqueo de doble envío, conservación de campos y confirmación de aceptación (no de entrega final). |
| Hero y composición | Producto legible como protagonista; promesa → integraciones → escenarios → staff compacto → controles → oferta → FAQ → cierre. Sin circuito ni retratos grandes en la portada. |
| Demostración | Stock, cobranzas y reservas con datos ficticios explícitos; ejemplos legibles en HTML, no capturas borrosas presentadas como producto real. |
| Panel compartido | Carga bajo demanda, diálogo nativo, Escape, foco restaurado, recorrido persistente al cerrar/abrir y contexto opcional hacia contacto. No hay modelo, texto libre, red ni herramientas operativas detrás de la demo. |
| Móvil | Una sola entrada flotante, sin barra duplicada; panel adaptado al viewport y áreas seguras. Entrada flotante oculta en contacto y legales. |
| Idiomas/precios | ES/EN; se eliminan «diez puestos» y promesas de conexión en 30 minutos. Se distingue catálogo de especialidades de alcance contratado. Cupos/tarifas no inventados: se remiten a propuesta. |
| Medición | Eventos locales `simple:analytics`, allowlist y sin datos personales. Son un punto de integración, no analítica persistida ni un dashboard ya conectado. |
| Pruebas | 4 pruebas unitarias y 26 pruebas Chromium (desktop/móvil), todas aprobadas. Incluyen 360/390/1024/1440 px, HTTP 500, offline, timeout, HTML 200, consentimiento, ES/EN y axe WCAG A/AA en home/demo/contacto. |
| Performance | Lighthouse móvil sobre build local: rendimiento 90, accesibilidad 100, buenas prácticas 100, SEO 100; LCP 3,1 s, CLS 0. No es una medición de producción ni acredita WCAG por sí sola. |
| Dependencias | Actualizaciones compatibles: Vite 6.4.3 y transitivas. `npm audit`: 0 vulnerabilidades en la validación. |

Vista previa: http://127.0.0.1:4199/. Ejecutar `npm run build`, `npm test` y `npm run test:e2e` desde el repo para reproducir las comprobaciones (Playwright requiere Chromium instalado).

**Pendiente explícito:** conversación libre con backend aislado (3B), condiciones comerciales definitivas, caso/testimonio autorizado, captura real de alta resolución y dispositivo móvil físico. Las pruebas de contacto interceptan el POST; no se envió un lead ni se verificó entrega real en n8n/WhatsApp. El frontend acepta acknowledgements explícitos de n8n (`message: Workflow was started`), `accepted/success: true`, estados `accepted/queued/success` o HTTP 204; contratos distintos deben verificarse antes de ampliarlo.

**Publicación actual:** `simple-landing` recreado el 2026-09-19 con autorización explícita del usuario, sin modificar secretos ni compose y sin recrear otros servicios. Versión interna y pública coincidentes, healthcheck correcto y 68 pruebas públicas aprobadas.

Imagen de preview histórica (no desplegada): `simple-landing:visual-preview-20260918`. La imagen activa, los identificadores y el rollback están registrados en la [release actual](RELEASE_ECOSISTEMA_2026-09-19.md). Build desde el working tree, sin commit automático, pull, tar ni upload.

Las casillas de las etapas siguientes conservan el alcance de aceptación original; la tabla anterior es el estado de entrega y distingue qué depende de información externa.

Base: [auditoría del despliegue](AUDITORIA_LANDING_2026-09-18.md), [historial de mejoras](PLAN_LOOP_LANDING.md) y revisión visual de Darwin, Yalo y Botmaker. Este plan define la próxima etapa sin invalidar lo ya realizado.

## 1. Objetivo y dirección

Que un visitante entienda qué hace Simple, vea una tarea resuelta y pueda conversar sobre su negocio sin tener que interpretar la arquitectura.

**Diagnóstico visual:** la identidad actual es coherente, pero todavía no alcanza el pulido de la referencia. El problema es la composición: demasiado protagonismo del esquema técnico y los retratos, demostración tardía, captura poco legible y repetición de tarjetas. No se resuelve agregando efectos.

### Conservar

- Identidad tinta/papel/verde y tipografías actuales, salvo problemas de legibilidad o rendimiento.
- Diferencial: sistemas existentes + datos de origen + aprobación humana.
- Precio visible, condicionado a aclarar alcance y consumo.
- Roles de los agentes, con menor protagonismo que sus tareas.

### Cambiar

- Del diagrama de arquitectura al producto como protagonista del hero.
- De catálogo de personas a tareas concretas con un resultado visible.
- De muchos bloques con igual peso a una jerarquía clara: promesa, demostración, evidencia y conversación.
- De CTA únicamente comercial a «Hablá con Simple» y una alternativa humana siempre disponible.

No copiar ilustraciones, textos ni identidad de terceros. No inventar testimonios, porcentajes, certificaciones ni garantías de infalibilidad.

## 2. Nueva estructura de la home

1. **Hero:** una promesa comprensible + demostración breve del producto. CTA principal «Hablá con Simple» cuando exista chat operativo; secundario «Solicitar una demo». Antes de eso, «Ver cómo funciona» abre una demo guiada rotulada.
2. **Integraciones:** una franja compacta de sistemas compatibles, distinguiendo integración disponible de prevista; no presentarlos como clientes o partners sin autorización.
3. **Una tarea resuelta:** tres escenarios seleccionables — consultas/stock, cobranzas y reservas. Mostrar entrada → consulta de información → respuesta/preparación → aprobación humana cuando corresponda. Publicar solo escenarios comprobados.
4. **Evidencia:** un caso autorizado, con problema, resultado y período. Hasta tenerlo, mostrar evidencia de funcionamiento sin llamarla caso de éxito.
5. **Staff compacto:** tres o cuatro agentes, tarea primero y nombre después. El catálogo completo permanece en la página de staff.
6. **Oferta y confianza:** desde USD 200, alcance real y enlace a condiciones; resumen breve de integración, límites y aprobación humana.
7. **FAQ y cierre:** cuatro objeciones prioritarias y acceso al chat o a una persona.

El chat del hero y el acceso flotante abren **la misma conversación**. No debe haber dos widgets, historiales separados ni dos barras flotantes que compitan.

## 3. Etapas de ejecución

### Etapa 0 — Base comercial fiable · P0

- [ ] Corregir el falso éxito de `Contact`: validar aceptación del backend, estado pendiente, bloqueo de duplicados, timeout, error recuperable y conservación de datos.
- [ ] Probar respuestas 2xx aceptadas según contrato, 4xx, 5xx, desconexión y doble envío. Un 2xx por sí solo no prueba la entrega final a una persona.
- [ ] Confirmar significado de «19 agentes», «diez puestos» y «staff completo» y unificar la oferta.
- [ ] Definir cupo incluido, excedentes, implementación y condiciones reales. No inventar cantidades para completar el diseño.
- [ ] Registrar línea base de visitas, inicios de formulario y solicitudes aceptadas, si existe analítica; de lo contrario instrumentarla de forma proporcional y respetuosa de la privacidad.

**Aceptación:** ningún fallo simulado produce confirmación de recepción; el usuario puede reintentar; home, precios y futura base comercial del chat no se contradicen.

### Etapa 1 — Hero y dirección visual · P1

- [ ] Diseñar primero una única composición de hero, escritorio y móvil, antes de extenderla al sitio.
- [ ] Probar un titular orientado al trabajo: «Atendé consultas y gestioná cobranzas con IA conectada a tu negocio». Es una hipótesis, no copy definitivo.
- [ ] Convertir el chat/producto en pieza visual dominante: una consulta, evidencia de origen y una respuesta; sin mensajes ni indicadores que simulen actividad en vivo cuando no la hay.
- [ ] Mover el circuito técnico a la explicación de plataforma y reducir el protagonismo de cifras internas.
- [ ] Definir una escala consistente de títulos, cuerpo, separaciones y superficies. Reservar verde para acciones y énfasis, no para todos los elementos.
- [ ] Evitar títulos excesivamente partidos, tarjetas dentro de tarjetas, marcos de navegador innecesarios y animación decorativa permanente.
- [ ] Revisar en navegador a 1440, 1024, 390 y 360 px, con capturas comparables contra la versión actual.

**Aceptación:** título, explicación breve y CTA aparecen en la primera pantalla móvil habitual; la demostración comienza inmediatamente después. Sin recortes, desplazamiento horizontal, texto ilegible ni movimiento obligatorio. Revisión humana del aspecto, no solo build.

### Etapa 2 — Producto, evidencia y resto de la home · P1

- [ ] Reordenar la home según la estructura propuesta; evitar repetir en hero, showcase y pilares la misma explicación.
- [ ] Sustituir la captura borrosa por una captura real y anonimizada de al menos 1280 px de ancho para escritorio.
- [ ] Preparar recorte móvil con una alerta/tarea legible y opción de ampliar. No achicar todo el dashboard para que entre.
- [ ] Reducir retratos y acompañarlos de una mini muestra del trabajo; no ocultar que son agentes digitales.
- [ ] Incorporar caso/testimonio solo con evidencia y autorización. Si falta, no bloquear el resto del rediseño ni crear un placeholder que parezca real.
- [ ] Compactar las explicaciones repetidas y revisar también precios, contacto y navegación para mantener coherencia.
- [ ] Actualizar ES y EN conjuntamente; no dejar rutas con promesas comerciales distintas.

**Aceptación:** se puede ver una tarea resuelta antes de recorrer el staff; captura legible en móvil; diferencia explícita entre ejemplo y operación real; no hay claims sin respaldo. La longitud se reduce eliminando redundancia, no a costa de comprimir la lectura.

### Etapa 3 — Chat público · P1, con dos entregas

#### 3A. Experiencia guiada segura

- [ ] Construir panel accesible y carga bajo demanda. En móvil, panel adaptado a teclado y áreas seguras; en escritorio, lateral sin tapar la navegación.
- [ ] Ofrecer recorridos con datos ficticios y rótulo persistente «Demostración con datos de ejemplo».
- [ ] No presentar una secuencia prefijada como conversación de IA libre. CTA de esta etapa: «Probar la demo guiada».
- [ ] Validar visualmente apertura, cierre, elección de escenario, historial, error y paso a contacto.

**Aceptación:** demo útil sin backend operativo, sin envío de datos de visitantes y sin falsa conexión a su empresa. Puede publicarse independientemente del chat libre si está claramente rotulada.

#### 3B. Conversación real sobre Simple

**Inicio propuesto:** «Soy el asistente de Simple. ¿Qué tarea te gustaría dejar de hacer a mano?»

Opciones: atención por WhatsApp, stock/pedidos, cobranzas y «¿Sirve para mi empresa?». Permitir texto libre, sin pedir email para comenzar.

Flujo: identificar necesidad → preguntar solo el contexto necesario (por ejemplo, sistema utilizado) → explicar capacidad disponible → ofrecer demo guiada o contacto humano. Solicitar datos de contacto solo al pedir seguimiento, indicando su finalidad.

- [ ] Inventariar APIs y capacidades existentes en hub/fastapi antes de elegir implementación. No se ha verificado aún un endpoint público reutilizable; no asumir que existe.
- [ ] Definir contrato del endpoint: sesión anónima aislada, mensajes y longitud máximos, respuestas, timeout, estados de error y aceptación del contacto.
- [ ] Crear o reutilizar una capa de backend específica para la landing, sin credenciales de proveedor en el navegador.
- [ ] Responder desde contenido comercial aprobado/versionado; ante alcance o precio desconocido, reconocerlo y derivar. Nunca inventar descuentos, integraciones o fechas.
- [ ] Mantener herramientas operativas deshabilitadas: sin acceso a tenants, ERP, archivos internos, historial de WhatsApp, cobros, facturas o escrituras reales.
- [ ] Si se reutiliza infraestructura del hub, usar una configuración comercial aislada y mínimo privilegio; no exponer directamente su router operativo.
- [ ] Implementar límites por sesión y origen de abuso, concurrencia, gasto global y un interruptor para desactivar el chat libre. CORS o el prompt no son controles suficientes.
- [ ] Tratar mensajes y contenido recuperado como datos no confiables; no renderizar HTML arbitrario. Probar inyección de instrucciones, enlaces peligrosos y fuga entre sesiones.
- [ ] Definir aviso de IA, minimización de datos, retención y borrado; no guardar texto de conversaciones en analítica ni persistirlo indefinidamente en el navegador.
- [ ] Mostrar estado de conexión y errores recuperables; si el servicio falla, ofrecer demo guiada o contacto, no una respuesta fingida.
- [ ] Derivar a contacto con resumen solo si el visitante lo acepta. Diferenciar «solicitud recibida» de reunión agendada o mensaje efectivamente leído.

**Aceptación:** pruebas de preguntas comerciales conocidas/desconocidas, intento de cambiar precios, solicitud de datos privados, aislamiento de sesiones, exceso de cuota, timeout y backend caído. Ninguna acción operativa disponible. Contacto funcional sin chat. Revisión de seguridad y privacidad antes de habilitar conversación libre.

### Etapa 4 — Validación, publicación y aprendizaje · P1

- [ ] Build y pruebas de navegación, formulario, idioma, chat y contacto alternativo.
- [ ] Teclado completo, foco al abrir/cerrar el panel, Escape, anuncios accesibles de mensajes, contraste y reducción de movimiento. Sin superposición con la barra móvil existente.
- [ ] Revisar en navegador escritorio y móvil, incluyendo teclado móvil real cuando haya dispositivo; una ventana estrecha no lo reemplaza.
- [ ] Medir Lighthouse con condiciones repetibles; objetivo orientativo móvil ≥90 performance, ≥95 accesibilidad y CLS ≤0,1, sin afirmar cumplimiento hasta medirlo. La nota automática no reemplaza pruebas manuales.
- [ ] Mantener el cliente de chat fuera de la descarga crítica inicial; evitar video automático y optimizar imágenes/fuentes.
- [ ] Publicar solo tras aprobación, siguiendo el runbook existente. Conservar versión anterior y verificar home, precios, contacto y chat contra el contenedor publicado.
- [ ] Habilitar chat libre gradualmente con bandera de activación; ante abuso/costo/fallos, volver a demo guiada sin retirar la landing.

**Aceptación:** revisión visual completada, rutas principales operativas, ausencia de regresiones relevantes, versión publicada verificada y reversión posible.

## 4. Métricas y decisiones posteriores

Eventos mínimos: `demo_open`, `demo_scenario_complete`, `chat_open`, `chat_first_message`, `chat_response_error`, `human_contact_requested`, `contact_accepted`. Sin texto libre, email ni nombre en eventos analíticos; deduplicar para evitar inflar conversiones.

- Medir solicitudes aceptadas / sesiones y reuniones efectivas / solicitudes, además del uso del chat.
- Observar preguntas sin respuesta, errores, latencia y costo por conversación útil.
- Línea base previa y revisión después de 2–4 semanas, si el volumen es suficiente. Con poco tráfico, priorizar pruebas de comprensión con usuarios; no declarar un ganador por unos pocos clics.
- No optimizar solo aperturas de chat: el resultado esperado es comprensión y contacto útil, no conversaciones largas.

## 5. Dependencias y orden de trabajo

| Entrega | Dependencia | Puede avanzar sin ella |
|---|---|---|
| Base fiable | Contrato de contacto y condiciones comerciales | Corrección de manejo de errores y diseño visual |
| Hero/producto | Captura anonimizada y escenario comprobado | Composición con ejemplo rotulado |
| Evidencia | Autorización y datos de un caso | Resto de la home, sin prueba social inventada |
| Demo guiada | Diseño y guion validado | No necesita conexión al ERP ni modelo de IA |
| Chat libre | Backend aislado, contenido comercial, cuotas, privacidad y pruebas | Todo el rediseño y demo guiada |

Orden: **Etapa 0 → hero → home y demo guiada → backend/chat libre → validación y publicación de cada entrega aprobada**. Se puede validar y publicar el rediseño sin esperar el chat libre. Evitar rediseñar todo y conectar el hub en un único cambio.

Áreas de código ya identificadas: `src/App.jsx`, `src/components/Hero.jsx`, `HomeShowcase.jsx`, `HomeStaffPreview.jsx`, `HomeProof.jsx`, `HomePillars.jsx`, `MobileCtaBar.jsx`, `Contact.jsx`, `src/index.css`, `src/locales.es.js` y `src/locales.en.js`. El alcance de backend se define después del inventario, no se asigna a rutas inventadas.

## 6. Fuera de alcance inicial

- Autoservicio de contratación, cobros o conexión de cuentas de clientes desde el chat público.
- Voz, avatares animados, entrenamiento con conversaciones de visitantes y acceso general al elenco operativo.
- Cambiar identidad, reescribir el framework o agregar una plataforma de mensajería completa sin necesidad comprobada.
- Prometer porcentajes de mejora, implementación instantánea o ausencia de errores.