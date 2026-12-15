# 1. Arquitecturas web

## Cliente / Servidor

Uno o varios clientes acceden a un servidor. Las nuevas arquitecturas sustituyen el servidor único por un balanceador de carga de manera que *N* servidores dan respuesta a *M* clientes.

En las aplicaciones web, el cliente es el navegador web. El cliente hace la petición (*request*, normalmente mediante el método `GET` a través de los puertos `80`/`443`) y el servidor responde (*response*).

![Arquitectura Cliente Servidor](https://aitor-medrano.github.io/dwes2122/imagenes/01/clienteservidor.png)

### Página web dinámica

Si la página web únicamente contiene HTML + CSS se considera una **página estática**. Para generar una **página dinámica**, donde el contenido cambia, a día de hoy tenemos dos alternativas:

- Utilizar un **lenguaje de servidor** que genere el contenido, ya sea mediante el acceso a una base de datos o a servicios externos.
- Utilizar **servicios REST** de terceros invocados desde JavaScript.

![Página web dinámica](https://aitor-medrano.github.io/dwes2122/imagenes/01/paginadinamica.png)

Las tecnologías empleadas (y los perfiles de desarrollo asociados) para la generación de páginas dinámicas son:

| Perfil | Herramienta | Tecnología |
| :--- | :--- | :--- |
| *Front-end* / cliente | Navegador web | HTML + CSS + JavaScript |
| *Back-end* / servidor | Servidor web + BBDD | PHP, Python, Ruby, Java / JSP, .NET / ASP |

!!! info "Perfil *Full-stack*"
    En las ofertas de trabajo, cuando hacen referencia a un *Full-stack developer*, están buscando un perfil que domina tanto el *front-end* como el *back-end*.

### *Single Page Application* (SPA)

A día de hoy, gran parte del desarrollo web está transicionando de una arquitectura web cliente-servidor clásica —donde el cliente realiza llamadas al *backend* que devuelve páginas completas— hacia una arquitectura **SPA** (*Single Page Application*), donde el cliente gana mucho mayor peso y sigue una programación reactiva que accede a servicios remotos REST (comunicándose mediante JSON).

![Arquitectura tradicional vs SPA](https://aitor-medrano.github.io/dwes2122/imagenes/01/01spa.png)

## Arquitectura de 3 capas

Hay que distinguir entre **capas físicas** (*tier*) y **capas lógicas** (*layer*).

### *Tier* (capas físicas)

Una capa física (*tier*) supone un elemento hardware o nodo separado físicamente. Las capas físicas más alejadas del cliente están más protegidas, tanto por *firewalls* como por VPN.

Ejemplo de arquitectura en tres capas físicas (*3-tier*):

- Servidor web
- Servidor de aplicaciones
- Servidor de base de datos

![Arquitectura de tres capas físicas](https://aitor-medrano.github.io/dwes2122/imagenes/01/tier3.png)

### Clúster en *tiers*

No hay que confundir el número de capas con la cantidad de servidores. Actualmente se trabaja con arquitecturas con múltiples servidores en una misma capa física mediante un **clúster**, para ofrecer **tolerancia a errores** y **escalabilidad horizontal**.

### *Layer* (capas lógicas)

![Arquitectura de tres capas lógicas](https://aitor-medrano.github.io/dwes2122/imagenes/01/layer3.png)

En cambio, las capas lógicas (*layers*) organizan el código respecto a su funcionalidad:

- **Presentación**
- **Negocio / Aplicación / Proceso**
- **Datos / Persistencia**

Como se observa en la siguiente imagen, cada una de las capas se puede implementar con diferentes lenguajes de programación o herramientas:

![Arquitectura de tres capas físicas en tres lógicas](https://aitor-medrano.github.io/dwes2122/imagenes/01/tierlayer.png)

## MVC (Modelo-Vista-Controlador)

![Funcionamiento del patrón Modelo-Vista-Controlador](https://aitor-medrano.github.io/dwes2122/imagenes/01/mvc.png)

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
