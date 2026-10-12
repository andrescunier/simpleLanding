# Plan loop — landing simple.cumar.com.ar

Referencia de calidad: [getdarwin.ai/es](https://www.getdarwin.ai/es). No copiar: igualar **síntesis, claridad de conceptos, componentes y animaciones**.

## Actualización publicada · 2026-09-19 · 12:30 UTC

Ecosistema explícito: ecommerce, pagos, conversaciones, datos, ERP y CRM. Título/metadata y tarjeta social «IA para el trabajo de todos los días». Versión `20260919T123002Z-aba0ddba`, 72 pruebas públicas aprobadas. [Estado y rollback](RELEASE_PULIDO_2026-09-19.md).

## Último pulido publicado · 2026-09-19 · 12:05 UTC

[Detalle y rollback](RELEASE_PULIDO_2026-09-19.md). 32 marcas, sin referencia comercial a n8n en home, operación centralizada, más movimiento finito, footer sin enlaces repetidos y titular con descendentes completos. Versión `20260919T120519Z-256b44aa`; 70 pruebas de navegador aprobadas contra producción. Mantiene la demo guiada y los límites de integración.

## Estado actual · 2026-09-19 · tres loops publicados

[Release de ecosistema](RELEASE_ECOSISTEMA_2026-09-19.md): home sin precio repetido, 22 conexiones explorables con alcance explícito, automatizaciones animadas, multitenant, multimoneda y análisis. Rediseño global y demo guiada publicados con autorización. 68 pruebas de navegador aprobadas tanto localmente como en producción; 4 unitarias. Versión pública `20260919T030732Z-b78f478b`. Backend de chat libre pendiente. Los loops siguientes son historial, no certificación de calidad visual absoluta ni mediciones actuales de Lighthouse.

## Estado 2026-09-17 · loop 1 completo (10/10 en producción)

Lighthouse mobile (preview local): **Perf 92 · A11y 100 · BP 100 · SEO 100**. Bundle inicial 646 → 368 KB (EN bajo demanda, páginas secundarias con `lazy`).

| # | Hecho | Componente |
|---|---|---|
| 1 | Reveal on scroll + stagger + hover unificado + reduced-motion | `ui/Reveal.jsx`, `index.css` |
| 2 | «Así se ve»: WhatsApp real de Andi + browser frame SimpleDash | `HomeShowcase.jsx` |
| 3 | Staff cards con foto grande y CTA «Poné a X a trabajar» | `StaffCard.jsx`, `HomeStaffPreview.jsx` |
| 4 | 3 pilares ● ■ ▲ con micro-ilustraciones animadas | `HomePillars.jsx` (reemplaza `HomeBenefits`) |
| 5 | 3 bloques alternados con promesa en negrita + mocks HTML | `HomeStories.jsx` |
| 6 | Tabs Dato real · Evidencia · Escalación (teclado OK) | `HomeConcepts.jsx` |
| 7 | Prueba honesta: USD 200 · 10 módulos · 19 agentes · AR·UY; testimonio apagado | `HomeProof.jsx` |
| 8 | FAQ acordeón accesible (6 objeciones) | `HomeFaq.jsx` |
| 9 | Cierre con chip de precio + footer con módulos | `HomeClosingCta.jsx`, `Footer.jsx` |
| 10 | Fotos 2 MB → 40 KB, fonts no bloqueantes, code-split, `locales.en` lazy, nginx gzip+cache, robots/sitemap | `App.jsx`, `i18n.jsx`, `docker-nginx.conf` |

Herramientas: captura `node C:\cumar\ops\tmp-pw\landing-shot.mjs <url> <tag>` (1440 + 390 con scroll para reveals) · Lighthouse `npx lighthouse … && python C:\cumar\ops\tmp-pw\lh-summary.py` · deploy `bash /mnt/c/cumar/ops/scripts/deploy/redeploy_landing.sh`.

## Estado 2026-09-18 · loop 3 cerrado (10/10 revisiones)

Home en producción: **~4.9k px desk / ~7.1k mob** (antes ~7.8k / ~11.4k). Lighthouse mobile: Perf 80 · A11y 100 · BP 100 · SEO 100 · CLS 0.001.

| # | Hecho |
|---|---|
| 3.1 | Home = Hero → Proof → Staff → Showcase → Pillars → FAQ(4) → CTA. Stories+Concepts → `/plataforma`. Circuito solo desktop. Staff 4 cards. Fotos landscape→portrait. Branding PNG comprimidos. |
| 3.2 | Pilares más bajos, OG regenerado con ●■▲, padding hero. |
| 3.3 | Labels proof cortos, ActorPage sin glow radial, StaffGovernance compacto. |
| 3.4 | Revisiones r1–r10 (home/casos/precios/contacto/actor/mobile). Fronts pesados PNG→JPG (~3.5 MB → ~0.6 MB). |

Commits: `2e9bb82` · `aaa124d` · `b9ee869` · (+ fronts).

### Calidad agentes (19/19)
| Check | Resultado |
|---|---|
| JPG propios | 19/19 |
| MD5 únicos | 19/19 (Sofía ≠ Nidia) |
| Tamaño | 40–78 KB c/u |
| Dimensiones | 720×720 o 720×900 portrait |
| Featured home | andi, mateo, francisco, sofía |

### Deuda loop 4
- Screenshot SimpleDash real ≥1280px (hoy `preview-dashboard.png` 640×250 se ve blanda).
- `/plataforma` sigue larga (v8 + stories).
- Self-host fonts (Syne/Outfit) para Perf >80.
- Testimonio real cuando exista.

---

## Estado 2026-09-17 (noche) · loop 2 completo — sitio entero en la paleta nueva

Cada iteración se commiteó y desplegó (`d1f22ba` → `59d171d`). Lighthouse mobile **en producción**: Perf 80 · A11y 100 · BP 100 · SEO 100.

| # | Hecho | Componente |
|---|---|---|
| 2.0 | Repo saneado: `node_modules`/`dist` fuera de git, `.gitignore`, identidad de commit | `.gitignore` |
| 2.1 | **Mojibake** (`usÃ¡s`, `Â·`) corregido en 14 archivos; rompía también `split(' · ')` → cards decían «Andi · ERP». Home recortada (Canales/Integraciones/Rubros → `/plataforma`), proof compacta con marquee, hero sin figura suelta | `HomeProof.jsx`, `App.jsx`, `Hero.jsx` |
| 2.2 | Interiores: `PageIntro` oscuro (mismo lenguaje que el hero), remapeo sistemático azul→verde y slate→ink en 33 archivos, `/contacto` oscuro con form blanco, `/staff` con `StaffCard` | `PageIntro.jsx`, `Contact.jsx`, `Actors.jsx` |
| 2.3 | `ActorPage` y `CasePage` con hero oscuro, antes/después en voltage | `ActorPage.jsx`, `CasePage.jsx` |
| 2.4 | Pitch con logo nuevo, `PitchBackdrop` ink+voltage (sin navy), Simple Bots / OperatingModel en `--ink` | `PitchBackdrop.jsx`, `PitchDeck.jsx` |

Lección: **no editar fuentes con `Get-Content`/`Set-Content` de PowerShell** (lee ANSI → mojibake). Usar Python con `encoding='utf-8'` o el editor.

Captura por pantallas: `node C:\cumar\ops\tmp-pw\landing-slices.mjs <url> <tag> [desk|mob]` → `%TEMP%\landing-shots\<tag>\`.

## Loop 3 (candidatos)

- `/plataforma` sigue larga (~10.5k px, 12 pantallas): Solution/Fronts/Brainiac/Human son v8; fusionar o mover Brainiac + Human a `/enfoque`.
- Perf mobile 80 en prod: render-blocking (fonts de Google), bfcache, `Cache-Control` en `index.html`. Self-host de Syne/Outfit.
- Screenshot real de SimpleDash a 1280px (hoy 640px, se ve blanda) — requiere cuenta demo.
- OG image desde el hero real (hoy PIL).
- Testimonio real → `home.proof.testimonial.enabled = true`.
- Revisión Sofía/Tomás del home nuevo → hallazgos a este archivo.

---

## Plan original (loop 1)

## Qué hace bien Darwin (y qué nos falta)

| Concepto | Darwin | Nosotros hoy | Gap |
|---|---|---|---|
| Un titular, una promesa | «Delega las conversaciones con clientes a los empleados-IA» + 1 CTA | Hero v2 ok | Bajar ruido debajo del hero |
| Prueba social arriba | Logos de clientes + badge Meta Partner | Franja USD 200 / sin migrar / staff incluido | No tenemos logos → usar **módulos en producción** y **fotos/pantallas reales**, nunca logos inventados |
| Producto en pantalla | 1 screenshot grande del dashboard con browser frame | Screenshot chico en versiones previas, hoy ninguno en home | Sección «Así se ve» con SimpleDash + WhatsApp real |
| Empleados IA como cards | Nombre · rol · «Contrata a X hoy» | HomeStaffPreview (5 cards) | Cards más grandes, hover, CTA verbo («Poné a Andi a trabajar») |
| 3 pilares | Especializados · Precisión auditada · Escalación humana | 4 beneficios genéricos | Reducir a 3, cada uno con micro-ilustración geométrica |
| Secciones alternadas | Título grande con **frase en negrita** + imagen, 3 veces | No existe | Alternar: Agentes / APIs / Vos decidís |
| Tabs conceptuales | Humanizado · Aprendizaje · Personalidad | No existe | Tabs: Dato real · Evidencia · Escalación |
| Métricas con voz | 90% · 30% · 2X con nombre y cargo | No hay clientes citables | **No inventar**. Usar métricas propias verificables (módulos, países, canales) hasta tener testimonios reales |
| FAQ | 6 preguntas | Sin FAQ | FAQ con las objeciones de Sofía/Tomás |
| Animación | Malla 3D suave en hero, fades por scroll, hover en cards | animateMotion en circuito | Reveal on scroll + hover consistentes, `prefers-reduced-motion` |

## Reglas del loop

- Cada iteración: **1 sección**, build, screenshot 1440 y 390, comparar, deploy solo si mejora.
- Screenshot: `chrome --headless=new --screenshot` contra `vite preview` (puerto 4199) o prod.
- Copy: máx. 1 idea por título, ≤ 2 líneas de cuerpo. ES y EN a la vez (`src/locales.js`, misma estructura).
- Nada de social proof falso: sin logos de clientes, sin porcentajes sin fuente. Sí: pantallas reales, actores reales, módulos reales.
- Paleta: tinta `#10131a`, papel `#f2f3f0`, voltage `#1ec98a`. Figuras: ● agente · ■ API/sistema · ▲ decisión humana.
- Sin CUIT / razón social hasta que existan.
- Deploy: `SKIP_SAVE=1 ALIAS=latest bash ops/scripts/deploy/build_save_image.sh landing` + `docker compose up -d --no-deps --force-recreate simple-landing`.

## Iteraciones

### 1 · Motion base (transversal)
- Hook `useReveal` (IntersectionObserver) → clase `.reveal` / `.reveal-in`; stagger por hijo.
- Hover unificado en cards: `translateY(-2px)` + sombra; botones con `scale(0.98)` en active.
- `@media (prefers-reduced-motion: reduce)` apaga todo.
- Done cuando: hero, proof y staff entran con fade/slide y no hay saltos de layout.

### 2 · «Así se ve» (producto en pantalla)
- Nueva sección después de la franja de precio: browser frame con `preview-dashboard.png` + burbuja WhatsApp real (Andi respondiendo stock desde ERP).
- Un título: «El chat es la puerta. El dato está en tu ERP.»
- Done cuando: la pantalla se lee a 1440 y 390 sin recortes.

### 3 · Staff cards nivel Darwin
- Cards más grandes (foto arriba, rol, 1 línea, CTA verbo). Fila horizontal con snap en mobile, grid 5 en desktop.
- Título: «Conocé al staff». CTA por card: «Poné a {name} a trabajar →».
- Done cuando: hover con foto que crece 2% y borde voltage; foco accesible.

### 4 · 3 pilares con geometría
- Reemplazar HomeBenefits (4) por 3: **Agentes** (●) operan · **APIs** (■) conectan · **Vos decidís** (▲) escalación humana.
- Micro-ilustración SVG por pilar, animación de entrada.
- Done cuando: cada pilar ≤ 14 palabras de cuerpo.

### 5 · Secciones alternadas (3)
- Bloque 1: «Atendé por WhatsApp **sin inventar stock**» + captura chat.
- Bloque 2: «Cobrá lo vencido **sin perseguir a nadie**» + captura Xubio/tablero.
- Bloque 3: «Reservá y coordiná el hotel **con evidencia**» + captura hotel.
- Cada uno con CTA «Ver caso →» al caso real.
- Done cuando: alternan imagen izq/der y la negrita marca la promesa.

### 6 · Tabs de concepto
- Tabs: **Dato real** · **Evidencia** · **Escalación**. Cada tab: 2 líneas + mini diagrama.
- Done cuando: cambia con animación y funciona por teclado.

### 7 · Prueba honesta
- Franja: «10 módulos en producción · AR · UY · 8 canales» con lista de módulos reales (dash, hotel, tienda, marketplace, fintech, RMA, campaña, Xubio, Tango, API).
- Placeholder de testimonio **apagado** hasta tener uno real (dejar componente listo, sin contenido inventado).

### 8 · FAQ
- 6 preguntas: ¿es un chatbot? · ¿tengo que migrar? · ¿qué incluye USD 200? · ¿qué pasa si se pasa el cupo de tokens? · ¿quién aprueba lo sensible? · ¿en qué países opera?
- Acordeón accesible con animación de altura.

### 9 · Cierre + footer
- CTA final con precio y 1 frase. Footer con módulos, legal, API.
- Done cuando: sin duplicar el CTA del header en mobile (MobileCtaBar ya lo tiene).

### 10 · Pulido y performance
- Precargar fuentes (`<link rel="preload">`), `loading="lazy"` en imágenes bajo el fold, code-split de `PitchDeck` y páginas de actor.
- Lighthouse ≥ 90 performance / 100 accesibilidad en mobile.

## Backlog (después del loop)
- Testimonio real (pedir a un cliente) → prender componente de iteración 7.
- OG image generada desde el hero real (hoy `public/og.png` es un render PIL).
- CUIT / razón social → legal y footer (MEJORAS.md).
