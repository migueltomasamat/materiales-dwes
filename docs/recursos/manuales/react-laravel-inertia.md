# Integrar componentes React en Laravel 13 (Inertia + Vite)

Aunque React y Laravel pueden funcionar desacoplados mediante una API REST (como vemos en la [UD8](../../temario/ud08/index.md)), **Inertia.js** permite integrarlos en un único proyecto monolítico moderno: conservas el enrutado, middleware, sesiones y validación de Laravel en el servidor, y renderizas vistas React compiladas y recargadas al instante con **Vite**.

Este es precisamente el *stack* real empleado en [**DAWmobiliaria (`inmobiliariaDWES25-26`)**](https://github.com/migueltomasamat/inmobiliariaDWES25-26).

## Creación con los *Starter Kits* de Laravel 13

En **Laravel 13**, los *Starter Kits* oficiales sustituyen al antiguo paquete `laravel/breeze`:

```bash title="Crear proyecto Laravel 13 con React + Inertia + Vite"
laravel new dawmobiliaria   # Selecciona el Starter Kit "React" y "Pest"
cd dawmobiliaria
npm install
npm run dev
```

## Estructura de `resources/`

- **`resources/views/app.blade.php`:** plantilla raíz única que carga `@vite` e `@inertia`.
- **`resources/js/pages/`:** páginas React (p. ej. `inmuebles/index.tsx`, `inmuebles/create.tsx`) invocadas desde los controladores Laravel.
- **`resources/js/components/`:** componentes reutilizables de interfaz.
- **`vite.config.ts`:** configura el plugin oficial de Laravel y React con *Hot Module Replacement (HMR)* automático.

## Renderizar una vista React desde un controlador Laravel

```php title="Ejemplo de controlador devolviendo una página React vía Inertia"
use App\Models\Inmueble;
use Inertia\Inertia;
use Inertia\Response;

public function index(): Response
{
    return Inertia::render('inmuebles/index', [
        'inmuebles' => Inmueble::with('ciudad')->latest()->paginate(10),
    ]);
}
```

---

[:lucide-arrow-left: Volver a manuales adicionales](index.md)
