---
hide:
  - navigation
---

# RA1. Selecciona las arquitecturas y tecnologías de programación web en entorno servidor, analizando sus capacidades y características propias.

| Propiedad | Valor |
| :--- | :--- |
| **Código** | `RA1` |
| **Peso en el módulo** | **2 %** |
| **Unidad didáctica asociada** | [UD1. Arquitecturas y desarrollo web](../../temario/ud01/index.md) |
| **Boletín de prácticas** | [Boletín UD1](../../ejercicios/ud01.md) |
| **Número de criterios** | 7 |

## Criterios de evaluación

| Código | Criterio de evaluación | Peso en el RA | Peso global en el módulo |
| :---: | :--- | :---: | :---: |
| **CE1a** | Se han caracterizado y diferenciado los modelos de ejecución de código en el servidor y en el cliente web. | 15 % | 0,30 % |
| **CE1b** | Se han reconocido las ventajas que proporciona la generación dinámica de páginas. | 15 % | 0,30 % |
| **CE1c** | Se han identificado los mecanismos de ejecución de código en los servidores web. | 15 % | 0,30 % |
| **CE1d** | Se han reconocido las funcionalidades que aportan los servidores de aplicaciones y su integración con los servidores web. | 15 % | 0,30 % |
| **CE1e** | Se han identificado y caracterizado los principales lenguajes y tecnologías relacionados con la programación web en entorno servidor. | 20 % | 0,40 % |
| **CE1f** | Se han verificado los mecanismos de integración de los lenguajes de marcas con los lenguajes de programación en entorno servidor. | 10 % | 0,20 % |
| **CE1g** | Se han reconocido y evaluado las herramientas y frameworks de programación en entorno servidor. | 10 % | 0,20 % |
| **Total** | **7 criterios de evaluación** | **100 %** | **2,00 %** |

---

## Rúbrica de evaluación (UD1 · Arquitecturas, Docker y entorno PHP 8.6)

!!! info "Escala de consecución"
    Cada criterio de evaluación se valora en 5 niveles progresivos aplicados a los contenidos, prácticas del [Boletín UD1](../../ejercicios/ud01.md) y la configuración del entorno Docker + PHP 8.6 + Composer (`proyecto.zip`).

<div class="rubric-wrap" markdown>

| Criterio (Peso) | Nivel 1 · Insuficiente (0–2) | Nivel 2 · En proceso (3–4) | Nivel 3 · Suficiente (5–6) | Nivel 4 · Notable (7–8) | Nivel 5 · Excelente (9–10) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **CE1a** *(15 %)*<br>Modelos cliente vs. servidor | No distingue qué código se ejecuta en el navegador y cuál en el servidor, o confunde HTML/JS con PHP. | Reconoce de forma superficial que el servidor procesa peticiones HTTP, pero comete errores al situar validaciones, sesiones o renderizado. | Diferencia correctamente el modelo Cliente/Servidor, el flujo petición-respuesta HTTP y qué tecnologías se ejecutan en cada extremo (HTML/CSS/JS vs. PHP). | Analiza y compara con precisión modelos **SSR, SPA y arquitectura en 3 capas/MVC**, justificando responsabilidades de seguridad y rendimiento en cliente y servidor. | Diseña y argumenta decisiones arquitectónicas completas (SSR vs. SPA, capa de presentación/negocio/datos) anticipando implicaciones de SEO, seguridad, latencia y escalabilidad. |
| **CE1b** *(15 %)*<br>Generación dinámica de páginas | No comprende la diferencia entre contenido estático y contenido generado dinámicamente por el servidor. | Explica de forma genérica que las páginas dinámicas cambian su contenido, sin relacionarlo con datos de usuario o bases de datos. | Identifica y explica las ventajas principales de la generación dinámica (personalización, datos en tiempo real desde BD, mantenimiento centralizado) mediante ejemplos claros. | Contrasta con criterio cuándo conviene generar HTML dinámico en servidor frente a servir recursos estáticos, relacionándolo con plantillas, peticiones HTTP y acceso a datos. | Evalúa de forma crítica costes y beneficios de la generación dinámica (caché, carga del servidor, experiencia de usuario y seguridad), proponiendo estrategias híbridas bien justificadas. |
| **CE1c** *(15 %)*<br>Mecanismos de ejecución en servidores web | Desconoce cómo un servidor web recibe una petición y delega la ejecución de un script PHP. | Identifica el nombre de algún servidor web (Apache/Nginx), pero no explica cómo se comunica con el intérprete de PHP ni el papel del *DocumentRoot*. | Explica correctamente el flujo de ejecución de **Apache** (`mod_php`) y **Nginx** (`PHP-FPM` vía FastCGI) y verifica la respuesta HTTP del servidor en su entorno local. | Configura adecuadamente directivas clave del servidor web (*VirtualHost*, `DocumentRoot`, módulos como `mod_rewrite`, logs) y diagnostica errores HTTP (`404`, `500`) mediante registros. | Domina y compara el rendimiento y arquitectura de procesos de Apache y Nginx + PHP-FPM, personalizando `apache.conf` / `php.ini` en Docker con criterios de seguridad y depuración. |
| **CE1d** *(15 %)*<br>Servidores de aplicaciones e integración | Confunde servidor web, servidor de aplicaciones y SGBD o no sabe qué función cumple cada uno. | Reconoce que existen servidores de aplicaciones (Tomcat, PHP-FPM, Node), pero no explica cómo se integran con el servidor web frontal. | Describe las funciones de un servidor de aplicaciones (gestión de procesos, pools, concurrencia, lógica de negocio) y su integración con un proxy inverso o servidor web. | Configura e integra varios servicios cooperando en red mediante `docker-compose.yml` (servidor web/PHP, MariaDB 11, MongoDB 7), comprendiendo puertos internos y redes Docker. | Orquesta pilas multicontenedor limpias, reproducibles y desacopladas (proxy inverso, servidor de aplicaciones, bases de datos y volúmenes), justificando el aislamiento y la comunicación entre servicios. |
| **CE1e** *(20 %)*<br>Lenguajes y tecnologías de servidor | No identifica lenguajes de servidor relevantes ni sus características básicas. | Nombra algunos lenguajes (PHP, Java, Python, Node.js, Rust) sin diferenciar su ecosistema, tipado ni casos de uso habituales. | Caracteriza correctamente los principales lenguajes y *stacks* de servidor (PHP 8.6, Node.js, Python, Java, C#/.NET, Go, Rust) señalando fortalezas y ámbitos de aplicación. | Compara con rigor técnico el rendimiento, tipado, ecosistema de paquetes y curva de aprendizaje de distintos lenguajes, situando adecuadamente **PHP 8.6** y sus novedades. | Realiza análisis comparativos fundamentados para seleccionar el *stack* idóneo según requisitos del proyecto (mantenibilidad, concurrencia, despliegue y ecosistema), incluyendo perspectivas de evolución tecnológica. |
| **CE1f** *(10 %)*<br>Integración marcas + código servidor | No consigue que el servidor interprete un script PHP incrustado en HTML o entrega código fuente sin procesar. | Logra ejecutar un ejemplo mínimo tras ayuda, pero presenta errores de configuración de rutas, extensión `.php` o sintaxis de etiquetas. | Verifica correctamente la integración de HTML y PHP 8.6 en el servidor Docker, comprobando que el cliente recibe exclusivamente el documento HTML resultante. | Comprueba mediante herramientas de inspección (DevTools / Postman) las cabeceras HTTP, el código de estado y el HTML generado, diferenciando claramente el código servidor del renderizado final. | Valida y depura la integración completa utilizando **Xdebug** paso a paso y variables de entorno (`.env`), garantizando salida HTML válida, codificación UTF-8 y configuración limpia sin exponer `phpinfo()`. |
| **CE1g** *(10 %)*<br>Herramientas y frameworks de servidor | No instala ni configura el entorno de trabajo (IDE, Docker, Composer) o no logra arrancar el proyecto base. | Arranca parcialmente el entorno con incidencias frecuentes en Docker, permisos o extensiones del IDE sin saber resolverlas. | Configura y utiliza adecuadamente **Docker / Docker Compose**, un IDE (**PhpStorm** o **VS Code** con extensiones) y **Composer** para instalar dependencias de Packagist (`composer.json`). | Aprovecha de forma autónoma el flujo profesional completo: `Dockerfile` personalizado con `install-php-extensions`, Xdebug conectado al IDE, autoloading de Composer y comparativa razonada de frameworks. | Evalúa críticamente herramientas del ecosistema (PhpStorm vs. VS Code, Composer, Xdebug, Docker, frameworks PHP), automatiza un entorno 100 % reproducible y documenta su puesta en marcha sin fricciones. |

</div>

---

[:lucide-arrow-left: Volver a resultados de aprendizaje](index.md) · [Guía didáctica](../index.md#resultados-de-aprendizaje)
