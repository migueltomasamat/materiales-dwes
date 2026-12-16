---
hide:
  - navigation
---

# RA3. Escribe bloques de sentencias embebidos en lenguajes de marcas, seleccionando y utilizando las estructuras de programación.

| Propiedad | Valor |
| :--- | :--- |
| **Código** | `RA3` |
| **Peso en el módulo** | **20 %** |
| **Unidad didáctica asociada** | [UD3. Programación web avanzada](../../temario/ud03/index.md) |
| **Boletín de prácticas** | [Boletín UD3](../../ejercicios/ud03.md) |
| **Número de criterios** | 7 |

## Criterios de evaluación

| Código | Criterio de evaluación | Peso en el RA | Peso global en el módulo |
| :---: | :--- | :---: | :---: |
| **CE3a** | Se han utilizado mecanismos de decisión en la creación de bloques de sentencias. | 5 % | 1,00 % |
| **CE3b** | Se han utilizado bucles y se ha verificado su funcionamiento. | 15 % | 3,00 % |
| **CE3c** | Se han utilizado matrices (arrays) para almacenar y recuperar conjuntos de datos. | 20 % | 4,00 % |
| **CE3d** | Se han creado y utilizado funciones. | 20 % | 4,00 % |
| **CE3e** | Se han utilizado formularios web para interactuar con el usuario del navegador web. | 15 % | 3,00 % |
| **CE3f** | Se han empleado métodos para recuperar la información introducida en el formulario. | 20 % | 4,00 % |
| **CE3g** | Se han añadido comentarios al código. | 5 % | 1,00 % |
| **Total** | **7 criterios de evaluación** | **100 %** | **20,00 %** |

---

## Rúbrica de evaluación (UD3 · Arrays, funciones, formularios y ficheros en `ProyectoNetflix26-27`)

!!! info "Escala de consecución"
    Rúbrica alineada con los contenidos de [UD3](../../temario/ud03/index.md), los 17 ejercicios del [Boletín UD3](../../ejercicios/ud03.md) y la gestión del catálogo de películas/series y subida de carátulas en `ProyectoNetflix26-27`.

<div class="rubric-wrap" markdown>

| Criterio (Peso) | Nivel 1 · Insuficiente (0–2) | Nivel 2 · En proceso (3–4) | Nivel 3 · Suficiente (5–6) | Nivel 4 · Notable (7–8) | Nivel 5 · Excelente (9–10) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **CE3a** *(5 %)*<br>Mecanismos de decisión | No plantea correctamente condiciones lógicas o produce ramas inalcanzables y resultados erróneos. | Utiliza `if/else` básicos, pero se bloquea con condiciones compuestas o casos múltiples mal ordenados. | Implementa decisiones correctas usando `if/elseif/else`, `switch`, `match` y operador ternario adaptados a la lógica del problema. | Elige la estructura de decisión más legible (p. ej. `match` con comparación estricta frente a `switch`, *guard clauses* para reducir anidamiento excesivo). | Diseña flujos condicionales limpios, exhaustivos y fáciles de mantener, contemplando siempre casos por defecto y validando precondiciones antes de ejecutar la lógica principal. |
| **CE3b** *(15 %)*<br>Bucles y verificación | No logra construir bucles funcionales o provoca bucles infinitos y errores de índice fuera de rango. | Emplea `for` o `while` de forma rígida, con errores de condición de parada o sin adaptar el bucle a estructuras asociativas. | Utiliza correctamente `for`, `while`, `do-while` y especialmente `foreach ($clave => $valor)` para recorrer colecciones y generar listados HTML verificados. | Combina bucles anidados sobre estructuras bidimensionales (p. ej. catálogo de películas agrupado por género) controlando `break`/`continue` y verificando resultados en casos vacíos. | Optimiza recorridos eligiendo entre bucles explícitos y funciones de orden superior (`array_map`, `array_filter`, `array_reduce`), verificando siempre rendimiento y casos límite. |
| **CE3c** *(20 %)*<br>Arrays (almacenamiento y recuperación) | No sabe declarar, indexar ni recorrer arrays indexados o asociativos sin producir *warnings*. | Maneja arrays simples unidimensionales, pero falla al manipular arrays asociativos, multidimensionales o funciones de ordenación. | Crea, modifica y consulta arrays indexados, asociativos y multidimensionales (como fichas de películas de `ProyectoNetflix26-27`), aplicando funciones estándar (`count`, `in_array`, `sort`/`asort`/`ksort`). | Domina la transformación avanzada de arrays (`array_filter`, `array_map`, `usort` con `<=>`, desestructuración `[...]`, operador *spread* `...`, manejo de cadenas y `DateTimeImmutable`). | Modela estructuras de datos limpias, coherentes e inmutables cuando conviene, combinando funciones nativas de PHP 8.6 para filtrar, agrupar y ordenar colecciones complejas sin código redundante. |
| **CE3d** *(20 %)*<br>Creación y uso de funciones | Escribe todo el código de forma monolítica sin modularizar en funciones reutilizables. | Define funciones básicas, pero sin tipado, con responsabilidades mezcladas o confundiendo `echo` interno con `return`. | Crea funciones con parámetros tipados, valores por defecto y tipo de retorno explícito, diferenciando el paso por valor y por referencia (`&$var`). | Modulariza la lógica en bibliotecas de funciones cohesivas, aplicando *union types*, parámetros nombrados (*named arguments*), funciones anónimas y *arrow functions* (`fn =>`). | Diseña APIs funcionales limpias, puras y reutilizables (`strict_types=1`), separando cálculo de presentación y facilitando la prueba unitaria de cada función en `ProyectoNetflix26-27`. |
| **CE3e** *(15 %)*<br>Formularios web interactivos | No construye formularios HTML válidos o falla al configurar `action`, `method` o atributos `name`. | Crea formularios sencillos, pero omite etiquetas `<label>`, tipos adecuados o el atributo `enctype="multipart/form-data"` al subir ficheros. | Diseña formularios HTML5 accesibles (`GET` para búsquedas/filtros y `POST` para envío/creación) con controles variados (`text`, `select`, `checkbox`, `radio`, `file`) conectados al script servidor. | Implementa formularios interactivos completos (*sticky forms* que conservan los valores introducidos ante un error y muestran mensajes específicos por campo). | Construye flujos completos de interacción (alta/edición de películas, subida de carátulas, feedback claro y accesible) aplicando el patrón **PRG** (*Post/Redirect/Get*) para evitar reenvíos duplicados. |
| **CE3f** *(20 %)*<br>Recuperación y validación de formularios | Accede directamente a `$_POST`/`$_GET` sin comprobar su existencia ni validar datos, exponiendo la aplicación a errores y XSS. | Comprueba `isset()` de forma parcial, pero no sanea ni valida formatos, tipos ni restricciones de ficheros subidos (`$_FILES`). | Recupera de forma segura los datos con `$_GET`, `$_POST` y `$_FILES`, valida campos obligatorios/formatos (`filter_var`, `trim`) y escapa salidas con `htmlspecialchars()`. | Implementa validación completa en servidor (rangos, tipos, listas blancas, validación de subida por tamaño, error `UPLOAD_ERR_OK` y tipo MIME real con `finfo_file`, nunca solo la extensión). | Construye una capa de validación robusta y reutilizable que resiste entradas maliciosas (XSS, *path traversal* al renombrar ficheros subidos), garantizando integridad total de los datos recibidos. |
| **CE3g** *(5 %)*<br>Comentarios y documentación del código | No añade comentarios o deja bloques de código comentado obsoleto y confuso. | Añade comentarios triviales que repiten literalmente lo que hace una línea evidente sin aportar contexto. | Incluye comentarios claros y concisos que explican el propósito de bloques no triviales y la firma de las funciones principales. | Documenta funciones con **PHPDoc** (`@param`, `@return`, descripción del propósito) manteniendo el código limpio, autoexplicativo y sin ruido innecesario. | Aplica documentación técnica coherente y actualizada (PHPDoc completo + comentarios solo sobre el «por qué» de reglas de negocio o decisiones de validación), facilitando la lectura a terceros. |

</div>

---

[:lucide-arrow-left: Volver a resultados de aprendizaje](index.md) · [Guía didáctica](../index.md#resultados-de-aprendizaje)
