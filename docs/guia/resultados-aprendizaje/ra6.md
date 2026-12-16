---
hide:
  - navigation
---

# RA6. Desarrolla aplicaciones web de acceso a almacenes de datos, aplicando medidas para mantener la seguridad y la integridad de la información.

| Propiedad | Valor |
| :--- | :--- |
| **Código** | `RA6` |
| **Peso en el módulo** | **10 %** |
| **Unidad didáctica asociada** | [UD6. Acceso a datos](../../temario/ud06/index.md) |
| **Boletín de prácticas** | [Boletín UD6](../../ejercicios/ud06.md) |
| **Número de criterios** | 7 |

## Criterios de evaluación

| Código | Criterio de evaluación | Peso en el RA | Peso global en el módulo |
| :---: | :--- | :---: | :---: |
| **CE6a** | Se han analizado las tecnologías que permiten el acceso mediante programación a la información disponible en almacenes de datos. | 5 % | 0,50 % |
| **CE6b** | Se han creado aplicaciones que establezcan conexiones con bases de datos. | 10 % | 1,00 % |
| **CE6c** | Se ha recuperado información almacenada en bases de datos. | 20 % | 2,00 % |
| **CE6d** | Se ha publicado en aplicaciones web la información recuperada. | 20 % | 2,00 % |
| **CE6e** | Se han utilizado conjuntos de datos para almacenar la información. | 10 % | 1,00 % |
| **CE6f** | Se han creado aplicaciones web que permitan la actualización y la eliminación de información disponible en una base de datos. | 25 % | 2,50 % |
| **CE6g** | Se han probado y documentado las aplicaciones web. | 10 % | 1,00 % |
| **Total** | **7 criterios de evaluación** | **100 %** | **10,00 %** |

---

## Rúbrica de evaluación (UD6 · PDO, MariaDB 11, SQLite y MongoDB 7 en `ProyectoNetflix26-27`)

!!! info "Escala de consecución"
    Rúbrica alineada con los contenidos de [UD6](../../temario/ud06/index.md), los 10 ejercicios del [Boletín UD6](../../ejercicios/ud06.md) y la persistencia relacional/NoSQL de `ProyectoNetflix26-27` (`users`, `peliculas`, `users_peliculas`).

<div class="rubric-wrap" markdown>

| Criterio (Peso) | Nivel 1 · Insuficiente (0–2) | Nivel 2 · En proceso (3–4) | Nivel 3 · Suficiente (5–6) | Nivel 4 · Notable (7–8) | Nivel 5 · Excelente (9–10) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **CE6a** *(5 %)*<br>Tecnologías de acceso a almacenes de datos | Desconoce las diferencias entre extensiones de acceso a BD (`PDO`, `mysqli`) o entre SQL y NoSQL. | Nombra PDO, MySQL/MariaDB y MongoDB, pero no sabe explicar sus ventajas ni cuándo conviene elegir cada tecnología. | Compara correctamente **SQLite** (embebida), **MariaDB/MySQL** (relacional) y **MongoDB** (documental NoSQL), justificando la elección de **PDO** frente a `mysqli` por portabilidad y seguridad. | Analiza los drivers, modos de error, sentencias preparadas reales (`ATTR_EMULATE_PREPARES => false`) y criterios de elección entre modelo relacional y documental en `ProyectoNetflix26-27`. | Fundamenta arquitecturas de almacenamiento combinadas (relacional ACID para usuarios/catálogo + NoSQL documental para eventos/actividad flexible), evaluando integridad, rendimiento y escalabilidad. |
| **CE6b** *(10 %)*<br>Conexión con bases de datos | No logra establecer conexión con la base de datos o expone credenciales y errores internos directamente en pantalla. | Establece conexión básica con DSN hardcodeado y sin manejo de excepciones (`PDOException`), duplicando código de conexión en cada archivo. | Crea una conexión funcional con **PDO** (MariaDB 11 o SQLite) leyendo parámetros desde `.env`, especificando `charset=utf8mb4` y activando `PDO::ERRMODE_EXCEPTION`. | Centraliza la conexión en una clase reutilizable (`Database::getConnection()`) con `ATTR_DEFAULT_FETCH_MODE`, `ATTR_EMULATE_PREPARES => false` y gestión segura de errores con logging sin filtrar credenciales. | Implementa una capa de conexión robusta y desacoplada para múltiples motores (MariaDB 11 vía PDO y MongoDB 7 vía `mongodb/mongodb`), con cierre/reutilización limpia y recuperación controlada ante caídas del SGBD. |
| **CE6c** *(20 %)*<br>Recuperación de información de la BD | No consigue ejecutar consultas `SELECT` válidas o concatena directamente entrada del usuario en SQL (vulnerable a **inyección SQL**). | Recupera registros básicos con `query()`, pero falla en filtros con parámetros, relaciones `JOIN` o manejo de resultados vacíos. | Recupera información mediante **sentencias preparadas** (`prepare()` + `execute()` con parámetros nominales o posicionales), ordenaciones y filtros seguros sobre `peliculas` y `users`. | Domina los distintos modos de extracción (`FETCH_ASSOC`, `FETCH_OBJ`, `FETCH_CLASS`), consultas con `JOIN` (p. ej. lista de películas favoritas de un usuario en `users_peliculas`), paginación y consultas equivalentes en MongoDB (`find`). | Optimiza consultas evitando *N+1* y `SELECT *` innecesarios, combina filtros dinámicos con listas blancas para `ORDER BY`, gestiona datos binarios/referencias y garantiza protección total frente a inyección SQL. |
| **CE6d** *(20 %)*<br>Publicación web de la información recuperada | No muestra en la interfaz web los datos recuperados de la BD o renderiza HTML roto y vulnerable a XSS. | Muestra los datos en formato crudo o desestructurado sin controlar listados vacíos ni escapar caracteres especiales. | Publica los resultados en vistas HTML semánticas (tablas o tarjetas de catálogo de `ProyectoNetflix26-27`), escapando cada campo con `htmlspecialchars()` y mostrando mensajes adecuados cuando no hay registros. | Integra búsqueda, filtrado, detalle individual por ID/UUID y paginación limpia en la interfaz web, manteniendo separación entre capa de modelo (`UserModel`/`PeliculaModel`) y plantilla HTML. | Presenta los datos con excelente usabilidad, visualización segura de imágenes/carátulas (fichero local o BLOB con cabeceras `Content-Type` correctas), manejo elegante de `404` y cero vulnerabilidades XSS. |
| **CE6e** *(10 %)*<br>Conjuntos de datos para almacenar información | No sabe estructurar los resultados en colecciones/objetos ni insertar registros desde estructuras de datos de la aplicación. | Maneja filas sueltas de forma inconsistente mezclando arrays numéricos, asociativos y variables dispersas. | Utiliza colecciones de arrays asociativos u objetos de dominio (`fetchAll`, `PDO::FETCH_CLASS` o mapeo a entidades `Pelicula`/`User`) para almacenar, transportar e insertar lotes de registros. | Aplica el patrón **DAO / Repositorio** encapsulando la conversión entre filas SQL (o documentos BSON de MongoDB) y objetos PHP tipados (`UserModel`), incluyendo inserciones masivas reutilizando la misma sentencia preparada. | Diseña una capa de persistencia tipada e intercambiable que transforma conjuntos de datos complejos (entidades con relaciones N:M) de forma eficiente y sin filtrar detalles del motor SQL a los controladores. |
| **CE6f** *(25 %)*<br>Actualización y eliminación segura en BD | No implementa operaciones `INSERT`, `UPDATE` o `DELETE`, o borra/modifica registros sin `WHERE` ni control de integridad. | Implementa CRUD parcial con fallos en el envío del ID, sin validación previa o sin comprobar si el registro existía (`rowCount()`). | Implementa el ciclo CRUD completo (`INSERT`, `UPDATE`, `DELETE`) con sentencias preparadas, validación de datos, redirección PRG y manejo correcto de restricciones `UNIQUE` o claves foráneas (`23000`). | Incorpora **transacciones ACID** (`beginTransaction()`, `commit()`, `rollBack()`) en operaciones compuestas (p. ej. registrar película + asignarla a lista del usuario o transferencias), además de confirmación y autorización en borrados. | Garantiza integridad transaccional y seguridad completa en todas las mutaciones (sentencias preparadas, transacciones con rollback automático ante error, verificación de permisos del propietario y auditoría de cambios en MongoDB/logs). |
| **CE6g** *(10 %)*<br>Pruebas y documentación de las aplicaciones | No documenta el esquema de base de datos ni verifica el funcionamiento del acceso a datos ante entradas erróneas. | Incluye un script SQL incompleto sin probar casos de error (duplicados, inyección SQL, registro inexistente). | Proporciona el script de creación/carga (`sql/database.sql`), documenta la configuración `.env.example` y verifica manualmente todas las operaciones CRUD. | Verifica explícitamente la resistencia frente a inyección SQL (`' OR '1'='1`), prueba transacciones fallidas con rollback y documenta los modelos/métodos con PHPDoc y `README.md`. | Añade pruebas automatizadas de integración (p. ej. PHPUnit sobre BD de pruebas SQLite/MariaDB), documentación clara del esquema relacional/documental y guía paso a paso para levantar la BD en Docker sin errores. |

</div>

---

[:lucide-arrow-left: Volver a resultados de aprendizaje](index.md) · [Guía didáctica](../index.md#resultados-de-aprendizaje)
