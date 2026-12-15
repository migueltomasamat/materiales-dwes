# 3. Puesta en marcha y entorno con Docker

Para trabajar en un entorno de desarrollo local debemos preparar las herramientas vistas en el apartado anterior. A lo largo del curso utilizaremos **PHP 8**.

## Instalación en máquina virtual

Para comenzar con el desarrollo web podemos instalar los servicios y herramientas directamente en nuestro equipo o crear una **máquina virtual** con todo lo necesario para programar:

<div class="video-embed">
  <iframe src="https://www.youtube.com/embed/SI9WOxJsPLQ" title="Instalación en máquina virtual" allowfullscreen loading="lazy"></iframe>
</div>

## Packs autoinstalables

[XAMPP](https://www.apachefriends.org/es/index.html) y [Laragon](https://laragon.org/) son distribuciones empaquetadas con el software necesario para desarrollar en entorno servidor:

- Un servidor web (Apache o Nginx).
- MySQL / MariaDB (incluyendo phpMyAdmin para administrar la base de datos desde el navegador).
- Intérprete de PHP.
- Otros servicios adicionales como Perl, Redis, Mailpit, etc.

## Docker *(utilizado durante el curso)*

[Docker](https://www.docker.com) es un gestor de contenedores, entendiendo un contenedor como un método de virtualización a nivel de sistema operativo.

El uso de contenedores requiere menos recursos que una máquina virtual, por lo que su arranque y detención son mucho más rápidos. Docker permite crear, probar e implementar aplicaciones rápidamente a partir de plantillas conocidas como **imágenes**.

Para trabajar con contenedores necesitaremos [Docker Desktop](https://www.docker.com/products/docker-desktop) (que ya incluye el motor de Docker y `docker compose`). En los ordenadores del aula ya está instalado. En Windows, para instalarlo en casa es necesario habilitar previamente **WSL 2** (subsistema de Linux en Windows).

A lo largo del curso iremos creando distintos contenedores con los servicios necesarios, de manera que trabajemos únicamente con el software imprescindible.

<div class="video-embed">
  <iframe src="https://www.youtube.com/embed/gXrkhSi-bac" title="Introducción a Docker" allowfullscreen loading="lazy"></iframe>
</div>

### Plantilla Servidor Web + PHP

*Docker Compose* simplifica el trabajo con múltiples contenedores. Para facilitar el arranque podemos partir de un archivo `docker-compose.yaml` con Apache + PHP o con Nginx + PHP-FPM:

=== "Apache + PHP"

    ```yaml title="docker-compose.yaml"
    services:
      # Apache + PHP
      apache_php:
        image: php:8.4-apache
        # Volumen para almacenar nuestro código
        volumes:
          - ./src/:/var/www/html
        expose:
          - 80
        ports:
          - 80:80
    ```

=== "Nginx + PHP"

    ```yaml title="docker-compose.yaml"
    services:
      nginx:
        image: nginx:stable
        ports:
          - 80:80
        volumes:
          - ./src:/var/www/php
          - ./.docker/nginx/conf.d:/etc/nginx/conf.d # cargamos la configuración externa
        depends_on:
          - php # enlazamos nginx con php

      php:
        image: php:8.0-fpm
        working_dir: /var/www/php
        volumes:
          - ./src:/var/www/php
    ```

    En el caso de Nginx, además de la carpeta `src` para el código fuente, debemos crear el fichero `.docker/nginx/conf.d/php.conf` para que Nginx pueda comunicarse con el contenedor de PHP-FPM:

    ```nginx title=".docker/nginx/conf.d/php.conf"
    server {
        listen 80 default_server;
        listen [::]:80 default_server;
        root   /var/www/php;
        index  index.php;

        location ~* \.php$ {
            fastcgi_pass   php:9000;
            include        fastcgi_params;
            fastcgi_param  SCRIPT_FILENAME $document_root$fastcgi_script_name;
            fastcgi_param  SCRIPT_NAME     $fastcgi_script_name;
        }
    }
    ```

### Comandos básicos de Docker

Lanzar los servicios en segundo plano:

```bash
docker compose up -d
```

Ver los *logs* de los servicios en tiempo real:

```bash
docker compose logs -f
```

Copiar archivos entre el equipo anfitrión y un contenedor:

```bash
# Del equipo local al contenedor
docker cp ./miFichero idContenedor:/tmp

# Del contenedor al equipo local
docker cp idContenedor:/tmp/archivoAConsultar.txt ./
```

Abrir un terminal interactivo dentro de un contenedor:

```bash
docker exec -it nombreContenedor bash
```

Otros comandos habituales:

- `docker ps`: ver los contenedores que se están ejecutando.
- `docker ps -a`: ver todos los contenedores (activos y detenidos).
- `docker start nombreContenedor`: arrancar un contenedor detenido.
- `docker images`: ver las imágenes descargadas localmente.

También podemos arrancar, detener y gestionar los contenedores desde la interfaz gráfica de **Docker Desktop**:

![Arranque de contenedor mediante Docker Desktop](https://aitor-medrano.github.io/dwes2122/imagenes/01/dockerdesktop.png)

- Recurso útil: [Hoja de recopilación de los principales comandos de Docker (PDF)](https://github.com/sergarb1/CursoIntroduccionADocker/blob/main/FuentesCurso/Docker%20CheatSheet%20COMPLETA.pdf)

### *Docker stacks*

Existen soluciones preconfiguradas basadas en Docker que empaquetan todo un *stack* completo de desarrollo, como [Devilbox](http://devilbox.org) o [Laradock](https://laradock.io).

## Entorno de desarrollo (IDE)

En este curso emplearemos [**PhpStorm**](https://www.jetbrains.com/phpstorm/download/) como entorno de desarrollo integrado (IDE).

También se puede utilizar **Visual Studio Code** (o alternativas como [Eclipse PDT](https://www.eclipse.org/pdt/) o [NetBeans](https://netbeans.apache.org/download/index.html), aunque son entornos más pesados).

*VS Code* es un editor de código fuente extensible. Para facilitar el trabajo en el curso son recomendables las siguientes extensiones:

- [PHP Intelephense](https://marketplace.visualstudio.com/items?itemName=bmewburn.vscode-intelephense-client)
- [Docker](https://marketplace.visualstudio.com/items?itemName=ms-azuretools.vscode-docker)

Desde la extensión de *Docker* en VS Code es posible ver contenedores e imágenes, iniciar/detener/reiniciar contenedores, explorar archivos o abrir un terminal interactivo con clic derecho:

![Opciones mediante extensión Docker en VS Code](https://aitor-medrano.github.io/dwes2122/imagenes/01/vscodedocker.png)

También existe la versión web de Visual Studio Code accesible en [vscode.dev](https://vscode.dev/).

## Configuración completa de Docker para el proyecto

Para desarrollar los proyectos del curso configuraremos un entorno propio con **PhpStorm** y **Docker**, lo que nos da control total sobre los servicios (Apache + PHP, MariaDB, MongoDB, Composer, Xdebug y PHPUnit) dentro de la carpeta del proyecto.

<div class="video-embed">
  <iframe src="https://www.youtube.com/embed/csl2U88YGz8" title="Configuración de Docker para el proyecto" allowfullscreen loading="lazy"></iframe>
</div>

!!! example "Configuración de Docker para el proyecto"

    === ".docker/Dockerfile"

        ```dockerfile
        FROM php:8.3-apache

        RUN a2enmod rewrite

        RUN apt-get update && apt-get upgrade -y && apt-get install -y \
              procps \
              nano \
              git \
              unzip \
              git-core \
              curl \
              build-essential \
              openssl \
              libssl-dev \
              libicu-dev \
              zlib1g-dev \
              libxml2 \
              libxml2-dev \
              libreadline-dev \
              supervisor \
              cron \
              sudo \
              libzip-dev \
              && docker-php-ext-configure pdo_mysql --with-pdo-mysql=mysqlnd \
              && docker-php-ext-configure mysqli \
              && docker-php-ext-configure intl \
              && docker-php-ext-install \
              pdo \
              mysqli \
              pdo_mysql \
              sockets \
              intl \
              opcache \
              zip \
              && rm -rf /tmp/* \
              && rm -rf /var/list/apt/* \
              && rm -rf /var/lib/apt/lists/* \
              && apt-get clean

        WORKDIR /var/www/html

        # Creamos un usuario no administrador que coincida con el usuario de nuestro
        # sistema para evitar problemas con los permisos de archivos
        ARG USERNAME
        ARG USER_UID
        ARG USER_GID

        RUN groupadd --gid $USER_GID $USERNAME \
            && useradd --uid $USER_UID --gid $USER_GID -m $USERNAME \
            && echo $USERNAME ALL=\(root\) NOPASSWD:ALL > /etc/sudoers.d/$USERNAME \
            && chmod 0440 /etc/sudoers.d/$USERNAME

        RUN usermod -aG www-data $USERNAME

        # Instalación de Composer
        COPY --from=composer:2.8.11 /usr/bin/composer /usr/local/bin/composer

        # Instalación de Xdebug
        RUN pecl install xdebug && docker-php-ext-enable xdebug

        # Instalación de PHPUnit
        RUN composer global require phpunit/phpunit && ln -s /var/www/html/vendor/bin/phpunit /usr/local/bin/phpunit
        ```

    === "docker-compose.yml"

        ```yaml
        services:
          # Apache + PHP
          proyecto1php:
            build:
              context: ./.docker
              dockerfile: Dockerfile
              args:
                - USERNAME=${USUARIO:-app}
                - USER_UID=${USUARIO_UID:-1000}
                - USER_GID=${USUARIO_GID:-1000}
            container_name: containerphp
            user: ${USUARIO:-app}:${USUARIO_GID:-1000}

            # Volúmenes para código fuente y configuración
            volumes:
              - ./src:/var/www/html
              - .docker/apache/apache.conf:/etc/apache2/sites-enabled/000-default.conf
              - .docker/php/php.ini:/usr/local/etc/php/php.ini
              - .docker/xdebug/debug.ini:/usr/local/etc/php/conf.d/debug.ini

            ports:
              - 8080:80
            expose:
              - 80
            networks:
              - proyecto1
            links:
              - mariadb
              - mongo
            extra_hosts:
              - "host.docker.internal:host-gateway"

          mariadb:
            image: mariadb:latest
            volumes:
              - mariadb_data:/var/lib/mysql
            ports:
              - 3310:3306
            networks:
              - proyecto1
            environment:
              MARIADB_ROOT_PASSWORD: toor
              MARIADB_DATABASE: proyecto1
              MARIADB_USER: miguela
              MARIADB_PASSWORD: aleugim
            command: --default-authentication-plugin=mysql_native_password

          mongo:
            image: mongo:7.0-jammy
            restart: on-failure
            environment:
              MONGO_INITDB_ROOT_USERNAME: root
              MONGO_INITDB_ROOT_PASSWORD: example
            networks:
              - proyecto1
            ports:
              - 27018:27017

        networks:
          proyecto1:
            name: proyecto1
            driver: bridge

        volumes:
          mariadb_data:
        ```

Puedes descargar el proyecto ya preparado en el siguiente archivo comprimido:

- :lucide-download: [Descargar `proyecto.zip`](../../assets/ud01/proyecto.zip)

## Hola Mundo

Nuestro primer ejemplo será un *Hola Mundo* en PHP. Si guardamos el archivo como `src/index.php`, al acceder a `http://localhost:8080` el servidor ejecutará el bloque PHP y devolverá el HTML resultante:

```php title="src/index.php"
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Hola Mundo</title>
</head>
<body>
    <?php
        echo "Hola Mundo";
    ?>
</body>
</html>
```
