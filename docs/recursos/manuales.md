# Manuales adicionales

Guías prácticas transversales de configuración del entorno de trabajo, control de versiones, contenedores Docker, integración frontend y bases de datos que apoyan el desarrollo de las unidades [UD1](../temario/ud01/index.md)–[UD9](../temario/ud09/index.md).

---

## 1. Primera instalación en casa (PhpStorm y Docker)

Pasos rápidos para replicar el entorno del aula en tu equipo personal:

1. Descarga e instala [**PhpStorm**](https://www.jetbrains.com/es-es/phpstorm/) (gratuito con [licencia educativa JetBrains](https://www.jetbrains.com/community/education/)) o [**VS Code**](https://code.visualstudio.com/).
2. Instala [**Docker Desktop**](https://www.docker.com/products/docker-desktop/) (en Windows activa previamente WSL2; en Linux puedes instalar **Docker Engine** directamente desde [docs.docker.com/engine/install](https://docs.docker.com/engine/install/)).
3. En PhpStorm selecciona **Get from VCS** y pega la URL del repositorio de clase (consulta la lista en [Repositorios de código](repositorios.md)).
4. Para levantar rápidamente un proyecto PHP sin `docker-compose.yml` propio, abre una terminal en la raíz del proyecto y lanza un contenedor **PHP 8.6 + Apache**:

```bash title="Contenedor rápido PHP 8.6 + Apache en el puerto 8080"
docker run --name dwes-php -d -p 8080:80 -v "$(pwd):/var/www/html" php:8.6-apache
```

*(Para proyectos completos con Composer, Xdebug y MariaDB, utiliza la plantilla [`proyecto.zip`](../assets/ud01/proyecto.zip) descrita en la [UD1](../temario/ud01/index.md).)*

### Máquina Virtual Debian de apoyo

Si necesitas un entorno Linux virtualizado listo para importar en VirtualBox:

- [Imagen de Máquina Virtual Debian 12 (Google Drive)](https://drive.google.com/file/d/10N8L-2CPpyh35RfZHldbpVqLkc2gWzg9/view?usp=sharing)

---

## 2. Trabajando con Git y GitHub

**Git** es un sistema de control de versiones distribuido: cada copia local contiene el historial completo del repositorio y asegura la integridad de los cambios mediante *hashes* criptográficos.

### Configuración inicial y clave SSH

```bash title="Configuración global de Git y generación de clave SSH"
git config --global user.name "Tu Nombre y Apellidos"
git config --global user.email "tu.correo@ejemplo.es"
git config --global init.defaultBranch main
git config --list

# Generar clave SSH (ed25519 recomendada) para subir a GitHub sin contraseña
ssh-keygen -t ed25519 -C "tu.correo@ejemplo.es"
cat ~/.ssh/id_ed25519.pub   # Copia esta clave en GitHub → Settings → SSH and GPG keys
```

### Comandos esenciales del flujo diario

| Tarea | Comando Git moderno |
| :--- | :--- |
| **Iniciar / clonar** | `git init` · `git clone <url>` |
| **Consultar estado e historial** | `git status` · `git log --oneline --graph -10` |
| **Preparar y confirmar** | `git add <fichero>` (o `git add .`) · `git commit -m "feat: ..."` |
| **Sacar de *staged* / descartar cambios** | `git restore --staged <fichero>` · `git restore <fichero>` |
| **Revertir un commit publicado (seguro)** | `git revert <hash>` *(crea un commit inverso sin reescribir historia)* |
| **Crear rama y cambiar a ella** | `git switch -c feature/ofertas` |
| **Sincronizar y fusionar** | `git switch main && git pull && git merge feature/ofertas && git push` |
| **Etiquetar una entrega (*tag*)** | `git tag -a v1.0 -m "Entrega 1.ª evaluación" && git push --tags` |

- Referencia oficial: [Pro Git Book (en español)](https://git-scm.com/book/es/v2) · [Tutoriales Git de Atlassian](https://www.atlassian.com/git/tutorials/advanced-overview) · [Chuleta oficial de GitHub (PDF)](https://services.github.com/kit/downloads/github-git-cheat-sheet.pdf)

---

## 3. Docker Compose v2 (`docker compose`)

El antiguo binario independiente `docker-compose` (v1) quedó obsoleto y fue sustituido por el plugin oficial **`docker compose`** (con espacio, v2+). En Debian/Ubuntu instálalo o actualízalo directamente desde el repositorio oficial de Docker:

```bash title="Instalar o actualizar Docker Compose v2 en Linux"
sudo apt-get update
sudo apt-get remove -y docker-compose
sudo apt-get install -y docker-compose-plugin
docker compose version
```

---

## 4. Compartir un proyecto de Laravel Sail por GitHub

Al subir un proyecto **Laravel Sail** a GitHub, la carpeta `vendor/` (que contiene `vendor/bin/sail`) queda excluida por `.gitignore`. Para clonar y levantar el proyecto en otro equipo sin depender de PHP local:

1. **Antes del primer `push`** (en el equipo de origen), publica los Dockerfiles de Sail para versionarlos en el repositorio:
   ```bash
   ./vendor/bin/sail artisan sail:publish
   git add docker/ compose.yaml && git commit -m "chore: publish sail dockerfiles" && git push
   ```
2. **En el nuevo equipo**, clona el repositorio, crea `.env` a partir de `.env.example` e instala `vendor/` mediante un contenedor efímero de Composer:
   ```bash
   git clone https://github.com/<usuario>/<repositorio>.git
   cd <repositorio>
   cp .env.example .env
   docker run --rm -v "$(pwd):/app" -w /app composer:2 install --ignore-platform-reqs
   ```
3. **Levanta los contenedores**, genera la clave de aplicación y ejecuta migraciones + seeders:
   ```bash
   ./vendor/bin/sail up -d --build
   ./vendor/bin/sail artisan key:generate
   ./vendor/bin/sail artisan migrate --seed
   ```
4. **Si necesitas reiniciar desde cero** (limpiando volúmenes de base de datos corruptos):
   ```bash
   ./vendor/bin/sail down --rmi all -v
   ./vendor/bin/sail up -d --build
   ```

---

## 5. Integrar componentes React en Laravel 13 (Inertia + Vite)

**Laravel 13** integra React de forma nativa mediante sus **Starter Kits oficiales** con **Inertia.js** y **Vite** (reemplazando al antiguo `laravel/breeze`), tal como se utiliza en [**DAWmobiliaria (`inmobiliariaDWES25-26`)**](https://github.com/migueltomasamat/inmobiliariaDWES25-26).

```bash title="Crear proyecto Laravel 13 con Starter Kit de React + Inertia"
laravel new dawmobiliaria   # Selecciona el Starter Kit "React" + Pest
cd dawmobiliaria
npm install && npm run dev
```

- **`resources/views/app.blade.php`:** plantilla raíz única que carga `@vite` e `@inertia`.
- **`resources/js/pages/`:** vistas React renderizadas desde los controladores Laravel mediante `Inertia::render('inmuebles/index', ['inmuebles' => $inmuebles])`.
- **`resources/js/components/`:** componentes reutilizables de interfaz.
- **`vite.config.ts` / `vite.config.js`:** habilita *Hot Module Replacement (HMR)* instantáneo al guardar cambios.

---

## 6. Instalación de la pila LAMP en Debian

La pila **LAMP** (*Linux + Apache + MariaDB + PHP*) permite desplegar aplicaciones PHP directamente en un servidor Linux sin contenedores:

```bash title="Instalación de Apache, MariaDB y PHP en Debian"
sudo apt update && sudo apt upgrade -y
sudo apt install -y apache2 mariadb-server php libapache2-mod-php php-mysql php-xml php-mbstring php-curl
sudo mysql_secure_installation
```

### Gestión del servicio y estructura de Apache (`/etc/apache2/`)

- **Control con `systemd`:** `sudo systemctl status|start|stop|reload|restart apache2` (usa `reload` para recargar configuración sin cortar conexiones activas).
- **Rutas clave:** `/var/www/html` (*DocumentRoot* por defecto), `/etc/apache2/sites-available/` y `sites-enabled/` (`a2ensite` / `a2dissite`), `mods-available/` (`a2enmod rewrite`), y registros en `/var/log/apache2/access.log` y `error.log`.

### Crear un *VirtualHost* básico

```apache title="/etc/apache2/sites-available/dawmobiliaria.local.conf"
<VirtualHost *:80>
    ServerName dawmobiliaria.local
    DocumentRoot /var/www/dawmobiliaria/public

    <Directory /var/www/dawmobiliaria/public>
        Options -Indexes +FollowSymLinks
        AllowOverride All
        Require all granted
    </Directory>

    ErrorLog ${APACHE_LOG_DIR}/dawmobiliaria-error.log
    CustomLog ${APACHE_LOG_DIR}/dawmobiliaria-access.log combined
</VirtualHost>
```

```bash title="Activar sitio y módulo rewrite"
sudo a2enmod rewrite
sudo a2ensite dawmobiliaria.local.conf
sudo apache2ctl configtest
sudo systemctl reload apache2
```

!!! warning "Seguridad tras la comprobación"
    Si creas un fichero temporal `info.php` con `phpinfo();` para verificar la instalación, **elimínalo siempre al terminar** para no exponer información sensible del servidor.

---

## 7. Introducción práctica a MongoDB (`mongosh`)

**MongoDB** es una base de datos **NoSQL documental** que almacena documentos en formato **BSON** (*Binary JSON*) organizados en colecciones sin esquema rígido (complemento práctico a la [UD6](../temario/ud06/index.md)).

### Operaciones CRUD básicas en `mongosh`

```javascript title="Comandos esenciales de MongoDB (mongosh)"
// Seleccionar BD e insertar documentos
use inmobiliaria_logs;
db.inmuebles.insertOne({
  num_catastro: "1234567YM1234S0001AB",
  ciudad: "Petrer",
  precio: 185000,
  extras: ["ascensor", "garaje", "terraza"]
});

// Consultar con filtros, operadores y proyección
db.inmuebles.find(
  { ciudad: "Petrer", precio: { $lte: 200000 } },
  { num_catastro: 1, precio: 1, _id: 0 }
);

// Filtros sobre arrays ($elemMatch) y operadores lógicos ($or)
db.inmuebles.find({ $or: [{ ciudad: "Petrer" }, { ciudad: "Elda" }] });

// Actualizar y eliminar
db.inmuebles.updateOne({ num_catastro: "1234567YM1234S0001AB" }, { $set: { precio: 179000 } });
db.inmuebles.deleteOne({ num_catastro: "1234567YM1234S0001AB" });
```

### Validación de esquema (`$jsonSchema`) y *Aggregation Pipeline*

```javascript title="Colección con validación y agregación por ciudad"
db.createCollection("inmuebles_validados", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["num_catastro", "ciudad", "precio"],
      properties: {
        num_catastro: { bsonType: "string" },
        ciudad:       { bsonType: "string" },
        precio:       { bsonType: "int", minimum: 1 }
      }
    }
  }
});

// Pipeline de agregación: precio medio por ciudad
db.inmuebles.aggregate([
  { $match: { precio: { $gt: 0 } } },
  { $group: { _id: "$ciudad", media: { $avg: "$precio" }, total: { $sum: 1 } } },
  { $sort: { media: -1 } }
]);
```

- Documentación oficial: [Operadores de consulta en MongoDB](https://www.mongodb.com/docs/manual/reference/operator/query/)

---

## 8. Atajos de teclado imprescindibles en PhpStorm

| Acción | Windows / Linux | macOS |
| :--- | :--- | :--- |
| **Buscar en todo el proyecto (*Search Everywhere*)** | `Shift` × 2 | `Shift` × 2 |
| **Buscar archivo** | `Ctrl` + `Shift` + `N` | `⌘` + `Shift` + `O` |
| **Acciones rápidas / corregir error (*Quick Fix*)** | `Alt` + `Enter` | `⌥` + `Enter` |
| **Generar código (constructor, getters, tests)** | `Alt` + `Insert` | `⌘` + `N` |
| **Refactorizar / renombrar símbolo** | `Shift` + `F6` | `Shift` + `F6` |
| **Reformatear código (PSR-12 / Pint)** | `Ctrl` + `Alt` + `L` | `⌘` + `⌥` + `L` |
| **Ir a declaración / usos** | `Ctrl` + `B` | `⌘` + `B` |
| **Duplicar línea / eliminar línea** | `Ctrl` + `D` / `Ctrl` + `Y` | `⌘` + `D` / `⌘` + `⌫` |
| **Abrir terminal integrada** | `Alt` + `F12` | `⌥` + `F12` |
