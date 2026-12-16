---
hide:
  - navigation
---

# UD8. Desarrollo de servicios web

- **Resultado de aprendizaje asociado:** [RA7. Desarrolla servicios web reutilizables y accesibles mediante protocolos web, verificando su funcionamiento](../../guia/resultados-aprendizaje/ra7.md) *(15 % del módulo)*
- **Temas clave:** `api-rest` · `http` · `json` · `laravel-13` · `sanctum` · `api-resources` · `responsable` · `graphql` · `soap` · `http-client` · `pest` · `phpdoc` · `openapi`
- **Proyecto de referencia en clase:** [inmobiliariaDWES25-26 · DAWmobiliaria](https://github.com/migueltomasamat/inmobiliariaDWES25-26)
- **Práctica relacionada:** [Boletín de ejercicios UD8](../../ejercicios/ud08.md)

!!! tip "Ejemplos conectados con la API real de DAWmobiliaria y Laravel 13"
    Todos los ejemplos se basan en los endpoints reales de [**DAWmobiliaria (`inmobiliariaDWES25-26`)**](https://github.com/migueltomasamat/inmobiliariaDWES25-26) (`routes/api.php`, `app/Http/Responses/MiRespuesta.php`, `UserController::verify()`, `InmuebleController` y middleware `auth:sanctum` + `coordenadas`), actualizados a las buenas prácticas de **Laravel 13** sobre **PHP 8.6**.

---

## ¿Qué es una API y qué aporta un servicio web?

Una **API** (*Application Programming Interface*) expone la lógica de negocio y los datos de una aplicación a través de un contrato bien definido para que cualquier cliente autorizado —una SPA en React/Vue, una aplicación móvil iOS/Android, otro microservicio o un script CLI— pueda consumirlos sin acoplarse a la base de datos ni a las vistas HTML.

Ventajas clave de exponer servicios web:

- **Reutilización multiplataforma:** una única lógica de negocio (validación, permisos, geolocalización en el Catastro) sirve a la web, a apps móviles y a integraciones de terceros.
- **Arquitectura *stateless* (sin estado):** cada petición HTTP contiene toda la información necesaria para procesarse (por ejemplo, la cabecera `Authorization: Bearer <token>`), lo que facilita escalar horizontalmente tras un balanceador de carga.
- **Desacoplamiento e interoperabilidad:** cliente y servidor pueden evolucionar de forma independiente e incluso estar escritos en lenguajes distintos (PHP/Laravel en servidor, TypeScript/React o Kotlin/Swift en cliente).

### APIs públicas de pruebas y clientes HTTP

Para practicar el consumo y la verificación de servicios web existen APIs públicas gratuitas y herramientas especializadas:

| Categoría | Ejemplos recomendados |
| :--- | :--- |
| **APIs públicas de práctica** | [Sede Electrónica del Catastro](https://www.sedecatastro.gob.es/) (usada en DAWmobiliaria), [PokéAPI](https://pokeapi.co/), [OMDb API](https://www.omdbapi.com/), [RAWG Videojuegos](https://rawg.io/), [SWAPI](https://swapi.dev/), [ChuckNorris.io](https://api.chucknorris.io/) |
| **Clientes HTTP para pruebas** | [**Postman**](https://www.postman.com/), [**Bruno**](https://www.usebruno.com/) (open-source y *git-friendly*), [**Insomnia**](https://insomnia.rest/), [**Thunder Client**](https://marketplace.visualstudio.com/items?itemName=rangav.vscode-thunder-client) (extensión VS Code), cliente HTTP integrado de **PhpStorm** (`.http`) y `curl` |

---

## Arquitecturas y protocolos de servicios web: REST, GraphQL y SOAP

Las tres grandes familias presentes en la industria responden a necesidades distintas:

<iframe class="anatomy-embed" src="../../assets/ud08/rest-vs-graphql-vs-soap.html" loading="lazy" title="Comparativa REST vs. GraphQL vs. SOAP en DAWmobiliaria"></iframe>

### Comparativa técnica

| Criterio | **REST** | **GraphQL** | **SOAP** |
| :--- | :--- | :--- | :--- |
| **Naturaleza** | Estilo arquitectónico sobre HTTP | Lenguaje de consulta y manipulación de datos | Protocolo estándar RPC basado en XML |
| **Orientación** | **Recursos** identificados por URIs (`/api/inmueble/42`) | **Grafo tipado** en un único endpoint (`/graphql`) | **Operaciones / procedimientos** definidos en un contrato **WSDL** |
| **Formato de intercambio** | JSON (habitual), XML, texto | JSON (sobre consultas GraphQL) | XML estricto (`soap:Envelope` / `soap:Body`) |
| **Selección de campos** | Fija por endpoint (posible *over-fetching* o *under-fetching*) | Exacta: el cliente declara los campos exactos | Fija según el esquema XSD del WSDL |
| **Seguridad y transporte** | HTTPS + Bearer Tokens (Sanctum / OAuth2 / JWT) | HTTPS + Bearer Tokens | HTTPS + estándar **WS-Security** (firma y cifrado de mensajes) |
| **Ecosistema en Laravel 13** | Nativo (`php artisan install:api`, `JsonResource`, Sanctum) | [Lighthouse (`nuwave/lighthouse`)](https://lighthouse-php.com/) | Cliente nativo `SoapClient` de PHP o paquetes wrapper SOAP |

### GraphQL y SOAP en Laravel (visión práctica)

- **GraphQL con Lighthouse:** tras instalar `nuwave/lighthouse`, declaras el esquema tipado en `graphql/schema.graphql` (`type Inmueble`, `type Ciudad`, `type Query`) y directivas como `@all`, `@find` o `@paginate` conectan directamente con tus modelos Eloquent sin escribir controladores repetitivos.
- **SOAP en PHP / Laravel:** aunque hoy es poco habitual crear nuevos servicios SOAP desde cero, es muy frecuente **consumir** servicios SOAP corporativos o de la Administración Pública (Hacienda, Catastro, banca) mediante la extensión nativa `ext-soap` (`new \SoapClient($wsdl)`) o mediante sus equivalentes JSON/REST cuando están disponibles.

---

## Diseño e implementación de una API RESTful en Laravel 13

Una aplicación **RESTful** modela el dominio como **recursos** (sustantivos en plural o singular consistente) y usa los **verbos HTTP estándar** para indicar la operación:

| Verbo HTTP | URI en DAWmobiliaria | Acción | Idempotente | Código habitual |
| :---: | :--- | :--- | :---: | :---: |
| `GET` | `/api/inmueble` | Listar inmuebles (paginados) | Sí | `200 OK` |
| `GET` | `/api/inmueble/{inmueble}` | Obtener detalle de un inmueble | Sí | `200 OK` / `404` |
| `POST` | `/api/inmueble` | Crear un nuevo inmueble | No | `201 Created` / `422` |
| `PUT` / `PATCH` | `/api/inmueble/{inmueble}` | Actualizar (completo / parcial) | Sí | `200 OK` / `422` |
| `DELETE` | `/api/inmueble/{inmueble}` | Eliminar un inmueble | Sí | `204 No Content` / `200` |

### 1. Activar el soporte de API y Sanctum en Laravel 13

En Laravel 11–13 el archivo `routes/api.php` no viene activado por defecto hasta que ejecutas:

```bash title="Instalar rutas API y Laravel Sanctum en Laravel 13"
php artisan install:api
php artisan migrate
```

Este comando registra `api: __DIR__.'/../routes/api.php'` en `bootstrap/app.php` (con prefijo automático `/api`), instala **Laravel Sanctum** y añade la migración de `personal_access_tokens`.

### 2. Rutas de la API (`routes/api.php`)

Así se organizan las rutas públicas y protegidas en **DAWmobiliaria**:

```php title="routes/api.php — Endpoints de DAWmobiliaria"
<?php

use App\Http\Controllers\Api\AuthApiController;
use App\Http\Controllers\Api\CiudadApiController;
use App\Http\Controllers\Api\InmuebleApiController;
use App\Http\Controllers\Api\PerfilApiController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// Autenticación stateless (Sanctum)
Route::post('/user/login', [AuthApiController::class, 'login'])->name('api.login');

// Endpoints públicos de consulta
Route::get('/ciudad', [CiudadApiController::class, 'index']);
Route::get('/ciudad/{ciudad}', [CiudadApiController::class, 'show']);
Route::get('/inmueble', [InmuebleApiController::class, 'index']);
Route::get('/inmueble/{inmueble}', [InmuebleApiController::class, 'show']);

// Endpoints protegidos con token Bearer (auth:sanctum)
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', fn (Request $request) => $request->user());
    Route::post('/user/logout', [AuthApiController::class, 'logout']);

    Route::post('/inmueble', [InmuebleApiController::class, 'store'])
        ->middleware('coordenadas');
    Route::put('/inmueble/{inmueble}', [InmuebleApiController::class, 'update']);
    Route::delete('/inmueble/{inmueble}', [InmuebleApiController::class, 'destroy']);

    Route::post('/inmueble/{inmueble}/perfil', [PerfilApiController::class, 'store']);
});
```

### 3. Controladores `--api` y *API Resources* (`JsonResource`)

Para una API **no** necesitamos los métodos `create()` ni `edit()` (que devolvían formularios HTML). Generamos un controlador exclusivo de API con `--api` y una clase de transformación `InmuebleResource`:

```bash
php artisan make:controller Api/InmuebleApiController --api --model=Inmueble
php artisan make:resource InmuebleResource
```

Usar **`JsonResource`** evita devolver modelos Eloquent en bruto (`return Inmueble::all();`), desacopla el JSON público de los nombres internos de columna y protege frente a fugas accidentales de campos sensibles:

```php title="app/Http/Resources/InmuebleResource.php"
<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class InmuebleResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'           => $this->id,
            'num_catastro' => $this->num_catastro,
            'direccion'    => $this->direccion,
            'coordenadas'  => [
                'latitud'  => $this->latitud,
                'longitud' => $this->longitud,
            ],
            'ciudad'       => $this->whenLoaded('ciudad', fn () => [
                'id'        => $this->ciudad->id,
                'nombre'    => $this->ciudad->nombre,
                'provincia' => $this->ciudad->provincia?->nombre,
            ]),
            'creado_en'    => $this->created_at?->toIso8601String(),
        ];
    }
}
```

```php title="app/Http/Controllers/Api/InmuebleApiController.php"
<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Inmueble\DeleteInmuebleRequest;
use App\Http\Requests\StoreInmuebleRequest;
use App\Http\Requests\UpdateInmuebleRequest;
use App\Http\Resources\InmuebleResource;
use App\Http\Responses\MiRespuesta;
use App\Models\Inmueble;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class InmuebleApiController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $inmuebles = Inmueble::with('ciudad.provincia')
            ->latest()
            ->paginate(10);

        return InmuebleResource::collection($inmuebles);
    }

    public function show(Inmueble $inmueble): MiRespuesta
    {
        $inmueble->load(['ciudad.provincia', 'perfil']);

        return MiRespuesta::ok(InmuebleResource::make($inmueble)->resolve());
    }

    public function store(StoreInmuebleRequest $request): MiRespuesta
    {
        $datos = $request->validated();
        $datos['user_id']  = $request->user()->id;
        $datos['latitud']  = $request->float('latitud');
        $datos['longitud'] = $request->float('longitud');

        $inmueble = Inmueble::create($datos);

        return MiRespuesta::created(InmuebleResource::make($inmueble)->resolve());
    }

    public function update(UpdateInmuebleRequest $request, Inmueble $inmueble): MiRespuesta
    {
        $inmueble->update($request->validated());

        return MiRespuesta::ok(InmuebleResource::make($inmueble->fresh())->resolve());
    }

    public function destroy(DeleteInmuebleRequest $request, Inmueble $inmueble): Response
    {
        $inmueble->perfil?->delete();
        $inmueble->delete();

        return response()->noContent(); // 204 No Content
    }
}
```

---

## Respuestas JSON estandarizadas (`Responsable`) y códigos de estado HTTP

En `inmobiliariaDWES25-26` existe la clase **`App\Http\Responses\MiRespuesta`**, que implementa la interfaz `Illuminate\Contracts\Support\Responsable` de Laravel para garantizar un formato JSON homogéneo en toda la API:

```php title="app/Http/Responses/MiRespuesta.php"
<?php

namespace App\Http\Responses;

use Illuminate\Contracts\Support\Responsable;
use Illuminate\Http\JsonResponse;

class MiRespuesta implements Responsable
{
    public function __construct(
        protected int $httpCode,
        protected array $data = [],
        protected string $errorMessage = '',
    ) {}

    public function toResponse($request): JsonResponse
    {
        $payload = match (true) {
            $this->httpCode >= 500 => ['message' => 'Error interno del servidor'],
            $this->httpCode >= 400 => ['message' => $this->errorMessage],
            default                => ['data' => $this->data],
        };

        return response()->json(
            data: $payload,
            status: $this->httpCode,
            options: JSON_UNESCAPED_UNICODE,
        );
    }

    public static function ok(array $data): self         { return new self(200, $data); }
    public static function created(array $data): self    { return new self(201, $data); }
    public static function badRequest(string $m): self   { return new self(400, errorMessage: $m); }
    public static function unauthorized(string $m): self { return new self(401, errorMessage: $m); }
    public static function forbidden(string $m): self    { return new self(403, errorMessage: $m); }
    public static function notFound(string $m): self     { return new self(404, errorMessage: $m); }
}
```

<iframe class="anatomy-embed" src="../../assets/ud08/codigos-http-mirespuesta.html" loading="lazy" title="Códigos de estado HTTP y clase MiRespuesta en DAWmobiliaria"></iframe>

### Referencia de familias de códigos de estado HTTP

| Familia | Códigos clave en APIs REST | Significado práctico |
| :---: | :--- | :--- |
| **1xx** | `100 Continue`, `101 Switching Protocols` | Informativos (negociación de cabecera o actualización a WebSockets) |
| **2xx** | `200 OK`, `201 Created`, `202 Accepted`, `204 No Content` | Éxito (`201` al crear, `202` si se encola en segundo plano, `204` al borrar sin cuerpo) |
| **3xx** | `301 Moved Permanently`, `302 Found`, `304 Not Modified` | Redirecciones y validación de caché HTTP (`ETag` / `If-None-Match`) |
| **4xx** | `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `405 Method Not Allowed`, `422 Unprocessable Content`, `429 Too Many Requests` | Error del cliente: **401** = no autenticado; **403** = autenticado sin permisos; **422** = validación fallida |
| **5xx** | `500 Internal Server Error`, `502 Bad Gateway`, `503 Service Unavailable`, `504 Gateway Timeout` | Fallo en el servidor o en un servicio intermedio (nunca exponer trazas `APP_DEBUG=true` en producción) |

!!! note "Renderizado JSON automático de excepciones en Laravel 13"
    En `bootstrap/app.php` puedes asegurar que cualquier error en `/api/*` devuelva siempre JSON (aunque el cliente olvide la cabecera `Accept: application/json`):
    ```php
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request, Throwable $e) => $request->is('api/*') || $request->expectsJson()
        );
    })
    ```

---

## Autenticación *stateless* con Laravel Sanctum

En **DAWmobiliaria**, el modelo `User` incluye el trait `Laravel\Sanctum\HasApiTokens`. Cuando un cliente móvil o externo se autentica en `POST /api/user/login`, recibe un **Bearer Token** que enviará en las siguientes peticiones:

<iframe class="anatomy-embed" src="../../assets/ud08/api-rest-sanctum-flujo.html" loading="lazy" title="Flujo de autenticación stateless con Laravel Sanctum"></iframe>

```php title="app/Http/Controllers/Api/AuthApiController.php"
<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\LoginUserRequest;
use App\Http\Responses\MiRespuesta;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;

class AuthApiController extends Controller
{
    public function login(LoginUserRequest $request): MiRespuesta
    {
        if (! Auth::attempt($request->only('email', 'password'))) {
            return MiRespuesta::unauthorized('Credenciales incorrectas.');
        }

        $user  = $request->user();
        $token = $user->createToken('api-client')->plainTextToken;

        return MiRespuesta::ok([
            'token_type'   => 'Bearer',
            'access_token' => $token,
            'user'         => [
                'id'    => $user->id,
                'name'  => $user->name,
                'email' => $user->email,
            ],
        ]);
    }

    public function logout(Request $request): Response
    {
        // Revoca solo el token actual (no cierra sesión en otros dispositivos)
        $request->user()->currentAccessToken()->delete();

        return response()->noContent();
    }
}
```

!!! warning "CORS cuando consume un frontend en otro dominio o puerto"
    Si una SPA (por ejemplo Vite en `http://localhost:5173`) consume tu API (`http://localhost/api`), configura los orígenes permitidos en `config/cors.php` (`php artisan config:publish cors`) en lugar de desactivar la seguridad del navegador.

---

## Consumo de servicios web (Servidor y Cliente)

### 1. Consumo desde servidor con el cliente `Http` de Laravel

La fachada `Illuminate\Support\Facades\Http` (basada en Guzzle) permite consumir APIs externas —como el Catastro en `AddCoordenadasInmueble`— o microservicios propios de forma declarativa, con **timeouts**, **reintentos** y **Bearer Token**:

```php title="Consumo de una API REST desde un controlador Laravel"
<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Http;
use Illuminate\View\View;

class CatalogoExternoController extends Controller
{
    public function index(): View
    {
        $response = Http::baseUrl(config('services.dawmobiliaria.url'))
            ->withToken(config('services.dawmobiliaria.token'))
            ->acceptJson()
            ->timeout(5)
            ->retry(2, 150)
            ->get('/inmueble')
            ->throw();

        $inmuebles = $response->collect('data');

        return view('catalogo.externo', compact('inmuebles'));
    }

    public function publicar(array $datos): array
    {
        return Http::withToken(config('services.dawmobiliaria.token'))
            ->acceptJson()
            ->post(config('services.dawmobiliaria.url') . '/inmueble', [
                'num_catastro' => $datos['num_catastro'],
                'direccion'    => $datos['direccion'],
                'ciudad_id'    => $datos['ciudad_id'],
            ])
            ->throw()
            ->json();
    }
}
```

!!! tip "Acceso a datos de `Http::get()->collect()` en Blade"
    Cuando recibes JSON convertido a colección (`collect('data')`), cada elemento es un **array asociativo** (`$inmueble['direccion']`), mientras que un modelo Eloquent se accede como **objeto** (`$inmueble->direccion`). Si quieres uniformidad, puedes mapear a un DTO o usar `object()` (`$response->object()->data`).

### 2. Consumo desde cliente JavaScript (`fetch`)

```javascript title="Consumo de la API DAWmobiliaria desde JavaScript (fetch)"
const response = await fetch('http://localhost/api/inmueble', {
  method: 'POST',
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
  },
  body: JSON.stringify({
    num_catastro: '1234567YM1234S0001AB',
    direccion: 'Av. de Madrid, 14',
    ciudad_id: 3,
  }),
});

if (!response.ok) {
  const error = await response.json();
  throw new Error(error.message ?? 'Error al crear el inmueble');
}

const { data } = await response.json();
```

---

## Verificación del servicio web (Postman y Tests automatizados con Pest)

Verificar una API no consiste solo en probar el *camino feliz* a mano: debemos comprobar **autenticación, permisos, validación, códigos HTTP y estructura JSON** tanto en un cliente HTTP (Postman/Bruno) como mediante **tests automatizados** en **Pest 4** (ya instalado en `inmobiliariaDWES25-26`):

```php title="tests/Feature/Api/InmuebleApiTest.php — Verificación automatizada en Pest"
<?php

use App\Models\Ciudad;
use App\Models\Inmueble;
use App\Models\User;
use Laravel\Sanctum\Sanctum;

it('devuelve el listado paginado de inmuebles en JSON', function () {
    Inmueble::factory(3)->create();

    $this->getJson('/api/inmueble')
        ->assertOk()
        ->assertJsonStructure([
            'data' => [['id', 'num_catastro', 'direccion', 'coordenadas']],
            'links',
            'meta',
        ]);
});

it('rechaza crear un inmueble sin token Sanctum (401)', function () {
    $this->postJson('/api/inmueble', [])
        ->assertUnauthorized();
});

it('permite crear un inmueble autenticado con Sanctum (201)', function () {
    $user   = User::factory()->create();
    $ciudad = Ciudad::factory()->create();

    Sanctum::actingAs($user);

    $this->postJson('/api/inmueble', [
        'num_catastro' => '1234567YM1234S0001AB',
        'direccion'    => 'Av. de Madrid, 14',
        'ciudad_id'    => $ciudad->id,
    ])
        ->assertCreated()
        ->assertJsonPath('data.num_catastro', '1234567YM1234S0001AB');
});
```

```bash title="Ejecución de la suite de verificación"
./vendor/bin/sail artisan test --filter=InmuebleApiTest
```

---

## Documentación de código y de la API

Un servicio web sin documentación obliga a leer el código fuente del servidor para poder integrarlo. En DWES cubrimos dos niveles complementarios:

### 1. Documentación de clases PHP con PHPDoc y phpDocumentor

Añade *DocBlocks* estándar en tus clases y métodos:

```php title="Formato de DocBlock PHPDoc"
/**
 * Registra un nuevo inmueble geolocalizado para el usuario autenticado.
 *
 * @param  StoreInmuebleRequest  $request  Datos validados y coordenadas del Catastro.
 * @return MiRespuesta  Respuesta HTTP 201 con el recurso recién creado.
 */
public function store(StoreInmuebleRequest $request): MiRespuesta
```

Genera el portal HTML de documentación sin instalar nada localmente usando el contenedor oficial de **phpDocumentor 3**:

```bash title="Generar documentación HTML con phpDocumentor en Docker"
docker run --rm -v "$(pwd)":/data phpdoc/phpdoc:3 -d ./app -t ./docs/phpdoc
```

### 2. Documentación interactiva de la API (OpenAPI 3.1 / Scramble y Postman)

| Enfoque | Cómo funciona en **Laravel 13** | Ventaja principal |
| :--- | :--- | :--- |
| **OpenAPI 3.1 automático con Scramble** (`dedoc/scramble`) | `composer require dedoc/scramble` inspecciona `routes/api.php`, `FormRequest` y `JsonResource` y publica una UI interactiva en `/docs/api` y el JSON en `/docs/api.json` | Siempre sincronizada con el código, sin duplicar anotaciones manuales |
| **Colecciones de Postman / Bruno** | Agrupas tus peticiones probadas con variables de entorno (`{{base_url}}`, `{{token}}`), añades descripciones y ejemplos de respuesta, usas *View Documentation* y exportas el JSON de colección al repositorio | Permite importar y ejecutar las pruebas en un clic |

---

## Actividades

Consulta el [Boletín de ejercicios UD8](../../ejercicios/ud08.md) completo (todos los ejercicios se desarrollan sobre **DAWmobiliaria** con **Laravel 13** y cubren `CE7a`–`CE7h`):

| # | Actividad | Criterios |
| :---: | :--- | :---: |
| 1 | [Comparativa de arquitecturas (REST, GraphQL, SOAP) y exploración de APIs públicas](../../ejercicios/ud08.md#comparativa-arquitecturas-y-exploracion-apis) | `CE7a`, `CE7b`, `CE7c` |
| 2 | [API REST de inmuebles con `--api`, `InmuebleResource` y `MiRespuesta`](../../ejercicios/ud08.md#api-rest-inmuebles-y-api-resources) | `CE7d`, `CE7e` |
| 3 | [Gestión de códigos HTTP (`404`, `422`, `403`) y excepciones JSON en `bootstrap/app.php`](../../ejercicios/ud08.md#gestion-errores-http-y-validacion-json) | `CE7d`, `CE7e`, `CE7f` |
| 4 | [Autenticación *stateless* con Laravel Sanctum (`login`, `Bearer` y `logout`)](../../ejercicios/ud08.md#autenticacion-sanctum-bearer-tokens) | `CE7d`, `CE7e` |
| 5 | [Verificación de la API con colección Postman/Bruno y tests Pest 4](../../ejercicios/ud08.md#verificacion-api-con-postman-y-pest) | `CE7f` |
| 6 | [Consumo de servicios web desde servidor con `Http` (Catastro / API propia)](../../ejercicios/ud08.md#consumo-servidor-http-client-laravel) | `CE7c`, `CE7g` |
| 7 | [Cliente desacoplado JavaScript (`fetch` + `Bearer` + configuración CORS)](../../ejercicios/ud08.md#consumo-cliente-fetch-spa-vanilla) | `CE7c`, `CE7g` |
| 8 | [Documentación técnica con phpDocumentor, OpenAPI (Scramble) y Postman](../../ejercicios/ud08.md#documentacion-phpdoc-openapi-y-postman) | `CE7h` |

---

## Recursos y vídeos de apoyo

- [Proyecto de clase: DAWmobiliaria (`inmobiliariaDWES25-26`)](https://github.com/migueltomasamat/inmobiliariaDWES25-26)
- [Documentación oficial de Laravel 13 — API Resources](https://laravel.com/docs/13.x/eloquent-resources)
- [Documentación oficial de Laravel 13 — Sanctum](https://laravel.com/docs/13.x/sanctum)
- [Documentación oficial de Laravel 13 — HTTP Client](https://laravel.com/docs/13.x/http-client)
- [Scramble — Documentación OpenAPI 3.1 automática para Laravel](https://scramble.dedoc.co/)
- [Lighthouse — Servidor GraphQL para Laravel](https://lighthouse-php.com/)
- [Cómo documentar una API con Postman (vídeo)](https://youtu.be/RWBrschG7g0)
- [Vídeos complementarios de desarrollo de APIs REST en Laravel:](https://www.youtube.com/watch?v=D_whQwqXfoc&t=768s) [Parte 1](https://www.youtube.com/watch?v=D_whQwqXfoc&t=768s) · [Parte 2](https://www.youtube.com/watch?v=DTi_fqbH_aM&t=1137s) · [Parte 3](https://youtu.be/92DtzrhgQrk) · [Parte 4](https://youtu.be/VnIKwzysvHM)
