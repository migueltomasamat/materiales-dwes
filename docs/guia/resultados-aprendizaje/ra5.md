---
hide:
  - navigation
---

# RA5. Desarrolla aplicaciones web identificando y aplicando mecanismos para separar el código de presentación de la lógica de negocio.

| Propiedad | Valor |
| :--- | :--- |
| **Código** | `RA5` |
| **Peso en el módulo** | **10 %** |
| **Unidad didáctica asociada** | [UD4. Programación orientada a objetos](../../temario/ud04/index.md) |
| **Boletín de prácticas** | [Boletín UD4](../../ejercicios/ud04.md) |
| **Número de criterios** | 8 |

## Criterios de evaluación

| Código | Criterio de evaluación | Peso en el RA | Peso global en el módulo |
| :---: | :--- | :---: | :---: |
| **CE5a** | Se han identificado las ventajas de separar la lógica de negocio de los aspectos de presentación de la aplicación. | 10 % | 1,00 % |
| **CE5b** | Se han analizado y utilizado mecanismos y frameworks que permiten realizar esta separación y sus características principales. | 10 % | 1,00 % |
| **CE5c** | Se han utilizado objetos y controles en el servidor para generar el aspecto visual de la aplicación web en el cliente. | 15 % | 1,50 % |
| **CE5d** | Se han utilizado formularios generados de forma dinámica para responder a los eventos de la aplicación web. | 10 % | 1,00 % |
| **CE5e** | Se han identificado y aplicado los parámetros relativos a la configuración de la aplicación web. | 10 % | 1,00 % |
| **CE5f** | Se han escrito aplicaciones web con mantenimiento de estado y separación de la lógica de negocio. | 25 % | 2,50 % |
| **CE5g** | Se han aplicado los principios y patrones de diseño de la programación orientada a objetos. | 15 % | 1,50 % |
| **CE5h** | Se ha probado y documentado el código. | 5 % | 0,50 % |
| **Total** | **8 criterios de evaluación** | **100 %** | **10,00 %** |

---

## Rúbrica de evaluación (UD4 · POO en PHP 8.6, PSR-4, excepciones y MVC en `ProyectoNetflix26-27`)

!!! info "Escala de consecución"
    Rúbrica alineada con los contenidos de [UD4](../../temario/ud04/index.md), los 11 ejercicios del [Boletín UD4](../../ejercicios/ud04.md) y la arquitectura orientada a objetos (modelos, controladores, vistas y excepciones) de `ProyectoNetflix26-27`.

<div class="rubric-wrap" markdown>

| Criterio (Peso) | Nivel 1 · Insuficiente (0–2) | Nivel 2 · En proceso (3–4) | Nivel 3 · Suficiente (5–6) | Nivel 4 · Notable (7–8) | Nivel 5 · Excelente (9–10) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **CE5a** *(10 %)*<br>Ventajas de separar negocio y presentación | Mezcla consultas, lógica de cálculo y etiquetas HTML en un mismo script sin percibir el problema de mantenimiento. | Reconoce teóricamente que es mejor separar código y HTML, pero sigue incrustando lógica de negocio compleja dentro de las vistas. | Explica y aplica las ventajas de separar lógica de negocio y presentación (mantenibilidad, reutilización, trabajo en equipo, testabilidad) estructurando modelos, controladores y vistas. | Refactoriza código espagueti hacia una arquitectura **MVC** limpia en `ProyectoNetflix26-27`, asegurando que las vistas solo reciben datos preparados y nunca acceden directamente al almacén de datos. | Evalúa y defiende la separación de responsabilidades en toda la aplicación (modelos de dominio, controladores finos, vistas puras), reduciendo drásticamente el acoplamiento y facilitando cambios de interfaz. |
| **CE5b** *(10 %)*<br>Mecanismos y frameworks de separación | No utiliza namespaces, autoloading ni ningún mecanismo de separación de capas. | Usa `include` manuales dispersos con rutas frágiles sin aprovechar PSR-4 ni enrutamiento centralizado. | Configura **namespaces**, autoloading **PSR-4** con Composer (`composer.json`) y separa los archivos en carpetas de modelos, controladores y vistas. | Combina PSR-4, un *Front Controller* / router (`Phroute` o enrutador propio en `ProyectoNetflix26-27`) y plantillas reutilizables, manteniendo una estructura coherente de proyecto. | Domina la arquitectura modular con PSR-4, inyección de dependencias básica y separación estricta entre enrutado, controladores, servicios/modelos y motor de vistas, preparando el salto a frameworks como Laravel. |
| **CE5c** *(15 %)*<br>Objetos y controles en servidor para generar la vista | No emplea objetos para representar los datos mostrados en pantalla o accede a propiedades inexistentes provocando errores fatales. | Instancia objetos básicos, pero expone todas las propiedades como `public` y construye HTML concatenando cadenas sin escapar. | Modela entidades del dominio (`Pelicula`, `Serie`, `Usuario`, `ContenidoAudiovisual`) con propiedades encapsuladas y métodos que suministran datos limpios a las plantillas HTML. | Aprovecha **constructor property promotion**, `readonly`, **Enums** respaldados (p. ej. género o clasificación) y métodos de presentación/formato encapsulados para renderizar vistas consistentes en `ProyectoNetflix26-27`. | Diseña objetos de dominio cohesivos y componentes de vista reutilizables que generan HTML semántico, accesible y escapado frente a XSS sin lógica compleja en la plantilla. |
| **CE5d** *(10 %)*<br>Formularios dinámicos y respuesta a eventos | No genera formularios dinámicos a partir del estado de los objetos ni despacha acciones hacia el controlador adecuado. | Crea formularios estáticos fijos sin poblar opciones dinámicas (géneros, roles, estados) ni enlazar correctamente la acción del controlador. | Genera formularios dinámicamente desde el servidor (p. ej. `<select>` desde un Enum o colección de objetos, formularios de edición precargados) y procesa sus eventos en el controlador correspondiente. | Gestiona el flujo completo de creación y edición dinámica conservando estado tras errores de validación y enrutando correctamente acciones `GET`/`POST` hacia métodos del controlador. | Implementa flujos interactivos limpios y desacoplados (generación dinámica desde el modelo, validación con excepciones de dominio, redirecciones PRG y feedback claro en la vista). |
| **CE5e** *(10 %)*<br>Parámetros de configuración de la aplicación | Deja rutas absolutas del equipo local, credenciales o ajustes codificados a fuego dentro de las clases PHP. | Agrupa alguna constante en un archivo suelto, pero mantiene dependencias de entorno mezcladas o sube ficheros sensibles al repositorio. | Centraliza los parámetros de configuración (`.env`, `composer.json`, `config/`) y carga la configuración del entorno sin hardcodear rutas ni credenciales en las clases. | Usa `vlucas/phpdotenv` y archivos `.env.example` versionados junto a `.gitignore`, separando con claridad la configuración de desarrollo, pruebas y producción. | Aplica configuración desacoplada y validada al arranque (fallo rápido si falta una variable obligatoria), manteniendo el proyecto 100 % portable entre distintos equipos y contenedores. |
| **CE5f** *(25 %)*<br>Aplicación con estado y separación de negocio | No integra estado ni POO funcionalmente; la aplicación falla al navegar o mezcla todo en código procedural. | Construye partes aisladas (alguna clase o vista) que no llegan a integrarse en una aplicación coherente con mantenimiento de estado. | Desarrolla una aplicación funcional en `ProyectoNetflix26-27` que combina objetos de negocio, vistas separadas y mantenimiento de estado en sesión (catálogo, selección/favoritos o usuario activo). | Integra de forma limpia controladores, modelos orientados a objetos, vistas y estado de sesión con manejo de errores mediante excepciones personalizadas (`try`/`catch`). | Entrega una aplicación MVC cohesionada, escalable y libre de código duplicado, con manejo completo de excepciones de dominio (`ElementoNoEncontradoException`, etc.) y experiencia de usuario fluida. |
| **CE5g** *(15 %)*<br>Principios y patrones de POO | Crea clases anémicas sin encapsulación, sin tipado ni uso adecuado de herencia o polimorfismo. | Aplica encapsulación básica (`private` + getters/setters), pero abusa de la herencia innecesaria o confunde interfaces con clases abstractas. | Aplica correctamente **encapsulación**, **herencia** (`extends`), **clases abstractas**, **interfaces** (`implements`), **traits**, métodos estáticos y tipado estricto en PHP 8.6. | Demuestra **polimorfismo** real sobre colecciones heterogéneas (p. ej. `ContenidoAudiovisual` → `Pelicula`/`Serie`), usa **composición** y **traits** cuando procede y crea jerarquías propias de excepciones. | Aplica principios **SOLID** y patrones clásicos de POO (Repositorio, DTO, *Value Object*, Factory) con código PHP 8.6 moderno (`readonly`, `enum`, `match`, interfaces limpias) y diagramas UML coherentes. |
| **CE5h** *(5 %)*<br>Pruebas y documentación del código | No prueba sistemáticamente sus clases ni incluye documentación mínima de clases, métodos o puesta en marcha. | Realiza solo pruebas manuales informales y comentarios escasos o desactualizados. | Documenta las clases y métodos principales con bloques **PHPDoc** y verifica el funcionamiento de sus métodos clave (incluyendo casos de error/excepción). | Acompaña las clases con PHPDoc completo, pruebas unitarias automatizadas con **PHPUnit** y un `README.md` claro del proyecto. | Mantiene documentación precisa (PHPDoc + diagrama UML actualizado) y una suite de pruebas automatizadas que valida tanto el comportamiento esperado como el lanzamiento de excepciones de dominio. |

</div>

---

[:lucide-arrow-left: Volver a resultados de aprendizaje](index.md) · [Guía didáctica](../index.md#resultados-de-aprendizaje)
