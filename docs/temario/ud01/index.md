---
hide:
  - navigation
---

# UD1. Arquitecturas y desarrollo web

- **Resultado de aprendizaje asociado:** [RA1. Selecciona las arquitecturas y tecnologías de programación web en entorno servidor](../../guia/resultados-aprendizaje/ra1.md) *(2 % del módulo)*
- **Temas clave:** `arquitecturas` · `mvc` · `docker` · `php` · `xdebug` · `composer`
- **Práctica relacionada:** [Boletín de ejercicios UD1](../../ejercicios/ud01.md)

!!! tip "Fundamentos comunes y *stack* del curso"
    Los primeros bloques de esta unidad (**Cliente/Servidor**, **SSR vs. SPA**, **Arquitectura de 3 capas**, **MVC**, **Decisiones de diseño**, **Servidores web** y **Docker**) son **independientes del lenguaje de programación** y aplican por igual a PHP, Java, Python, Node.js, Go o Rust. A partir de *Puesta en marcha*, *Xdebug* y *Composer* concretamos el entorno de trabajo actual del módulo con **PHP 8.6**.

---

## Cliente / Servidor

Uno o varios clientes acceden a un servidor. Las nuevas arquitecturas sustituyen el servidor único por un balanceador de carga de manera que *N* servidores dan respuesta a *M* clientes.

En las aplicaciones web, el cliente es el navegador web. El cliente hace la petición (*request*, normalmente mediante el método `GET` a través de los puertos `80`/`443`) y el servidor responde (*response*).

<iframe class="anatomy-embed" src="../../assets/ud01/cliente-servidor.html" title="Animación interactiva del modelo Cliente / Servidor" loading="lazy"></iframe>

### Página web dinámica

Si la página web únicamente contiene HTML + CSS se considera una **página estática**. Para generar una **página dinámica**, donde el contenido cambia, a día de hoy tenemos dos alternativas:

- Utilizar un **lenguaje de servidor** que genere el contenido, ya sea mediante el acceso a una base de datos o a servicios externos.
- Utilizar **servicios REST** de terceros invocados desde JavaScript.

<iframe class="anatomy-embed" src="../../assets/ud01/pagina-dinamica.html" title="Animación interactiva: Página estática vs. Página dinámica" loading="lazy"></iframe>

Las tecnologías empleadas (y los perfiles de desarrollo asociados) para la generación de páginas dinámicas son:

| Perfil | Herramienta | Tecnología |
| :--- | :--- | :--- |
| *Front-end* / cliente | Navegador web | HTML + CSS + JavaScript / TypeScript |
| *Back-end* / servidor | Servidor web + BBDD | PHP, Python, Java, .NET (C#), Node.js (TS), Go, Rust, Ruby |

!!! info "Perfil *Full-stack*"
    En las ofertas de trabajo, cuando hacen referencia a un *Full-stack developer*, están buscando un perfil que domina tanto el *front-end* como el *back-end*.

### *Single Page Application* (SPA)

A día de hoy, gran parte del desarrollo web está transicionando de una arquitectura web cliente-servidor clásica —donde el cliente realiza llamadas al *backend* que devuelve páginas completas— hacia una arquitectura **SPA** (*Single Page Application*), donde el cliente gana mucho mayor peso y sigue una programación reactiva que accede a servicios remotos REST (comunicándose mediante JSON).

<iframe class="anatomy-embed" src="../../assets/ud01/spa-vs-tradicional.html" title="Comparativa interactiva: Arquitectura tradicional vs. Single Page Application (SPA)" loading="lazy"></iframe>

#### SSR (*Server-Side Rendering*) frente a SPA

En el desarrollo web actual suele compararse el renderizado en servidor (**SSR**, habitual en aplicaciones tradicionales y *metaframeworks* modernos) con las aplicaciones de página única (**SPA**):

| Criterio | SSR (*Server-Side Rendering*) | SPA (*Single Page Application*) |
| :--- | :--- | :--- |
| **Primera carga** | Rápida: el servidor entrega HTML listo para pintar. | Más pesada: primero descarga el *bundle* JavaScript y luego pide datos. |
| **SEO e indexación** | Excelente de serie (el HTML contiene todo el contenido). | Requiere atención extra (prerrenderizado o SSR híbrido). |
| **Navegación posterior** | Recarga la página completa (o actualiza fragmentos parciales). | Muy fluida: solo intercambia datos ligeros en `JSON` y actualiza el DOM. |
| **Casos habituales** | Tiendas, portales de contenido, blogs, webs corporativas. | Paneles de control, herramientas interactivas, aplicaciones tipo escritorio. |

!!! note "Arquitecturas híbridas"
    Hoy en día muchos *frameworks* combinan ambos enfoques: renderizan la primera visita en el servidor (SSR) para ganar velocidad y SEO, y luego «hidratan» la interfaz en el cliente para comportarse como una SPA.

## Arquitectura de 3 capas

Hay que distinguir entre **capas físicas** (*tier*) y **capas lógicas** (*layer*).

### *Tier* (capas físicas)

Una capa física (*tier*) supone un elemento hardware o nodo separado físicamente. Las capas físicas más alejadas del cliente están más protegidas, tanto por *firewalls* como por VPN.

Ejemplo de arquitectura en tres capas físicas (*3-tier*):

- Servidor web
- Servidor de aplicaciones
- Servidor de base de datos

<iframe class="anatomy-embed" src="../../assets/ud01/tier3.html" title="Animación interactiva: Arquitectura de tres capas físicas (3-Tier) y clúster" loading="lazy"></iframe>

### Clúster en *tiers*

No hay que confundir el número de capas con la cantidad de servidores. Actualmente se trabaja con arquitecturas con múltiples servidores en una misma capa física mediante un **clúster**, para ofrecer **tolerancia a errores** y **escalabilidad horizontal**.

### *Layer* (capas lógicas)

<iframe class="anatomy-embed" src="../../assets/ud01/layer3.html" title="Diagrama interactivo: Arquitectura de tres capas lógicas (3-Layer)" loading="lazy"></iframe>

En cambio, las capas lógicas (*layers*) organizan el código respecto a su funcionalidad:

- **Presentación**
- **Negocio / Aplicación / Proceso**
- **Datos / Persistencia**

Como se observa en la siguiente imagen, cada una de las capas se puede implementar con diferentes lenguajes de programación o herramientas:

<iframe class="anatomy-embed" src="../../assets/ud01/tierlayer.html" title="Modelo 3D interactivo: 3 capas físicas (Tier) en 3 capas lógicas (Layer)" loading="lazy"></iframe>

## MVC (Modelo-Vista-Controlador)

<iframe class="anatomy-embed" src="../../assets/ud01/mvc.html" title="Animación interactiva: Funcionamiento del patrón Modelo-Vista-Controlador (MVC)" loading="lazy"></iframe>

*Model-View-Controller* o **Modelo-Vista-Controlador (MVC)** es un patrón arquitectónico que separa los datos y la lógica de negocio respecto a la interfaz de usuario y el componente encargado de gestionar los eventos y las comunicaciones.

Al separar los componentes en elementos conceptuales permite reutilizar el código y mejorar su organización y mantenimiento. Sus elementos son:

- **Modelo:** representa la información y gestiona todos los accesos a esta, tanto consultas como actualizaciones provenientes normalmente de una base de datos. Se accede a través del controlador.
- **Controlador:** responde a las acciones del usuario y realiza peticiones al modelo para solicitar información. Tras recibir la respuesta del modelo, envía los datos a la vista.
- **Vista:** presenta al usuario de forma visual el modelo y los datos preparados por el controlador. El usuario interactúa con la vista y realiza nuevas peticiones al controlador.

## Decisiones de diseño

Antes de iniciar un proyecto web conviene plantearse una serie de preguntas clave:

- ¿Qué tamaño tiene el proyecto?
- ¿Qué lenguajes de programación conozco? ¿Vale la pena el esfuerzo de aprender uno nuevo?
- ¿Voy a usar herramientas de código abierto o herramientas propietarias? ¿Cuál es el coste de utilizar soluciones comerciales?
- ¿Voy a programar la aplicación yo solo o formaré parte de un equipo de programadores?
- ¿Cuento con algún servidor web o gestor de base de datos disponible o puedo decidir libremente utilizar el que crea necesario?
- ¿Qué tipo de licencia voy a aplicar a la aplicación que desarrolle?

## Herramientas

### Servidor web

Un **servidor web** es el software que recibe peticiones HTTP (`GET`, `POST`, `PUT`, `DELETE`, …) y devuelve el recurso solicitado (HTML, CSS, JS, JSON, imágenes, etc.).

Una herramienta habitual que permite probar una API creando peticiones HTTP configurables es [Postman](https://www.postman.com).

- [**Apache HTTP Server**](https://httpd.apache.org/) *(creado en 1995)*: software libre y multiplataforma, sistema de módulos dinámicos (PHP, Python, Perl…) y configuración mediante `.htaccess`.
- [**Nginx**](https://www.nginx.com/) *(creado en 2004)*: más moderno y con muy buen rendimiento y concurrencia en determinados escenarios.
- [Comparativa histórica de servidores web en W3Techs](https://w3techs.com/technologies/history_overview/web_server/ms/q)

### Servidor de aplicaciones

Un **servidor de aplicaciones** ofrece servicios adicionales a los de un servidor web:

- *Clustering*
- Balanceo de carga
- Tolerancia a fallos

[Apache Tomcat](https://tomcat.apache.org/) es el servidor de aplicaciones *open source* y multiplataforma de referencia en arquitecturas Java. Contiene un contenedor web Java que interpreta *Servlets* y *JSP*.

### Lenguajes en el servidor

Las aplicaciones que generan páginas web o APIs en el servidor se programan en distintos ecosistemas según los requisitos del proyecto:

- **PHP:** muy extendido en desarrollo web clásico y moderno (*Laravel*, *Symfony*), sencillo de desplegar y con gran madurez.
- **Java / Jakarta EE (y Spring Boot):** estándar histórico en grandes sistemas empresariales.
- **JavaScript / TypeScript (Node.js, Deno, Bun):** permite compartir lenguaje entre *front-end* y *back-end*, muy habitual en APIs y aplicaciones en tiempo real.
- **Python:** muy popular en APIs rápidas (*FastAPI*, *Django*) e integración con ciencia de datos e IA.
- **C# / ASP.NET Core:** ecosistema sólido y de alto rendimiento impulsado por Microsoft.
- **Go y Rust:** lenguajes compilados orientados a alto rendimiento, baja latencia y concurrencia segura (*Gin/Fiber* en Go; *Axum/Actix Web* en Rust), cada vez más presentes en microservicios y *backends* críticos.
- **Ruby:** conocido por su productividad en aplicaciones web con *Ruby on Rails*.

#### Java EE

*Java Enterprise Edition* (actualmente *Jakarta EE*) es la solución Java para el desarrollo de aplicaciones empresariales. Ofrece una arquitectura muy completa, escalable y tolerante a fallos, planteada para grandes sistemas.

<iframe class="anatomy-embed" src="../../assets/ud01/javaee.html" title="Esquema interactivo: Arquitectura multicapa Java EE / Jakarta EE" loading="lazy"></iframe>

#### PHP

- Lenguaje de propósito general diseñado para el desarrollo de páginas web dinámicas y APIs de servidor.
- Aunque en sus orígenes era un lenguaje de tipado débil, hoy soporta **tipado estricto** (`declare(strict_types=1)`), declaraciones de tipos en parámetros, propiedades y retornos, programación orientada a objetos moderna y compilador JIT.
- En este módulo trabajaremos con **PHP 8.6** (la versión actual de la rama 8).
- Permite código embebido en HTML mediante las etiquetas `<?php` y `?>`.
- Para generar salida dentro de PHP podemos usar la instrucción `echo`.
- Dispone de multitud de librerías y *frameworks*: **Laravel**, **Symfony**, CodeIgniter, Laminas (Zend).

Su documentación oficial es muy completa: [Manual de PHP en español](https://www.php.net/manual/es/index.php).

<iframe class="anatomy-embed" src="../../assets/ud01/php-ecosistema.html" title="Mapa interactivo: Tecnologías web y ecosistema de PHP 8" loading="lazy"></iframe>

#### Lenguajes y *frameworks* de servidor

En el siguiente vídeo se ofrece una visión de las tecnologías más utilizadas y la forma de desplegar una misma aplicación web en diferentes arquitecturas:

<div class="video-embed">
  <iframe src="https://www.youtube.com/embed/FQPlEnKav48" title="Lenguajes y frameworks de servidor" allowfullscreen loading="lazy"></iframe>
</div>

## Puesta en marcha

Para trabajar en un entorno de desarrollo local debemos preparar las herramientas comentadas. A lo largo del curso utilizaremos **PHP 8.6** dentro de contenedores Docker.

### Instalación en máquina virtual

Para comenzar con el desarrollo web podemos instalar los servicios y herramientas directamente en nuestro equipo o crear una **máquina virtual** con todo lo necesario para programar:

<div class="video-embed">
  <iframe src="https://www.youtube.com/embed/SI9WOxJsPLQ" title="Instalación en máquina virtual" allowfullscreen loading="lazy"></iframe>
</div>

### Packs autoinstalables

[XAMPP](https://www.apachefriends.org/es/index.html) y [Laragon](https://laragon.org/) son distribuciones empaquetadas con el software necesario para desarrollar en entorno servidor:

- Un servidor web (Apache o Nginx).
- MySQL / MariaDB (incluyendo phpMyAdmin para administrar la base de datos desde el navegador).
- Intérprete de PHP.
- Otros servicios adicionales como Perl, Redis, Mailpit, etc.

### Docker *(utilizado durante el curso)*

[Docker](https://www.docker.com) es un gestor de contenedores, entendiendo un contenedor como un método de virtualización a nivel de sistema operativo.

El uso de contenedores requiere menos recursos que una máquina virtual, por lo que su arranque y detención son mucho más rápidos. Docker permite crear, probar e implementar aplicaciones rápidamente a partir de plantillas conocidas como **imágenes**.

Para trabajar con contenedores necesitaremos [Docker Desktop](https://www.docker.com/products/docker-desktop) (que ya incluye el motor de Docker y `docker compose`). En los ordenadores del aula ya está instalado. En Windows, para instalarlo en casa es necesario habilitar previamente **WSL 2** (subsistema de Linux en Windows).

A lo largo del curso iremos creando distintos contenedores con los servicios necesarios, de manera que trabajemos únicamente con el software imprescindible.

<div class="video-embed">
  <iframe src="https://www.youtube.com/embed/gXrkhSi-bac" title="Introducción a Docker" allowfullscreen loading="lazy"></iframe>
</div>

#### Plantilla Servidor Web + PHP

*Docker Compose* simplifica el trabajo con múltiples contenedores. Para facilitar el arranque podemos partir de un archivo `docker-compose.yaml` con Apache + PHP o con Nginx + PHP-FPM:

=== "Apache + PHP"

    ```yaml title="docker-compose.yaml"
    services:
      # Apache + PHP
      apache_php:
        image: php:8.6-apache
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
        image: php:8.6-fpm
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

#### Comandos básicos de Docker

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

- Recurso útil: [Hoja de recopilación de los principales comandos de Docker (PDF)](https://github.com/sergarb1/CursoIntroduccionADocker/blob/main/FuentesCurso/Docker%20CheatSheet%20COMPLETA.pdf)

#### Cómo instalar Docker Desktop

En los ordenadores del aula ya está instalado, pero para trabajar en casa conviene seguir los pasos según tu sistema operativo:

=== "Windows (WSL 2)"

    1. Abre PowerShell como administrador y habilita **WSL 2** (Subsistema de Windows para Linux):
       ```powershell
       wsl --install
       ```
       Reinicia el equipo si Windows lo solicita y asegúrate de tener activada la virtualización en la BIOS/UEFI.
    2. Descarga el instalador desde [docker.com/products/docker-desktop](https://www.docker.com/products/docker-desktop/) y ejecútalo manteniendo marcada la opción **Use WSL 2 instead of Hyper-V**.
    3. Abre **Docker Desktop** y espera a que el indicador inferior muestre *Engine running*.

=== "macOS"

    1. Descarga el archivo `.dmg` correspondiente a tu procesador (**Apple Silicon** M1/M2/M3/M4 o **Intel**) desde [docker.com/products/docker-desktop](https://www.docker.com/products/docker-desktop/).
    2. Arrastra el icono de **Docker** a la carpeta *Aplicaciones* y ábrelo por primera vez para conceder los permisos solicitados.

=== "Linux"

    En distribuciones basadas en Ubuntu/Debian puedes instalar **Docker Engine + plugin Compose** directamente desde el repositorio oficial (sin sobrecarga gráfica) o bien el paquete `.deb` de **Docker Desktop**:

    1. Sigue la guía oficial de repositorio apt en [docs.docker.com/engine/install](https://docs.docker.com/engine/install/).
    2. Añade tu usuario al grupo `docker` para no tener que anteponer `sudo` a cada comando:
       ```bash
       sudo usermod -aG docker $USER
       ```
       *(Cierra sesión y vuelve a entrar para aplicar el cambio).*

Para comprobar que todo ha quedado correctamente instalado, ejecuta en una terminal:

```bash
docker --version
docker compose version
docker run --rm hello-world
```

#### *Docker stacks*

Existen soluciones preconfiguradas basadas en Docker que empaquetan todo un *stack* completo de desarrollo, como [Devilbox](http://devilbox.org) o [Laradock](https://laradock.io).

### Entorno de desarrollo (IDE)

En este curso emplearemos [**PhpStorm**](https://www.jetbrains.com/phpstorm/download/) como entorno de desarrollo integrado (IDE) principal, aunque también puedes trabajar cómodamente con [**Visual Studio Code**](https://code.visualstudio.com/) (además de su versión web en [vscode.dev](https://vscode.dev/)).

#### Comparativa: PhpStorm frente a Visual Studio Code

| Aspecto | PhpStorm (JetBrains) | Visual Studio Code (Microsoft) |
| :--- | :--- | :--- |
| **Tipo de herramienta** | IDE completo especializado en PHP y desarrollo web. | Editor de código ligero y extensible mediante plugins. |
| **Licencia** | Comercial, pero **gratuito para alumnado y profesorado** con correo educativo ([JetBrains Education](https://www.jetbrains.com/community/education/)). | Gratuito y de código abierto (MIT en su núcleo). |
| **Soporte PHP, Composer y Xdebug** | Integrado de serie: refactorización inteligente, autocompletado profundo, cliente de BBDD, PHPUnit y configuración guiada de Docker/Xdebug. | Requiere instalar y configurar extensiones (`PHP Intelephense`, `PHP Debug`, `Docker`, etc.). |
| **Consumo de recursos** | Más pesado en RAM y tiempo de indexado inicial. | Arranque muy rápido y bajo consumo en equipos modestos. |
| **Uso multi-lenguaje** | Excelente en PHP, HTML/CSS/JS y SQL; para otros lenguajes como **Rust** o **Go** requiere otro IDE de JetBrains (RustRover / GoLand). | Un único editor para todo: PHP, TypeScript, Docker, **Rust** (`rust-analyzer`), Go o Python. |

!!! tip "¿Cuál elegir?"
    - En **clase de PHP** recomendamos **PhpStorm** porque ahorra mucho tiempo configurando Xdebug, Composer, bases de datos y refactorizaciones.
    - Si prefieres un entorno más ligero o quieres mantener el mismo editor para otros lenguajes (como JavaScript/TypeScript o una futura transición a **Rust**), **Visual Studio Code** con las extensiones [PHP Intelephense](https://marketplace.visualstudio.com/items?itemName=bmewburn.vscode-intelephense-client), [PHP Debug](https://marketplace.visualstudio.com/items?itemName=xdebug.php-debug) y [Docker](https://marketplace.visualstudio.com/items?itemName=ms-azuretools.vscode-docker) es una alternativa excelente.

## Configuración de Docker para el proyecto

Para desarrollar los proyectos del curso configuraremos un entorno propio con **PhpStorm** y **Docker**, lo que nos da control total sobre los servicios (Apache + PHP, MariaDB, MongoDB, Composer, Xdebug y PHPUnit) dentro de la carpeta del proyecto.

<div class="video-embed">
  <iframe src="https://www.youtube.com/embed/csl2U88YGz8" title="Configuración de Docker para el proyecto" allowfullscreen loading="lazy"></iframe>
</div>

!!! example "Configuración de Docker para el proyecto"

    === ".docker/Dockerfile"

        ```dockerfile
        FROM php:8.6-apache

        RUN a2enmod rewrite

        RUN apt-get update && apt-get install -y --no-install-recommends \
              git \
              unzip \
              curl \
              nano \
              sudo \
              && rm -rf /var/lib/apt/lists/*

        # Instalador de extensiones compatible con PHP 8.6 (reemplaza a pecl;
        # OPcache ya viene integrado en el núcleo desde PHP 8.5)
        COPY --from=mlocati/php-extension-installer /usr/bin/install-php-extensions /usr/local/bin/
        RUN install-php-extensions pdo_mysql mysqli sockets intl zip xdebug

        WORKDIR /var/www/html

        # Creamos un usuario no administrador que coincida con el usuario de nuestro
        # sistema para evitar problemas con los permisos de archivos
        ARG USERNAME=app
        ARG USER_UID=1000
        ARG USER_GID=1000

        RUN groupadd --gid $USER_GID $USERNAME \
            && useradd --uid $USER_UID --gid $USER_GID -m $USERNAME \
            && echo "$USERNAME ALL=(root) NOPASSWD:ALL" > /etc/sudoers.d/$USERNAME \
            && chmod 0440 /etc/sudoers.d/$USERNAME \
            && usermod -aG www-data $USERNAME

        # Instalación de Composer 2
        COPY --from=composer:2 /usr/bin/composer /usr/local/bin/composer
        ```

        !!! note "PHP 8.6 y PHPUnit"
            En las imágenes oficiales de **PHP 8.6**, `OPcache` ya viene compilado en el núcleo (no hace falta instalarlo) y `pecl` ha sido retirado en favor de herramientas como `install-php-extensions` o `pie`. Por su parte, **PHPUnit** se instala por proyecto como dependencia de desarrollo mediante `composer require --dev phpunit/phpunit`.

    === "docker-compose.yml"

        ```yaml
        services:
          # Apache + PHP 8.6
          app:
            build:
              context: ./.docker
              dockerfile: Dockerfile
              args:
                USERNAME: ${USUARIO:-app}
                USER_UID: ${USUARIO_UID:-1000}
                USER_GID: ${USUARIO_GID:-1000}
            container_name: dwes_php
            user: ${USUARIO:-app}:${USUARIO_GID:-1000}

            # Volúmenes para código fuente y configuración
            volumes:
              - ./src:/var/www/html
              - ./.docker/apache/apache.conf:/etc/apache2/sites-enabled/000-default.conf
              - ./.docker/php/php.ini:/usr/local/etc/php/conf.d/99-custom.ini
              - ./.docker/xdebug/debug.ini:/usr/local/etc/php/conf.d/debug.ini

            ports:
              - 8080:80
            networks:
              - dwes_net
            depends_on:
              - mariadb
              - mongo
            extra_hosts:
              - "host.docker.internal:host-gateway"

          mariadb:
            image: mariadb:11
            volumes:
              - mariadb_data:/var/lib/mysql
            ports:
              - 3310:3306
            networks:
              - dwes_net
            environment:
              MARIADB_ROOT_PASSWORD: ${DB_ROOT_PASSWORD:-root_pass}
              MARIADB_DATABASE: ${DB_DATABASE:-dwes}
              MARIADB_USER: ${DB_USER:-dwes_user}
              MARIADB_PASSWORD: ${DB_PASSWORD:-dwes_pass}

          mongo:
            image: mongo:7
            restart: on-failure
            environment:
              MONGO_INITDB_ROOT_USERNAME: ${MONGO_USER:-root}
              MONGO_INITDB_ROOT_PASSWORD: ${MONGO_PASSWORD:-mongo_pass}
            networks:
              - dwes_net
            ports:
              - 27018:27017

        networks:
          dwes_net:
            driver: bridge

        volumes:
          mariadb_data:
        ```

Puedes descargar el proyecto ya preparado en el siguiente archivo comprimido:

- :lucide-download: [Descargar `proyecto.zip`](../../assets/ud01/proyecto.zip)

### Hola Mundo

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

## Herramientas web

### Xdebug

[Xdebug](https://xdebug.org) es una herramienta de depuración y análisis para PHP. Proporciona detección mejorada de errores, trazas de pila (*stack traces*), depuración paso a paso en tiempo real y soporte para cobertura en pruebas unitarias.

Para habilitar Xdebug en un contenedor basado en `php:8.6-apache`, añadimos las siguientes instrucciones en nuestro `Dockerfile`:

```dockerfile
COPY --from=mlocati/php-extension-installer /usr/bin/install-php-extensions /usr/local/bin/
RUN install-php-extensions xdebug

COPY ./debug.ini "${PHP_INI_DIR}/conf.d/debug.ini"
```

- :lucide-file-code: [Descargar `Dockerfile` completo del proyecto (`Dockerfile.txt`)](../../assets/ud01/Dockerfile.txt)

La última instrucción copia el archivo `debug.ini` a la carpeta de configuración de PHP dentro del contenedor:

```ini title="debug.ini"
;zend_extension=xdebug
xdebug.mode=develop,debug
xdebug.start_with_request=yes
xdebug.discover_client_host=0
xdebug.client_host=host.docker.internal
xdebug.client_port=9003
```

En Linux, además, debemos añadir `extra_hosts` dentro de la configuración del servicio PHP en `docker-compose.yml`:

```yaml
extra_hosts:
  - "host.docker.internal:host-gateway"
```

Una vez instalado Xdebug en el contenedor, podemos ajustar las preferencias de depuración y el menú *Run* en **PhpStorm**:

![Configuración de las preferencias de Xdebug en PhpStorm](../../assets/ud01/xdebug-phpstorm-prefs.png)

![Opciones disponibles en el menú Run de PhpStorm](../../assets/ud01/xdebug-phpstorm-run.png)

![Vista de la información proporcionada por el debugger en PhpStorm](../../assets/ud01/xdebug-debugger.png)

Tal como queda configurada la depuración, el programa se detendrá con un *breakpoint* al inicio de cada script PHP ejecutado (por ejemplo, `index.php`). Podemos desactivar este comportamiento desmarcando **Break at first line in PHP scripts** y colocar nuestros propios puntos de parada haciendo clic en el margen de la línea deseada.

Cuando trabajamos con un entorno de ejecución remoto (como un contenedor Docker), puede producirse un error de mapeado de directorios entre el equipo local y el contenedor. Se soluciona indicando a PhpStorm la equivalencia de rutas en **Settings → PHP → Servers**:

![Mapeado de rutas locales y remotas en Servers de PhpStorm](../../assets/ud01/xdebug-server-mapping.png)

### Composer

![Logo de Composer](../../assets/ud01/logo-composer.png){ width="96" align="left" }

[Composer](https://getcomposer.org/) es el gestor de librerías y dependencias de referencia en PHP. Instala y actualiza paquetes garantizando que todo el equipo de desarrollo trabaje con el mismo entorno y versiones, y además proporciona *autoloading* automático de clases.

Utiliza [Packagist](https://packagist.org/) como repositorio principal de paquetes (funcionalmente equivalente a Maven en Java, npm en JavaScript o Cargo en Rust).

#### Instalación

- Si trabajamos con XAMPP o instalación local, debemos instalar Composer siguiendo las [instrucciones oficiales](https://getcomposer.org/doc/00-intro.md).
- Si trabajamos con **Docker**, lo incluimos directamente en nuestro `Dockerfile`:

```dockerfile
COPY --from=composer:2 /usr/bin/composer /usr/local/bin/composer
```

Dentro del contenedor podemos comprobar que tenemos la versión 2 instalada:

```bash
composer -V
```

#### Primeros pasos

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
        "monolog/monolog": "^3.0"
    },
    "license": "MIT",
    "authors": [
        {
            "name": "Alumnado 2.º DAW",
            "email": "alumno@ejemplo.edu"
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

#### Añadir, instalar y actualizar librerías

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

#### El fichero `autoload.php`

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

## Vídeos

- [Lenguajes y frameworks de servidor](https://www.youtube.com/watch?v=FQPlEnKav48)
- [Instalación en máquina virtual](https://youtu.be/SI9WOxJsPLQ)
- [Introducción a Docker](https://youtu.be/gXrkhSi-bac)
- [Configuración de Docker para el proyecto](https://www.youtube.com/watch?v=csl2U88YGz8)
- [Proyecto con herramientas web](https://youtu.be/qO8bXLOwxd4)

## Enlaces interesantes

- [Docker for local web development — Basic LEMP stack (`docker-compose`)](https://tech.osteel.me/posts/docker-for-local-web-development-part-1-a-basic-lemp-stack#docker-compose)
- [Publicación recomendada sobre desarrollo web](https://x.com/juliancamposes/status/1970064091692810709?s=61)

## Actividades

Las actividades asociadas a esta unidad se agrupan en el [Boletín de ejercicios UD1](../../ejercicios/ud01.md):

| Actividad | Criterios de evaluación | Recomendada |
| :--- | :--- | :---: |
| [Entorno de desarrollo PHP](../../ejercicios/ud01.md#entorno-de-desarrollo-php) | `CE1c` | :lucide-star: |
| [Docker-compose](../../ejercicios/ud01.md#docker-compose) | `CE1f` | :lucide-star: |
| [Composer](../../ejercicios/ud01.md#composer) | `CE1g` | :lucide-star: |
| [Definición de Backend](../../ejercicios/ud01.md#definicion-de-backend) | `CE1b` | |
| [Comparativa de tecnologías](../../ejercicios/ud01.md#comparativa-de-tecnologias) | `CE1a` | |
| [SPA vs. Cliente-Servidor](../../ejercicios/ud01.md#spa-vs-cliente-servidor) | `CE1a` | |
| [Diferencia entre servidor web y servidor de aplicaciones](../../ejercicios/ud01.md#diferencia-entre-servidor-web-y-servidor-de-aplicaciones) | `CE1d` | |
| [Diferencias entre Backend y FullStack](../../ejercicios/ud01.md#diferencias-entre-backend-y-fullstack) | `CE1e` | |
| [Tecnologías de desarrollo Web](../../ejercicios/ud01.md#tecnologias-de-desarrollo-web) | `CE1c`, `CE1f` | |
| [Configuración de PHP](../../ejercicios/ud01.md#configuracion-de-php) | `CE1c` | |
| [Configuración de NGINX](../../ejercicios/ud01.md#configuracion-de-nginx) | `CE1c` | |
| [Prueba de ejecución de un script PHP](../../ejercicios/ud01.md#prueba-de-ejecucion-de-un-script-php) | `CE1f` | |
| [Ejecución de script de Backend](../../ejercicios/ud01.md#ejecucion-de-script-de-backend) | `CE1f` | |
| [Frameworks de backend](../../ejercicios/ud01.md#frameworks-de-backend) | `CE1g` | |
| [Frameworks más utilizados](../../ejercicios/ud01.md#frameworks-mas-utilizados) | `CE1g` | |

## Referencias

- [Docker: cómo gestionar permisos en Docker (LabEx)](https://labex.io/es/tutorials/docker-how-to-handle-permissions-in-docker-415866)
- [Curso de introducción a Docker — Sergi García Barea](https://sergarb1.github.io/CursoIntroduccionADocker/)
- [Arquitecturas Web y su evolución — Arquitectura Java](https://www.arquitecturajava.com/arquitecturas-web-y-su-evolucion/)
- [Desarrollo de Aplicaciones Web en Entorno Servidor — Aitor Medrano](https://aitor-medrano.github.io/dwes2122/01arquitecturas.html)
