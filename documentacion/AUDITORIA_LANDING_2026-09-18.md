# Evaluación de landing Simple — 2026-09-18

## Alcance y evidencia

- Revisión de https://simple.cumar.com.ar/ en navegador, escritorio (1440 × 900) y viewport móvil (390 × 844), en español; revisión de contacto y precios.
- Contenedor `simple-landing`, imagen `simple-landing:latest`, estado healthy. `/version.json` interno y público coinciden: `20260918T144838Z-8006a0b0`.
- Referencias consultadas y vistas en navegador: [Darwin AI](https://www.getdarwin.ai/es), [Yalo](https://www.yalo.ai/) y [Botmaker](https://www.botmaker.com/es/).
- Auditoría heurística, no experimento de conversión, auditoría integral de accesibilidad ni nueva medición Lighthouse. Las métricas de las referencias son afirmaciones de sus sitios, no verificaciones independientes.
- Sin cambios de aplicación ni despliegue. Prueba de formulario interceptada en el navegador: no se generó un lead real.

## Dictamen

Simple tiene identidad visual consistente y una diferenciación defendible: conectar los sistemas existentes, operar con sus datos y conservar aprobación humana. La brecha principal no es estética: falta convertir arquitectura y catálogo de agentes en una promesa concreta, una demostración temprana y evidencia comercial.

## Qué tomar de las referencias

| Referencia | Patrón observado | Aplicación a Simple |
|---|---|---|
| Darwin | Promesa de delegar conversaciones; empleados por rol; CTA recurrente; clientes, testimonios y sello de partner | Explicar primero la tarea que deja de hacer el cliente; presentar después al agente. No imitar su promesa absoluta «Sin errores». |
| Yalo | Foco en ventas; resultados publicados (3× conversión, +40% ticket); testimonio identificado de Coca-Cola FEMSA | Un caso verificable con problema, proceso y resultado vale más que contar módulos. No trasladar sus métricas a Simple. |
| Botmaker | Categoría explícita, canales identificables; demo y cuenta gratis; integraciones y prueba social | Hacer visible el producto y ofrecer un siguiente paso concreto. No prometer autoservicio gratuito si Simple no lo tiene. |

Las referencias tampoco son perfectas: en esta sesión el reproductor de Botmaker mostró un error. Conviene una captura legible y fiable antes que depender de un video externo sin alternativa.

## Fortalezas de Simple

- Paleta tinta/papel/verde, tipografía y componentes coherentes.
- Precio de entrada visible y CTA principal reconocible.
- Tango y Xubio concretan la integración mejor que una promesa genérica de IA.
- Aprobación humana y ausencia de migración responden objeciones relevantes.
- Chat de ejemplo comprensible, FAQ y acceso móvil persistente al contacto.
- En el viewport móvil revisado no se observó desbordamiento horizontal del documento.

## Hallazgos priorizados

### P0 — Falso éxito del formulario (confirmado)

`src/components/Contact.jsx`, `handleSubmit`: no comprueba `response.ok`, silencia errores de red y ejecuta `setSuccess` incondicionalmente.

Prueba sobre la web publicada: interceptar únicamente `/api/contact`, responder HTTP 500 localmente y completar el formulario con datos ficticios. La interfaz mostró «El equipo de Simple recibió tu solicitud de reunión». El POST no llegó al servidor.

**Acción:** validar respuesta; presentar error recuperable conservando los campos; impedir dobles envíos mientras está pendiente; confirmar recepción solo tras aceptación del backend. La prueba demuestra el fallo del frontend, no que el backend real esté fallando actualmente.

### P1 — La portada explica arquitectura antes que beneficio

«Agentes que operan. APIs que conectan. Vos decidís.» tiene personalidad, pero pide al comprador entender APIs y deducir para qué le sirven. El cuerpo enumera stock, cobranza, reservas y canales a la vez.

**Acción:** priorizar una promesa operativa y un comprador; conservar la frase actual como explicación secundaria. Hipótesis de titular: «Atendé consultas y gestioná cobranzas con IA conectada a tu negocio». Subtítulo: «Simple consulta Tango, Xubio y tus sistemas para trabajar con datos reales. Tu equipo aprueba las acciones importantes».

### P1 — La demostración aparece tarde

Orden actual: hero → cifras → staff → demostración → pilares → FAQ → cierre. El título de la demostración aparece aproximadamente a 1.950 px en escritorio y 2.010 px en móvil; el bloque visual viene después. Antes de ver una tarea resuelta, el visitante ya recorrió el catálogo de personas.

**Acción:** mover la demostración antes del staff. Secuencia propuesta: promesa → integración/demostración → caso verificable → tareas/agentes → precio → objeciones → contacto.

### P1 — Capacidad propia no equivale a prueba social

USD 200, diez módulos, 19 agentes y AR/UY describen alcance/precio, no resultados de clientes. La home no presenta un testimonio identificado ni un resultado atribuible.

**Acción:** incorporar un caso autorizado con contexto, resultado medido y período. Hasta tenerlo, usar evidencia de funcionamiento explícitamente identificada; no inventar logos, porcentajes ni avales. Si una conversación es recreada, rotularla como ejemplo y no como prueba de una interacción real.

### P1 — Oferta comercial ambigua

La home anuncia 19 agentes y staff completo; `/precios` dice «diez puestos». No explica si son conceptos diferentes. Informa cupo mensual y excedente, pero no cantidad incluida ni tarifa de excedente.

**Acción:** unificar o explicar puestos/agentes; precisar consumo incluido, excedentes, implementación, impuestos y permanencia según las condiciones reales. El precio visible es una ventaja que pierde fuerza si el costo final queda indefinido.

### P2 — Producto poco legible en móvil

El chat se entiende, pero la captura de SimpleDash tiene 640 px de ancho nativo y sus textos quedan diminutos en móvil. La home mide aproximadamente 7.180 px en el viewport revisado; los tres pilares ocupan una porción importante antes de FAQ.

**Acción:** captura real de mayor resolución para escritorio y recorte focalizado/zoom para móvil; mostrar una tarea o alerta por vez. Compactar explicaciones repetidas antes de agregar nuevas secciones.

### P2 — Siguiente paso poco concreto

«Solicitar una reunión» es consistente, pero exige contacto antes de ofrecer una demostración directa. «Conocer al staff» conduce al catálogo en vez de mostrar valor rápidamente. En móvil se repite la reunión en el hero y en la barra fija.

**Acción:** CTA principal «Agendar demo de 20 minutos» solo si el proceso real permite cumplirlo; secundario «Ver cómo funciona» anclado a una demostración. Explicar qué obtiene el cliente y cuándo se responde; ocultar el CTA persistente redundante en contacto.

### P2 — Evitar absolutos difíciles de sostener

«Nada se inventa» puede interpretarse como garantía de infalibilidad. El cierre sugiere dejar sistemas conectados en una reunión de 30 minutos.

**Acción:** describir mecanismos y límites comprobables: consulta de fuentes, evidencia, escalación y alcance/plazo real de implementación. No adoptar el «Sin errores» de Darwin.

## Orden recomendado

1. Corregir y probar recepción/error del formulario.
2. Aclarar alcance y consumo del plan de USD 200.
3. Ajustar promesa y adelantar la demostración, sin rehacer la identidad visual.
4. Incorporar un caso real autorizado y mejorar la captura del producto.
5. Simplificar móvil y medir inicio de formulario, envío aceptado, errores y reuniones efectivas.

Los cambios de mensaje y orden son hipótesis para validar con usuarios/analítica; no se atribuye una mejora porcentual de conversión sin medirla.