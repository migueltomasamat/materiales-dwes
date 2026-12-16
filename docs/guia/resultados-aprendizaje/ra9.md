---
hide:
  - navigation
---

# RA9. Desarrolla aplicaciones web híbridas seleccionando y utilizando tecnologías, frameworks servidor y repositorios heterogéneos de información.

| Propiedad | Valor |
| :--- | :--- |
| **Código** | `RA9` |
| **Peso en el módulo** | **10 %** |
| **Unidad didáctica asociada** | [UD9. Creación de aplicaciones web en el lado del servidor](../../temario/ud09/index.md) |
| **Boletín de prácticas** | [Boletín UD9](../../ejercicios/ud09.md) |
| **Número de criterios** | 8 |

## Criterios de evaluación

| Código | Criterio de evaluación | Peso en el RA | Peso global en el módulo |
| :---: | :--- | :---: | :---: |
| **CE9a** | Se han reconocido las ventajas que proporciona la reutilización de código y el aprovechamiento de información ya existente. | 5 % | 0,50 % |
| **CE9b** | Se han identificado tecnologías y frameworks aplicables en la creación de aplicaciones web híbridas. | 5 % | 0,50 % |
| **CE9c** | Se ha creado una aplicación web que recupere y procese repositorios de información ya existentes. | 20 % | 2,00 % |
| **CE9d** | Se han creado repositorios específicos a partir de información existente en almacenes de información. | 15 % | 1,50 % |
| **CE9e** | Se han utilizado librerías de código y frameworks para incorporar funcionalidades específicas a una aplicación web. | 15 % | 1,50 % |
| **CE9f** | Se han programado servicios y aplicaciones web utilizando como base información y código generados por terceros. | 20 % | 2,00 % |
| **CE9g** | Se han analizado y utilizado librerías de código relacionadas con Big Data e inteligencia de negocios, para incorporar análisis e inteligencia de datos proveniente de repositorios. | 15 % | 1,50 % |
| **CE9h** | Se han probado, depurado y documentado las aplicaciones generadas. | 5 % | 0,50 % |
| **Total** | **8 criterios de evaluación** | **100 %** | **10,00 %** |

---

## Rúbrica de evaluación (UD9 · Arquitectura empresarial, System Design, BI SQL y calidad en `DAWmobiliaria`)

!!! info "Escala de consecución"
    Rúbrica alineada con los contenidos de [UD9](../../temario/ud09/index.md), los 7 retos empresariales del [Boletín UD9](../../ejercicios/ud09.md) y la evolución a grado de producción de **DAWmobiliaria (`inmobiliariaDWES25-26`)**.

<div class="rubric-wrap" markdown>

| Criterio (Peso) | Nivel 1 · Insuficiente (0–2) | Nivel 2 · En proceso (3–4) | Nivel 3 · Suficiente (5–6) | Nivel 4 · Notable (7–8) | Nivel 5 · Excelente (9–10) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **CE9a** *(5 %)*<br>Reutilización de código e información existente | Duplica lógica entre controladores Web/API/CLI y no justifica decisiones de reutilización ni arquitectura. | Reconoce las ventajas de reutilizar código de forma teórica, pero mantiene lógica duplicada y acoplada al framework. | Aplica principios **SOLID** y reutiliza casos de uso compartidos (`RegistrarInmuebleUseCase`) y fuentes de datos existentes (Catastro), justificando sus ventajas en un **ADR**. | Diseña módulos reutilizables desacoplados con **Arquitectura Hexagonal** y **DDD táctico** (*Value Objects* `ReferenciaCatastral`, `Coordenadas`, puertos PHP puros) evitando duplicación entre Web, API y Jobs. | Documenta decisiones arquitectónicas rigurosas (**ADRs** comparando monolito modular vs. microservicios) y garantiza la reutilización limpia del dominio mediante pruebas automáticas de fronteras (`Pest Arch`). |
| **CE9b** *(5 %)*<br>Tecnologías y frameworks para apps híbridas | Desconoce qué piezas tecnológicas intervienen al llevar una aplicación web a escala en producción. | Enumera alguna tecnología aislada (caché, colas, Docker) sin comprender cómo se integran en una arquitectura web real. | Identifica y relaciona los componentes clave de una arquitectura moderna (**DNS, CDN, Load Balancer, Rate Limiting, escalado *stateless*, Redis, Colas, SQL/NoSQL, observabilidad**). | Justifica con criterio técnico qué tecnologías y patrones aplicar en **DAWmobiliaria** (Laravel 13 + PostgreSQL + Redis + Inertia/React + API REST) distinguiendo cuándo elegir **CP** frente a **AP** (Teorema CAP) y consistencia fuerte vs. eventual. | Diseña arquitecturas híbridas completas y proporcionadas al tamaño real del problema (sin sobreingeniería prematura), integrando conceptos avanzados de diseño de sistemas (replicación, *sharding*, *hashing consistente*, consenso y *zero-downtime*). |
| **CE9c** *(20 %)*<br>Recuperación y procesamiento de repositorios existentes | No consigue recuperar ni procesar información procedente de repositorios existentes o fuentes externas. | Consulta un repositorio único de forma síncrona y frágil, bloqueando la aplicación ante timeouts o errores externos. | Recupera y procesa datos desde repositorios existentes (BD operacional de DAWmobiliaria + servicio externo del Catastro) integrándolos de forma funcional en la aplicación. | Procesa información de múltiples fuentes de manera desacoplada y resiliente mediante adaptadores (`CatastroHttpAdapter`), **colas asíncronas** (`SincronizarCatastroJob`) y procesamiento analítico SQL sobre datos heterogéneos. | Construye flujos de ingesta y enriquecimiento de datos totalmente tolerantes a fallos (*timeouts* estrictos, **Circuit Breaker**, reintentos exponenciales con `ShouldBeUnique` y trazabilidad completa del proceso). |
| **CE9d** *(15 %)*<br>Creación de repositorios específicos derivados | No crea almacenes derivados, índices ni estrategias de caché; lanza todas las lecturas pesadas directamente contra las tablas OLTP sin optimizar. | Crea alguna caché puntual sin política de invalidación o un índice sin medir su efecto real sobre el plan de ejecución. | Crea repositorios específicos derivados de los almacenes principales: **caché Redis** (*Cache-Aside* con invalidación) y/o una **vista materializada** (`resumen_mercado_ciudad`) más índices adecuados en PostgreSQL. | Combina optimización transaccional (**índices compuestos** verificados con `EXPLAIN ANALYZE` + `Cache::flexible()` en Redis) con separación **OLTP / Read Model** (vista materializada refrescada periódicamente mediante `routes/console.php`). | Diseña una estrategia completa de persistencia políglota y *Read Models* (PostgreSQL optimizado, Redis con invalidación por eventos y repositorio analítico con `REFRESH MATERIALIZED VIEW CONCURRENTLY`), demostrando mejoras cuantificadas de latencia. |
| **CE9e** *(15 %)*<br>Librerías y frameworks para funcionalidades específicas | No incorpora librerías ni utilidades avanzadas del framework para seguridad, rendimiento o resiliencia. | Instala paquetes o configura utilidades parcialmente sin integrarlos correctamente en el flujo de la aplicación. | Incorpora funcionalidades clave de **Laravel 13** y su ecosistema: `RateLimiter` (`429`), `Cache` (Redis), **Queues/Jobs**, `DB::transaction()` y `Context::add()` para correlación de logs. | Combina `lockForUpdate()` en transacciones ACID, **Idempotency-Key** en ofertas, **Circuit Breaker** respaldado por `Cache::lock()`, **Laravel Pulse** (o métricas de consultas lentas) y análisis estático (**Larastan**). | Aprovecha de forma idiomática, segura y bien configurada todo el ecosistema empresarial de Laravel 13 sin dependencias superfluas, manteniendo un código limpio, tipado y listo para producción. |
| **CE9f** *(20 %)*<br>Servicios basados en información y código de terceros | No protege los servicios que dependen de terceros ni controla reintentos o condiciones de carrera. | Integra una librería o API de terceros de forma acoplada, sin *fallback*, sin *rate limiting* ni control de duplicados. | Programa servicios que combinan información y librerías de terceros (Catastro, Redis, ECharts/Chart.js) con validación, control de errores y protección básica frente a abuso (`throttle`). | Implementa servicios empresariales resilientes en **DAWmobiliaria**: **Circuit Breaker** (`CLOSED` → `OPEN` → `HALF-OPEN`) con *fallback* en cola, **idempotencia** con `Idempotency-Key` en `POST /api/.../ofertas` y bloqueo pesimista ACID en aceptación de ofertas. | Entrega servicios críticos de nivel producción probados frente a fallos simulados (`Http::fake` con respuestas `503`), reintentos duplicados y concurrencia, garantizando cero duplicados, cero fallos en cascada y degradación elegante. |
| **CE9g** *(15 %)*<br>Análisis de datos e Inteligencia de Negocio (BI) | No realiza análisis agregado de los datos ni presenta indicadores de negocio a partir de los repositorios. | Calcula únicamente conteos o medias simples en PHP iterando todos los registros en memoria sin aprovechar SQL analítico. | Implementa consultas analíticas en PostgreSQL (**CTEs** y ***window functions*** como `AVG`, `RANK() OVER`, `PERCENTILE_CONT`) sobre el repositorio de mercado inmobiliario y expone los resultados en un endpoint `/api/bi/mercado`. | Integra los indicadores BI (precio medio y mediana/m², ranking provincial, descuento medio ofertado) en un **cuadro de mando visual** con librería gráfica (**Chart.js / Apache ECharts**) más exportación a CSV/JSON. | Diseña una solución de inteligencia de negocio completa, eficiente y extensible (repositorio analítico separado de OLTP, métricas estadísticas robustas frente a valores atípicos, visualización interactiva y criterio claro de escalado hacia DuckDB/Metabase). |
| **CE9h** *(5 %)*<br>Pruebas, depuración, observabilidad y documentación | No incluye pruebas automatizadas, ni observabilidad, ni revisión de seguridad ni pipeline de verificación. | Incluye algún test aislado o logs sin estructura, sin análisis estático ni revisión sistemática de calidad. | Añade **logs estructurados en JSON** con `request_id` (`Context::add`), verifica `/up`, escribe pruebas de arquitectura básicas (**Pest Arch**) y documenta la solución. | Combina **Pest Arch** (blindando `App\Domain` y *presets* de seguridad), **Larastan/PHPStan**, auditoría **OWASP Top 10** (`composer audit`, permisos, `APP_DEBUG`) y *workflow* **CI en GitHub Actions** (`pint`, `phpstan`, `pest`). | Consolida una cultura completa de ingeniería en producción: observabilidad (logs JSON correlados, métricas y healthcheck), pruebas unitarias/integración/arquitectura en verde, auditoría OWASP documentada, ADRs y CI/CD listo para despliegues *zero-downtime*. |

</div>

---

[:lucide-arrow-left: Volver a resultados de aprendizaje](index.md) · [Guía didáctica](../index.md#resultados-de-aprendizaje)
