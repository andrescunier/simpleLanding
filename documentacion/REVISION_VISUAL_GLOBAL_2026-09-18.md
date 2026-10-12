# Revisión gráfica global — Simple

**Actualización 2026-09-19:** esta pasada quedó incluida en la [release de ecosistema publicada](RELEASE_ECOSISTEMA_2026-09-19.md), con 68 pruebas públicas aprobadas. El resto del informe describe la validación histórica de esta segunda pasada.

## Alcance

Segunda pasada sobre el rediseño local: portada, enfoque, plataforma, staff, fichas de actores, casos, detalle de caso, precios, contacto, legales y pitch. No se modificó ningún otro repo, backend, secreto o contenedor.

### Cambios

- **Marcas:** `BrandIntegrations` comparte una grilla de logos, proporciones y contraste correctos. Tango/Xubio obtenidos del sitio oficial; WhatsApp mediante Simple Icons; SimpleDash utiliza la marca propia. Fuentes en `public/brands/SOURCES.md`. Se identifican como sistemas/canales, no como clientes o partners. El script no participa del runtime ni del build normal.
- **Imágenes:** `Portrait` utiliza variantes WebP de 96/256/480 px, `srcSet`, `sizes`, carga diferida y fallback. Se preservan las 19 fuentes JPG. `prepare-visual-assets.mjs` genera también 12 WebP de capturas sin ampliarlas artificialmente.
- **Portada:** mejor profundidad y contraste; avatar contextual en el ejemplo de trabajo, logos reales y retratos optimizados. Se conserva el recorrido de la demo y su naturaleza guiada.
- **Plataforma:** tablero construido con HTML/CSS en vez de ampliar una captura de 640 px; datos rotulados como ilustrativos. La captura antigua sigue accesible en la galería, limitada a su ancho. Se eliminan repeticiones del recorrido principal; la arquitectura permanece en un bloque desplegable.
- **Galería:** capturas locales optimizadas, ampliación de la imagen completa en diálogo nativo, Escape, bloqueo del scroll de fondo y devolución del foco al disparador. No se afirma que una imagen está en vivo. Selectores con `aria-pressed`.
- **Staff:** filtros por especialidad, tarjetas de menor altura y tratamiento de retratos uniforme. Los perfiles muestran tres especialidades relacionadas y enlace al catálogo completo.
- **Casos:** portadas con capturas retail/B2B/hotel ya presentes en el repo, identificadas como vistas del producto. Distribución y detalles utilizan visualización ilustrativa diferenciada. No se añadieron testimonios ni resultados medidos.
- **Precios/legal/pitch:** acción por plan, jerarquía del plan cloud, índice legal móvil, contraste legible, pitch con scroll para que no se pierda contenido; teclado no intercepta controles enfocados. Texto legal intacto.
- **Pie:** se elimina la nube duplicada de módulos; enlaces agrupados en dos columnas móviles.

## Verificación

- `npm run build`: aprobado, Vite 6.4.3.
- `npm test`: 4 pruebas aprobadas.
- `npm run test:e2e`: 62 pruebas Chromium aprobadas en desktop 1440×900 y móvil 390×844; pruebas adicionales a 360/1024 px.
- Rutas visitadas: principales, 19 actores, cuatro casos y las 12 diapositivas. Galería completa, filtros y ampliación/Escape/foco comprobados.
- Axe A/AA: sin violaciones detectadas en las vistas principales auditadas. Se corrigieron contrastes insuficientes heredados en badges, textos secundarios y selectores. No es certificación de accesibilidad integral.
- ES/EN comprobados. Sin imágenes rotas ni overflow horizontal en las rutas/anchos probados.
- Capturas revisadas en escritorio/móvil; se corrigió además la selección de resolución del retrato en móvil después de la inspección visual.
- `npm audit`: 0 vulnerabilidades.
- Todas las solicitudes de contacto se interceptan en tests: no se enviaron leads.

## Reproducción y artefactos

1. Instalar dependencias con el lockfile y disponer de Chromium de Playwright.
2. `npm run build`, `npm test`, `npm run test:e2e`.
3. **Después** de la suite completa ejecutar `npm run review:captures`: Playwright limpia `test-results` al iniciar otra ejecución.
4. Capturas de cada ruta en `test-results/visual-pages-*/full-page.png` y `viewport.png`; índices en `test-results/review/`. Son artefactos locales ignorados por git y por el contexto Docker.
5. `npm run assets:prepare` regenera recursos desde fuentes originales y sitios oficiales; requiere red. Los derivados ya están en `public`, por lo que un build normal no descarga marcas.

Vista previa: http://127.0.0.1:4199/.

## Límites / pendiente

- Publicada posteriormente con imagen nueva junto a los tres loops de ecosistema; no se utilizó la imagen histórica `visual-preview-20260918`.
- Se conservaron las fuentes visuales disponibles; el tablero ilustrativo no se presenta como captura auténtica ni acceso al backend. Sigue pendiente una captura autorizada de alta resolución con datos reales anonimizados.
- El chat sigue siendo demo guiada. Backend público aislado y conversación libre son trabajo aparte.
- No se renovó Lighthouse en esta pasada; las cifras previas son históricas. Falta prueba en dispositivo físico.