# Instrucciones para agentes de IA (`materiales-dwes`)

Este repositorio contiene los apuntes públicos del módulo **Desarrollo Web en Entorno Servidor (DWES · 2.º DAW)** construidos con **Zensical** y desplegados en **GitHub Pages** (`.github/workflows/docs.yml`).

## Reglas editoriales y técnicas del proyecto

1. **Mantenimiento curso a curso:** antes de actualizar versiones de PHP, imágenes Docker, repositorios de clase o iniciar una transición a Rust, consulta siempre [`MANTENIMIENTO_CURSOS.md`](./MANTENIMIENTO_CURSOS.md).
2. **Estructura de páginas:**
   - La **Guía del módulo** (`docs/guia/index.md`), cada **Unidad Didáctica** (`docs/temario/udXX/index.md`) y cada **Boletín** (`docs/ejercicios/udXX.md`) se consolidan en **una sola página** con `hide: [navigation]` en el frontmatter (sin barra lateral izquierda; la tabla de contenidos derecha permanece ocultable desde el botón del header).
   - No crear los apartados *Temporalización*, *Recuperación* ni *Proyecto de 2ª evaluación* salvo indicación expresa del docente (los aspectos específicos de grupo se gestionan en **Aules**).
3. **Estilos globales (`docs/stylesheets/extra.css`):**
   - Todas las tablas del sitio (`.md-typeset__scrollwrap`, `.md-typeset__table`, `table:not([class])` y `.ce-table`) ocupan el **100 % del ancho** del contenido y llevan encabezado diferenciado en azul marino (adaptado a modo claro y oscuro).
4. **Figuras interactivas (`docs/assets/udXX/*.html`):**
   - Deben ser archivos HTML **100 % autocontenidos** (sin dependencias CDN externas que puedan fallar en redes escolares).
   - Se incrustan con `<iframe class="anatomy-embed" src="../../assets/udXX/..." loading="lazy"></iframe>`.
   - Deben implementar sincronización de tema (`window.addEventListener("message", ...)` escuchando `type: "anatomy-theme"`) y autoaltura (`postMessage({ type: "anatomy-resize", id, height }, "*")` + `ResizeObserver`).
   - Preferir controles explícitos por clic (sin disparar animaciones solo con *hover*) y botón **`▶ Play`** a la izquierda de los controles superiores con **2 segundos de pausa** entre pasos, respetando `prefers-reduced-motion`.
   - Verificar contraste en modo claro **y** oscuro (por ejemplo, texto oscuro sobre botones verdes claros en modo oscuro).
5. **Recursos locales:** no enlazar imágenes a servidores externos (como `aitor-medrano.github.io`); descargar logos/capturas necesarios en `docs/assets/` o sustituir diagramas por figuras interactivas propias.
6. **Exportación a PDF:** el sitio incluye botón de impresión/PDF en el header (`docs/javascripts/pdf-export.js`) y reglas `@media print` en `docs/stylesheets/extra.css` (cambia automáticamente a tema claro y abre `<details>` al imprimir). También se pueden generar PDFs por lotes desde consola usando el script `export_pdf.py` de la skill global `apuntes-fp-zensical`.
7. **Control de versiones (SemVer):** la versión vigente se mantiene sincronizada en `VERSION`, `CHANGELOG.md`, `docs/versiones.md`, `docs/index.md` y `copyright` de `zensical.toml`, etiquetando cada publicación relevante en Git (`git tag -a vX.Y.Z -m "..."`).
8. **Compilación y despliegue:** antes de hacer `commit` y `push` a `main`, verificar siempre con `uvx zensical build --clean` (`No issues found`).
