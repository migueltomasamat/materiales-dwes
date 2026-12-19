# Historial de versiones (`materiales-dwes`)

Este repositorio sigue [**Versionado Semántico 2.0.0 (SemVer)**](https://semver.org/lang/es/) adaptado a apuntes docentes:

- **`MAJOR` (`X.0.0`):** cambio de curso con renovación mayor de *stack* (p. ej. nueva versión mayor de PHP/Laravel o transición a Rust) o reestructuración profunda del temario.
- **`MINOR` (`1.X.0`):** incorporación de nuevas unidades, manuales, figuras interactivas, boletines, rúbricas o funcionalidades del sitio.
- **`PATCH` (`1.0.X`):** corrección de erratas, actualización de enlaces, ajustes visuales o mejoras menores de redacción.

---

## [1.1.0] — 2026-12-19

### Añadido
- **Contenidos mínimos exigibles (`docs/guia/index.md`):** tabla de contenidos mínimos por unidad y resultado de aprendizaje (`UD1`–`UD9` / `RA1`–`RA9`), condiciones transversales mínimas de calidad y seguridad (`declare(strict_types=1)`, PSR-12/PSR-4, prevención SQLi/XSS) y delimitación frente a los niveles Notable y Excelente.

---

## [1.0.0] — 2026-12-19

Primera versión estable y completa del portal público de apuntes de **Desarrollo Web en Entorno Servidor (2.º DAW)** con **Zensical** y **GitHub Pages**.

### Añadido
- **Portada y Guía del módulo:** acceso rápido, mapa de unidades, guía didáctica consolidada en una página, resultados de aprendizaje (`RA1`–`RA9`) con filtro interactivo de criterios por RA, instrumentos de evaluación, bibliografía con portadas locales y datos de contacto.
- **Rúbricas detalladas de evaluación (`RA1`–`RA9`):** 66 criterios de evaluación con 5 niveles de consecución (330 descriptores concretos alineados con teoría, boletines y proyectos de clase).
- **Temario completo (`UD1`–`UD9`) y 9 boletines de ejercicios:**
  - **UD1:** arquitecturas web, Docker, Apache/Nginx, PHP 8.6, PhpStorm/VS Code, Xdebug, Composer y plantilla descargable `proyecto.zip`.
  - **UD2–UD6:** PHP 8.6, arrays/funciones/formularios, POO/PSR-4/excepciones, sesiones/autenticación/PHPUnit/Monolog y acceso a datos (PDO, MariaDB 11, SQLite, MongoDB 7) adaptados a **`ProyectoNetflix26-27`**.
  - **UD7–UD9:** **Laravel 13** (Blade/Inertia, Eloquent, Fortify, Spatie, Mailpit), servicios web REST/Sanctum/OpenAPI/Pest y arquitectura empresarial (Arquitectura Hexagonal, DDD, 20 conceptos de *System Design*, BI con SQL analítico, observabilidad, OWASP y CI/CD) adaptados a **`inmobiliariaDWES25-26` (DAWmobiliaria)**.
- **33 figuras interactivas HTML autocontenidas:** sincronización de tema claro/oscuro, autoaltura, controles explícitos por clic y botón `▶ Play` (2 s).
- **Apartado de Recursos completo:** índice + 8 manuales adicionales independientes, repositorios de código, vídeos explicativos por unidad, bibliografía, referencias y enlaces interesantes.
- **Exportación a PDF:** botón de impresión/PDF en el header (`pdf-export.js`) con maquetación A4 (`@media print`) y cambio automático a modo claro.
- **Documentación de mantenimiento:** `AGENTS.md`, `MANTENIMIENTO_CURSOS.md` y control de versiones (`VERSION`, `CHANGELOG.md`, `docs/versiones.md`).
