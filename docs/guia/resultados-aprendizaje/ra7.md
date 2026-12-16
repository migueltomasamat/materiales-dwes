---
hide:
  - navigation
---

# RA7. Desarrolla servicios web reutilizables y accesibles mediante protocolos web, verificando su funcionamiento.

| Propiedad | Valor |
| :--- | :--- |
| **Código** | `RA7` |
| **Peso en el módulo** | **15 %** |
| **Unidad didáctica asociada** | [UD8. Desarrollo de servicios web](../../temario/ud08/index.md) |
| **Boletín de prácticas** | [Boletín UD8](../../ejercicios/ud08.md) |
| **Número de criterios** | 8 |

## Criterios de evaluación

| Código | Criterio de evaluación | Peso en el RA | Peso global en el módulo |
| :---: | :--- | :---: | :---: |
| **CE7a** | Se han reconocido las características propias y el ámbito de aplicación de los servicios web. | 5 % | 0,75 % |
| **CE7b** | Se han reconocido las ventajas de utilizar servicios web para proporcionar acceso a funcionalidades incorporadas a la lógica de negocio de una aplicación. | 5 % | 0,75 % |
| **CE7c** | Se han identificado las tecnologías y los protocolos implicados en el consumo de servicios web. | 10 % | 1,50 % |
| **CE7d** | Se han utilizado los estándares y arquitecturas más difundidos e implicados en el desarrollo de servicios web. | 25 % | 3,75 % |
| **CE7e** | Se ha programado un servicio web. | 15 % | 2,25 % |
| **CE7f** | Se ha verificado el funcionamiento del servicio web. | 20 % | 3,00 % |
| **CE7g** | Se ha consumido el servicio web. | 15 % | 2,25 % |
| **CE7h** | Se ha documentado un servicio web. | 5 % | 0,75 % |
| **Total** | **8 criterios de evaluación** | **100 %** | **15,00 %** |

---

## Rúbrica de evaluación (UD8 · Servicios web REST, Laravel Sanctum y OpenAPI en `DAWmobiliaria`)

!!! info "Escala de consecución"
    Rúbrica alineada con los contenidos de [UD8](../../temario/ud08/index.md), los 8 ejercicios del [Boletín UD8](../../ejercicios/ud08.md) y la API RESTful de **DAWmobiliaria (`inmobiliariaDWES25-26`)** en **Laravel 13**.

<div class="rubric-wrap" markdown>

| Criterio (Peso) | Nivel 1 · Insuficiente (0–2) | Nivel 2 · En proceso (3–4) | Nivel 3 · Suficiente (5–6) | Nivel 4 · Notable (7–8) | Nivel 5 · Excelente (9–10) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **CE7a** *(5 %)*<br>Características y ámbito de los servicios web | No comprende qué es una API web ni en qué se diferencia de una aplicación web tradicional que devuelve HTML. | Describe de forma vaga que una API intercambia datos, pero confunde arquitectura *stateless* con sesiones de navegador o desconoce sus ámbitos de uso. | Reconoce y explica las propiedades clave de los servicios web (**interoperabilidad**, naturaleza ***stateless***, desacople cliente/servidor, intercambio JSON/XML) y su ámbito de aplicación (apps móviles, SPAs, integraciones). | Contrasta con precisión casos reales de servicios web (APIs públicas como el Catastro, PokéAPI u OMDb frente a APIs privadas de negocio) identificando requisitos de seguridad, contrato y versionado. | Evalúa de forma crítica el papel de las APIs en arquitecturas modernas (multiplataforma, B2B, microservicios), anticipando implicaciones de latencia, evolución de contratos y compatibilidad hacia atrás. |
| **CE7b** *(5 %)*<br>Ventajas de exponer la lógica de negocio | No identifica por qué conviene exponer la lógica de negocio a través de servicios web en lugar de acceder directamente a la BD. | Menciona la reutilización de forma genérica sin relacionarla con validación centralizada, seguridad ni independencia de clientes. | Explica las ventajas de centralizar reglas de negocio, validación, permisos y servicios externos (como la geolocalización catastral de DAWmobiliaria) detrás de una API reutilizable. | Argumenta cómo una única API en Laravel 13 sirve simultáneamente a la web, a una app móvil y a integraciones externas manteniendo una única fuente de verdad y reglas homogéneas. | Propone estrategias de diseño de servicios reutilizables con separación limpia de capas (recursos, respuestas estandarizadas, autorización consistente y desacoplamiento del esquema físico de BD). |
| **CE7c** *(10 %)*<br>Tecnologías y protocolos de consumo | Desconoce cómo se estructuran las peticiones/respuestas HTTP (`Accept`, `Content-Type`, `Authorization`) o cómo inspeccionar una API. | Realiza alguna petición `GET` básica, pero omite cabeceras clave (`Accept: application/json`), no comprende CORS o confunde códigos HTTP. | Identifica y utiliza correctamente HTTP/HTTPS, JSON, verbos estándar, cabeceras (`Accept`, `Content-Type`, `Authorization: Bearer`) y clientes HTTP (**Postman**, **Bruno**, **Insomnia**, **Thunder Client** o `curl`). | Configura variables de entorno en clientes HTTP, comprende el mecanismo **CORS** (`config/cors.php`) en consumos *cross-origin* y analiza cabeceras de caché y códigos de error (`401` vs `403` vs `422`). | Domina el ecosistema completo de consumo (HTTP/TLS, negociación de contenido, CORS seguro por lista blanca de orígenes, *timeouts*, reintentos y manejo de errores de red tanto en cliente como en servidor). |
| **CE7d** *(25 %)*<br>Estándares y arquitecturas (REST, GraphQL, SOAP) | No distingue REST, GraphQL ni SOAP o diseña rutas API arbitrarias con verbos en las URLs y respuestas `200 OK` para errores. | Aplica REST de forma parcial, devolviendo modelos Eloquent en bruto sin `JsonResource` y usando códigos de estado incoherentes. | Compara correctamente **REST**, **GraphQL** (Lighthouse) y **SOAP** (XML/WSDL) y aplica principios **RESTful** en Laravel 13 (`routes/api.php`, verbos `GET/POST/PUT/DELETE`, códigos `200/201/204/401/403/404/422`). | Implementa respuestas JSON homogéneas mediante **`JsonResource`** (`InmuebleResource` con `whenLoaded`) y **`MiRespuesta implements Responsable`**, además de renderizado JSON global de excepciones en `bootstrap/app.php` (`withExceptions`). | Diseña contratos RESTful impecables: paginación estándar, filtrado/ordenación coherente, autenticación *stateless* con **Laravel Sanctum**, códigos HTTP semánticamente exactos y sin exponer jamás datos internos ni trazas HTML. |
| **CE7e** *(15 %)*<br>Programación del servicio web | No logra implementar endpoints funcionales en `routes/api.php` o la API falla con errores `500` al crear/consultar recursos. | Programa endpoints básicos de lectura, pero falla al integrar validación (`FormRequest`), middleware o protección con Sanctum. | Programa el CRUD RESTful de **DAWmobiliaria** (`php artisan install:api`, `InmuebleApiController --api`, `AuthApiController` con `login`/`logout` de **Sanctum**) y protege las rutas de escritura con `auth:sanctum`. | Integra validación `FormRequest` (`422`), autorización por propietario/rol (`DeleteInmuebleRequest` → `403`), middleware `'coordenadas'` en `POST /api/inmueble` y revocación selectiva del token actual (`currentAccessToken()->delete()`). | Entrega una API completa, limpia y segura en Laravel 13 (controladores finos `--api`, `JsonResource`, `MiRespuesta`, Sanctum, manejo de excepciones y relaciones precargadas sin consultas *N+1*). |
| **CE7f** *(20 %)*<br>Verificación del servicio web | No verifica los endpoints ni comprueba casos de error; asume que funciona sin evidencias de prueba. | Realiza pruebas manuales aisladas del *camino feliz* sin comprobar autenticación, permisos ni validación fallida. | Verifica todos los endpoints mediante una colección organizada en **Postman/Bruno** (con variables `{{base_url}}` y `{{token}}`) comprobando casos de éxito y error (`200`, `201`, `401`, `404`, `422`). | Automatiza pruebas de integración en **Pest 4** (`tests/Feature/Api/InmuebleApiTest.php`) con `Sanctum::actingAs()`, `assertJsonStructure()`, `assertJsonValidationErrors()` y simulación de APIs externas con `Http::fake()`. | Combina colecciones reproducibles con scripts post-respuesta y una suite Pest 4 exhaustiva (éxito, `401`, `403`, `404`, `422`, `204` y *fakes* deterministas sin depender de Internet), logrando verificación continua confiable. |
| **CE7g** *(15 %)*<br>Consumo del servicio web | No consigue consumir la API propia ni un servicio externo desde PHP o JavaScript. | Consume una petición `GET` simple, pero falla al enviar cabeceras `Bearer`, procesar JSON o gestionar errores HTTP. | Consume servicios web desde servidor con el cliente **`Http`** de Laravel (`withToken`, `collect()`, vista Blade) y/o desde cliente JavaScript con **`fetch` + `async/await`**, mostrando los datos recibidos. | Implementa consumo completo (autenticación, listado paginado y alta `POST` con `Authorization: Bearer`), aplicando `timeout()`, `retry()` y captura de `RequestException` en servidor y tratamiento de errores `422` + CORS en cliente. | Construye clientes desacoplados resilientes y limpios (servicio dedicado en Laravel con configuración en `config/services.php` y frontend `fetch` con gestión de estado/errores) sin acoplar credenciales ni romper ante fallos remotos. |
| **CE7h** *(5 %)*<br>Documentación del servicio web | No documenta el código fuente ni los endpoints de la API, obligando a leer el servidor para consumirla. | Añade comentarios mínimos o un listado informal de URLs sin parámetros, cabeceras ni ejemplos de respuesta. | Documenta las clases PHP con *DocBlocks* **PHPDoc** generando HTML con **phpDocumentor 3** en Docker y exporta una colección documentada de **Postman** o especificación **OpenAPI**. | Genera documentación interactiva **OpenAPI 3.1** sincronizada con el código (p. ej. **Scramble** en `/docs/api`) junto a PHPDoc completo, especificando autenticación `Bearer`, esquemas de petición y códigos de error. | Entrega documentación profesional lista para integración inmediata por terceros: PHPDoc riguroso, especificación OpenAPI 3.1/Postman exportada con ejemplos reales de éxito/error y guía rápida de autenticación y pruebas. |

</div>

---

[:lucide-arrow-left: Volver a resultados de aprendizaje](index.md) · [Guía didáctica](../index.md#resultados-de-aprendizaje)
