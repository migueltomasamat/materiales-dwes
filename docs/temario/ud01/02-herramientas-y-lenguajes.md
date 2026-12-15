# 2. Servidores y lenguajes de servidor

## Servidor web

Un **servidor web** es el software que recibe peticiones HTTP (`GET`, `POST`, `PUT`, `DELETE`, …) y devuelve el recurso solicitado (HTML, CSS, JS, JSON, imágenes, etc.).

Una herramienta habitual que permite probar una API creando peticiones HTTP configurables es [Postman](https://www.postman.com).

### Apache HTTP Server

El producto históricamente más implantado es [Apache HTTP Server](https://httpd.apache.org/), creado en 1995:

- Software libre y multiplataforma.
- Sistema de módulos dinámicos → PHP, Python, Perl…
- Utiliza el archivo `.htaccess` para su configuración por directorio.

### Nginx

En la actualidad, *Apache* compite directamente con [Nginx](https://www.nginx.com/), un producto más moderno (2004) que en determinados escenarios ofrece mejor rendimiento y gestión de concurrencia.

- [Comparativa histórica de servidores web en W3Techs](https://w3techs.com/technologies/history_overview/web_server/ms/q)

## Servidor de aplicaciones

Un **servidor de aplicaciones** es un software que ofrece servicios adicionales a los de un servidor web:

- *Clustering*
- Balanceo de carga
- Tolerancia a fallos

[Apache Tomcat](https://tomcat.apache.org/) es el servidor de aplicaciones *open source* y multiplataforma de referencia en arquitecturas Java. Contiene un contenedor web Java que interpreta *Servlets* y *JSP*.

## Lenguajes en el servidor

Las aplicaciones que generan páginas web o APIs en el servidor se programan en lenguajes como:

- PHP
- Java EE (*Servlets* / JSP)
- Python
- ASP.NET (C# / Visual Basic .NET)
- Ruby
- *(Otros ecosistemas modernos como JavaScript/TypeScript con Node.js, Go o Rust)*

### Java EE

*Java Enterprise Edition* (actualmente *Jakarta EE*) es la solución Java para el desarrollo de aplicaciones empresariales. Ofrece una arquitectura muy completa, escalable y tolerante a fallos, planteada para grandes sistemas.

![Arquitectura Java EE](https://aitor-medrano.github.io/dwes2122/imagenes/01/javaee.png)

### PHP

- Lenguaje de propósito general diseñado para el desarrollo de páginas web dinámicas.
- En un principio fue un lenguaje no tipado (hoy soporta declaraciones de tipos en funciones, propiedades y retornos).
- Actualmente en la **versión 8**. Se recomienda al menos utilizar una versión superior a la 7.0.
- Permite código embebido en HTML mediante las etiquetas `<?php` y `?>`.
- Para generar salida dentro de PHP podemos usar la instrucción `echo`.
- Dispone de multitud de librerías y *frameworks*: **Laravel**, **Symfony**, CodeIgniter, Laminas (Zend).

Su documentación oficial es muy completa: [Manual de PHP en español](https://www.php.net/manual/es/index.php).

El siguiente mapa mental resume sus elementos principales:

![Mapa de tecnologías empleadas en el desarrollo web con características de PHP](https://aitor-medrano.github.io/dwes2122/imagenes/01/php.jpg)

## Lenguajes y *frameworks* de servidor

En el siguiente vídeo se ofrece una visión de las tecnologías más utilizadas y la forma de desplegar una misma aplicación web en diferentes arquitecturas:

<div class="video-embed">
  <iframe src="https://www.youtube.com/embed/FQPlEnKav48" title="Lenguajes y frameworks de servidor" allowfullscreen loading="lazy"></iframe>
</div>
