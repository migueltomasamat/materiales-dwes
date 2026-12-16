---
hide:
  - navigation
---

# UD9. Creación de aplicaciones web en el lado del servidor

- **Resultado de aprendizaje asociado:** [RA9. Desarrolla aplicaciones web híbridas seleccionando y utilizando tecnologías, frameworks servidor y repositorios heterogéneos de información](../../guia/resultados-aprendizaje/ra9.md) *(10 % del módulo)*
- **Temas clave:** `arquitectura-hexagonal` · `ddd` · `solid` · `system-design` · `caching` · `rate-limiting` · `queues` · `idempotencia` · `circuit-breaker` · `acid` · `sharding` · `cap` · `bi-sql` · `observabilidad` · `ci-cd` · `owasp`
- **Proyecto de referencia en clase:** [inmobiliariaDWES25-26 · DAWmobiliaria](https://github.com/migueltomasamat/inmobiliariaDWES25-26)
- **Práctica relacionada:** [Boletín de retos empresariales UD9](../../ejercicios/ud09.md)

!!! tip "De aplicación de aula a ingeniería backend de grado empresarial"
    En las unidades **UD7** y **UD8** hemos construido un portal inmobiliario funcional y su API REST en **Laravel 13**. En esta última unidad —clave como puente hacia la **Formación en Empresa**— damos el salto hacia la **arquitectura de software y el diseño de sistemas en producción**: cómo estructurar el código para que sea mantenible durante años, cómo integrar fuentes de datos heterogéneas sin caídas en cascada, cómo escalar tráfico y bases de datos, y cómo extraer **inteligencia de negocio (BI)** de los datos de **DAWmobiliaria**.

---

## Bloque 1 · Arquitectura limpia de software en el backend

Cuando un proyecto crece más allá de unas pocas pantallas, meter toda la lógica de negocio dentro de los controladores o los modelos Eloquent (*Fat Controllers / Fat Models*) vuelve el código frágil, lento de testear y difícil de evolucionar. Las aplicaciones empresariales se apoyan en cuatro pilares de diseño interno:

### 1. Principios SOLID y *Clean Code* aplicados a Laravel

| Principio | Significado práctico en **DAWmobiliaria** |
| :---: | :--- |
| **S** (*Single Responsibility*) | Un controlador traduce HTTP; un `FormRequest` valida; un **Caso de uso** ejecuta la regla de negocio; un `Resource` serializa JSON |
| **O** (*Open / Closed*) | Añadir un nuevo proveedor de geolocalización (OpenStreetMap/Nominatim) sin modificar el código del caso de uso existente |
| **L** (*Liskov Substitution*) | `CatastroHttpAdapter` y `FakeGeolocalizador` cumplen exactamente el mismo contrato `GeolocalizadorPort` |
| **I** (*Interface Segregation*) | Interfaces pequeñas y enfocadas (`InmuebleReader`, `InmuebleWriter`) en lugar de repositorios gigantes con 40 métodos |
| **D** (*Dependency Inversion*) | El dominio depende de **interfaces (puertos)**, nunca de `Illuminate\Support\Facades\Http` ni de Eloquent directamente |

### 2. Arquitectura Hexagonal (Puertos y Adaptadores) y DDD táctico

La **Arquitectura Hexagonal** (Alistair Cockburn) separa el **núcleo de negocio** de los detalles técnicos (framework, base de datos, HTTP, APIs de terceros). Combinada con las piezas tácticas de **DDD (*Domain-Driven Design*)**, aporta un lenguaje común con el negocio:

- **Entidad:** objeto con identidad única que perdura en el tiempo (`Inmueble`, `Oferta`).
- ***Value Object* (VO):** objeto inmutable definido por su valor, que garantiza sus invariantes al construirse (`ReferenciaCatastral`, `Coordenadas`, `ImporteEuros`).
- **Agregado (*Aggregate Root*):** entidad raíz que protege la consistencia de un conjunto (p. ej. `Inmueble` controla qué ofertas pueden aceptarse).
- **Puertos (*Ports*):** interfaces definidas en el dominio (`InmuebleRepository`, `GeolocalizadorPort`).
- **Adaptadores (*Adapters*):** implementaciones concretas que conectan el mundo exterior (*Driving*: controladores Web/API, CLI) y la infraestructura (*Driven*: Eloquent, Redis, Catastro HTTP).
- **CQRS ligero (*Command Query Responsibility Segregation*):** separar operaciones que **modifican estado** (*Commands*, p. ej. `RegistrarInmuebleUseCase` con reglas estrictas) de consultas complejas de **lectura/informes** (*Queries*, p. ej. consultas SQL analíticas optimizadas).

<iframe class="anatomy-embed" src="../../assets/ud09/hexagonal-ddd-inmobiliaria.html" loading="lazy" title="Arquitectura Hexagonal y DDD en DAWmobiliaria"></iframe>

### 3. ADRs (*Architecture Decision Records*)

En equipos profesionales, las decisiones relevantes (¿por qué PostgreSQL y no MongoDB para ofertas?, ¿por qué monolito modular en vez de microservicios?) se documentan en ficheros cortos versionados en Git (`docs/adr/0001-uso-monolito-modular.md`) con cuatro secciones: **Contexto**, **Decisión**, **Alternativas descartadas** y **Consecuencias**.

### 4. Monolito modular vs. Microservicios (Concepto #18)

Uno de los errores más frecuentes al diseñar sistemas es dividir en **microservicios** demasiado pronto:

| Enfoque | Cuándo elegirlo | Coste oculto |
| :--- | :--- | :--- |
| **Monolito modular** *(recomendado de partida)* | Equipos pequeños/medianos, dominio en evolución (como DAWmobiliaria): módulos aislados por carpetas/límites (`Catalogo`, `Ofertas`, `Analitica`) desplegados en una sola unidad | Requiere disciplina de fronteras (reforzada con **Pest Arch**) |
| **Microservicios (#18)** | Equipos independientes por dominio, necesidades de escalado o *stack* muy distintas (p. ej. un servicio separado en Python/Rust para visión artificial de fotos inmobiliarias) | Latencia de red, transacciones distribuidas, despliegue y trazabilidad mucho más complejos |

---

## Bloque 2 · Diseño de sistemas: red, escalado y resiliencia

Cuando **DAWmobiliaria** pasa de un servidor local en Docker a atender miles de peticiones simultáneas —e integra servicios de terceros como el Catastro— entran en juego las piezas fundamentales del **diseño de sistemas web**:

<iframe class="anatomy-embed" src="../../assets/ud09/arquitectura-escala-dawmobiliaria.html" loading="lazy" title="Arquitectura a escala de DAWmobiliaria"></iframe>

### Mapa de los conceptos de borde, tráfico y procesamiento asíncrono

1. **DNS (#1):** traduce `dawmobiliaria.es` a direcciones IP mediante registros `A`/`AAAA`/`CNAME` con tiempo de vida (**TTL**). Con *GeoDNS* o *Anycast* dirige al usuario al centro de datos más cercano.
2. **Balanceo de carga — *Load Balancing* (#2):** un balanceador (Nginx, HAProxy, AWS ALB, Cloudflare) reparte el tráfico entre varios nodos PHP/Laravel (*Round-Robin*, *Least Connections*), termina el cifrado **TLS/HTTPS** y retira nodos caídos comprobando el *healthcheck* nativo **`GET /up`** de Laravel 13.
3. **CDN — Red de distribución de contenido (#3):** almacena copias de recursos estáticos (imágenes WebP de viviendas, JS/CSS de Vite) en nodos *edge* cercanos al usuario, reduciendo la latencia y descargando hasta un 80 % del ancho de banda del servidor de origen.
4. **Caché — *Caching* (#4):** guarda en memoria (**Redis**) resultados frecuentes para responder en milisegundos. El patrón más habitual en Laravel es ***Cache-Aside*** (`Cache::remember()`), cuidando siempre la **invalidación** al actualizar o borrar un inmueble (`Cache::forget()` o etiquetas) y evitando *cache stampede* con `Cache::flexible()` (introducido en Laravel 11–13 para servir datos *stale-while-revalidate*).
5. **Limitación de peticiones — *Rate Limiting* (#5):** protege la API frente a abuso, *scraping* masivo o fuerza bruta devolviendo **`429 Too Many Requests`** (algoritmos *Token Bucket* o *Sliding Window*). En Laravel 13 se declara con `RateLimiter::for('api', ...)` y middleware `throttle:api`.
6. **Escalado horizontal (#6):** en lugar de depender de una sola máquina gigante (*escalado vertical*), se añaden múltiples réplicas idénticas del contenedor de la aplicación. Para que funcione, la aplicación debe ser **100 % *stateless***: sesiones, caché y colas en **Redis**, y archivos subidos en almacenamiento de objetos (S3 / MinIO), nunca en el disco local del contenedor.
7. **Colas de mensajes — *Message Queues* (#16):** desacoplan tareas lentas o propensas a fallar (consultar el Catastro, enviar correos, generar miniaturas o informes) del ciclo HTTP. El controlador responde de inmediato (`202 Accepted` o `201`) y un *worker* procesa el `Job` en segundo plano con reintentos exponenciales (`$backoff = [10, 60, 300]`) y cola de fallidos (`failed_jobs`). En Laravel, **Redis + Laravel Horizon** o brokers como **RabbitMQ / Kafka** cubren este papel.
8. **Idempotencia (#17):** una operación es idempotente si ejecutarla varias veces produce exactamente el mismo estado que ejecutarla una vez (`GET`, `PUT`, `DELETE` lo son por diseño; `POST` no). Al crear ofertas o cobros, el cliente envía una cabecera `Idempotency-Key` (UUID) para que los reintentos por microcortes de red nunca dupliquen registros.
9. **Interruptores de circuito — *Circuit Breakers* (#19):** si un servicio externo (como el Catastro) empieza a fallar o a tardar 10 segundos, seguir llamándolo agota todos los procesos PHP-FPM (*fallo en cascada*). Un *Circuit Breaker* pasa de **`CLOSED`** (normal) a **`OPEN`** (corta llamadas y aplica un *fallback* inmediato en cola) y tras una ventana de enfriamiento prueba una sonda en **`HALF-OPEN`**.

<iframe class="anatomy-embed" src="../../assets/ud09/resiliencia-circuit-idempotencia.html" loading="lazy" title="Resiliencia: Circuit Breaker e Idempotencia en DAWmobiliaria"></iframe>

```php title="Ejemplo en Laravel 13: Cache::flexible() + Job idempotente en cola"
// Cache-Aside con stale-while-revalidate (sirve rápido y refresca en segundo plano)
$destacados = Cache::flexible('inmuebles:destacados', [60, 300], fn () =>
    Inmueble::with('ciudad')->latest()->take(12)->get()
);

// Job en cola con reintentos exponenciales y sin solapamiento (ShouldBeUnique)
class SincronizarCatastroJob implements ShouldQueue, ShouldBeUnique
{
    use Queueable;

    public int $tries = 3;
    public array $backoff = [15, 60, 180];

    public function __construct(public readonly int $inmuebleId) {}

    public function uniqueId(): string
    {
        return "catastro:{$this->inmuebleId}";
    }

    public function handle(GeolocalizadorPort $geo): void
    {
        $inmueble = Inmueble::findOrFail($this->inmuebleId);
        $coords   = $geo->localizar(new ReferenciaCatastral($inmueble->num_catastro));

        if ($coords) {
            $inmueble->update(['latitud' => $coords->lat, 'longitud' => $coords->lng]);
        }
    }
}
```

---

## Bloque 3 · Datos a escala, repositorios heterogéneos y sistemas distribuidos

Un sistema empresarial rara vez usa un único almacén para todo. Elige el motor adecuado según el patrón de acceso (**persistencia políglota**) y comprende los límites físicos de distribuir datos:

<iframe class="anatomy-embed" src="../../assets/ud09/datos-escala-cap-bi.html" loading="lazy" title="Datos a escala, Teorema CAP y Repositorio Analítico BI"></iframe>

### 1. SQL frente a NoSQL (Concepto #7) — Persistencia políglota en DAWmobiliaria

| Almacén | Tipo | Papel ideal en **DAWmobiliaria** |
| :--- | :--- | :--- |
| **PostgreSQL 18 / MariaDB 11** | Relacional (SQL · ACID) | Fuente de verdad transaccional (**OLTP**): `provincias`, `ciudades`, `inmuebles`, `users`, `ofertas` |
| **Redis** | Clave-valor en memoria (NoSQL) | Caché de consultas, sesiones *stateless*, *rate limiting*, locks distribuidos y colas de trabajos |
| **MongoDB / Meilisearch** | Documental / Motor de búsqueda | Búsqueda textual ultrarrápida con filtros facetados (zona, metros, extras) o histórico flexible de eventos |

### 2. Indexación (#8) y Transacciones ACID (#9)

- **Indexación de bases de datos (#8):** sin un índice, el motor recorre toda la tabla (*Full Table Scan*, $O(N)$). Un índice **B-Tree** reduce la búsqueda a $O(\log N)$. En filtros frecuentes como `WHERE ciudad_id = ? ORDER BY created_at DESC`, un **índice compuesto** `(['ciudad_id', 'created_at'])` acelera radicalmente el listado (recuerda la regla del prefijo izquierdo y audita siempre con `EXPLAIN ANALYZE`).
- **Transacciones ACID (#9):** garantizan **Atomicidad** (todo o nada), **Consistencia** (se cumplen restricciones y claves foráneas), **Aislamiento** (*Isolation*, p. ej. `lockForUpdate()` para impedir condiciones de carrera al aceptar una oferta) y **Durabilidad** (una vez hecho `COMMIT`, sobrevive a un apagón).

### 3. Replicación (#10), Sharding (#11) y Hashing consistente (#12)

- **Replicación *Primary / Read Replicas* (#10):** las escrituras van a un nodo principal (*Primary*) que replica los cambios a 1 o más réplicas de solo lectura. Laravel soporta esta configuración de forma nativa en `config/database.php` (`'read'`, `'write'` y `'sticky' => true`).
- **Fragmentación — *Sharding* (#11):** cuando las **escrituras** o el tamaño superan una sola máquina, las filas se reparten horizontalmente entre varios servidores usando una *shard key* (por ejemplo, región o `tenant_id`). Antes de llegar al *sharding* real (que complica los `JOIN` y las transacciones entre nodos), conviene exprimir índices, caché y particionado nativo de tablas en PostgreSQL.
- **Hashing consistente (#12):** si repartieras datos con `hash(clave) % N` y añadieses un nuevo servidor, habría que mover casi todos los datos. El *hashing consistente* coloca nodos (y nodos virtuales) sobre un anillo lógico de forma que añadir o retirar un servidor solo redistribuye aproximadamente $1/N$ de las claves. Es la base de **Redis Cluster**, **Cassandra** y muchos balanceadores/CDNs.

### 4. Teorema CAP (#13), Consistencia eventual (#14) y Consenso distribuido (#15)

- **Teorema CAP (#13):** en cualquier sistema distribuido, las particiones de red (**P**) ocurrirán tarde o temprano. Cuando ocurre una partición entre dos nodos, el sistema debe elegir entre:
  - **CP (Consistencia + Tolerancia a particiones):** rechaza escrituras si no puede confirmar que todos los nodos relevantes ven el mismo dato (obligatorio en reservas económicas u ofertas ganadoras).
  - **AP (Disponibilidad + Tolerancia a particiones):** sigue respondiendo siempre aunque algún nodo sirva una versión ligeramente desfasada.
- **Consistencia eventual (#14):** modelo habitual en sistemas **AP**, cachés y réplicas asíncronas: si dejan de llegar cambios, todos los nodos convergen al mismo valor en milisegundos o segundos (perfecto para contadores de visitas, caché de portada o paneles estadísticos).
- **Consenso en sistemas distribuidos (#15):** algoritmos como **Raft** o **Paxos** permiten a un clúster de nodos elegir un único líder mediante mayoría (*quórum*, $\lfloor N/2 \rfloor + 1$) y acordar el orden exacto de las escrituras evitando el temido ***split-brain*** (dos nodos creyéndose el líder a la vez). Aunque no implementarás Raft a mano en PHP, es el motor interno de herramientas que usarás a diario (**PostgreSQL HA / Patroni**, **Kubernetes `etcd`**, **Kafka KRaft**).

---

## Bloque 4 · Inteligencia de negocio (BI), observabilidad, calidad y seguridad

### 1. Repositorios analíticos y BI con SQL (sin clústeres pesados)

Las tablas transaccionales (**OLTP**) están normalizadas para insertar y modificar filas rápido. Lanzar informes complejos con múltiples `JOIN` y agregaciones sobre ellas en hora punta degrada la web.

En **DAWmobiliaria** resolvemos el análisis de mercado (`CE9d`, `CE9g`) con herramientas ligeras y estándar de producción en PostgreSQL:

1. **Crear un repositorio analítico específico** mediante **vistas materializadas** (o una tabla agregada actualizada por comando programado en `routes/console.php`), combinando datos propios (`inmuebles`, `perfiles`, `inmueble_user`) con fuentes externas (p. ej. datos de población o precio de referencia municipal).
2. **Explotar SQL analítico (*CTEs* y *Window Functions*):** `AVG(...) OVER (PARTITION BY ...)`, `RANK() OVER (...)`, `PERCENTILE_CONT(0.5)` (mediana, mucho más robusta que la media frente a pisos de lujo atípicos).
3. **Exponer el resumen en `/api/bi/mercado` y visualizarlo** en el navegador con una librería ligera (**Apache ECharts** o **Chart.js**) más exportación a CSV/JSON. *(Cuando el volumen escala a decenas de millones de filas, el mismo SQL analítico se traslada directamente a motores OLAP embebidos o columnares como **DuckDB**, **ClickHouse** o cuadros de mando en **Metabase**.)*

```sql title="Consulta analítica BI sobre DAWmobiliaria (CTE + Window Functions)"
WITH precios_ciudad AS (
    SELECT
        c.id AS ciudad_id,
        c.nombre AS ciudad,
        pr.nombre AS provincia,
        p.precio,
        p.metros,
        (p.precio::numeric / NULLIF(p.metros, 0)) AS eur_m2
    FROM inmuebles i
    JOIN ciudades c   ON c.id = i.ciudad_id
    JOIN provincias pr ON pr.id = c.provincia_id
    JOIN perfiles p   ON p.inmueble_id = i.id
)
SELECT
    ciudad,
    provincia,
    COUNT(*)                                                   AS total_viviendas,
    ROUND(AVG(eur_m2), 2)                                      AS media_eur_m2,
    ROUND(PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY eur_m2)::numeric, 2) AS mediana_eur_m2,
    RANK() OVER (PARTITION BY provincia ORDER BY AVG(eur_m2) DESC) AS ranking_provincial
FROM precios_ciudad
GROUP BY ciudad_id, ciudad, provincia
ORDER BY media_eur_m2 DESC;
```

### 2. Observabilidad en producción (Concepto #20)

Cuando algo falla a las 3:00 AM en producción, `dd()` no sirve. La **observabilidad** se apoya en **tres pilares**:

| Pilar | Qué responde | Herramientas en **Laravel 13** |
| :--- | :--- | :--- |
| **Logs estructurados (JSON)** | *¿Qué ocurrió exactamente en esta petición?* | Monolog en formato JSON + **`Context::add('request_id', Str::uuid())`** (propagado automáticamente a logs y Jobs en cola) |
| **Métricas** | *¿Está degradándose la latencia p95, la CPU o las colas?* | **Laravel Pulse**, Prometheus + Grafana, endpoint `/up` |
| **Trazas distribuidas** | *¿En qué paso (PHP, SQL, Redis, Catastro) se fueron los 900 ms?* | **OpenTelemetry** (`trace_id` compartido entre servicios) y **Laravel Telescope** (en desarrollo/staging) |

### 3. Testing de arquitectura, análisis estático y CI/CD *zero-downtime*

Un equipo profesional automatiza la calidad en cada *Pull Request* mediante **GitHub Actions**:

- **Tests de arquitectura (`Pest Arch`):** comprueba que `App\Domain` no importa clases de `Illuminate\Database` ni `Illuminate\Http`, que los controladores tienen sufijo `Controller` y que no queda ningún `dd()` o `dump()` olvidado (`arch()->preset()->php()` y `arch()->preset()->security()`).
- **Análisis estático (`Larastan / PHPStan`):** detecta tipos incoherentes, posibles `null` y consultas inválidas antes de ejecutar el código.
- **CI/CD y despliegues *zero-downtime*:** el *pipeline* ejecuta linter (`pint --test`), `phpstan`, `pest` y construye la imagen Docker; al desplegar, aplica siempre **migraciones compatibles hacia atrás** (patrón *Expand & Contract*: primero añades la columna nueva nullable, despliegas código y en una segunda fase borras la antigua) para no tumbar el tráfico activo.

### 4. Seguridad transversal: lista de control OWASP Top 10 en Laravel 13

| Riesgo OWASP | Defensa concreta en **DAWmobiliaria** |
| :--- | :--- |
| **Broken Access Control** | Políticas/FormRequests verificando propiedad del recurso (`$inmueble->user_id === $user->id`) + roles Spatie (nunca confiar en el cliente) |
| **Injection (SQL / XSS)** | Sentencias preparadas de Eloquent/PDO (`?`), evitar `DB::raw()` con entrada de usuario, escape automático `{{ }}` en Blade |
| **Cryptographic Failures** | HTTPS obligatorio, contraseñas con Argon2id/Bcrypt (`Hash::make`), tokens Sanctum almacenados como hash SHA-256, secretos fuera de Git |
| **SSRF / Consumo inseguro** | Validar URLs externas y aplicar `timeout()` + *Circuit Breaker* al consultar servicios de terceros como el Catastro |
| **Security Misconfiguration** | `APP_DEBUG=false` en producción, `CORS` restrictivo, `RateLimiter` activo y dependencias auditadas con `composer audit` |

---

## Actividades (Retos empresariales sobre DAWmobiliaria)

Consulta el [Boletín de retos empresariales UD9](../../ejercicios/ud09.md) completo (7 retos avanzados sobre **DAWmobiliaria** que cubren `CE9a`–`CE9h`):

| # | Reto práctico | Criterios |
| :---: | :--- | :---: |
| 1 | [ADR y refactorización a Arquitectura Hexagonal + DDD (`ReferenciaCatastral` y `GeolocalizadorPort`)](../../ejercicios/ud09.md#adr-y-refactorizacion-hexagonal-ddd) | `CE9a`, `CE9b`, `CE9e` |
| 2 | [Integración resiliente con el Catastro: `Circuit Breaker`, Colas y `RateLimiter`](../../ejercicios/ud09.md#integracion-resiliente-catastro-colas-circuit-breaker) | `CE9c`, `CE9e`, `CE9f` |
| 3 | [Idempotencia (`Idempotency-Key`) y transacciones ACID con `lockForUpdate()` en ofertas](../../ejercicios/ud09.md#idempotencia-y-transacciones-acid-ofertas) | `CE9e`, `CE9f` |
| 4 | [Caché en Redis (`Cache-Aside` / `flexible`), índices compuestos y auditoría `EXPLAIN ANALYZE`](../../ejercicios/ud09.md#cache-redis-indices-y-diagnostico-explain) | `CE9d`, `CE9e` |
| 5 | [Repositorio analítico BI en PostgreSQL (vista materializada + *window functions*) y cuadro de mando](../../ejercicios/ud09.md#repositorio-analitico-bi-consultas-sql-y-dashboard) | `CE9c`, `CE9d`, `CE9g` |
| 6 | [Observabilidad en producción: logs estructurados con `Context`, métricas y `/up`](../../ejercicios/ud09.md#observabilidad-logs-metricas-y-healthcheck) | `CE9e`, `CE9h` |
| 7 | [Tests de arquitectura (`Pest Arch`), `Larastan`, auditoría OWASP y pipeline CI en GitHub Actions](../../ejercicios/ud09.md#pest-arch-phpstan-owasp-y-pipeline-cicd) | `CE9a`, `CE9h` |

---

## Recursos de profundización

- [Proyecto de clase: DAWmobiliaria (`inmobiliariaDWES25-26`)](https://github.com/migueltomasamat/inmobiliariaDWES25-26)
- [Documentación oficial de Laravel 13 — Cache, Queues, Context y Rate Limiting](https://laravel.com/docs/13.x)
- [Laravel Pulse (observabilidad ligera) y Laravel Horizon (colas Redis)](https://laravel.com/docs/13.x/pulse)
- [Pest — Architecture Testing](https://pestphp.com/docs/arch-testing) · [Larastan (PHPStan para Laravel)](https://github.com/larastan/larastan)
- [Architecture Decision Records (ADR)](https://adr.github.io/)
- [OWASP Top 10 Web Application Security Risks](https://owasp.org/www-project-top-ten/)
- [PostgreSQL — Window Functions y Materialized Views](https://www.postgresql.org/docs/current/tutorial-window.html)
- [System Design Primer (referencia abierta de diseño de sistemas)](https://github.com/donnemartin/system-design-primer)
