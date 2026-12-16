---
hide:
  - navigation
---

# RA2. Escribe sentencias ejecutables por un servidor web reconociendo y aplicando procedimientos de integración del código en lenguajes de marcas.

| Propiedad | Valor |
| :--- | :--- |
| **Código** | `RA2` |
| **Peso en el módulo** | **10 %** |
| **Unidad didáctica asociada** | [UD2. Introducción a la programación web](../../temario/ud02/index.md) |
| **Boletín de prácticas** | [Boletín UD2](../../ejercicios/ud02.md) |
| **Número de criterios** | 8 |

## Criterios de evaluación

| Código | Criterio de evaluación | Peso en el RA | Peso global en el módulo |
| :---: | :--- | :---: | :---: |
| **CE2a** | Se han reconocido los mecanismos de generación de páginas web a partir de lenguajes de marcas con código embebido. | 5 % | 0,50 % |
| **CE2b** | Se han identificado las principales tecnologías asociadas. | 5 % | 0,50 % |
| **CE2c** | Se han utilizado etiquetas para la inclusión de código en el lenguaje de marcas. | 10 % | 1,00 % |
| **CE2d** | Se ha reconocido la sintaxis del lenguaje de programación que se ha de utilizar. | 30 % | 3,00 % |
| **CE2e** | Se han escrito sentencias simples y se han comprobado sus efectos en el documento resultante. | 20 % | 2,00 % |
| **CE2f** | Se han utilizado directivas para modificar el comportamiento predeterminado. | 5 % | 0,50 % |
| **CE2g** | Se han utilizado los distintos tipos de variables y operadores disponibles en el lenguaje. | 20 % | 2,00 % |
| **CE2h** | Se han identificado los ámbitos de utilización de las variables. | 5 % | 0,50 % |
| **Total** | **8 criterios de evaluación** | **100 %** | **10,00 %** |

---

## Rúbrica de evaluación (UD2 · PHP 8.6 básico y `ProyectoNetflix26-27`)

!!! info "Escala de consecución"
    Rúbrica alineada con los contenidos de [UD2](../../temario/ud02/index.md), los 20 ejercicios del [Boletín UD2](../../ejercicios/ud02.md) y la estructura base de `ProyectoNetflix26-27`.

<div class="rubric-wrap" markdown>

| Criterio (Peso) | Nivel 1 · Insuficiente (0–2) | Nivel 2 · En proceso (3–4) | Nivel 3 · Suficiente (5–6) | Nivel 4 · Notable (7–8) | Nivel 5 · Excelente (9–10) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **CE2a** *(5 %)*<br>Generación de páginas con código embebido | No comprende cómo el servidor transforma un archivo `.php` en una página HTML enviada al cliente. | Reconoce el proceso de forma vaga, pero confunde el código PHP que queda en el servidor con el HTML que recibe el navegador. | Explica y demuestra cómo el intérprete procesa bloques PHP embebidos en HTML y devuelve únicamente marcas HTML al cliente. | Aplica la generación dinámica estructurando plantillas parciales (`include` / `require_once`) para componer vistas de `ProyectoNetflix26-27` sin duplicar cabeceras ni pies. | Diseña una composición modular y limpia de vistas y *Front Controller* (`mod_rewrite` + plantillas reutilizables), garantizando separación clara entre datos calculados y marcado HTML semántico. |
| **CE2b** *(5 %)*<br>Tecnologías asociadas | No identifica las tecnologías implicadas en el desarrollo con PHP en entorno servidor. | Reconoce PHP y HTML, pero desconoce el papel del servidor HTTP, `.htaccess`/`mod_rewrite`, Composer o el motor de plantillas. | Identifica correctamente las tecnologías asociadas al entorno PHP 8.6 (Apache/Nginx, `mod_rewrite`, UTF-8, HTTP, HTML5, CSS) y su función en el proyecto. | Relaciona con precisión cómo interactúan PHP 8.6, el servidor web, el navegador y las herramientas de depuración/entorno en el flujo de `ProyectoNetflix26-27`. | Justifica la elección y configuración de cada tecnología de soporte (rutas amigables, cabeceras HTTP, configuración de errores en desarrollo vs. producción) con rigor profesional. |
| **CE2c** *(10 %)*<br>Etiquetas de inclusión de código | Usa etiquetas incorrectas o mal cerradas que impiden la ejecución o filtran código PHP en el navegador. | Mezcla estilos inconsistentes de etiquetas o genera HTML desordenado al incrustar bloques PHP en las plantillas. | Utiliza correctamente `<?php ... ?>` y la etiqueta corta de impresión `<?= ... ?>`, evitando etiquetas cortas obsoletas (`<?`). | Aplica la sintaxis alternativa (`if (...): ... endif;`, `foreach (...): ... endforeach;`) en vistas HTML para mantener plantillas legibles y omite `?>` en scripts PHP puros. | Mantiene una integración impecable entre marcas y PHP, escapando cualquier salida dinámica con `htmlspecialchars()` y siguiendo estrictamente las guías de estilo PSR-12 / PER. |
| **CE2d** *(30 %)*<br>Sintaxis del lenguaje PHP 8.6 | El código presenta errores sintácticos constantes que impiden su ejecución sin intervención externa. | Consigue ejecutar scripts muy simples, pero comete errores frecuentes de punto y coma, comillas, concatenación o estructuras básicas. | Escribe código PHP sintácticamente válido con estructuras condicionales (`if/elseif/else`, `switch`, `match`) y bucles básicos sin errores de ejecución ni *warnings*. | Domina la sintaxis moderna de **PHP 8.6** (`match`, operador *null coalescing* `??`, *nullsafe* `?->`, interpolación de cadenas, `declare(strict_types=1)`) con código limpio y legible. | Produce código PHP 8.6 idiomático, expresivo y libre de *notices* o *deprecations*, seleccionando la construcción sintáctica más clara y mantenible para cada caso de `ProyectoNetflix26-27`. |
| **CE2e** *(20 %)*<br>Sentencias simples y verificación de efectos | No escribe sentencias funcionales o no comprueba el resultado que producen en el documento HTML generado. | Ejecuta salidas básicas (`echo`/`print`), pero no verifica la estructura HTML final ni corrige errores de formato o lógica. | Escribe sentencias de salida, asignación y control, comprobando en el navegador que el documento HTML generado cumple lo pedido en el enunciado. | Verifica sistemáticamente tanto la visualización en navegador como el código fuente HTML devuelto y usa `var_dump()` / Xdebug para diagnosticar resultados inesperados. | Contrasta el efecto de cada sentencia frente a casos límite (valores nulos, cadenas vacías, caracteres especiales), garantizando marcado HTML5 válido y cero errores en consola o logs. |
| **CE2f** *(5 %)*<br>Directivas de comportamiento predeterminado | Desconoce qué son las directivas de PHP (`declare`, `php.ini`, `error_reporting`) y no las aplica. | Copia alguna directiva sin comprender qué modifica ni dónde debe ubicarse en el script o configuración. | Utiliza correctamente `declare(strict_types=1);` al inicio de los scripts y entiende el papel de directivas clave (`error_reporting`, `display_errors`, `date.timezone`). | Configura de forma consciente `php.ini` / directivas de ejecución para desarrollo (máxima visibilidad de errores) y distingue qué ajustes deben desactivarse en producción. | Aprovecha el tipado estricto y las directivas de entorno de forma coherente en todo el proyecto, previniendo conversiones implícitas silenciosas y asegurando comportamiento determinista. |
| **CE2g** *(20 %)*<br>Tipos de variables y operadores | Confunde tipos de datos básicos y aplica operadores de comparación o aritméticos de forma errónea (`=` vs `==` vs `===`). | Maneja variables simples (`int`, `string`, `bool`), pero falla con conversiones de tipo, comparaciones estrictas o precedencia de operadores. | Utiliza correctamente tipos escalares, `null`, constantes (`const`/`define`), operadores aritméticos, lógicos, de comparación estricta (`===`, `!==`) y fusión nula (`??`). | Selecciona los tipos adecuados, aplica conversiones explícitas (*casting*) cuando procede, usa el operador nave espacial (`<=>`) y el operador ternario/fusión nula con total precisión. | Domina el sistema de tipos de PHP 8.6 (incluyendo comprobaciones de tipo, constantes mágicas, precedencia exacta y ausencia de coerción peligrosa) en toda la lógica del catálogo audiovisual. |
| **CE2h** *(5 %)*<br>Ámbitos de utilización de las variables | No comprende la visibilidad de variables locales, globales o superglobales, generando variables indefinidas constantemente. | Usa variables globales de forma indiscriminada o confunde variables locales de función con el ámbito global del script. | Diferencia correctamente ámbito **local**, **global**, variables **estáticas** (`static`) y arrays **superglobales** (`$_GET`, `$_POST`, `$_SERVER`). | Evita el abuso de `global` y `$GLOBALS`, pasando datos explícitamente como parámetros y comprendiendo el alcance compartido al usar `include` / `require`. | Diseña scripts y funciones encapsuladas con ámbitos limpios y predecibles, sin contaminación del espacio global ni efectos secundarios ocultos entre archivos incluidos. |

</div>

---

[:lucide-arrow-left: Volver a resultados de aprendizaje](index.md) · [Guía didáctica](../index.md#resultados-de-aprendizaje)
