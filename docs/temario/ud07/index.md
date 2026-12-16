---
hide:
  - navigation
---

# UD7. Uso de frameworks

- **Resultado de aprendizaje asociado:** [RA8. Desarrolla aplicaciones web híbridas seleccionando y utilizando tecnologías, frameworks servidor y cliente](../../guia/resultados-aprendizaje/ra8.md) *(8 % del módulo)*
- **Temas clave:** `laravel-13` · `mvc` · `sail` · `blade` · `inertia` · `eloquent` · `migraciones` · `middleware` · `form-request` · `fortify` · `spatie-permission` · `mailpit` · `schedule`
- **Proyecto de referencia en clase:** [inmobiliariaDWES25-26 · DAWmobiliaria](https://github.com/migueltomasamat/inmobiliariaDWES25-26)
- **Práctica relacionada:** [Boletín de ejercicios UD7](../../ejercicios/ud07.md)

!!! tip "Ejemplos conectados con el proyecto de clase y actualizados a Laravel 13"
    A partir de esta unidad (y durante las unidades **UD7**, **UD8** y **UD9**) trabajaremos sobre el dominio real del proyecto de clase [**DAWmobiliaria (`inmobiliariaDWES25-26`)**](https://github.com/migueltomasamat/inmobiliariaDWES25-26): gestión de `Provincias`, `Ciudades`, `Inmuebles` (con referencia catastral y geolocalización), `Perfiles`, `Usuarios` y `Ofertas`. Todos los ejemplos están actualizados a **Laravel 13** sobre **PHP 8.6**.

---

## ¿Por qué un framework? Cliente vs. servidor y ecosistema Laravel

En las unidades anteriores (UD2–UD6) hemos construido la arquitectura MVC, el enrutado, las sesiones y el acceso a datos con PDO de forma manual. En proyectos reales, un **framework de servidor** estandariza esa base (enrutado, ORM, validación, protección CSRF/XSS, autenticación, colas, envío de correo y tests) para centrar el esfuerzo en la lógica de negocio.

En una aplicación web moderna conviven dos capas que se complementan:

| Capa | Qué resuelve | Cómo encaja en **Laravel 13** / **DAWmobiliaria** |
| :--- | :--- | :--- |
| **Servidor (Backend)** | Enrutado seguro, acceso a BD, reglas de negocio, autenticación, autorización RBAC, correos y tareas programadas | **Laravel 13** (`routes/web.php`, controladores, Eloquent ORM, `FormRequest`, Fortify, Spatie Permission) |
| **Cliente (Frontend)** | Interfaz interactiva, experiencia fluida sin recargas completas y validación inmediata de usabilidad | **Blade** (renderizado en servidor, SSR), **Livewire** o **Inertia.js + React/Vue** (como el *stack* real de `inmobiliariaDWES25-26`) |

> **Regla de oro de seguridad:** la validación en cliente mejora la experiencia de usuario, pero **nunca sustituye** a la validación y autorización en el servidor (`FormRequest`, middleware y políticas).

---

## Puesta en marcha de Laravel 13

**Laravel 13** (lanzado en marzo de 2026) requiere **PHP 8.3 a 8.6** y consolida la estructura moderna introducida en Laravel 11/12 (sin `app/Http/Kernel.php` ni `app/Console/Kernel.php`), añadiendo soporte nativo de **atributos PHP 8** en los modelos Eloquent (`#[Table]`, `#[Fillable]`, `#[Hidden]`).

### Creación de un proyecto con Laravel Sail (Docker) o Herd

Para trabajar de forma idéntica en cualquier aula y sistema operativo (**Linux**, **macOS** o **Windows con WSL2**), se recomienda **Laravel Sail** (el entorno Docker oficial de Laravel) o **Laravel Herd** en desarrollo local nativo:

```bash title="Crear un proyecto Laravel 13 con Sail (PostgreSQL + Mailpit)"
# Opción 1: Instalador global de Laravel (incluye Starter Kits de React, Vue o Livewire)
composer global require laravel/installer
laravel new dawmobiliaria

# Opción 2: Sin PHP local, creando el proyecto directamente con Docker
curl -s "https://laravel.build/dawmobiliaria?with=pgsql,mailpit" | bash
cd dawmobiliaria
./vendor/bin/sail up -d
```

!!! note "Alias recomendado para Sail"
    Añade `alias sail='sh $([ -f sail ] && echo sail || echo vendor/bin/sail)'` a `~/.bashrc` o `~/.zshrc`. Así podrás ejecutar `sail artisan migrate`, `sail composer require ...` o `sail pest` dentro del contenedor PHP sin instalar extensiones locales.

En **DAWmobiliaria** (`compose.yaml`), el contenedor de aplicación se levanta junto a **PostgreSQL 18** (`postgres:18-alpine`) y puede incluir **Mailpit** (`axllent/mailpit`) para capturar correos en desarrollo en `http://localhost:8025`.

### Extensiones recomendadas en VS Code y PhpStorm

| IDE | Complementos recomendados para Laravel 13 |
| :--- | :--- |
| **PhpStorm** | Soporte nativo de PHP 8.6 + plugin **Laravel Idea** (gratuito con licencia educativa JetBrains) para autocompletado de rutas, vistas, Eloquent y migraciones |
| **VS Code** | **Official Laravel Extension** (`laravel.vs-code-laravel`), **PHP Intelephense**, **Blade Spacer**, **Laravel Extra Intellisense** y **Docker / Container Tools** |

### Estructura de carpetas moderna de Laravel 13

| Carpeta / Archivo | Responsabilidad principal |
| :--- | :--- |
| `app/` | Código de aplicación: `Models/`, `Http/Controllers/`, `Http/Requests/`, `Http/Middleware/`, `Console/Commands/`, `Mail/`, `Providers/` y `Faker/` |
| `bootstrap/app.php` | Punto central de configuración de **rutas**, **middleware** y **excepciones** (reemplaza a los antiguos `Kernel.php`) |
| `bootstrap/providers.php` | Registro de *Service Providers* personalizados (p. ej. `InmobiliariaFakesServiceProvider`) |
| `config/` | Configuración global (`app.php`, `database.php`, `mail.php`, `permission.php`, `fortify.php`) alimentada por `.env` |
| `database/` | `migrations/`, `factories/` y `seeders/` |
| `public/` | Raíz pública servida por Nginx/Apache; contiene **`public/index.php`** (Front Controller) y activos compilados por Vite |
| `resources/` | Vistas **Blade** (`resources/views/`), componentes **React/Inertia** (`resources/js/`), CSS y traducciones |
| `routes/` | Definición de rutas: `web.php`, `api.php` (UD8) y **`console.php`** (comandos y tareas programadas) |
| `tests/` | Pruebas automatizadas con **Pest** o PHPUnit |

<iframe class="anatomy-embed" src="../../assets/ud07/ciclo-peticion-laravel.html" loading="lazy" title="Ciclo de vida de una petición HTTP en Laravel 13"></iframe>

---

## Rutas (`routes/web.php`)

Todas las rutas web se definen en `routes/web.php`. Laravel permite responder con clausuras rápidas, vistas directas o acciones de controlador, asignar **nombres** (`->name()`), capturar **parámetros** obligatorios/opcionales y aplicar **restricciones de formato**:

```php title="routes/web.php — Definición de rutas en DAWmobiliaria"
<?php

use App\Http\Controllers\InmuebleController;
use App\Http\Controllers\PerfilController;
use Illuminate\Support\Facades\Route;

// Ruta directa a vista
Route::view('/', 'welcome')->name('home');

// Parámetro obligatorio con restricción numérica
Route::get('/inmueble/{id}', [InmuebleController::class, 'show'])
    ->whereNumber('id')
    ->name('inmueble.show');

// Parámetro opcional con valor por defecto
Route::get('/catalogo/{ciudad?}', function (?string $ciudad = 'Alicante') {
    return "Inmuebles disponibles en {$ciudad}";
})->whereAlpha('ciudad')->name('catalogo.ciudad');

// Agrupación de rutas protegidas por autenticación y middleware propio
Route::middleware(['auth', 'verified'])->group(function () {
    Route::resource('inmueble', InmuebleController::class)->except(['store']);

    Route::post('/inmueble', [InmuebleController::class, 'store'])
        ->middleware('coordenadas')
        ->name('inmueble.store');

    Route::resource('perfil', PerfilController::class);
});
```

### Rutas RESTful (`Route::resource`) y *Route Model Binding*

`Route::resource('inmueble', InmuebleController::class)` genera automáticamente las 7 rutas CRUD estándar:

| Verbo HTTP | URI | Acción en controlador | Nombre de ruta |
| :--- | :--- | :--- | :--- |
| `GET` | `/inmueble` | `index` | `inmueble.index` |
| `GET` | `/inmueble/create` | `create` | `inmueble.create` |
| `POST` | `/inmueble` | `store` | `inmueble.store` |
| `GET` | `/inmueble/{inmueble}` | `show` | `inmueble.show` |
| `GET` | `/inmueble/{inmueble}/edit` | `edit` | `inmueble.edit` |
| `PUT` / `PATCH` | `/inmueble/{inmueble}` | `update` | `inmueble.update` |
| `DELETE` | `/inmueble/{inmueble}` | `destroy` | `inmueble.destroy` |

Gracias al ***Route Model Binding***, si el parámetro de ruta `{inmueble}` coincide con el parámetro tipado `Inmueble $inmueble` en el controlador, Laravel ejecuta `Inmueble::findOrFail($id)` automáticamente y devuelve **404 Not Found** si no existe.

Puedes inspeccionar en cualquier momento todas las rutas activas y sus middlewares con:

```bash
php artisan route:list --except-vendor
```

---

## Plantillas Blade, Componentes e Inertia

**Blade** es el motor de plantillas de Laravel. Se compila a PHP puro en caché y escapa automáticamente cualquier expresión `{{ $valor }}` mediante `htmlspecialchars()` para prevenir ataques **XSS**.

### Herencia de plantillas (`@extends`, `@yield`, `@section`)

```blade title="resources/views/layouts/app.blade.php"
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="utf-8">
    <title>@yield('titulo', 'DAWmobiliaria')</title>
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body>
    <header>
        <nav>
            <a href="{{ route('home') }}">Inicio</a>
            <a href="{{ route('inmueble.index') }}">Inmuebles</a>
        </nav>
    </header>

    <main>
        @yield('contenido')
    </main>
</body>
</html>
```

```blade title="resources/views/inmuebles/index.blade.php"
@extends('layouts.app')

@section('titulo', 'Listado de inmuebles · DAWmobiliaria')

@section('contenido')
    <h1>Catálogo de inmuebles</h1>

    @session('status')
        <x-alert type="success">{{ $value }}</x-alert>
    @endsession

    @forelse ($inmuebles as $inmueble)
        <x-inmueble-card :inmueble="$inmueble" />
    @empty
        <p>No hay inmuebles publicados todavía.</p>
    @endforelse

    {{ $inmuebles->links() }}
@endsection
```

Para pasar variables desde el controlador se usa `compact('inmuebles')` (función nativa de PHP, **nunca** `@compact`) o un array asociativo: `return view('inmuebles.index', ['inmuebles' => $inmuebles]);`.

### Directivas de control más frecuentes

| Directiva Blade | Propósito |
| :--- | :--- |
| `{{ $var }}` | Imprime el valor **escapado frente a XSS** (usar `{!! $html !!}` solo con HTML confiable) |
| `@if` / `@elseif` / `@else` / `@endif` | Condicionales (`@unless`, `@isset`, `@empty`) |
| `@foreach` / `@forelse` ... `@empty` / `@endforelse` | Bucles con variable automática `$loop` (`$loop->first`, `$loop->index`, `$loop->count`) |
| `@switch` / `@case` / `@break` / `@default` | Selección múltiple |
| `@auth` / `@guest` | Muestra contenido solo a usuarios autenticados o invitados |
| `@csrf` y `@method('PUT')` | Token anti-CSRF y emulación de verbos `PUT`/`PATCH`/`DELETE` |
| `@error('campo')` y `@session('status')` | Muestra errores de validación y mensajes *flash* |

### Componentes Blade (anónimos y de clase)

Los **componentes Blade** encapsulan bloques reutilizables con sintaxis de etiqueta HTML `<x-nombre>`.

- **Componente anónimo** (sin clase PHP, ideal para UI pura): `resources/views/components/alert.blade.php`

```blade title="resources/views/components/alert.blade.php"
@props(['type' => 'info'])

<div {{ $attributes->merge(['class' => "alert alert-{$type}"]) }}>
    @isset($titulo)
        <strong>{{ $titulo }}</strong>
    @endisset
    <p>{{ $slot }}</p>
</div>
```

Uso con *slot* por defecto y *slot* con nombre:

```blade
<x-alert type="warning">
    <x-slot:titulo>Referencia catastral pendiente</x-slot:titulo>
    No se pudieron obtener coordenadas automáticamente del Catastro.
</x-alert>
```

- **Componente de clase** (cuando necesita lógica PHP previa): se crea con `php artisan make:component InmuebleCard`, generando `app/View/Components/InmuebleCard.php` y `resources/views/components/inmueble-card.blade.php`.

!!! info "Blade SSR vs. Inertia.js + React en DAWmobiliaria"
    En `inmobiliariaDWES25-26`, además de Blade, el repositorio utiliza **Inertia.js + React** (instalado mediante los *Starter Kits* oficiales de Laravel). Con Inertia el controlador devuelve `Inertia::render('inmuebles/index', ['inmuebles' => $inmuebles])` en lugar de `view(...)`: mantienes el enrutado, middleware y validación de Laravel en el servidor, pero la vista se renderiza como componente React sin escribir una API REST independiente.

---

## Controladores

Los controladores agrupan la lógica de respuesta HTTP en `app/Http/Controllers/`. Para un recurso CRUD completo se generan con:

```bash
php artisan make:controller InmuebleController --resource --model=Inmueble --requests
```

Este único comando genera `InmuebleController`, los *Form Requests* `StoreInmuebleRequest` y `UpdateInmuebleRequest`, y enlaza el modelo `Inmueble` mediante *Route Model Binding*:

```php title="app/Http/Controllers/InmuebleController.php"
<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreInmuebleRequest;
use App\Http\Requests\UpdateInmuebleRequest;
use App\Models\Ciudad;
use App\Models\Inmueble;
use Illuminate\Http\RedirectResponse;
use Illuminate\View\View;

class InmuebleController extends Controller
{
    public function index(): View
    {
        $inmuebles = Inmueble::with(['ciudad.provincia', 'propietario'])
            ->latest()
            ->paginate(10);

        return view('inmuebles.index', compact('inmuebles'));
    }

    public function create(): View
    {
        $ciudades = Ciudad::orderBy('nombre')->get();

        return view('inmuebles.create', compact('ciudades'));
    }

    public function store(StoreInmuebleRequest $request): RedirectResponse
    {
        $datos = $request->validated();
        $datos['user_id']  = $request->user()->id;
        $datos['latitud']  = $request->float('latitud');
        $datos['longitud'] = $request->float('longitud');

        Inmueble::create($datos);

        return to_route('inmueble.index')
            ->with('status', 'Inmueble registrado correctamente.');
    }

    public function show(Inmueble $inmueble): View
    {
        $inmueble->load(['ciudad.provincia', 'perfil', 'ofertas']);

        return view('inmuebles.show', compact('inmueble'));
    }

    public function edit(Inmueble $inmueble): View
    {
        $ciudades = Ciudad::orderBy('nombre')->get();

        return view('inmuebles.edit', compact('inmueble', 'ciudades'));
    }

    public function update(UpdateInmuebleRequest $request, Inmueble $inmueble): RedirectResponse
    {
        $inmueble->update($request->validated());

        return to_route('inmueble.show', $inmueble)
            ->with('status', 'Inmueble actualizado correctamente.');
    }

    public function destroy(Inmueble $inmueble): RedirectResponse
    {
        $inmueble->delete();

        return to_route('inmueble.index')
            ->with('status', 'Inmueble eliminado.');
    }
}
```

!!! warning "Cambio importante en Laravel 11–13: middleware en controladores"
    El antiguo `$this->middleware('auth')` dentro del `__construct()` del controlador **ya no existe** en el `Controller` base moderno. Aplica el middleware en `routes/web.php` (`->middleware(['auth', 'verified'])`) o implementa la interfaz `Illuminate\Routing\Controllers\HasMiddleware` en el controlador.

---

## Migraciones, Eloquent ORM y Query Builder

### Configuración de conexión (`.env`) y Migraciones

Las credenciales de la base de datos se configuran en `.env` (nunca se sube a Git) y se versionan los cambios de esquema mediante **migraciones** en `database/migrations/`:

```dotenv title=".env (ejemplo Sail con PostgreSQL 18)"
DB_CONNECTION=pgsql
DB_HOST=pgsql
DB_PORT=5432
DB_DATABASE=inmobiliaria
DB_USERNAME=sail
DB_PASSWORD=password
```

```bash title="Comandos esenciales de migraciones"
# Crear modelo + migración + factory + seeder + controlador resource
php artisan make:model Inmueble -mfscr

# Ejecutar migraciones pendientes
php artisan migrate

# Revertir el último lote
php artisan migrate:rollback

# Recrear toda la BD desde cero y ejecutar seeders (solo en desarrollo)
php artisan migrate:fresh --seed
```

Ejemplo real de la migración `inmuebles` y de la tabla pivote `inmueble_user` de DAWmobiliaria:

```php title="database/migrations/..._create_inmuebles_table.php"
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('inmuebles', function (Blueprint $table) {
            $table->id();
            $table->string('num_catastro', 20)->unique();
            $table->string('direccion');
            $table->string('numero')->nullable();
            $table->string('bloque')->nullable();
            $table->string('piso')->nullable();
            $table->string('puerta')->nullable();
            $table->decimal('longitud', 10, 7)->nullable();
            $table->decimal('latitud', 10, 7)->nullable();
            $table->foreignId('ciudad_id')->constrained('ciudades')->cascadeOnUpdate();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('inmuebles');
    }
};
```

Si ya hay datos en producción y necesitas añadir una columna **sin borrar la tabla**, crea una nueva migración incremental:

```bash
php artisan make:migration add_certificado_energetico_to_inmuebles_table --table=inmuebles
```

```php title="Migración incremental con Schema::table()"
public function up(): void
{
    Schema::table('inmuebles', function (Blueprint $table) {
        $table->string('certificado_energetico', 2)->nullable()->after('puerta');
    });
}

public function down(): void
{
    Schema::table('inmuebles', function (Blueprint $table) {
        $table->dropColumn('certificado_energetico');
    });
}
```

### Modelos Eloquent en Laravel 13 (Atributos PHP 8)

**Eloquent** sigue el patrón *Active Record*: cada modelo representa una tabla (por convención, `Inmueble` → `inmuebles`). En **Laravel 13**, además de las propiedades clásicas (`protected $fillable`), puedes configurar el modelo con **atributos nativos de PHP 8**:

```php title="app/Models/Inmueble.php — Atributos Eloquent en Laravel 13"
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Table;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

#[Table('inmuebles')]
#[Fillable([
    'num_catastro', 'direccion', 'numero', 'bloque',
    'piso', 'puerta', 'longitud', 'latitud', 'ciudad_id', 'user_id',
])]
class Inmueble extends Model
{
    use HasFactory;

    protected function casts(): array
    {
        return [
            'longitud' => 'float',
            'latitud'  => 'float',
        ];
    }

    public function ciudad(): BelongsTo
    {
        return $this->belongsTo(Ciudad::class);
    }

    public function propietario(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function perfil(): HasOne
    {
        return $this->hasOne(Perfil::class);
    }

    public function ofertas(): BelongsToMany
    {
        return $this->belongsToMany(User::class)
            ->withPivot('cantidad', 'fecha_caducidad')
            ->withTimestamps();
    }
}
```

### Operaciones CRUD con Eloquent y Query Builder (`DB::table`)

| Operación | Eloquent ORM (orientado a objetos) | Query Builder (`Illuminate\Support\Facades\DB`) |
| :--- | :--- | :--- |
| **Listar todos** | `Inmueble::all()` | `DB::table('inmuebles')->get()` |
| **Buscar por ID** | `Inmueble::findOrFail($id)` | `DB::table('inmuebles')->where('id', $id)->first()` |
| **Filtrar y ordenar** | `Inmueble::where('ciudad_id', 3)->latest()->get()` | `DB::table('inmuebles')->where('ciudad_id', 3)->orderByDesc('created_at')->get()` |
| **Columna única** | `Ciudad::pluck('nombre', 'id')` | `DB::table('ciudades')->pluck('nombre')` *(sustituye al obsoleto `lists()`)* |
| **Paginación** | `Inmueble::paginate(12)` | `DB::table('inmuebles')->paginate(12)` |
| **Agregados / `groupBy`** | `Inmueble::where('ciudad_id', 3)->count()` | `DB::table('inmuebles')->selectRaw('ciudad_id, COUNT(*) as total')->groupBy('ciudad_id')->having('total', '>', 5)->get()` |
| **Join explícito** | `Inmueble::with('ciudad')->get()` | `DB::table('inmuebles')->join('ciudades', 'ciudades.id', '=', 'inmuebles.ciudad_id')->select('inmuebles.*', 'ciudades.nombre as ciudad')->get()` |

---

## Relaciones entre tablas en Eloquent

El esquema real de **DAWmobiliaria** reúne los tres tipos clásicos de relación relacional: **1:1**, **1:N** y **N:M** con tabla pivote y atributos propios.

<iframe class="anatomy-embed" src="../../assets/ud07/eloquent-relaciones-inmobiliaria.html" loading="lazy" title="Relaciones Eloquent ORM en DAWmobiliaria"></iframe>

### Tabla pivote `inmueble_user` y métodos de asociación N:M

En `database/migrations/2025_12_12_163102_create_inmueble_user_table.php`, las ofertas de usuarios sobre inmuebles utilizan clave primaria compuesta y columnas extra:

```php title="Tabla pivote inmueble_user (ofertas)"
Schema::create('inmueble_user', function (Blueprint $table) {
    $table->foreignId('inmueble_id')->constrained()->cascadeOnDelete();
    $table->foreignId('user_id')->constrained()->cascadeOnDelete();
    $table->primary(['inmueble_id', 'user_id']);
    $table->unsignedBigInteger('cantidad');
    $table->date('fecha_caducidad')->default(now()->addMonths(3));
    $table->timestamps();
});
```

Operaciones habituales sobre una relación `BelongsToMany`:

```php title="Operaciones con ofertas (attach, sync, updateExistingPivot, detach)"
// 1. Registrar una oferta nueva
$inmueble->ofertas()->attach($user->id, [
    'cantidad'        => 185000,
    'fecha_caducidad' => now()->addMonths(3),
]);

// 2. Actualizar el importe de una oferta existente
$inmueble->ofertas()->updateExistingPivot($user->id, [
    'cantidad' => 192000,
]);

// 3. Consultar ofertas ordenadas por importe descendente
$ofertas = $inmueble->ofertas()->orderByPivot('cantidad', 'desc')->get();

// 4. Retirar la oferta de un usuario
$inmueble->ofertas()->detach($user->id);
```

---

## Middleware en Laravel 13

Un **middleware** intercepta la petición HTTP antes de que llegue al controlador (o la respuesta antes de salir al cliente). En **DAWmobiliaria**, el middleware real `AddCoordenadasInmueble` consulta el servicio público del Catastro español a partir de `num_catastro` e inyecta `latitud` y `longitud` en el `Request`:

```bash
php artisan make:middleware AddCoordenadasInmueble
```

```php title="app/Http/Middleware/AddCoordenadasInmueble.php"
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Symfony\Component\HttpFoundation\Response;

class AddCoordenadasInmueble
{
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->filled('num_catastro')) {
            $rc = substr((string) $request->input('num_catastro'), 0, 14);
            $response = Http::timeout(5)->get(
                'https://ovc.catastro.meh.es/OVCServWeb/OVCWcfCallejero/COVCCoordenadas.svc/json/Consulta_CPMRC',
                ['SRS' => 'EPSG:4326', 'RC' => $rc]
            );

            $geo = $response->json('Consulta_CPMRCResult.coordenadas.coord.0.geo');
            if ($geo) {
                $request->merge([
                    'longitud' => (float) $geo['xcen'],
                    'latitud'  => (float) $geo['ycen'],
                ]);
            }
        }

        return $next($request);
    }
}
```

En **Laravel 13**, los alias de middleware se registran en **`bootstrap/app.php`**:

```php title="bootstrap/app.php — Registro de alias de middleware"
->withMiddleware(function (Middleware $middleware): void {
    $middleware->alias([
        'coordenadas' => \App\Http\Middleware\AddCoordenadasInmueble::class,
    ]);
})
```

---

## Formularios, validación (`FormRequest`) y mensajes *flash*

Para mantener los controladores limpios y seguros, Laravel recomienda delegar la autorización y las reglas de validación en clases **`FormRequest`**:

```bash
php artisan make:request StoreInmuebleRequest
```

```php title="app/Http/Requests/StoreInmuebleRequest.php"
<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreInmuebleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'num_catastro' => ['required', 'string', 'size:20', 'unique:inmuebles,num_catastro'],
            'direccion'    => ['required', 'string', 'max:180'],
            'numero'       => ['nullable', 'string', 'max:20'],
            'piso'         => ['nullable', 'string', 'max:20'],
            'puerta'       => ['nullable', 'string', 'max:20'],
            'ciudad_id'    => ['required', 'integer', 'exists:ciudades,id'],
        ];
    }

    public function messages(): array
    {
        return [
            'num_catastro.size'   => 'La referencia catastral debe tener exactamente 20 caracteres.',
            'num_catastro.unique' => 'Ya existe un inmueble registrado con esa referencia catastral.',
        ];
    }
}
```

<iframe class="anatomy-embed" src="../../assets/ud07/blade-crud-seguridad.html" loading="lazy" title="Formularios CRUD seguros en Laravel"></iframe>

---

## Seeders, Factories y Faker personalizado

Poblar la base de datos de forma reproducible con datos realistas es imprescindible para desarrollar y probar.

### 1. Proveedor Faker personalizado (referencias catastrales)

En `inmobiliariaDWES25-26` existe un proveedor propio de **Faker** (`App\Faker\InmobiliariaFakesProvider`) registrado en `App\Providers\InmobiliariaFakesServiceProvider` (dado de alta en `bootstrap/providers.php`) para generar referencias catastrales españolas válidas:

```php title="app/Faker/InmobiliariaFakesProvider.php"
<?php

namespace App\Faker;

use Faker\Provider\Base;

class InmobiliariaFakesProvider extends Base
{
    public function referenciaCatastral(): string
    {
        return $this->generator->regexify('[0-9]{7}[A-Z]{2}[0-9]{4}[A-Z][0-9]{4}[A-Z]{2}');
    }
}
```

### 2. Factory (`database/factories/InmuebleFactory.php`)

```php title="database/factories/InmuebleFactory.php"
<?php

namespace Database\Factories;

use App\Models\Ciudad;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class InmuebleFactory extends Factory
{
    public function definition(): array
    {
        return [
            'num_catastro' => $this->faker->unique()->referenciaCatastral(),
            'direccion'    => $this->faker->streetName(),
            'numero'       => (string) $this->faker->buildingNumber(),
            'piso'         => (string) $this->faker->numberBetween(1, 10),
            'puerta'       => $this->faker->randomElement(['A', 'B', 'C', 'D']),
            'latitud'      => $this->faker->latitude(38.0, 39.5),
            'longitud'     => $this->faker->longitude(-1.0, 0.2),
            'ciudad_id'    => Ciudad::inRandomOrder()->value('id') ?? Ciudad::factory(),
            'user_id'      => User::inRandomOrder()->value('id') ?? User::factory(),
        ];
    }
}
```

### 3. `DatabaseSeeder` ordenado por dependencias

```php title="database/seeders/DatabaseSeeder.php"
<?php

namespace Database\Seeders;

use App\Models\Inmueble;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            ProvinciaSeeder::class,
            CiudadSeeder::class,
            PermissionSeeder::class,
            RoleSeeder::class,
            UserSeeder::class,
        ]);

        Inmueble::factory(30)->create();
    }
}
```

---

## Autenticación (Fortify) y Roles / Permisos (`spatie/laravel-permission`)

### Autenticación moderna con Starter Kits y Laravel Fortify

Los paquetes heredados de Laravel 6/7 como `laravel/ui` quedaron obsoletos. En **Laravel 13** la autenticación (registro, login, verificación de correo, recuperación de contraseña y **autenticación en dos factores 2FA**) se integra mediante los **Starter Kits oficiales** y **Laravel Fortify** (exactamente el sistema usado en `inmobiliariaDWES25-26`).

Dentro de cualquier controlador, middleware o vista Blade puedes obtener al usuario autenticado con `$request->user()` o `auth()->user()`, y proteger rutas con `->middleware(['auth', 'verified'])`.

### Roles y permisos con `spatie/laravel-permission`

Para controlar qué puede hacer cada perfil en **DAWmobiliaria** (`Admin`, `Agente`, `Propietario`, `Usuario`), instalamos el paquete estándar de la comunidad:

```bash title="Instalación de Spatie Laravel Permission"
composer require spatie/laravel-permission
php artisan vendor:publish --provider="Spatie\Permission\PermissionServiceProvider"
php artisan migrate
```

Añadimos el trait `HasRoles` al modelo `User`:

```php title="app/Models/User.php (fragmento)"
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable
{
    use HasFactory, Notifiable, HasRoles;
}
```

Y creamos los permisos y roles en `PermissionSeeder` y `RoleSeeder` (estructura real de `inmobiliariaDWES25-26`):

```php title="database/seeders/RoleSeeder.php (extracto)"
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

$admin       = Role::firstOrCreate(['name' => 'Admin']);
$agente      = Role::firstOrCreate(['name' => 'Agente']);
$propietario = Role::firstOrCreate(['name' => 'Propietario']);
$usuario     = Role::firstOrCreate(['name' => 'Usuario']);

$admin->syncPermissions(Permission::all());
$usuario->syncPermissions(['ver inmueble', 'ver perfil', 'crear oferta']);
$propietario->syncPermissions(['ver inmueble', 'crear inmueble', 'editar inmueble', 'borrar inmueble']);
$agente->syncPermissions(['ver inmueble', 'crear inmueble', 'editar inmueble', 'borrar inmueble', 'ver usuario']);
```

!!! warning "Cuidado al asignar roles: `firstOrFail()`, nunca `get()`"
    `User::where('email', 'admin@dawmobiliaria.test')->get()` devuelve una **colección** (`Collection`), no un objeto `User`. Para asignar un rol a un usuario concreto usa siempre `firstOrFail()`:
    ```php
    $admin = User::where('email', 'admin@dawmobiliaria.test')->firstOrFail();
    $admin->assignRole('Admin');
    ```

En vistas Blade y rutas podemos comprobar permisos de forma declarativa:

```blade title="Comprobación de roles y permisos en Blade"
@can('crear inmueble')
    <a href="{{ route('inmueble.create') }}">Publicar nuevo inmueble</a>
@endcan

@role('Admin')
    <a href="{{ route('admin.panel') }}">Panel de administración</a>
@endrole
```

---

## Envío de correo electrónico (`Mailable` + Mailpit)

Laravel abstrae el envío de correos (SMTP, Resend, SES, Postmark, Mailpit) mediante clases **`Mailable`**. En desarrollo con **Laravel Sail**, el servidor de pruebas integrado es **Mailpit** (sustituto moderno del antiguo Mailhog):

```dotenv title=".env — Configuración local de Mailpit en Sail"
MAIL_MAILER=smtp
MAIL_HOST=mailpit
MAIL_PORT=1025
MAIL_USERNAME=null
MAIL_PASSWORD=null
MAIL_FROM_ADDRESS="no-reply@dawmobiliaria.test"
MAIL_FROM_NAME="${APP_NAME}"
```

Podrás inspeccionar todos los correos enviados sin salir a Internet abriendo `http://localhost:8025`.

```bash
php artisan make:mail OfertaRecibidaMail --markdown=emails.oferta-recibida
```

```php title="app/Mail/OfertaRecibidaMail.php"
<?php

namespace App\Mail;

use App\Models\Inmueble;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class OfertaRecibidaMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public readonly Inmueble $inmueble,
        public readonly User $comprador,
        public readonly int $cantidad,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Nueva oferta por {$this->inmueble->direccion}",
        );
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'emails.oferta-recibida',
        );
    }
}
```

Envío desde el controlador:

```php
use App\Mail\OfertaRecibidaMail;
use Illuminate\Support\Facades\Mail;

Mail::to($inmueble->propietario->email)
    ->send(new OfertaRecibidaMail($inmueble, $request->user(), $cantidad));
```

---

## Comandos Artisan y tareas programadas (`routes/console.php`)

Laravel permite crear comandos de consola propios en `app/Console/Commands/` para tareas de mantenimiento, por ejemplo purgar ofertas caducadas de la tabla `inmueble_user`:

```bash
php artisan make:command LimpiarOfertasCaducadasCommand
```

```php title="app/Console/Commands/LimpiarOfertasCaducadasCommand.php"
<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class LimpiarOfertasCaducadasCommand extends Command
{
    protected $signature = 'ofertas:limpiar-caducadas';
    protected $description = 'Elimina las ofertas cuya fecha_caducidad ya ha expirado';

    public function handle(): int
    {
        $eliminadas = DB::table('inmueble_user')
            ->whereDate('fecha_caducidad', '<', today())
            ->delete();

        $this->info("Se han eliminado {$eliminadas} ofertas caducadas.");

        return self::SUCCESS;
    }
}
```

### Planificación en Laravel 13 (`routes/console.php`)

En Laravel 11–13 ya **no existe** `app/Console/Kernel.php`: las tareas periódicas se registran directamente en **`routes/console.php`** con la fachada `Schedule`:

```php title="routes/console.php"
<?php

use Illuminate\Support\Facades\Schedule;

Schedule::command('ofertas:limpiar-caducadas')
    ->dailyAt('02:00')
    ->withoutOverlapping();
```

Para probar la planificación en desarrollo o activarla en producción:

```bash
# En desarrollo (ejecuta el planificador cada minuto en primer plano)
php artisan schedule:work

# En un servidor Linux de producción (una única entrada en crontab)
* * * * * cd /ruta/al/proyecto && php artisan schedule:run >> /dev/null 2>&1
```

---

## Despliegue de desarrollo en GitHub Codespaces

Si necesitas trabajar desde un equipo sin Docker local, puedes levantar **DAWmobiliaria** directamente en la nube con **GitHub Codespaces** (`Code → Codespaces → Create codespace on main`):

1. Instala la extensión **Docker / Container Tools** en el VS Code de Codespaces.
2. Crea `.env` a partir de `.env.example` configurando `DB_CONNECTION=pgsql`, `DB_HOST=pgsql`, `WWWUSER=1000` y `WWWGROUP=1000`, y actualiza `APP_URL` con la URL reenviada por Codespaces una vez levantado el puerto 80.
3. Instala las dependencias de Composer usando un contenedor efímero (sin depender del PHP del host):

```bash title="Preparación inicial del proyecto en Codespaces"
docker run --rm -v "$(pwd)":/app -w /app composer:2 install --ignore-platform-reqs
docker compose up -d
./vendor/bin/sail artisan key:generate
./vendor/bin/sail artisan migrate --seed
```

---

## Actividades

Consulta el [Boletín de ejercicios UD7](../../ejercicios/ud07.md) completo (todos los ejercicios se desarrollan sobre **DAWmobiliaria** con **Laravel 13** y cubren `CE8a`–`CE8g`):

| # | Actividad | Criterios |
| :---: | :--- | :---: |
| 1 | [Arquitectura cliente/servidor y entorno Laravel 13 con Sail](../../ejercicios/ud07.md#arquitectura-cliente-servidor-y-entorno-laravel) | `CE8a`, `CE8b`, `CE8g` |
| 2 | [Rutas RESTful, layout Blade y componente `<x-inmueble-card>`](../../ejercicios/ud07.md#rutas-vistas-blade-y-componentes) | `CE8c`, `CE8d` |
| 3 | [Migraciones, modelos con atributos Laravel 13 y migración incremental](../../ejercicios/ud07.md#migraciones-y-modelos-eloquent) | `CE8c`, `CE8g` |
| 4 | [Relaciones Eloquent (1:1, 1:N, N:M) y carga ansiosa `with()`](../../ejercicios/ud07.md#relaciones-eloquent-y-eager-loading) | `CE8c`, `CE8g` |
| 5 | [Seeders, Factories y proveedor Faker catastral](../../ejercicios/ud07.md#seeders-factories-y-faker-catastral) | `CE8g` |
| 6 | [CRUD completo con `FormRequest`, `@csrf`, `@method`, paginación y *flash*](../../ejercicios/ud07.md#crud-completo-formrequest-y-seguridad) | `CE8d`, `CE8e`, `CE8f` |
| 7 | [Middleware personalizado `AddCoordenadasInmueble` (Catastro)](../../ejercicios/ud07.md#middleware-catastro-y-proteccion-rutas) | `CE8b`, `CE8e`, `CE8g` |
| 8 | [Autenticación con Fortify y roles/permisos con Spatie](../../ejercicios/ud07.md#autenticacion-roles-y-permisos-spatie) | `CE8d`, `CE8e`, `CE8g` |
| 9 | [Correos `Mailable` en Mailpit y comando programado en `routes/console.php`](../../ejercicios/ud07.md#notificaciones-email-mailpit-y-tareas-programadas) | `CE8f`, `CE8g` |

---

## Recursos y vídeos de apoyo

### Documentación y repositorios de referencia

- [Proyecto de clase: DAWmobiliaria (`inmobiliariaDWES25-26`)](https://github.com/migueltomasamat/inmobiliariaDWES25-26)
- [Documentación oficial de Laravel 13](https://laravel.com/docs/13.x)
- [Repositorio de ejemplos de clase (`ejemploLaravel`)](https://github.com/migueltomasamat/ejemploLaravel)
- [Guía rápida de relaciones en Eloquent (Gist)](https://gist.github.com/avataru/35c77721ec37b70df1d345b19ba0e2a6)
- [Laravel Cheat Sheet (resumen de comandos y helpers)](https://learninglaravel.net/cheatsheet/)
- [Documentación oficial de `spatie/laravel-permission`](https://spatie.be/docs/laravel-permission/)

### Vídeos recomendados

- [Laracasts — Laravel from Scratch](https://www.youtube.com/watch?v=SqTdHCTWqks)
- [Despliegue completo de una aplicación Laravel + React](https://www.youtube.com/watch?v=qJq9ZMB2Was&t=6949s)
- [Lista de reproducción: Laravel paso a paso (1)](https://www.youtube.com/watch?v=w6Mr6Nlf-lE&list=PLr3d3QYzkw2xTKNyWpm7XZ63j-HntTyvC)
- [Lista de reproducción: Laravel paso a paso (2)](https://www.youtube.com/watch?v=376vZ1wNYPA&list=PLFHz2csJcgk98RlS3y7ixAhIsUgTjGHIc)
- [Lista de reproducción: Laravel en español](https://www.youtube.com/watch?v=aljDqJCYkIc&list=PLDllzmccetSM50U0Y9fTOWHvSzAZ_W6Il)
- [Curso completo de Laravel (YouTube)](https://youtu.be/ImtZ5yENzgE)
- [Sesiones grabadas del módulo (bloque UD7)](https://youtu.be/-ZKwLqWDZBo) · [Parte 2](https://youtu.be/ltfNNUg0Z7A) · [Parte 3](https://youtu.be/o5dxUg3Zvrc) · [Parte 4](https://youtu.be/m7p24kghTyM) · [Parte 5](https://youtu.be/u0KjuTx5cHI) · [Parte 6](https://youtu.be/lVq3f-Q0DPw) · [Parte 7](https://youtu.be/biC1vPhTd0s) · [Parte 8](https://youtu.be/mpl6JvqdOtQ) · [Parte 9](https://youtu.be/vyJmzOfhVK0)
