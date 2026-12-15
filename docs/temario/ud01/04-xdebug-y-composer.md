# 4. Herramientas web: Xdebug y Composer

## Xdebug

[Xdebug](https://xdebug.org) es una herramienta de depuración y análisis para PHP. Proporciona detección mejorada de errores, trazas de pila (*stack traces*), depuración paso a paso en tiempo real y soporte para cobertura en pruebas unitarias.

### Configuración en Docker

Para habilitar Xdebug en un contenedor derivado de `php:apache`, añadimos las siguientes instrucciones en nuestro `Dockerfile`:

```dockerfile
RUN pecl install xdebug && docker-php-ext-enable xdebug

COPY ./debug.ini "${PHP_INI_DIR}/conf.d"
```

- :lucide-file-code: [Descargar ejemplo completo de `Dockerfile.txt`](../../assets/ud01/Dockerfile.txt)

La segunda instrucción copia el archivo `debug.ini` a la carpeta de configuración de PHP dentro del contenedor:

```ini title="debug.ini"
;zend_extension=debug
xdebug.mode=develop, debug
xdebug.start_with_request=yes
xdebug.discover_client_host=0
xdebug.client_host=host.docker.internal
```

En Linux, además, debemos añadir `extra_hosts` dentro de la configuración del servicio PHP en `docker-compose.yml`:

```yaml
extra_hosts:
  - "host.docker.internal:host-gateway"
```

### Configuración en PhpStorm

Una vez instalado Xdebug en el contenedor, podemos ajustar las preferencias de depuración y el menú *Run* en **PhpStorm**:

![Configuración de las preferencias de Xdebug en PhpStorm](../../assets/ud01/xdebug-phpstorm-prefs.png)

![Opciones disponibles en el menú Run de PhpStorm](../../assets/ud01/xdebug-phpstorm-run.png)

![Vista de la información proporcionada por el debugger en PhpStorm](../../assets/ud01/xdebug-debugger.png)

Tal como queda configurada la depuración, el programa se detendrá con un *breakpoint* al inicio de cada script PHP ejecutado (por ejemplo, `index.php`). Podemos desactivar este comportamiento desmarcando **Break at first line in PHP scripts** y colocar nuestros propios puntos de parada haciendo clic en el margen de la línea deseada.

Cuando trabajamos con un entorno de ejecución remoto (como un contenedor Docker), puede producirse un error de mapeado de directorios entre el equipo local y el contenedor. Se soluciona indicando a PhpStorm la equivalencia de rutas en **Settings → PHP → Servers**:

![Mapeado de rutas locales y remotas en Servers de PhpStorm](../../assets/ud01/xdebug-server-mapping.png)

## Composer

![Logo de Composer](https://aitor-medrano.github.io/dwes2122/imagenes/05/logo-composer.png){ width="96" align="left" }

[Composer](https://getcomposer.org/) es el gestor de librerías y dependencias de referencia en PHP. Instala y actualiza paquetes garantizando que todo el equipo de desarrollo trabaje con el mismo entorno y versiones, y además proporciona *autoloading* automático de clases.

Utiliza [Packagist](https://packagist.org/) como repositorio principal de paquetes (funcionalmente equivalente a Maven en Java, npm en JavaScript o Cargo en Rust).

### Instalación

- Si trabajamos con XAMPP o instalación local, debemos instalar Composer siguiendo las [instrucciones oficiales](https://getcomposer.org/doc/00-intro.md).
- Si trabajamos con **Docker**, lo incluimos directamente en nuestro `Dockerfile`:

```dockerfile
COPY --from=composer:2 /usr/bin/composer /usr/local/bin/composer
```

Dentro del contenedor podemos comprobar que tenemos la versión 2 instalada:

```bash
composer -V
```

### Primeros pasos

Al crear un proyecto por primera vez lo inicializamos con:

```bash
composer init
```

El asistente nos permitirá configurar:

- Nombre del paquete, descripción, autor, tipo de paquete (`project`), licencia, etc.
- Dependencias de producción (`require`) y de desarrollo (`require-dev`, como librerías de pruebas que no se instalarán en producción).

Tras completar la configuración se genera `composer.json` y se instalan las dependencias de forma local al proyecto dentro de la carpeta `vendor/`:

```json title="composer.json"
{
    "name": "dwes/log",
    "description": "Pruebas con Monolog",
    "type": "project",
    "require": {
        "monolog/monolog": "^2.1"
    },
    "license": "MIT",
    "authors": [
        {
            "name": "Aitor Medrano",
            "email": "a.medrano@edu.gva.es"
        }
    ]
}
```

Al indicar una dependencia especificamos:

- **Nombre del paquete** en formato `vendor/proyecto` (por ejemplo, `monolog/monolog` o `laravel/installer`).
- **Restricción de versión**, con varias opciones:
  - Versión exacta: `1.4.2`
  - Con comodines: `1.*`
  - A partir de una versión: `>= 2.0.3`
  - Compatible sin cambios que rompan la API (*caret*): `^1.3.2` (equivale a `>=1.3.2 <2.0.0`)

### Añadir, instalar y actualizar librerías

Podemos añadir dependencias editando `composer.json` o directamente desde consola con `composer require vendor/package`:

```bash
# Ejemplo: añadir PHPUnit como dependencia de desarrollo
composer require phpunit/phpunit --dev
```

Para actualizar las dependencias declaradas:

```bash
composer update
```

Si ya tenemos un `composer.json` (por ejemplo, al clonar un repositorio) e instalamos sus dependencias por primera vez:

```bash
composer install
```

!!! warning "No subir `vendor/` al repositorio"
    Tanto `composer install` como `composer update` descargan las librerías dentro de la carpeta `vendor/`. Es muy importante añadir `vendor/` al archivo `.gitignore` para no subirla a GitHub.

    En cambio, el archivo `composer.lock` almacena las versiones exactas instaladas para asegurar reproducibilidad (no se edita a mano).

### El fichero `autoload.php`

Composer genera automáticamente `vendor/autoload.php` para cargar todas las librerías configuradas en `composer.json`. En nuestros scripts bastará con incluirlo al principio:

```php
<?php
require 'vendor/autoload.php';
```

Si además queremos que Composer cargue automáticamente nuestras propias clases mediante **PSR-4**, añadimos la sección `autoload` en `composer.json`:

```json title="composer.json"
"autoload": {
    "psr-4": {
        "App\\": "app/"
    }
}
```

Tras modificar la sección `autoload`, regeneramos el cargador automático con:

```bash
composer dump-autoload
```

## Proyecto con herramientas web

<div class="video-embed">
  <iframe src="https://www.youtube.com/embed/qO8bXLOwxd4" title="Proyecto con herramientas web" allowfullscreen loading="lazy"></iframe>
</div>
