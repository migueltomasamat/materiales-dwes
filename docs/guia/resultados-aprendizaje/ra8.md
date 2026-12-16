---
hide:
  - navigation
---

# RA8. Genera páginas web dinámicas analizando y utilizando tecnologías y frameworks del servidor web que añadan código al lenguaje de marcas.

| Propiedad | Valor |
| :--- | :--- |
| **Código** | `RA8` |
| **Peso en el módulo** | **8 %** |
| **Unidad didáctica asociada** | [UD7. Uso de frameworks](../../temario/ud07/index.md) |
| **Boletín de prácticas** | [Boletín UD7](../../ejercicios/ud07.md) |
| **Número de criterios** | 7 |

## Criterios de evaluación

| Código | Criterio de evaluación | Peso en el RA | Peso global en el módulo |
| :---: | :--- | :---: | :---: |
| **CE8a** | Se han identificado las diferencias entre la ejecución de código en el servidor y en el cliente web. | 10 % | 0,80 % |
| **CE8b** | Se han reconocido las ventajas de unir ambas tecnologías en el proceso de desarrollo de programas. | 15 % | 1,20 % |
| **CE8c** | Se han identificado las tecnologías y frameworks relacionadas con la generación por parte del servidor de páginas web con guiones embebidos. | 15 % | 1,20 % |
| **CE8d** | Se han utilizado estas tecnologías y frameworks para generar páginas web que incluyan interacción con el usuario. | 15 % | 1,20 % |
| **CE8e** | Se han utilizado estas tecnologías y frameworks, para generar páginas web que incluyan verificación de formularios. | 15 % | 1,20 % |
| **CE8f** | Se han utilizado estas tecnologías y frameworks para generar páginas web que incluyan modificación dinámica de su contenido y su estructura. | 15 % | 1,20 % |
| **CE8g** | Se han aplicado estas tecnologías y frameworks en la programación de aplicaciones web. | 15 % | 1,20 % |
| **Total** | **7 criterios de evaluación** | **100 %** | **8,00 %** |

---

## Rúbrica de evaluación (UD7 · Laravel 13, Blade/Inertia, Eloquent, Fortify y Spatie en `DAWmobiliaria`)

!!! info "Escala de consecución"
    Rúbrica alineada con los contenidos de [UD7](../../temario/ud07/index.md), los 9 ejercicios del [Boletín UD7](../../ejercicios/ud07.md) y la aplicación completa **DAWmobiliaria (`inmobiliariaDWES25-26`)** en **Laravel 13**.

<div class="rubric-wrap" markdown>

| Criterio (Peso) | Nivel 1 · Insuficiente (0–2) | Nivel 2 · En proceso (3–4) | Nivel 3 · Suficiente (5–6) | Nivel 4 · Notable (7–8) | Nivel 5 · Excelente (9–10) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **CE8a** *(10 %)*<br>Diferencias entre ejecución servidor y cliente | Confunde qué responsabilidades corresponden a Laravel (servidor) y cuáles al navegador (Blade renderizado vs. JS/React). | Identifica de forma general servidor y cliente, pero confía validaciones críticas o permisos exclusivamente a la interfaz HTML/JS. | Diferencia con claridad la ejecución en servidor (**Laravel 13 / PHP 8.6**: enrutado, middleware, Eloquent, validación, sesión) de la ejecución en cliente (HTML/CSS/JS y React). | Explica con precisión el ciclo completo de una petición HTTP en Laravel 13 (`public/index.php` → `bootstrap/app.php` → middleware → controlador → respuesta) y distingue Blade SSR frente a Inertia.js + React. | Argumenta decisiones arquitectónicas entre renderizado en servidor, componentes reactivos e interacción híbrida, asegurando que toda regla de negocio y seguridad se impone siempre en el servidor. |
| **CE8b** *(15 %)*<br>Ventajas de combinar servidor y cliente | No relaciona cómo cooperan el backend de Laravel y el frontend para ofrecer interactividad segura y fluida. | Utiliza HTML básico sin integrar activos compilados (`Vite`), *slots* ni retroalimentación dinámica al usuario. | Reconoce y aplica la combinación de backend Laravel (datos, middleware como `AddCoordenadasInmueble`, seguridad) con plantillas Blade + Vite o componentes Inertia/React para enriquecer la aplicación. | Integra de forma fluida servidor y cliente en **DAWmobiliaria**: middleware personalizado que enriquece la petición desde el Catastro, carga optimizada con Vite y experiencia fluida sin recargas innecesarias o con PRG limpio. | Diseña flujos híbridos bien balanceados que maximizan la experiencia de usuario sin duplicar reglas de negocio ni comprometer la seguridad, el rendimiento o la mantenibilidad del proyecto. |
| **CE8c** *(15 %)*<br>Tecnologías y frameworks de generación dinámica | Desconoce la estructura de carpetas de Laravel 13 o no logra configurar rutas, vistas Blade ni modelos Eloquent básicos. | Configura rutas y vistas simples de forma desordenada, usando patrones obsoletos (como `$this->middleware()` en constructor o `lists()`) o sin migraciones coherentes. | Utiliza correctamente **Laravel 13** con **Sail/Docker**, `routes/web.php` (`Route::resource`, alias `->name()`), herencia **Blade** (`@extends`, `@yield`, `@section`), migraciones y modelos **Eloquent**. | Aprovecha características modernas de Laravel 13: atributos PHP 8 (`#[Table]`, `#[Fillable]`), `casts(): array`, *Route Model Binding*, migraciones incrementales (`Schema::table`) y relaciones **1:1, 1:N y N:M** (`inmueble_user` con `withPivot`) evitando *N+1* con `with()`. | Domina el ecosistema completo de Laravel 13 manteniendo una arquitectura impecable (`bootstrap/app.php`, `bootstrap/providers.php`, `routes/console.php`), código expresivo y cero antipatrones heredados. |
| **CE8d** *(15 %)*<br>Interacción con el usuario | No implementa navegación, listados ni vistas interactivas funcionales o deja rutas rotas y salidas sin escapar. | Crea vistas básicas que listan datos, pero sin componentes reutilizables, sin paginación ni control visual según el estado de autenticación. | Implementa vistas interactivas en **DAWmobiliaria** usando directivas Blade (`@forelse`, `@auth`, `@can`, `@role`), componentes reutilizables (`<x-inmueble-card>`, `<x-alert>` con `$slot`) y paginación (`paginate()` + `links()`). | Incorpora interacción diferenciada por rol (**Fortify + Spatie**: `Admin`, `Agente`, `Propietario`, `Usuario`), mensajes *flash* (`@session('status')`), filtros y vistas de detalle con ofertas asociadas. | Ofrece una interfaz cuidada, modular y segura (escape automático `{{ }}`, componentes con props y slots nombrados, controles adaptados al perfil del usuario y navegación coherente sin enlaces rotos). |
| **CE8e** *(15 %)*<br>Verificación y seguridad en formularios | Los formularios carecen de `@csrf`, no validan en servidor o fallan con error `419`/`500` al enviar datos incorrectos. | Añade validación básica en línea dentro del controlador, pero pierde los datos introducidos al fallar o no emula verbos `PUT`/`DELETE`. | Protege todos los formularios CRUD con **`@csrf`** y **`@method('PUT')` / `@method('DELETE')`**, valida mediante clases **`FormRequest`** (`StoreInmuebleRequest`, `UpdateInmuebleRequest`) y muestra errores con `@error` conservando valores con `old()`. | Aplica reglas relacionales y de unicidad precisas (`size:20`, `unique` con `Rule::unique()->ignore(...)`, `exists:ciudades,id`), mensajes personalizados y refuerza la autorización dentro de `FormRequest::authorize()` junto a `spatie/laravel-permission`. | Garantiza formularios blindados en servidor y agradables en cliente: validación declarativa completa, autorización por permiso y propiedad del recurso, protección frente a asignación masiva y gestión segura de errores externos (Catastro). |
| **CE8f** *(15 %)*<br>Modificación dinámica de contenido y estructura | No realiza operaciones CRUD persistentes ni refleja cambios dinámicos en la aplicación. | Implementa creación o lectura parciales, pero falla al actualizar/borrar registros o provoca duplicados al recargar la página. | Implementa el ciclo CRUD completo de `InmuebleController` (crear, listar paginado, consultar detalle, editar y borrar) aplicando redirecciones **PRG** (`to_route()->with(...)`) y actualización dinámica del catálogo. | Integra gestión de relaciones dinámicas (ofertas en `inmueble_user` con `attach`/`updateExistingPivot`/`detach`), notificaciones por correo **`Mailable`** verificadas en **Mailpit** (`http://localhost:8025`) y limpieza automática mediante comando Artisan. | Coordina mutaciones dinámicas consistentes en BD, interfaz, correo electrónico y mantenimiento programado (`routes/console.php` con `Schedule::command()->dailyAt(...)`), verificando que cada cambio actualiza limpiamente estado y vistas. |
| **CE8g** *(15 %)*<br>Aplicación integral del framework | No logra integrar las distintas piezas de Laravel en una aplicación funcional y reproducible. | El proyecto arranca parcialmente, pero carece de seeders/factories reproducibles o presenta errores al migrar desde cero. | Integra en **DAWmobiliaria** entorno Sail, migraciones, relaciones Eloquent, seeders y `InmuebleFactory` permitiendo reconstruir el proyecto con `migrate:fresh --seed`. | Añade proveedor **Faker personalizado** (`InmobiliariaFakesProvider` registrado en `bootstrap/providers.php`), middleware propio (`AddCoordenadasInmueble` en `bootstrap/app.php`), roles/permisos Spatie y despliegue reproducible (Sail / Codespaces). | Entrega una aplicación Laravel 13 completa, limpia, reproducible al 100 % desde Git con un único flujo de arranque, siguiendo las convenciones oficiales del framework en rutas, controladores, modelos, seguridad, correo y tareas programadas. |

</div>

---

[:lucide-arrow-left: Volver a resultados de aprendizaje](index.md) · [Guía didáctica](../index.md#resultados-de-aprendizaje)
