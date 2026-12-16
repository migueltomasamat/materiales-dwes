# Primera instalación en casa (PhpStorm, Docker y VM Debian)

Pasos rápidos para replicar el entorno del aula en tu equipo personal y comenzar a ejecutar los proyectos del módulo.

## Pasos de instalación

1. Descarga e instala [**PhpStorm**](https://www.jetbrains.com/es-es/phpstorm/) (gratuito con [licencia educativa JetBrains](https://www.jetbrains.com/community/education/)) o [**VS Code**](https://code.visualstudio.com/).
2. Instala [**Docker Desktop**](https://www.docker.com/products/docker-desktop/) (en Windows activa previamente WSL2; en Linux puedes instalar **Docker Engine** directamente desde [docs.docker.com/engine/install](https://docs.docker.com/engine/install/)).
3. En PhpStorm selecciona **Get from VCS** y pega la URL del repositorio de clase (consulta la lista en [Repositorios de código](../repositorios.md)).
4. Para levantar rápidamente un proyecto PHP sin `docker-compose.yml` propio, abre una terminal en la raíz del proyecto y lanza un contenedor **PHP 8.6 + Apache**:

```bash title="Contenedor rápido PHP 8.6 + Apache en el puerto 8080"
docker run --name dwes-php -d -p 8080:80 -v "$(pwd):/var/www/html" php:8.6-apache
```

*(Para proyectos completos con Composer, Xdebug y MariaDB, utiliza la plantilla [`proyecto.zip`](../../assets/ud01/proyecto.zip) descrita en la [UD1](../../temario/ud01/index.md).)*

## Máquina Virtual Debian de apoyo

Si necesitas un entorno Linux virtualizado listo para importar en VirtualBox:

- [Imagen de Máquina Virtual Debian 12 (Google Drive)](https://drive.google.com/file/d/10N8L-2CPpyh35RfZHldbpVqLkc2gWzg9/view?usp=sharing)

---

[:lucide-arrow-left: Volver a manuales adicionales](index.md)
