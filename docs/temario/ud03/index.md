---
hide:
  - navigation
---

# UD3. Programación web avanzada

- **Resultado de aprendizaje asociado:** [RA3. Escribe código embebido en documentos web utilizando estructuras de control, arrays, funciones y formularios](../../guia/resultados-aprendizaje/ra3.md) *(20 % del módulo)*
- **Temas clave:** `condiciones` · `match` · `bucles` · `arrays` · `funciones` · `cadenas` · `fechas` · `formularios` · `ficheros` · `$_FILES`
- **Proyecto de referencia en clase:** [ProyectoNetflix26-27 (rama `mejoras`)](https://github.com/migueltomasamat/ProyectoNetflix26-27/tree/mejoras)
- **Práctica relacionada:** [Boletín de ejercicios UD3](../../ejercicios/ud03.md)

!!! tip "Ejemplos conectados con el proyecto de clase"
    Todos los ejemplos de esta unidad se apoyan en casos reales de [**ProyectoNetflix26-27**](https://github.com/migueltomasamat/ProyectoNetflix26-27/tree/mejoras): clasificación de películas (`MovieClassification`), generación de contraseñas (`src/ejemplos/funciones.php`), gestión de usuarios (`UserController` / `User`), formularios de alta (`admin.movie.add.php`, `admin.users.create.php`, `frontend/login.html`) y subida de carátulas (`src/functions/file-management.php`), ejecutados sobre **PHP 8.6**.

---

## Condiciones

### `if`, `if-else` e `if-elseif-else`

La condición simple se construye con **`if`**. Entre paréntesis se evalúa una expresión booleana (`true` o `false`). Si omitimos las llaves, PHP solo ejecutará la instrucción inmediatamente siguiente.

!!! warning "Usa siempre llaves `{ }`"
    Aunque el bloque contenga una única sentencia, escribe siempre las llaves. El código resulta mucho más legible y evita errores difíciles de detectar cuando más adelante se añaden nuevas líneas al bloque.

```php title="Condición simple (if)"
<?php
$clasificacion = '+18';

if ($clasificacion === '+18') {
    echo 'Contenido restringido a perfiles adultos.';
}
```

Para elegir entre dos caminos alternativos empleamos **`if-else`**, como hace `UserController` en *ProyectoNetflix* al distinguir una petición de la API REST de una vista HTML:

```php title="Condición compuesta (if-else)"
<?php
$esPeticionApi = true;

if ($esPeticionApi) {
    echo '{"status": "ok"}';
} else {
    echo '<p>Mostrando vista de catálogo en HTML</p>';
}
```

Cuando existen varias condiciones encadenadas utilizamos **`if-elseif-else`**:

```php title="Condiciones anidadas (if-elseif-else)"
<?php
$edadUsuario = 15;

if ($edadUsuario < 7) {
    echo 'Catálogo disponible: TP (Todos los públicos).';
} elseif ($edadUsuario < 12) {
    echo 'Catálogo disponible: hasta +7.';
} elseif ($edadUsuario < 16) {
    echo 'Catálogo disponible: hasta +12.';
} elseif ($edadUsuario < 18) {
    echo 'Catálogo disponible: hasta +16.';
} else {
    echo 'Acceso completo al catálogo (+18 incluido).';
}
```

### `switch`

La estructura **`switch`** permite comparar una expresión frente a múltiples casos discretos:

```php title="Condición múltiple con switch"
<?php
$plan = 'estandar';

switch ($plan) {
    case 'basico':
        echo 'Resolución HD (720p) · 1 dispositivo.';
        break;
    case 'estandar':
        echo 'Resolución Full HD (1080p) · 2 dispositivos.';
        break;
    case 'premium':
        echo 'Resolución 4K HDR + Dolby Atmos · 4 dispositivos.';
        break;
    default:
        echo 'Plan no reconocido.';
}
```

!!! warning "No olvides el `break`"
    Un error muy frecuente en `switch` es olvidar `break;` al final de un caso: si falta, PHP continúa ejecutando las sentencias de los casos siguientes (*fall-through*). Además, `switch` compara con igualdad débil (`==`), no estricta (`===`).

### Operador ternario (`? :`), *Elvis* (`?:`) y fusión de nulo (`??`)

El **operador ternario** `condición ? valorTrue : valorFalse` permite resolver asignaciones simples en una sola línea:

```php title="Operador ternario"
<?php
$duracionMinutos = 166;
$etiqueta = ($duracionMinutos >= 150) ? 'Largometraje extenso' : 'Duración estándar';
echo "Clasificación de duración: $etiqueta";
```

Para asignar un valor por defecto cuando una expresión está vacía o no existe disponemos de dos operadores muy parecidos, pero con una diferencia clave en **PHP 8.6**:

- **Operador *Elvis* (`?:`):** `expresión ?: valorSiFalsy`. Devuelve el operando izquierdo si es *truthy* (no vacío, distinto de `0`, `""`, `false` o `null`); en caso contrario devuelve el derecho. **Si la clave no existe en `$_GET`, genera un *Warning***.
- **Operador de fusión de nulo (`??`):** `expresión ?? valorSiNull`. Comprueba si la variable o clave existe y es distinta de `null` sin lanzar advertencias. **Es el recomendado al leer `$_GET` y `$_POST`.**

```php title="Elvis (?:) vs. fusión de nulo (??)"
<?php
// Recomendado para superglobales: no lanza Warning si falta ?genero=
$genero = $_GET['genero'] ?? 'todos';

// Útil cuando una variable ya existe pero puede ser cadena vacía ""
$tituloInput = trim($_POST['titulo'] ?? '');
$tituloFinal = $tituloInput ?: 'Sin título';
```

### Expresión `match` (PHP 8.x)

Introducida en PHP 8.0 y plenamente asentada en **PHP 8.6**, **`match`** moderniza a `switch` convirtiéndolo en una expresión más segura y concisa:

| Aspecto | `switch` | `match` |
| --- | --- | --- |
| Comparación | Débil (`==`) | **Estricta (`===`)** |
| Necesita `break` | Sí (si no, hay *fall-through*) | **No** (cada rama termina sola) |
| Múltiples valores por rama | Varios `case` apilados | Separados por coma (`200, 201 => ...`) |
| Valor devuelto | Es una sentencia (asigna dentro) | **Es una expresión** (devuelve un valor) |
| Sin `default` y sin coincidencia | No hace nada silenciosamente | Lanza **`UnhandledMatchError`** |

```php title="Comparativa switch vs. match sobre códigos HTTP"
<?php
$statusCode = 404;

// Estilo clásico con switch
switch ($statusCode) {
    case 200:
    case 201:
        $mensaje = 'Operación completada';
        break;
    case 404:
        $mensaje = 'Recurso no encontrado';
        break;
    case 500:
        $mensaje = 'Error interno del servidor';
        break;
    default:
        $mensaje = 'Código de estado no contemplado';
        break;
}

// Estilo moderno PHP 8.6 con match
$mensaje = match ($statusCode) {
    200, 201 => 'Operación completada',
    404      => 'Recurso no encontrado',
    500      => 'Error interno del servidor',
    default  => 'Código de estado no contemplado',
};
```

---

## Bucles

Los bucles permiten repetir bloques de instrucciones mientras se cumpla una condición o para cada elemento de una colección.

### `while`

Evalúa la condición **antes** de cada iteración. Si de entrada es `false`, el cuerpo no llega a ejecutarse ni una sola vez. Es el bucle usado en `create_pass()` dentro de `src/ejemplos/funciones.php` de *ProyectoNetflix* para construir contraseñas carácter a carácter:

```php title="Bucle while (construcción de una clave temporal)"
<?php
$caracteres = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
$codigo = '';
$i = 0;

while ($i < 6) {
    $indice = random_int(0, strlen($caracteres) - 1);
    $codigo .= $caracteres[$indice];
    $i++;
}

echo "Código de verificación de perfil: $codigo";
```

### `do-while`

Evalúa la condición **al final** de cada vuelta, por lo que garantiza al menos **una ejecución** del bloque:

```php title="Bucle do-while (recomendación aleatoria sin repetir)"
<?php
$ultimaVistaId = 3;

do {
    $recomendadaId = random_int(1, 6);
    echo "Evaluando película #$recomendadaId...<br>";
} while ($recomendadaId === $ultimaVistaId);

echo "Siguiente recomendación sugerida: película #$recomendadaId.";
```

### `for`

Ideal cuando conocemos de antemano el número exacto de iteraciones (inicialización, condición de continuación e incremento/decremento en la cabecera):

```php title="Bucle for ascendente y descendente"
<?php
// Paginación de catálogo (páginas 1 a 5)
for ($pagina = 1; $pagina <= 5; $pagina++) {
    echo "Página $pagina<br>";
}

// Cuenta atrás antes del siguiente episodio
for ($segundos = 5; $segundos >= 1; $segundos--) {
    echo "Siguiente episodio en $segundos s...<br>";
}
```

!!! info "Control de flujo dentro de bucles: `break` y `continue`"
    - **`break`**: interrumpe inmediatamente el bucle completo y continúa en la siguiente instrucción tras él.
    - **`continue`**: salta el resto de la iteración actual y pasa directamente a evaluar la siguiente vuelta.

---

## Arrays

En PHP los arrays permiten almacenar colecciones ordenadas de datos. A diferencia de otros lenguajes como Java o C, **internamente todos los arrays de PHP son mapas ordenados de pares `clave => valor`**, lo que les permite comportarse como listas indexadas, diccionarios asociativos, pilas o matrices multidimensionales.

!!! warning "Cuidado con mezclar tipos en un mismo array"
    Al tener tipado dinámico, PHP permite mezclar cadenas, enteros, booleanos y objetos en un mismo array. Sin embargo, para mantener el código predecible y evitar errores al iterar, conviene almacenar elementos homogéneos (por ejemplo, todos los géneros de una película como `string`).

### Arrays indexados y recorrido (`for` vs. `foreach`)

Se definen preferentemente con la sintaxis corta de corchetes `[...]` (los índices comienzan en `0`):

```php title="Definición de arrays indexados (géneros en Pelicula)"
<?php
// Sintaxis clásica (válida, menos usada en código nuevo)
$generosClassic = array('Ciencia Ficción', 'Acción', 'Suspense');

// Sintaxis moderna recomendada
$generos = ['Ciencia Ficción', 'Acción', 'Suspense'];

// Asignación progresiva
$plataformas = [];
$plataformas[0] = 'PC';
$plataformas[1] = 'PS5';
$plataformas[] = 'Nintendo Switch'; // añade automáticamente al final (índice 2)
```

Podemos obtener la longitud con **`count($array)`** y recorrerlo mediante `for` o —de forma más limpia y segura— mediante **`foreach`**:

```php title="Recorrido con for y con foreach"
<?php
// Con bucle for (solo seguro si los índices son 0..N-1 sin huecos)
$total = count($generos);
for ($i = 0; $i < $total; $i++) {
    echo "Género $i: {$generos[$i]}<br>";
}

// Con foreach (recomendado: no depende del tamaño ni de índices consecutivos)
foreach ($generos as $genero) {
    echo "$genero<br>";
}
```

### Arrays asociativos

Cada elemento se identifica mediante una **clave textual** (o entera arbitraria) en lugar de una posición secuencial. Es la estructura que devuelve `User::jsonSerialize()` o la que recibe `User::createFromArray(array $userData)` en *ProyectoNetflix*:

```php title="Array asociativo y recorrido clave => valor"
<?php
$pelicula = [
    'titulo'        => 'Dune: Parte Dos',
    'anio'          => 2024,
    'duracion'      => 166,
    'clasificacion' => '+12',
];

// Acceso por clave
$titulo = $pelicula['titulo'];

// Añadir una nueva clave
$pelicula['director'] = 'Denis Villeneuve';

echo "Película seleccionada: {$pelicula['titulo']} ({$pelicula['anio']})<br>";

// ¡Evita añadir sin clave en arrays asociativos!
// $pelicula[] = 'IMAX'; // Se insertaría con la clave numérica 0

// Recorrer solo los valores
foreach ($pelicula as $valor) {
    echo "$valor<br>";
}

// Recorrer separando clave => valor
foreach ($pelicula as $campo => $valor) {
    echo "$campo: $valor<br>";
}
```

<iframe class="anatomy-embed" src="../../assets/ud03/arrays-foreach.html" title="Figura 12: Arrays en memoria y recorrido foreach" loading="lazy"></iframe>

### Operaciones frecuentes sobre arrays

| Función / Construcción | Qué hace |
| --- | --- |
| `print_r($array)` | Muestra de forma legible las claves y valores del array (útil para depuración). |
| `var_dump($mixed)` | Muestra tipos, longitudes y valores completos (más detallado que `print_r`). |
| `array_push($array, $elem)` | Añade uno o varios elementos al final (para uno solo es más rápido `$array[] = $elem`). |
| `array_pop($array)` | Extrae y devuelve el último elemento del array. |
| `in_array($elem, $array, true)` | Comprueba si `$elem` existe en `$array` (pasar `true` activa comparación estricta `===`). |
| `array_keys($array)` / `array_values($array)` | Devuelven un array indexado con todas las claves o todos los valores (reindexando). |
| `count($array)` | Devuelve el número de elementos del array. |
| `sort($array)` / `asort($array)` / `ksort($array)` | Ordenan el array (por valor reindexando, por valor conservando claves o por clave). |
| `isset($array['clave'])` | Indica si la clave existe y su valor no es `null`. |
| `unset($array['clave'])` | Elimina la clave indicada (**deja un hueco** si el array era indexado). |

```php title="Operaciones habituales sobre arrays en ProyectoNetflix"
<?php
$generos = ['Ciencia Ficción', 'Acción', 'Suspense'];

array_push($generos, 'Drama');
$ultimo = array_pop($generos); // 'Drama'

if (in_array('Drama', $generos, true)) {
    echo '<p>Drama sigue en la lista</p>';
} else {
    echo "<p>Se extrajo '$ultimo' del final</p>";
}

$tarifas = [
    'premium'  => 17.99,
    'basico'   => 7.99,
    'estandar' => 12.99,
];

$planes = array_keys($tarifas); // ['premium', 'basico', 'estandar']
sort($planes);                  // ['basico', 'estandar', 'premium']
unset($tarifas['basico']);      // Elimina la clave 'basico'
print_r($tarifas);
```

!!! note "Asignación de arrays por valor (*copy-on-write*)"
    En PHP, asignar un array a otra variable (`$copia = $catalogo;`) **crea una copia independiente**: modificar `$catalogo` (por ejemplo con `sort()`) no altera `$copia`. Internamente PHP optimiza la memoria difiriendo la copia hasta el momento de la modificación (*copy-on-write*), pero conviene evitar duplicar grandes colecciones innecesariamente.

```php title="Copia independiente al asignar un array"
<?php
$titulos = ['Oppenheimer', 'Dune', 'Interstellar', 'Arrival'];
$copia = $titulos;
sort($titulos); // Solo ordena $titulos; $copia conserva el orden original
print_r($titulos);
print_r($copia);
```

- :lucide-book-open: [Documentación oficial de funciones de arrays en PHP](https://www.php.net/manual/es/ref.array.php)
- :lucide-external-link: [Working with PHP Arrays in the Right Way (Envato Tuts+)](https://code.tutsplus.com/tutorials/working-with-php-arrays-in-the-right-way--cms-28606)
- :lucide-external-link: [How to Sort Arrays in PHP (Envato Tuts+)](https://code.tutsplus.com/tutorials/how-to-sort-arrays-in-php--cms-32313)

### Arrays bidimensionales y multidimensionales

Un array puede contener otros arrays en su interior (indexados o asociativos), hasta *N* dimensiones. En `src/ejemplos/funciones.php` de *ProyectoNetflix* utilizamos precisamente un array bidimensional (`CHARACTERS`) para agrupar letras, dígitos y símbolos; y combinando arrays asociativos podemos representar tablas de películas o usuarios:

```php title="Arrays bidimensionales de catálogo"
<?php
$pelicula1 = [
    'titulo' => 'Dune: Parte Dos',
    'anio'   => 2024,
    'generos' => ['Ciencia Ficción', 'Aventura'],
];
$pelicula2 = [
    'titulo' => 'Interstellar',
    'anio'   => 2014,
    'generos' => ['Ciencia Ficción', 'Drama'],
];

$catalogo = [$pelicula1, $pelicula2];

foreach ($catalogo as $indice => $pelicula) {
    echo "<h3>Película #" . ($indice + 1) . ": {$pelicula['titulo']}</h3>";
    echo "<p>Año: {$pelicula['anio']} · Géneros: " . implode(', ', $pelicula['generos']) . "</p>";
}

// Acceso directo anidando corchetes
$primerGeneroSegunda = $catalogo[1]['generos'][0]; // 'Ciencia Ficción'
```

!!! tip "Cuando los datos crecen, pasa a objetos (UD4)"
    Aunque los arrays multidimensionales son muy prácticos para estructuras ligeras o datos JSON, cuando el dominio crece resulta mucho más mantenible combinar arrays con **objetos** (por ejemplo, un array de instancias de `Pelicula` o `User`, tal y como veremos en la UD4).

---

## Funciones

Las funciones encapsulan bloques de lógica reutilizable para evitar código duplicado y estructurar mejor la aplicación.

```php title="Declaración e invocación básica"
<?php
function obtenerRecomendacionAleatoria(): string
{
    $destacadas = [
        'Dune: Parte Dos',
        'Interstellar',
        'El caballero oscuro',
        'Arrival',
        'Blade Runner 2049',
    ];
    $indice = random_int(0, count($destacadas) - 1);
    return $destacadas[$indice];
}

$elegida = obtenerRecomendacionAleatoria();
echo "Esta noche te recomendamos: $elegida.";
```

### Funciones tipadas y `strict_types`

En **PHP 8.6** el tipado de parámetros y valores de retorno es una práctica esencial. Podemos declarar tipos escalares (`int`, `float`, `string`, `bool`), compuestos (`array`, `object`, `callable`), `void` (cuando no devuelve nada), tipos *nullable* (`?string`) o tipos unión (`int|float`).

Por defecto PHP intenta convertir tipos automáticamente (*coerción*). Para exigir comprobación estricta, añadimos **`declare(strict_types=1);`** como **primera sentencia** del archivo:

```php title="Tipificación estricta en PHP 8.6"
<?php
declare(strict_types=1);

function calcularDuracionTotal(int $minutosPelicula, int $minutosExtras): int
{
    return $minutosPelicula + $minutosExtras;
}

echo calcularDuracionTotal(166, 24); // 190
// calcularDuracionTotal("166", 24); // TypeError en modo strict_types=1
```

### Parámetros por valor vs. por referencia (`&`)

Por defecto, los argumentos se pasan **por valor** (la función trabaja sobre una copia). Si anteponemos **`&`** al parámetro en la definición de la función, lo recibirá **por referencia**, apuntando a la misma dirección de memoria que la variable original:

```php title="Comparativa paso por valor y por referencia"
<?php
declare(strict_types=1);

function aplicarDescuento(float $precio): void
{
    $precio = round($precio * 0.80, 2);
    echo "Dentro (por valor): $precio €<br>";
}

function aplicarDescuentoRef(float &$precio): void
{
    $precio = round($precio * 0.80, 2);
    echo "Dentro (por referencia): $precio €<br>";
}

$cuota1 = 12.99;
aplicarDescuento($cuota1);
echo "Después (por valor): $cuota1 €<br>"; // Sigue siendo 12.99

$cuota2 = 12.99;
aplicarDescuentoRef($cuota2);
echo "Después (por referencia): $cuota2 €<br>"; // Ahora vale 10.39
```

<iframe class="anatomy-embed" src="../../assets/ud03/valor-vs-referencia.html" title="Figura 13: Paso de parámetros por valor vs. por referencia" loading="lazy"></iframe>

### Parámetros por defecto (opcionales)

Permiten asignar un valor inicial en la firma de la función para poder omitir ese argumento en la llamada. **Los parámetros con valor por defecto deben colocarse siempre al final** de la lista (tal y como aparece en `src/ejemplos/funciones.php` y `src/ejemplos/ejemplo3.php` de *ProyectoNetflix*):

```php title="Parámetros con valor por defecto"
<?php
declare(strict_types=1);

function formatearFicha(string $titulo, string $clasificacion = 'TP', string $idioma = 'es'): string
{
    return "$titulo [$clasificacion] (" . strtoupper($idioma) . ")";
}

echo formatearFicha('Dune: Parte Dos', '+12', 'en') . '<br>';
echo formatearFicha('Del Revés 2', '+7') . '<br>';
echo formatearFicha('Mi vecino Totoro') . '<br>';
```

### Parámetros variables (*variadics*) y desempaquetado (`...`)

Cuando una función necesita aceptar un número indeterminado de argumentos:

- **Forma clásica (legado):** `func_num_args()`, `func_get_arg($i)` y `func_get_args()`.
- **Forma moderna recomendada (`...`):** recoge todos los argumentos restantes como un array tipado.

```php title="Parámetros variables con operador ..."
<?php
declare(strict_types=1);

function sumarDuraciones(int ...$duraciones): int
{
    $total = 0;
    foreach ($duraciones as $minutos) {
        $total += $minutos;
    }
    return $total;
}

echo sumarDuraciones(118, 166, 148); // 432 minutos de maratón

// También sirve para desempaquetar (spread) un array en argumentos individuales:
function crearEtiquetaPrecio(string $plan, float $precio): string
{
    return "$plan: " . number_format($precio, 2, ',', '.') . ' €/mes';
}

$datosPlan = ['Estándar', 12.99];
echo crearEtiquetaPrecio(...$datosPlan);
```

### Argumentos con nombre (*named arguments*)

Disponibles desde PHP 8.0, permiten pasar los argumentos indicando el nombre del parámetro seguido de `:`. Resultan especialmente útiles cuando una función tiene varios parámetros opcionales y solo queremos modificar uno concreto (como en `create_pass()` de *ProyectoNetflix*):

```php title="Argumentos con nombre (PHP 8.x)"
<?php
declare(strict_types=1);

function generarContrasena(
    int $longitud = 10,
    bool $incluirNumeros = true,
    bool $incluirSimbolos = false
): string {
    // Implementación simplificada
    return "Clave($longitud, num=" . (int)$incluirNumeros . ", sym=" . (int)$incluirSimbolos . ")";
}

// Saltamos $incluirNumeros y especificamos solo $longitud e $incluirSimbolos:
echo generarContrasena(longitud: 16, incluirSimbolos: true);

// Mezclando posicionales (siempre primero) y con nombre (después):
echo generarContrasena(12, incluirSimbolos: true);
```

### Funciones variable, anónimas (*closures*) y funciones flecha (`fn`)

1. **Funciones variable:** si una variable contiene el nombre de una función como cadena y se invoca con `()`, PHP ejecuta dicha función.
2. **Funciones anónimas (*closures*):** funciones sin nombre asignadas a una variable o pasadas como *callback* (por ejemplo a `array_filter()` o `usort()`). Pueden capturar variables externas con `use ($var)`.
3. **Funciones flecha (`fn`):** sintaxis abreviada para *closures* de una sola expresión que capturan automáticamente por valor las variables del ámbito exterior.

```php title="Funciones variable, closures y funciones flecha en el catálogo"
<?php
declare(strict_types=1);

// 1. Función variable
function convertirAHoras(int $minutos): string
{
    return intdiv($minutos, 60) . 'h ' . ($minutos % 60) . 'min';
}
$formateador = 'convertirAHoras';
echo $formateador(166); // 2h 46min

// 2. Función anónima (closure) con use
$anioMinimo = 2020;
$peliculas = [
    ['titulo' => 'Dune: Parte Dos', 'anio' => 2024],
    ['titulo' => 'Interstellar',    'anio' => 2014],
    ['titulo' => 'Oppenheimer',     'anio' => 2023],
];

$recientes = array_filter($peliculas, function (array $p) use ($anioMinimo): bool {
    return $p['anio'] >= $anioMinimo;
});

// 3. Equivalente conciso con función flecha (fn captura $anioMinimo automáticamente)
$recientesFlecha = array_filter($peliculas, fn(array $p): bool => $p['anio'] >= $anioMinimo);
```

- :lucide-external-link: [Anonymous and Arrow Functions in PHP (Envato Tuts+)](https://code.tutsplus.com/tutorials/anonymous-and-arrow-functions-in-php--cms-36725)

### Bibliotecas de funciones y plantillas mediante `include` / `require`

Agrupamos funciones auxiliares en archivos independientes (como `src/functions/file-management.php` o `src/ejemplos/funciones.php` en *ProyectoNetflix*) y los cargamos con:

- **`include` / `include_once`**: si el archivo no existe emite un *Warning* y continúa la ejecución.
- **`require` / `require_once`**: si el archivo no existe lanza un *Fatal Error* y detiene el script (recomendado para bibliotecas y configuración imprescindible).
- El sufijo **`_once`** evita volver a incluir un archivo ya cargado, previniendo errores de redeclaración de funciones.

Del mismo modo, podemos modularizar la interfaz HTML en parciales (`backend.head.php`, `backend.aside.php`, `backend.footer.php`), tal como vimos en detalle con la [Figura 10 de la UD2](../ud02/index.md#plantillas-mediante-include_once).

---

## Funciones predefinidas

PHP incluye una biblioteca estándar muy extensa agrupada por categorías: [Referencia completa de funciones de PHP](https://www.php.net/manual/es/funcref.php).

### Cadenas de texto

Recordamos que las comillas simples (`'...'`) son literales, mientras que las dobles (`"..."`) interpretan variables y secuencias de escape (`\n`, `\t`, `\$`). También podemos acceder a caracteres individuales por posición (`$cadena[0]`) y formatear salidas al estilo C con **`printf()`** (imprime) y **`sprintf()`** (devuelve la cadena):

```php title="Interpolación y formato con printf / sprintf"
<?php
$titulo = 'Dune: Parte Dos';
$valoracion = 8.75;

printf("Película: %s · Nota media: %.1f / 10<br>", $titulo, $valoracion);
$resumen = sprintf("%s (%d min)", $titulo, 166);
echo $resumen;
```

- :lucide-external-link: [Referencia de especificadores de `printf()` (W3Schools)](https://www.w3schools.com/php/func_string_printf.asp) · [Manual de funciones de cadenas](https://www.php.net/manual/es/ref.strings.php)

#### Operaciones básicas, ASCII y limpieza

- **`strlen($s)`** / **`mb_strlen($s, 'UTF-8')`**: longitud en bytes / caracteres reales UTF-8 (importante con tildes y `ñ`).
- **`substr($s, $inicio, $longitud)`** (o `mb_substr`): extrae una subcadena.
- **`str_replace($buscar, $reemplazar, $s)`**: sustituye todas las ocurrencias.
- **`strtolower($s)`** / **`strtoupper($s)`** (o `mb_strtolower` / `mb_strtoupper`): convierte a minúsculas/mayúsculas.
- **`ord($char)`** y **`chr($codigo)`**: convierten entre un carácter ASCII y su código numérico.
- **`trim($s)`**, **`ltrim($s)`**, **`rtrim($s)`**: eliminan espacios y saltos de línea sobrantes al inicio y/o final.
- **`str_pad($s, $len, $relleno)`**: rellena una cadena hasta alcanzar la longitud deseada.

```php title="Manipulación y limpieza de cadenas"
<?php
$tituloCrudo = '  El caballero oscuro  ';
$tituloLimpio = trim($tituloCrudo);                  // 'El caballero oscuro'
$slug = strtolower(str_replace(' ', '-', $tituloLimpio)); // 'el-caballero-oscuro'
$codigoPelicula = str_pad('42', 5, '0', STR_PAD_LEFT);    // '00042'

// Trabajo con códigos ASCII
function siguienteLetra(string $letra): string
{
    return chr(ord($letra) + 1);
}
echo "$slug · #$codigoPelicula · " . siguienteLetra('B'); // ... · C
```

#### Comparación, búsqueda y validación `ctype_*`

- **Comparación:** `===` (estricta), `strcmp($a, $b)` (0 iguales, `<0` si `$a < $b`, `>0` si `$a > $b`), `strcasecmp()` (sin distinguir mayúsculas), `strncmp()` (primeros *N* caracteres) y `strnatcmp()` (orden natural: `'Episodio 2'` antes que `'Episodio 10'`).
- **Búsqueda (PHP 8.x):** además de `strpos()` / `strrpos()` (posición primera/última) y `strstr()` / `stristr()` (subcadena desde la coincidencia), en **PHP 8.6** preferimos las funciones booleanas nativas **`str_contains()`**, **`str_starts_with()`** y **`str_ends_with()`**.
- **Comprobación de caracteres (`ctype_*`):** `ctype_alpha()` (solo letras), `ctype_alnum()` (alfanuméricos), `ctype_digit()` (dígitos), `ctype_punct()` (puntuación) y `ctype_space()` (espacios/tabuladores).

```php title="Comparación natural y búsqueda moderna en PHP 8.6"
<?php
var_dump(strcmp('Ep2', 'Ep10'));    // > 0 ('2' > '1' lexicográficamente)
var_dump(strnatcmp('Ep2', 'Ep10')); // < 0 (orden natural: 2 < 10)

$ruta = '/api/v1/movie/42';
if (str_starts_with($ruta, '/api/') && str_contains($ruta, 'movie')) {
    echo 'Endpoint de películas en la API REST';
}

$anioInput = '2024';
var_dump(ctype_digit($anioInput)); // true
```

#### Subcadenas, división y escape HTML/URL

- **`explode($sep, $s)`** / **`implode($sep, $array)`** (alias `join`): dividen una cadena en array o unen un array en cadena. En *ProyectoNetflix*, `Auxiliar::isApiRequest()` usa `explode('/', $_SERVER['REQUEST_URI'])` para comprobar si la URL contiene el segmento `'api'`.
- **`str_split($s, $n)`** / **`chunk_split($s, $n)`**: trocean una cadena cada *N* caracteres.
- **`strtok()`** / **`sscanf()`**: extracción por tokens o patrón formateado.
- **`substr_count($s, $sub)`** y **`substr_replace($s, $rep, $pos, $len)`**: cuentan o sustituyen subcadenas por posición.
- **Seguridad HTML y URLs:**
  - **`htmlspecialchars($s, ENT_QUOTES, 'UTF-8')`**: escapa `&`, `"`, `'`, `<`, `>` para prevenir ataques **XSS** al imprimir datos de usuario.
  - **`htmlentities($s)`**: convierte todos los caracteres aplicables a entidades HTML.
  - **`strip_tags($s)`**: elimina etiquetas HTML y PHP.
  - **`nl2br($s)`**: transforma saltos de línea (`\n`) en `<br>`.
  - **`rawurlencode($s)`** / **`rawurldecode($s)`**: codifica/decodifica segmentos de URL según RFC 3986.

```php title="explode, implode y escape seguro de sinopsis"
<?php
// Igual que Auxiliar::isApiRequest() en ProyectoNetflix
$uri = '/api/user/12';
$segmentos = explode('/', trim($uri, '/')); // ['api', 'user', '12']
$esApi = in_array('api', $segmentos, true);

// Mostrar sinopsis de usuario evitando inyección HTML (XSS)
$sinopsisUsuario = "Gran película\n<script>alert('XSS')</script>";
echo nl2br(htmlspecialchars($sinopsisUsuario, ENT_QUOTES, 'UTF-8'));
```

### Fechas y hora

En PHP moderno trabajamos preferiblemente con la clase **`DateTimeImmutable`** (que evita mutaciones accidentales) o con su interfaz procedimental equivalente (`date_create()`, `date_create_from_format()`, `date_format()`, `date_add()`, `date_diff()`):

```php title="Manejo de fechas de estreno y edad de suscriptores"
<?php
// Creación directa (formato ISO YYYY-MM-DD)
$estreno = new DateTimeImmutable('2024-03-01');
echo 'Fecha de estreno: ' . $estreno->format('d/m/Y') . '<br>';

// Creación desde un formato personalizado
$fechaAlta = DateTimeImmutable::createFromFormat('d/m/Y', '15/09/2026');

// Sumar 30 días de prueba gratuita (sin modificar $fechaAlta)
$finPrueba = $fechaAlta->modify('+30 days');
echo 'Fin de periodo de prueba: ' . $finPrueba->format('d/m/Y') . '<br>';

// Diferencia exacta entre dos fechas (ej. edad de un usuario)
$nacimiento = new DateTimeImmutable('2004-05-12');
$hoy = new DateTimeImmutable('today');
$edad = $nacimiento->diff($hoy);
echo "Edad del usuario: {$edad->y} años, {$edad->m} meses y {$edad->d} días.";
```

Otras funciones tradicionales útiles son `time()` (marca UNIX actual), `getdate()` (array asociativo con la fecha actual) y `gettimeofday()`.

- :lucide-book-open: [Manual de funciones de fecha y hora en PHP](https://www.php.net/manual/es/ref.datetime.php)

### Matemáticas

PHP ofrece constantes (`M_PI`, `M_E`, `M_LN2`, `PHP_INT_MAX`, `PHP_FLOAT_MAX`) y funciones de cálculo (`pow`, `sqrt`, `log`, `max`, `min`, `decbin`, `bindec`, `dechex`, `base_convert`, `sin`, `cos`, `tan`, `deg2rad`, `rad2deg`). Para números aleatorios en **PHP 8.6** usa **`random_int($min, $max)`** (criptográficamente seguro) en lugar de `rand()` o `mt_rand()` cuando generes contraseñas o tokens.

En aplicaciones web las funciones matemáticas más cotidianas son el formateo y el redondeo:

```php title="Formateo de precios y redondeo"
<?php
$facturacion = 12345.678;
echo number_format($facturacion, 2, ',', '.') . ' €<br>'; // 12.345,68 €

$nota = 7.7;
echo floor($nota) . ' / ' . ceil($nota) . ' / ' . round($nota) . '<br>'; // 7 / 8 / 8
echo abs(-15); // 15
```

- :lucide-book-open: [Manual de funciones matemáticas en PHP](https://www.php.net/manual/es/ref.math.php)

### Comprobación y conversión de tipos de datos

- **Conversión:** `intval($v)`, `floatval($v)`, `strval($v)` (o *casts* `(int)`, `(float)`, `(string)`), `settype($var, 'float')`.
- **Inspección:** `gettype($v)`, `is_int($v)`, `is_float($v)`, `is_string($v)`, `is_bool($v)`, `is_array($v)`, `is_object($v)`, `is_numeric($v)`.

```php title="Inspección y conversión de tipos"
<?php
$duracionTexto = '166';
var_dump(is_string($duracionTexto)); // true
var_dump(is_numeric($duracionTexto)); // true

$duracion = intval($duracionTexto); // 166 (int)
var_dump(gettype($duracion));       // "integer"
```

---

## Trabajando con formularios

Los formularios HTML son el canal principal de entrada de datos desde el navegador hacia PHP. Se configuran mediante los atributos **`action`** (ruta del servidor que procesará la petición) y **`method`** (`get` o `post`).

| Característica | `method="get"` (`$_GET`) | `method="post"` (`$_POST`) |
| --- | --- | --- |
| Dónde viajan los datos | En la **URL** (*query string*: `?genero=scifi&anio=2024`) | En el **cuerpo (body)** de la petición HTTP |
| Visibilidad / Marcadores | Visible en la barra de direcciones; se puede compartir o guardar en favoritos | No aparece en la URL (ojo: **no cifra**, requiere HTTPS en producción) |
| Límite de tamaño | Limitado por la longitud máxima de URL (~2 KB–8 KB) | Configurable en `php.ini` (`post_max_size`), soporta megabytes |
| Subida de ficheros | No permitida | **Sí**, añadiendo `enctype="multipart/form-data"` (`$_FILES`) |
| Uso recomendado | Búsquedas, filtros, paginación (consultas idempotentes) | Login, registro, altas/ediciones, borrados y archivos |

### Separación entre vista HTML y procesamiento PHP

Siempre que sea posible separamos el formulario (vista) del script o controlador que lo procesa, igual que en *ProyectoNetflix* (`frontend/login.html` → `POST /signin` → `UserController::signin()`, o `admin.users.create.php` → `POST /user` → `UserController::store()`):

```html title="Vista de búsqueda (GET)"
<form action="/buscar" method="get">
    <p>
        <label for="txt_genero">Género:</label>
        <input type="text" name="genero" id="txt_genero" placeholder="Ciencia Ficción">
    </p>
    <p>
        <label for="num_anio">Año mínimo:</label>
        <input type="number" name="anio" id="num_anio" value="2020">
    </p>
    <p><button type="submit">Filtrar catálogo</button></p>
</form>
```

```php title="Procesamiento seguro de parámetros GET"
<?php
$genero = trim($_GET['genero'] ?? '');
$anio   = (int) ($_GET['anio'] ?? 0);

// Escapamos siempre al imprimir datos provenientes del usuario
$generoSeguro = htmlspecialchars($genero, ENT_QUOTES, 'UTF-8');
echo "<p>Mostrando películas de <strong>$generoSeguro</strong> desde el año <strong>$anio</strong>.</p>";
```

Cuando un formulario incluye casillas múltiples (por ejemplo, elegir varios géneros o formatos 4K/Dolby en `admin.movie.add.php`), añadimos **`[]`** al atributo `name` para que PHP los reciba directamente como un array:

```html title="Campos múltiples como array en $_POST"
<label><input type="checkbox" name="formatos[]" value="4K"> 4K UHD</label>
<label><input type="checkbox" name="formatos[]" value="HDR"> HDR10</label>
<label><input type="checkbox" name="formatos[]" value="Dolby"> Dolby Atmos</label>
```

```php title="Recepción de campos múltiples"
<?php
$formatos = $_POST['formatos'] ?? [];
foreach ($formatos as $formato) {
    echo htmlspecialchars($formato, ENT_QUOTES, 'UTF-8') . '<br>';
}
```

<iframe class="anatomy-embed" src="../../assets/ud03/formularios-subida.html" title="Figura 14: Ciclo de formularios HTTP GET, POST y subida $_FILES" loading="lazy"></iframe>

---

## Gestión de ficheros con PHP

Al ejecutarse en el servidor, PHP puede crear directorios, leer y escribir ficheros, consultar sus metadatos, servir descargas y almacenar los archivos que los usuarios suben mediante formularios. En *ProyectoNetflix* esta lógica se centraliza en `src/functions/file-management.php`.

### Creación y listado de directorios

- **`mkdir(string $directory, int $permissions = 0777, bool $recursive = false): bool`**: crea una carpeta (con `$recursive = true` crea también carpetas intermedias).
- **`scandir(string $directory, int $sorting_order = SCANDIR_SORT_ASCENDING): array|false`**: devuelve un array con los nombres de los archivos y subdirectorios contenidos.
- **`getcwd()`** y **`chdir($ruta)`**: consultan o cambian el directorio de trabajo actual.

```php title="Creación y listado de carpeta de carátulas"
<?php
$carpeta = './uploads/posters/';

if (!is_dir($carpeta)) {
    mkdir($carpeta, 0755, true);
}

echo 'Directorio actual: ' . getcwd() . '<br>';
$ficheros = scandir($carpeta, SCANDIR_SORT_ASCENDING);

foreach ($ficheros as $fichero) {
    if ($fichero !== '.' && $fichero !== '..') {
        echo htmlspecialchars($fichero, ENT_QUOTES, 'UTF-8') . '<br>';
    }
}
```

### Creación, escritura y lectura de ficheros

La función **`fopen(string $filename, string $mode)`** abre un flujo hacia un fichero y devuelve un recurso (o `false` si falla). Los modos de apertura disponibles son:

| Modo | Descripción |
| --- | --- |
| `'r'` | Solo lectura; puntero al inicio del fichero. Falla si no existe. |
| `'r+'` | Lectura y escritura; puntero al inicio del fichero. Falla si no existe. |
| `'w'` | Solo escritura; puntero al inicio y **trunca el fichero a 0 bytes**. Lo crea si no existe. |
| `'w+'` | Lectura y escritura; trunca a 0 bytes y lo crea si no existe. |
| `'a'` | Solo escritura (*append*); puntero al **final**. Lo crea si no existe. |
| `'a+'` | Lectura y escritura (*append*); las escrituras siempre se añaden al final. |
| `'x'` | Creación exclusiva solo escritura; falla (`false` + `E_WARNING`) si el fichero ya existe. |
| `'x+'` | Creación exclusiva lectura y escritura; igual que `'x'`. |
| `'c'` | Solo escritura; crea si no existe y **no trunca** si ya existe (útil con bloqueos `flock()`). |
| `'c+'` | Lectura y escritura; igual que `'c'`. |
| `'e'` | Bandera POSIX `close-on-exec` sobre el descriptor abierto. |

```php title="Escritura mediante flujos (fopen / fwrite / fflush / fclose)"
<?php
$archivo = fopen('logs/accesos.log', 'a+');

if ($archivo === false) {
    echo 'Error al abrir el fichero de registro.';
} else {
    fwrite($archivo, date('Y-m-d H:i:s') . " - Login correcto\n");
    fflush($archivo); // Fuerza el volcado del buffer a disco
    fclose($archivo); // Libera siempre el recurso
}
```

Para operaciones rápidas de lectura o escritura completa sin gestionar flujos manualmente, PHP ofrece **`file_get_contents()`** y **`file_put_contents()`**:

```php title="Atajos file_get_contents y file_put_contents"
<?php
$linea = date('Y-m-d H:i:s') . " - Alta de película\n";
file_put_contents('logs/accesos.log', $linea, FILE_APPEND | LOCK_EX);

$contenido = file_get_contents('logs/accesos.log');
echo '<pre>' . htmlspecialchars($contenido, ENT_QUOTES, 'UTF-8') . '</pre>';
```

### Existencia, información y operaciones sobre ficheros

- **Existencia y tipo:** `file_exists($ruta)`, `is_file($ruta)`, `is_dir($ruta)`, `is_link($ruta)`, `is_readable($ruta)`, `is_writable($ruta)`, `is_executable($ruta)`.
- **Metadatos:** `filesize($ruta)` (bytes), `filetype($ruta)` (`file`, `dir`, `link`...), `filemtime($ruta)` (UNIX timestamp de última modificación), `fileperms($ruta)`, `stat($ruta)` y `fstat($recurso)`.
- **Gestión:** `copy($origen, $destino)` (sobrescribe si existe), `rename($origen, $destino)` (sirve tanto para **renombrar** como para **mover** archivos o carpetas) y `unlink($ruta)` (elimina un archivo).

```php title="Comprobación, copia, renombrado y borrado"
<?php
if (file_exists('uploads/tmp_poster.jpg') && is_file('uploads/tmp_poster.jpg')) {
    echo 'Tamaño: ' . filesize('uploads/tmp_poster.jpg') . ' bytes<br>';
    copy('uploads/tmp_poster.jpg', 'uploads/backup_poster.jpg');
    rename('uploads/tmp_poster.jpg', 'uploads/dune.jpg');
    unlink('uploads/backup_poster.jpg');
}
```

### Envío de archivos para descarga (`readfile`)

Podemos servir un fichero almacenado fuera de la carpeta pública forzando el diálogo de descarga en el navegador con cabeceras HTTP y **`readfile()`**:

```php title="Descarga controlada de un documento PDF"
<?php
$archivo = 'facturas/suscripcion-2026.pdf';

if (is_file($archivo) && is_readable($archivo)) {
    header('Content-Type: application/pdf');
    header('Content-Disposition: attachment; filename="' . basename($archivo) . '"');
    header('Content-Length: ' . filesize($archivo));
    readfile($archivo);
    exit;
}
```

### Subida de archivos desde un formulario (`$_FILES`)

Para subir ficheros (como las carátulas de `admin.movie.add.php` en *ProyectoNetflix*) el formulario HTML debe cumplir tres requisitos: usar **`method="post"`**, incluir **`enctype="multipart/form-data"`** y contener al menos un **`<input type="file">`**.

```html title="Formulario de subida de carátula"
<form action="/movie" method="post" enctype="multipart/form-data">
    <label for="titulo">Título de la película:</label>
    <input name="titulo" id="titulo" type="text" required>

    <label for="caratula">Carátula (JPG o PNG):</label>
    <input name="caratula" id="caratula" type="file" accept="image/jpeg,image/png" required>

    <button type="submit">Guardar película</button>
</form>
```

Antes de aceptar archivos de cierto tamaño conviene revisar las directivas de subida en **`php.ini`**:

| Directiva `php.ini` | Propósito |
| --- | --- |
| `file_uploads` | Debe estar en `On` para permitir subidas de ficheros. |
| `upload_max_filesize` | Tamaño máximo permitido para un único fichero (por defecto `2M`). |
| `post_max_size` | Tamaño máximo total del cuerpo `POST` (debe ser mayor o igual que `upload_max_filesize`). |
| `upload_tmp_dir` | Directorio temporal donde PHP almacena el fichero durante la petición. |
| `max_file_uploads` | Número máximo de ficheros simultáneos en una misma petición (por defecto `20`). |
| `max_input_time` | Segundos máximos que PHP dedica a analizar los datos de entrada. |
| `memory_limit` | Memoria RAM máxima por ejecución de script. |
| `max_execution_time` | Segundos máximos de ejecución de un script PHP. |

En el servidor, PHP deposita los metadatos de cada fichero subido en el array bidimensional **`$_FILES`**:

- **`$_FILES['caratula']['tmp_name']`**: ruta temporal en el servidor donde se guarda el archivo durante la petición.
- **`$_FILES['caratula']['name']`**: nombre original del archivo en el equipo del usuario.
- **`$_FILES['caratula']['size']`**: tamaño en bytes.
- **`$_FILES['caratula']['type']`**: tipo MIME declarado por el navegador *(no fiable por sí solo; en producción valida también con `finfo_file`)*.
- **`$_FILES['caratula']['error']`**: código de error (`0` equivale a la constante **`UPLOAD_ERR_OK`**).

Para guardar el archivo de forma definitiva (antes de que PHP borre automáticamente el temporal al finalizar el script) utilizamos **`move_uploaded_file(string $from, string $to): bool`**:

```php title="Procesamiento seguro de subida (inspirado en src/functions/file-management.php)"
<?php
declare(strict_types=1);

$archivo = $_FILES['caratula'] ?? null;

if ($archivo === null || $archivo['error'] !== UPLOAD_ERR_OK) {
    echo 'Error al subir la carátula (código: ' . ($archivo['error'] ?? 'sin archivo') . ').';
    exit;
}

// 1. Validar extensión permitida
$extension = strtolower(pathinfo($archivo['name'], PATHINFO_EXTENSION));
$permitidas = ['jpg', 'jpeg', 'png', 'webp'];

if (!in_array($extension, $permitidas, true)) {
    echo 'Formato no permitido. Usa JPG, PNG o WebP.';
    exit;
}

// 2. Generar un nombre seguro y asegurar la carpeta destino
$directorioDestino = './uploads/posters/';
if (!is_dir($directorioDestino)) {
    mkdir($directorioDestino, 0755, true);
}

$nombreSeguro = uniqid('poster_', true) . '.' . $extension;
$rutaFinal = $directorioDestino . $nombreSeguro;

// 3. Mover el fichero desde /tmp/ a su ubicación definitiva
if (move_uploaded_file($archivo['tmp_name'], $rutaFinal)) {
    echo 'Carátula almacenada correctamente en ' . htmlspecialchars($rutaFinal, ENT_QUOTES, 'UTF-8');
} else {
    echo 'No se pudo mover el fichero al destino final.';
}
```

---

## Actividades

El boletín completo de la unidad está disponible en una página consolidada con todos los enunciados adaptados al proyecto de clase:

- :lucide-clipboard-list: [Boletín completo de ejercicios UD3](../../ejercicios/ud03.md)

| # | Actividad | Criterios de evaluación | Prioridad |
| --- | --- | --- | --- |
| 1 | [Uso de arrays en PHP](../../ejercicios/ud03.md#uso-de-arrays-en-php) | `CE3c` | ⭐ Recomendada |
| 2 | [Uso de funciones en PHP](../../ejercicios/ud03.md#uso-de-funciones-en-php) | `CE3d` | ⭐ Recomendada |
| 3 | [Operaciones condicionales en PHP](../../ejercicios/ud03.md#operaciones-condicionales-en-php) | `CE3a` | Práctica |
| 4 | [Verificador de Edad](../../ejercicios/ud03.md#verificador-de-edad) | `CE3a`, `CE3e`, `CE3f`, `CE3g` | Práctica |
| 5 | [Uso de bucles en PHP](../../ejercicios/ud03.md#uso-de-bucles-en-php) | `CE3b` | Práctica |
| 6 | [Tabla de Multiplicar](../../ejercicios/ud03.md#tabla-de-multiplicar) | `CE3b`, `CE3g` | Práctica |
| 7 | [Suma de Notas](../../ejercicios/ud03.md#suma-de-notas) | `CE3b`, `CE3c`, `CE3g` | Práctica |
| 8 | [Listado de Alumnos](../../ejercicios/ud03.md#listado-de-alumnos) | `CE3c`, `CE3d`, `CE3g` | Práctica |
| 9 | [Buscador de Frutas](../../ejercicios/ud03.md#buscador-de-frutas) | `CE3a`, `CE3c`, `CE3e`, `CE3f`, `CE3g` | Práctica |
| 10 | [Funciones predefinidas en PHP](../../ejercicios/ud03.md#funciones-predefinidas-en-php) | `CE3d` | Práctica |
| 11 | [Funciones de fecha y hora en PHP](../../ejercicios/ud03.md#funciones-de-fecha-y-hora-en-php) | `CE3d` | Práctica |
| 12 | [Conversor de Moneda](../../ejercicios/ud03.md#conversor-de-moneda) | `CE3d`, `CE3e`, `CE3f`, `CE3g` | Práctica |
| 13 | [Calculadora Básica](../../ejercicios/ud03.md#calculadora-basica) | `CE3a`, `CE3d`, `CE3e`, `CE3f`, `CE3g` | Práctica |
| 14 | [Toma de datos en PHP](../../ejercicios/ud03.md#toma-de-datos-en-php) | `CE3e`, `CE3f` | Práctica |
| 15 | [Uso de formularios en PHP](../../ejercicios/ud03.md#uso-de-formularios-en-php) | `CE3e`, `CE3f` | Práctica |
| 16 | [Lista de la Compra](../../ejercicios/ud03.md#lista-de-la-compra) | `CE3b`, `CE3c`, `CE3e`, `CE3f`, `CE3g` | Práctica |
| 17 | [Sistema de Votación Simple](../../ejercicios/ud03.md#sistema-de-votacion-simple) | `CE3a`, `CE3b`, `CE3c`, `CE3e`, `CE3f`, `CE3g` | Práctica |

---

## Vídeos

- :lucide-youtube: [Vídeo de apoyo 1 · Estructuras, arrays y funciones en PHP](https://youtu.be/slt8r2_0U6s)
- :lucide-youtube: [Vídeo de apoyo 2 · Formularios y gestión de ficheros en PHP](https://youtu.be/YSgffTFCGQI)

---

## Referencias

- [Manual oficial de PHP en español](https://www.php.net/manual/es/index.php)
- [PHP - La manera correcta (*PHP: The Right Way*)](https://phpdevenezuela.github.io/php-the-right-way/)
- [Apuntes de PHP](https://www.mclibre.org/consultar/php/) de Bartolomé Sintes, profesor del IES Abastos de Valencia
- [Guía de Estilo PSR](https://www.php-fig.org/psr/psr-12/) (PHP-FIG)
- [PHP en 2020](https://www.jesusamieiro.com/wp-content/uploads/2020/10/20201024-hacktoberday-PHP-en-2020.pdf), por Jesús Amieiro
- [Apuntes de Desarrollo Web en Entorno Servidor](https://aitor-medrano.github.io/dwes2122/02php.html#php) de Aitor Medrano
