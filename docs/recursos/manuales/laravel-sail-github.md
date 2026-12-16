# Compartir un proyecto de Laravel Sail por GitHub

Al subir un proyecto **Laravel Sail** a GitHub, la carpeta `vendor/` (que contiene el ejecutable `vendor/bin/sail`) queda excluida por `.gitignore`. Para que cualquier compañero o tú mismo en otro equipo pueda clonar y levantar el proyecto sin tener PHP instalado localmente, sigue estos pasos.

## 1. Preparar el repositorio en el equipo de origen

Antes de hacer el primer `push`, publica los `Dockerfile` de Sail para que formen parte del repositorio:

```bash title="Publicar los Dockerfiles de Sail y subirlos a GitHub"
./vendor/bin/sail artisan sail:publish
git add docker/ compose.yaml
git commit -m "chore: publish sail dockerfiles"
git push
```

## 2. Clonar y levantar el proyecto en otro equipo

1. Clona el repositorio y crea `.env` a partir de `.env.example`:
   ```bash
   git clone https://github.com/<usuario>/<repositorio>.git
   cd <repositorio>
   cp .env.example .env
   ```
2. Instala las dependencias de `vendor/` (incluido Sail) usando un contenedor efímero de Composer:
   ```bash
   docker run --rm -v "$(pwd):/app" -w /app composer:2 install --ignore-platform-reqs
   ```
3. Levanta la pila de contenedores, genera la clave de la aplicación y ejecuta migraciones + seeders:
   ```bash
   ./vendor/bin/sail up -d --build
   ./vendor/bin/sail artisan key:generate
   ./vendor/bin/sail artisan migrate --seed
   ```

## 3. Limpiar y reconstruir en caso de error de volúmenes

Si al cambiar credenciales o motor de base de datos aparece un fallo en el contenedor de PostgreSQL o MariaDB, limpia contenedores y volúmenes y vuelve a construir:

```bash title="Reinicio completo de contenedores y volúmenes"
./vendor/bin/sail down --rmi all -v
./vendor/bin/sail up -d --build
```

---

[:lucide-arrow-left: Volver a manuales adicionales](index.md)
