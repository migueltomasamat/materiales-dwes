# Guía de mantenimiento anual (curso a curso)

Este documento recopila todos los elementos del repositorio que **cambian de un curso escolar a otro** (versiones de PHP, imágenes Docker, repositorio del proyecto de clase, fechas de curso y futura transición a Rust) para que tanto el docente como cualquier agente de IA puedan actualizar los apuntes de forma rápida, consistente y sin dejar referencias antiguas.

---

## 1. Variables del curso actual (`2026-2027`)

| Variable | Valor actual | Dónde aparece / qué revisar al cambiar de curso |
| :--- | :--- | :--- |
| **Versión de los apuntes (SemVer)** | **`1.0.0`** (`v1.0.0`) | `VERSION`, `CHANGELOG.md`, `docs/versiones.md`, `docs/index.md`, `zensical.toml` (`copyright`) y etiqueta Git `vX.Y.Z` |
| **Curso escolar** | `2026-2027` (`26-27`) | `docs/index.md`, `docs/guia/index.md`, enlaces al proyecto de clase |
| **Versión de PHP** | **`8.6`** (`php:8.6-apache`, `php:8.6-fpm`) | `docs/temario/ud01/index.md`..`ud09/index.md`, `docs/ejercicios/ud03.md`..`ud09.md`, `docs/assets/ud01/Dockerfile.txt`, `docs/assets/ud01/proyecto.zip`, `docs/assets/ud01..ud09/*.html` |
| **Versión de Laravel** | **`13.x`** (PHP 8.3–8.6 · Sail + PostgreSQL 18 + Redis + Mailpit) | `docs/temario/ud07/index.md`..`ud09/index.md`, `docs/ejercicios/ud07.md`..`ud09.md`, `docs/assets/ud07..ud09/*.html` |
| **Composer** | `composer:2` | `Dockerfile` en `ud01/index.md`, `Dockerfile.txt`, `proyecto.zip` |
| **Extensiones PHP en Docker** | `mlocati/php-extension-installer` (`install-php-extensions`) | En PHP 8.5+ `opcache` está integrado en el núcleo y en PHP 8.6 se retiró `pecl`. Comprobar en futuras versiones si conviene migrar a `pie` (`ghcr.io/php/pie:bin`). |
| **MariaDB / MongoDB** | `mariadb:11` · `mongo:7` | `docker-compose.yml` en `ud01/index.md` y dentro de `docs/assets/ud01/proyecto.zip` |
| **Paquetes Composer de ejemplo** | `monolog/monolog: ^3.0`, `phpunit/phpunit` | `docs/temario/ud01/index.md` y futuras UDs |
| **Proyecto de clase UD2–UD6 (PHP)** | `https://github.com/migueltomasamat/ProyectoNetflix26-27/tree/mejoras` | `docs/temario/ud02/index.md`..`ud06/index.md`, `docs/ejercicios/ud02.md`..`ud06.md` |
| **Proyecto de clase UD7–UD9 (Laravel)** | `https://github.com/migueltomasamat/inmobiliariaDWES25-26` | `docs/temario/ud07/index.md`..`ud09/index.md`, `docs/ejercicios/ud07.md`..`ud09.md`, `docs/assets/ud07..ud09/*.html` |
| **IDE principal** | **PhpStorm** (alternativa: **VS Code**) | `docs/temario/ud01/index.md` (comparativa PhpStorm vs. VS Code) |
| **Versión de Zensical** | `uvx zensical` (workflow `.github/workflows/docs.yml`) | `.github/workflows/docs.yml` y `zensical.toml` |

---

## 2. Checklist para renovar el repositorio al inicio de un nuevo curso

Cuando comience un nuevo curso escolar (p. ej. `2027-2028`), un agente de IA puede seguir exactamente este orden:

### Paso A — Auditar versiones y enlaces antiguos
Ejecutar en la raíz del repositorio:

```bash
# 1. Localizar todas las menciones a la versión de PHP, Laravel e imágenes Docker
grep -rnE "php:8\.|PHP 8\.|Laravel 1|mariadb:|postgres:|mongo:|composer:|monolog/" docs/

# 2. Localizar enlaces a los repositorios de proyectos de cursos anteriores
grep -rnE "ProyectoNetflix|inmobiliariaDWES" docs/

# 3. Comprobar que no se haya colado ninguna imagen externa antigua
grep -rn "aitor-medrano.github.io/dwes2122/imagenes" docs/
```

### Paso B — Actualizar versión de PHP y entorno Docker (si cambia)
1. Verificar en Docker Hub la nueva imagen oficial (`php:X.Y-apache` y `php:X.Y-fpm`) y posibles *breaking changes* (como la retirada de `pecl` en 8.6 o la integración de `opcache` en 8.5).
2. Actualizar de forma **sincronizada** estos 4 sitios para que nunca diverjan:
   - `docs/temario/ud01/index.md` (plantillas Apache/Nginx, `.docker/Dockerfile`, `docker-compose.yml`, Xdebug y menciones de versión).
   - `docs/assets/ud01/Dockerfile.txt` (debe ser **idéntico** al `Dockerfile` de `ud01/index.md`).
   - `docs/assets/ud01/proyecto.zip` (regenerar con Python `zipfile` sin `.git/`, `__MACOSX/` ni `vendor/`, incluyendo el `Dockerfile`, `docker-compose.yml`, `apache.conf`, `php.ini`, `debug.ini`, `.env.example`, `.gitignore`, `README.md`, `src/composer.json` y `src/index.php`).
   - Textos y etiquetas de versión en figuras interactivas (`docs/assets/ud01/php-ecosistema.html`, `docs/assets/ud02/include-plantillas.html`, etc.).

### Paso C — Actualizar el proyecto de referencia de clase
1. Si cambia el repositorio o la rama del proyecto de clase (p. ej. `ProyectoNetflix27-28` o un nuevo proyecto), clonar en carpeta temporal, revisar sus clases/rutas/vistas y actualizar los enlaces y ejemplos en `docs/temario/ud02/` en adelante y `docs/ejercicios/`.

### Paso D — Preparación para la futura transición a **Rust**
El docente prevé migrar progresivamente el *stack* práctico de **PHP** a **Rust** en próximos cursos. Para facilitar esa transición sin romper lo común:
- En **UD1**, los bloques de arquitecturas (*Cliente/Servidor*, *SSR vs. SPA*, *3 capas*, *MVC*, *Decisiones de diseño*, *Servidores web* y *Docker*) ya están redactados como **fundamentos agnósticos del lenguaje**.
- Al migrar a Rust bastará sustituir únicamente:
  - En **UD1**: *Puesta en marcha* (imagen oficial `rust:1.x` + `cargo-watch` en Docker), *IDE* (VS Code + `rust-analyzer` o RustRover) y *Gestor de dependencias* (`Cargo` / `crates.io` en lugar de `Composer` / `Packagist`).
  - En **UD2+**: sustituir los ejemplos de PHP por Rust (p. ej. *Axum* / *Actix Web* + *Askama/Tera* para plantillas + *SQLx/SeaORM* para acceso a datos).

### Paso E — Verificación obligatoria antes de hacer `push`
```bash
# 1. Compilar el sitio completo sin avisos ni enlaces rotos
uvx zensical build --clean

# 2. Comprobar que proyecto.zip no supera ~10 KB ni contiene basura
unzip -l docs/assets/ud01/proyecto.zip
```
Comprobar también que todas las figuras `.html` embebidas con `<iframe class="anatomy-embed">` siguen respondiendo a `anatomy-theme` (claro/oscuro) y `anatomy-resize` (altura automática).
