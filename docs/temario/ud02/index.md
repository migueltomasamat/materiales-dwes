---
hide:
  - navigation
---

# UD2. Introducción a la programación web

- **Resultado de aprendizaje asociado:** [RA2. Escribe sentencias ejecutables por un servidor web reconociendo y aplicando procedimientos de integración del código en lenguajes de marcas](../../guia/resultados-aprendizaje/ra2.md) *(10 % del módulo)*
- **Temas clave:** `php` · `variables` · `constantes` · `operadores` · `alcance` · `plantillas` · `php.ini` · `mod_rewrite`
- **Proyecto de referencia en clase:** [ProyectoNetflix26-27 (rama `mejoras`)](https://github.com/migueltomasamat/ProyectoNetflix26-27/tree/mejoras)
- **Práctica relacionada:** [Boletín de ejercicios UD2](../../ejercicios/ud02.md)

!!! tip "Ejemplos conectados con el proyecto de clase"
    Todos los fragmentos de código de esta unidad están adaptados al proyecto [**ProyectoNetflix26-27**](https://github.com/migueltomasamat/ProyectoNetflix26-27/tree/mejoras) que desarrollamos en clase (catálogo de películas y videojuegos, usuarios, vistas *frontend*/*backend* con plantillas y *front controller* en `src/index.php`).

---

## PHP

- Acrónimo recursivo de *PHP: Hypertext Preprocessor* (originalmente *Personal Home Page*).
- Lenguaje de propósito general cuyo principal fuerte es el desarrollo web en entorno servidor.
- Sintaxis inspirada en C y Java.
- El código se ejecuta en el servidor (en **Apache** mediante `mod_php` o en **Nginx** mediante **PHP-FPM**).
- El navegador cliente recibe únicamente el HTML (o JSON) generado tras interpretar el código en el servidor, nunca el código fuente PHP.
- Los archivos se guardan con extensión `.php`.

Actualmente trabajamos con **PHP 8.6** (lanzada en noviembre de 2026), la última versión de la rama 8 con mejoras en tipado, rendimiento y herramientas modernas. Su documentación oficial está traducida al español:

- :lucide-book-open: [Manual oficial de PHP en español](https://www.php.net/manual/es/)

### Código embebido

Los bloques de código PHP se escriben entre las etiquetas **`<?php`** y **`?>`**, y cada sentencia finaliza con punto y coma (**`;`**). De este modo podemos mezclar marcas HTML con lógica ejecutada en el servidor, por ejemplo para renderizar la cabecera de una ficha en nuestra plataforma:

```php title="src/ejemplos/hola.php"
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Proyecto Netflix · PHP</title>
</head>
<body>
    <!-- Texto estático en HTML -->
    <h1>Catálogo de streaming</h1>
    <!-- Texto generado dinámicamente en el servidor con PHP -->
    <p><?php echo "Bienvenido a Proyecto Netflix ejecutado con PHP " . PHP_VERSION; ?></p>
</body>
</html>
```

!!! info "Archivos de PHP puro: solo etiqueta de apertura"
    Cuando un archivo contiene **únicamente código PHP y nada de HTML** —como ocurre en `src/index.php`, `src/functions/file-management.php` o las clases `Pelicula.php` y `User.php` de nuestro proyecto—, **no debemos escribir la etiqueta de cierre `?>`**. Así evitamos enviar espacios o saltos de línea accidentales que provocarían errores al modificar cabeceras HTTP (como `header('Location: /login')`).

### Generando contenido

Existen tres formas principales de imprimir salida desde PHP:

- **`echo`** `expresion;`: la más habitual dentro de un bloque de instrucciones PHP (no devuelve valor y acepta múltiples expresiones separadas por coma).
- **`<?= expresion ?>`**: etiqueta corta equivalente a `<?php echo expresion; ?>`, ideal para insertar una variable o expresión directamente dentro de HTML.
- **`print(expresion);`**: similar a `echo`, pero devuelve siempre `1` (puede usarse dentro de expresiones).

En nuestro proyecto emplearemos `echo` dentro de bloques PHP y `<?=` dentro de las vistas HTML, tal como hacemos en `src/app/Views/backend/new_template/backend.head.php` para mostrar el título de cada sección:

```php title="src/app/Views/backend/cabecera_ejemplo.php"
<?php
$title = "Admin Películas";
$pelicula = "Interstellar";
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <!-- Etiqueta corta <?= con operador de fusión de nulos ?? -->
    <title><?= $title ?? 'Netflix Backend' ?></title>
</head>
<body>
    <h1><?= $title ?></h1>
    <p><?php echo "Película destacada: $pelicula"; ?></p>
    <p><?php print("Catálogo actualizado en el servidor."); ?></p>
</body>
</html>
```

!!! note "Comillas dobles frente a comillas simples"
    Como vimos en `src/ejemplos/ejemplo1.php`, las **comillas dobles** (`"..."`) evalúan las variables que contienen, mientras que las **comillas simples** (`'...'`) muestran el texto de forma literal:

    ```php
    <?php
    $usuario = "Carlos";
    echo "Bienvenido, $usuario"; // Muestra: Bienvenido, Carlos
    echo 'Bienvenido, $usuario'; // Muestra: Bienvenido, $usuario
    ```

### Comentarios

Podemos documentar nuestro código con comentarios de una línea (`//` o `#`) o de bloque (`/* ... */`):

```php
<?php
// Ruta de administración de películas (src/index.php)

/*
 * Este bloque prepara los datos de una película
 * antes de enviarla a la vista del panel de administración.
 */
$titulo = "Dune: Parte Dos";
```

### Errores

Si el código contiene un fallo de ejecución (por ejemplo, llamar a una función mal escrita o inexistente), PHP lanza un *Fatal Error* acompañado de la traza de pila (*stack trace*) indicando archivo y línea exacta dentro del contenedor:

```text
Fatal error: Uncaught Error: Call to undefined function plint() in /var/www/html/ejemplos/ejemplo1.php:18
Stack trace:
#0 {main}
  thrown in /var/www/html/ejemplos/ejemplo1.php on line 18
```

Desde PHP 7/8 la mayoría de errores fatales se lanzan como objetos `Error` (jerarquía `Throwable`), por lo que pueden capturarse con `try / catch`, del mismo modo que `src/index.php` captura rutas inexistentes con `catch (HttpRouteNotFoundException $e)`.

### Variables

Las variables en PHP siguen estas reglas básicas:

- **No requieren declaración previa**, pero conviene inicializarlas siempre para evitar advertencias (*Warning: Undefined variable*).
- Comienzan siempre por el símbolo **`$`** seguido de una letra (recomendado en minúscula y estilo *camelCase*) o guion bajo `_`; a partir del segundo carácter pueden incluir números.
- Distinguen mayúsculas y minúsculas (*case sensitive*): `$pelicula` y `$Pelicula` son variables distintas.
- El **tipado es dinámico**: la variable adopta el tipo del valor asignado en tiempo de ejecución (aunque en funciones y clases de PHP 8 declararemos los tipos explícitamente).

```php title="Variables de ejemplo del dominio ProyectoNetflix"
<?php
$nombreUsuario = "Carlos Martínez";     // string
$emailUsuario = "carlos@email.com";     // string
$tituloPelicula = "Interstellar";       // string
$duracionMinutos = 169;                 // int
$puntuacionMedia = 8.7;                 // float
$suscripcionActiva = true;              // bool
$sinopsis = null;                       // null

// Mostrar una variable no inicializada genera un Warning en PHP 8
echo $variableSinDefinir;
```

### Tipos de variables

Aunque las variables no exijan declarar su tipo, PHP distingue internamente los siguientes tipos de datos:

| Categoría | Tipos | Ejemplo en el proyecto |
| :--- | :--- | :--- |
| **Escalares** | `bool`, `int`, `float`, `string` | `$activa = true;`, `$length = 169;`, `$precio = 12.99;`, `$name = "Carlos";` |
| **Compuestos** | `array`, `object`, `callable`, `iterable` | `$generos = ["Drama", "Sci-Fi"];`, `$peli = new Pelicula();` |
| **Especiales** | `null`, `resource` | `$sinopsis = null;` · [Documentación sobre `null`](https://www.php.net/manual/es/language.types.null.php) |

### Constantes

Las **constantes** almacenan valores fijos que no cambian durante la ejecución del programa. Por convención se escriben siempre en **`MAYÚSCULAS_CON_GUION_BAJO`** y **no llevan el símbolo `$`** al usarlas.

Existen dos formas de definirlas:

- `const NOMBRE = valor;` *(evaluada en compilación; la más recomendada en código moderno y dentro de clases)*
- `define("NOMBRE", valor);` *(evaluada en tiempo de ejecución; útil si el valor depende de una expresión dinámica)*

En `ProyectoNetflix26-27` ya utilizamos constantes reales en `src/ejemplos/funciones.php` y `src/functions/file-management.php`:

```php title="Constantes reales del proyecto"
<?php
// De src/ejemplos/funciones.php
const DEFAULT_PASSWORD_LENGTH = 16;

// De src/functions/file-management.php
const FILES_DIRECTORY = "./files";

// Constantes de negocio de la plataforma
define("MAX_PERFILES", 5);
const PRECIO_PLAN_ESTANDAR = 12.99;
const IVA = 0.21;

echo "Longitud por defecto: ", DEFAULT_PASSWORD_LENGTH, " caracteres<br>";
echo "Directorio de carátulas: ", FILES_DIRECTORY, "<br>";
echo "Máximo de perfiles por cuenta: ", MAX_PERFILES;
```

Además, PHP proporciona **constantes mágicas** predefinidas cuyo valor depende del lugar donde se utilicen (como `__DIR__`, que usamos en `src/index.php` para localizar el archivo `.env` del proyecto):

```php title="Uso de __DIR__ en src/index.php"
<?php
// __DIR__ devuelve la ruta absoluta del directorio donde está este archivo
$dotenv = Dotenv\Dotenv::createImmutable(__DIR__);
$dotenv->load();
```

- :lucide-book-open: [Constantes predefinidas y constantes mágicas en el manual de PHP](https://www.php.net/manual/es/language.constants.predefined.php)

---

## Operadores

### Aritméticos y de cadenas

| Operador | Nombre | Ejemplo | Resultado |
| :---: | :--- | :--- | :--- |
| `+` | Suma | `$totalMinutos = 120 + 49;` | `169` |
| `-` | Resta | `$restantes = 169 - 45;` | `124` |
| `*` | Multiplicación | `$precioConIva = 12.99 * 1.21;` | `15.7179` |
| `/` | División | `$horas = 169 / 60;` | `2.8166...` |
| `%` | Módulo (resto) | `$restoMin = 169 % 60;` | `49` |
| `**` | Potencia | `$resolucion = 2 ** 10;` | `1024` |

Para **concatenar cadenas** se utiliza el operador punto (`.`):

```php
<?php
$pelicula = "Interstellar";
$duracion = 169;
$horas = intdiv($duracion, 60);
$minutos = $duracion % 60;

// Concatenación con punto (.)
echo "Película: " . $pelicula . " (" . $horas . "h " . $minutos . "min)<br>";

// Interpolación directa con comillas dobles (más legible)
echo "Película: $pelicula ({$horas}h {$minutos}min)<br>";
```

!!! warning "Sintaxis moderna de llaves en PHP 8"
    Cuando necesites pegar texto directamente detrás de una variable dentro de comillas dobles, rodea la variable con **`{$variable}`** (por ejemplo, `"{$genero}s"`). La sintaxis antigua `"${genero}s"` está **deprecada desde PHP 8.2** y no debe utilizarse.

### Comparación

| Operador | Significado | Ejemplo | Resultado |
| :---: | :--- | :--- | :--- |
| `==` | Igual en valor *(con conversión automática)* | `169 == "169"` | `true` |
| `===` | **Idéntico** *(mismo valor y mismo tipo)* | `169 === "169"` | `false` |
| `!=` o `<>` | Distinto en valor | `$plan != "gratis"` | `true` |
| `!==` | **No idéntico** *(distinto valor o distinto tipo)* | `$tipo !== 1` | `true` |
| `<` / `<=` | Menor / menor o igual | `$duracion <= 180` | `true` |
| `>` / `>=` | Mayor / mayor o igual | `$edad >= 18` | `true` |
| `<=>` | *Spaceship* (devuelve `-1`, `0` o `1`) | `169 <=> 120` | `1` |
| `??` | Fusión de nulos (*null coalescing*) | `$title ?? 'Netflix Backend'` | Valor de `$title` o `'Netflix Backend'` si es `null`/no existe |

!!! tip "Usa siempre `===` y `!==`"
    En `ProyectoNetflix26-27` (por ejemplo en `src/ejemplos/funciones.php`: `if ($tipo_elemento === 1 && $letras === true)`) usamos **comparación estricta (`===` y `!==`)** para evitar conversiones implícitas inesperadas de PHP (como `0 == "admin"`). El operador `??` es también muy habitual en `User.php` (`$userData['phone'] ?? ''`) y en las vistas (`<?= $title ?? 'Netflix Backend' ?>`).

### Lógicos

| Operador | Significado | Ejemplo en el proyecto |
| :---: | :--- | :--- |
| `&&` | **Y lógico** (*AND*, mayor prioridad) | `$usuarioLogueado && $edad >= 18` |
| `||` | **O lógico** (*OR*, mayor prioridad) | `$esAdmin || $esEditor` |
| `!` | **Negación** (*NOT*) | `!isset($_SESSION['user'])` *(filtro `auth` de `src/index.php`)* |
| `and` / `or` | Equivalentes a `&&` / `||` con menor prioridad que `=` | Evitar junto a asignaciones; preferir `&&` y `||` |
| `xor` | **O exclusivo** *(true solo si uno de los dos es true)* | `$usaTarjeta xor $usaPaypal` |

### Asignación

| Operador | Equivalente | Ejemplo en el proyecto |
| :---: | :--- | :--- |
| `=` | Asignación simple | `$title = "Admin Películas";` |
| `+=` / `-=` | Suma / resta y asigna | `$minutosVistos += 45;` |
| `*=` / `/=` | Multiplica / divide y asigna | `$precio *= 1.21;` |
| `.=` | **Concatena texto y asigna** | `$generatedPass .= 'a';` *(como en `create_pass()`)* |
| `??=` | Asigna solo si la variable es `null` o no existe | `$title ??= "Netflix";` |

### Prioridad de los operadores

Al combinar varios operadores en una misma expresión conviene recordar el orden de evaluación (de mayor a menor prioridad):

1. Paréntesis `()`
2. Negación `!` e incremento/decremento `++`, `--`
3. Potencia `**`, multiplicación `*`, división `/` y módulo `%`
4. Suma `+`, resta `-` y concatenación `.`
5. Comparación (`<`, `<=`, `>`, `>=`, `==`, `===`, `!=`, `!==`)
6. Lógicos (`&&`, luego `||`)
7. Fusión de nulos `??` y ternario `?:`
8. Asignación (`=`, `+=`, `.=`, `??=`)

En caso de duda, utiliza siempre paréntesis para dejar clara la intención. Consulta la tabla completa en:

- :lucide-book-open: [Precedencia de operadores en PHP](https://www.php.net/manual/es/language.operators.precedence.php)

---

## Alcance de las variables

El **alcance (*scope*)** determina desde qué zonas del código puede accederse a una variable:

- **Alcance global:** variables declaradas fuera de cualquier función. A diferencia de otros lenguajes, en PHP **no son visibles automáticamente dentro de una función**.
- **Alcance local (de función):** los parámetros y variables declaradas dentro de una función solo existen dentro de ella.

=== "Alcance local (recomendado)"

    ```php
    <?php
    function mostrarSeccion(): void
    {
        $seccion = "Series";
        echo "Dentro de la función: $seccion<br>";
    }

    $seccion = "Películas";
    echo "Antes de la función: $seccion<br>";   // Películas
    mostrarSeccion();                            // Series
    echo "Después de la función: $seccion<br>";  // Películas
    ```

=== "Alcance global (con `global`)"

    ```php
    <?php
    function cambiarSeccion(): void
    {
        global $seccion;
        $seccion = "Series";
        echo "Dentro de la función: $seccion<br>";
    }

    $seccion = "Películas";
    echo "Antes de llamar: $seccion<br>";   // Películas
    cambiarSeccion();                        // Series
    echo "Después de llamar: $seccion<br>"; // Series (modificada)
    ```

!!! warning "Evita `global` dentro de funciones"
    Modificar variables globales desde dentro de una función dificulta depurar errores y reutilizar código. Siempre que una función necesite un dato (como `$longitud` en `create_pass(int $longitud)`), **pásalo explícitamente como parámetro** y devuelve el resultado con `return`.

---

## Tipos de datos y conversiones

Cuando los datos llegan desde un formulario HTML (`$_POST`) o por la URL (`$_GET`) —por ejemplo, la duración de una película al enviarla a `POST /movie`—, **PHP los recibe siempre como cadenas (`string`)**. Para comprobar o convertir tipos disponemos de las siguientes funciones:

- `intval()`, `floatval()`, `strval()` (o los *casts* `(int)`, `(float)`, `(string)`): devuelven el valor convertido al tipo indicado.
- `settype($var, "tipo")`: modifica el tipo de la variable original *in situ*.
- `gettype($var)`: devuelve el nombre del tipo actual (`"integer"`, `"double"`, `"string"`, `"boolean"`, `"array"`, etc.).
- `is_int()`, `is_float()`, `is_string()`, `is_bool()`, `is_array()`, `is_object()`, `is_null()`: devuelven `true` o `false`.
- `var_dump($var)`: muestra el tipo y el valor exacto (muy útil para depurar, como en `src/index.php` al inspeccionar `var_dump($_POST)`).

```php title="Comprobación y conversión de datos de formulario"
<?php
// Valor recibido desde un formulario HTML (siempre llega como string)
$duracionEntrada = "169";

var_dump(is_string($duracionEntrada)); // bool(true)
var_dump(is_int($duracionEntrada));    // bool(false)

// Conversión sin alterar la variable original
$duracionMinutos = intval($duracionEntrada);
var_dump($duracionMinutos);            // int(169)

// Conversión modificando la propia variable
settype($duracionEntrada, "int");
var_dump(is_int($duracionEntrada));    // bool(true)
echo gettype($duracionEntrada);        // integer
```

---

## Inclusión de ficheros y plantillas

### Biblioteca de funciones

Para no repetir código, agrupamos funciones auxiliares en ficheros independientes y los cargamos desde otros scripts mediante cuatro instrucciones:

| Instrucción | Si el archivo no existe | Evita recargarlo si ya se incluyó | Uso típico |
| :--- | :--- | :---: | :--- |
| `include` | Lanza *Warning* y continúa | No | Fragmentos opcionales repetibles |
| `include_once` | Lanza *Warning* y continúa | **Sí** | Vistas y parciales (`admin.index.php`) |
| `require` | Lanza **Fatal Error** y detiene | No | Partes obligatorias repetibles |
| `require_once` | Lanza **Fatal Error** y detiene | **Sí** | Dependencias críticas (`vendor/autoload.php`, librerías) |

En `ProyectoNetflix26-27`, separamos las funciones de utilidad en ficheros propios como `src/ejemplos/funciones.php` o `src/functions/file-management.php`:

=== "src/functions/catalogo.php"

    ```php
    <?php
    function formatearDuracion(int $minutos): string
    {
        $horas = intdiv($minutos, 60);
        $resto = $minutos % 60;
        return "{$horas}h {$resto}min";
    }

    function calcularPrecioConIva(float $precioBase, float $iva = 0.21): float
    {
        return round($precioBase * (1 + $iva), 2);
    }
    ```

=== "src/ficha.php"

    ```php
    <?php
    require_once __DIR__ . "/functions/catalogo.php";

    echo "Duración: " . formatearDuracion(169) . "<br>";     // 2h 49min
    echo "Suscripción: " . calcularPrecioConIva(12.99) . " €"; // 15.72 €
    ```

### Plantillas mediante `include_once`

Mediante `include_once` podemos dividir las páginas HTML en bloques reutilizables (cabecera, menú lateral, cuerpo principal y pie), exactamente como hace `ProyectoNetflix26-27` en `src/app/Views/frontend/frontend.index.php` y `src/app/Views/backend/admin.index.php`:

<iframe class="anatomy-embed" src="../../assets/ud02/include-plantillas.html" title="Animación interactiva: Ensamblaje de vistas con include_once en ProyectoNetflix" loading="lazy"></iframe>

=== "template/header.php"

    ```php
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title><?= $title ?? 'Netflix Backend' ?></title>
    </head>
    <body>
        <header>
            <nav>
                <a href="/admin">Panel</a> ·
                <a href="/admin/peliculas">Películas</a> ·
                <a href="/user">Usuarios</a>
            </nav>
        </header>
        <main>
    ```

=== "template/footer.php"

    ```html
        </main>
        <footer>
            <p>Proyecto Netflix · 2.º DAW (DWES)</p>
        </footer>
    </body>
    </html>
    ```

=== "admin.peliculas.php"

    ```php
    <?php
    $title = "Admin Películas";
    include_once __DIR__ . "/template/header.php";
    ?>
        <h1><?= $title ?></h1>
        <p>Listado de películas disponibles en el catálogo.</p>
    <?php
    include_once __DIR__ . "/template/footer.php";
    ```

---

## Configuración de PHP

La configuración del intérprete PHP se gestiona mediante el archivo **`php.ini`** (y archivos adicionales montados en `conf.d/`, como nuestro `.docker/php/php.ini` montado en `/usr/local/etc/php/conf.d/99-custom.ini`).

### Localización del fichero `php.ini`

La ruta exacta de configuración depende del sistema operativo y de la imagen Docker. Para consultarla, crea un script temporal con `phpinfo()` y ábrelo en el navegador:

```php title="src/info.php"
<?php
phpinfo();
```

Busca los campos **Loaded Configuration File** y **Additional `.ini` files parsed** para comprobar qué archivos está cargando tu contenedor PHP 8.6.

!!! warning "No dejar `phpinfo()` en producción"
    `phpinfo()` expone rutas del servidor, versiones y variables de entorno. Úsalo solo en desarrollo local y elimínalo antes de desplegar.

### Directivas comunes de configuración

| Directiva | Para qué sirve | Valor recomendado en desarrollo | Valor habitual en producción |
| :--- | :--- | :--- | :--- |
| `error_reporting` | Nivel de errores notificados por PHP. | `E_ALL` | `E_ALL & ~E_DEPRECATED` |
| `display_errors` | Muestra los errores directamente en la página web. | `On` | `Off` *(se consultan en logs)* |
| `log_errors` | Registra los errores en el log del servidor. | `On` | `On` |
| `max_execution_time` | Tiempo máximo (segundos) que puede ejecutarse un script. | `60` | `30` |
| `memory_limit` | Memoria RAM máxima por petición PHP. | `256M` | `128M`–`256M` |
| `post_max_size` | Tamaño máximo total de una petición `POST`. | `20M`–`128M` | Ajustado a la app |
| `upload_max_filesize` | Tamaño máximo de cada archivo subido (p. ej. carátulas en `/movie/add`). | `20M`–`64M` | Ajustado a la app |
| `date.timezone` | Zona horaria usada por funciones como `date()`. | `Europe/Madrid` | `Europe/Madrid` o `UTC` |

### Ejemplo de configuración para desarrollo

```ini title=".docker/php/php.ini"
; Mostrar todos los errores en entorno de desarrollo
error_reporting = E_ALL
display_errors = On
log_errors = On

; Zona horaria del aula
date.timezone = Europe/Madrid

; Límites para formularios y subida de carátulas
max_execution_time = 60
memory_limit = 256M
post_max_size = 20M
upload_max_filesize = 20M
```

!!! note "Reiniciar el servidor tras editar `php.ini`"
    Después de modificar el archivo `php.ini` en el contenedor debes reiniciar el servicio (`docker compose restart app`) para que Apache/PHP recargue la nueva configuración.

### Modificar la configuración en tiempo de ejecución

También es posible alterar ciertas directivas únicamente para el script actual mediante `ini_set()` y `error_reporting()`:

```php
<?php
// Activar errores solo en este script
ini_set('display_errors', '1');
error_reporting(E_ALL);

// Ampliar el tiempo máximo para una importación pesada de catálogo
ini_set('max_execution_time', '120');
```

---

## Configuración de Apache para reescritura de URLs

En aplicaciones web modernas como **ProyectoNetflix26-27**, en lugar de exponer archivos sueltos tipo `ver_pelicula.php?id=5`, utilizamos **URLs limpias** (`/`, `/series`, `/admin/peliculas`, `/api/user/1`) gestionadas por un único punto de entrada o **Front Controller** (`src/index.php` con el enrutador *Phroute*).

Para que Apache redirija hacia `/index.php` todas las peticiones que no correspondan a un archivo físico (CSS, JS, imágenes) ni a un directorio real, configuramos `mod_rewrite` en el *VirtualHost* (`.docker/apache/apache.conf`):

<iframe class="anatomy-embed" src="../../assets/ud02/mod-rewrite.html" title="Animación interactiva: Reescritura de URLs con Apache mod_rewrite hacia el Front Controller" loading="lazy"></iframe>

```apache title=".docker/apache/apache.conf"
<Directory "/var/www/html">
    <IfModule mod_rewrite.c>
        RewriteEngine On
        RewriteCond %{REQUEST_FILENAME} !-d
        RewriteCond %{REQUEST_FILENAME} !-f
        RewriteRule ^ /index.php [L]
    </IfModule>
</Directory>
```

- `RewriteCond %{REQUEST_FILENAME} !-d`: aplica la regla solo si la ruta **no** es un directorio existente.
- `RewriteCond %{REQUEST_FILENAME} !-f`: aplica la regla solo si la ruta **no** es un archivo existente (así se sirven directamente imágenes, CSS y JS).
- `RewriteRule ^ /index.php [L]`: redirige el resto de rutas a `index.php` y detiene el procesamiento de reglas (`[L]`).

Si queremos **excluir** un subdirectorio concreto de la reescritura (por ejemplo, una carpeta `/var/www/html/ejemplos` o `/var/www/html/test` para probar scripts sueltos de clase):

```apache
<Directory "/var/www/html/ejemplos">
    <IfModule mod_rewrite.c>
        RewriteEngine Off
    </IfModule>
</Directory>
```

Por último, el módulo `rewrite` de Apache debe estar habilitado (en nuestro `Dockerfile` lo activamos automáticamente al construir la imagen):

```bash
a2enmod rewrite
```

---

## Vídeos

<div class="video-embed">
  <iframe src="https://www.youtube.com/embed/wjIC3uRkhVg" title="UD2 · Vídeo 1: Introducción a PHP" allowfullscreen loading="lazy"></iframe>
</div>

<div class="video-embed">
  <iframe src="https://www.youtube.com/embed/Fn8R8ddFqrQ" title="UD2 · Vídeo 2: Variables, operadores y plantillas" allowfullscreen loading="lazy"></iframe>
</div>

<div class="video-embed">
  <iframe src="https://www.youtube.com/embed/xi-KhN6wXQc" title="UD2 · Vídeo 3: Configuración y reescritura de URLs" allowfullscreen loading="lazy"></iframe>
</div>

---

## Actividades

Las 20 actividades de esta unidad están recopiladas con sus enunciados completos en el [Boletín de ejercicios UD2](../../ejercicios/ud02.md):

| Actividad | Bloque | Criterios de evaluación |
| :--- | :--- | :--- |
| [¡Hola, Mundo desde el Servidor!](../../ejercicios/ud02.md#hola-mundo-desde-el-servidor) | Código embebido | `CE2a` |
| [¡Hola, Mundo! con PHP](../../ejercicios/ud02.md#hola-mundo-con-php) | Código embebido | `CE2a`, `CE2c`, `CE2e` |
| [Introducción al lenguaje PHP](../../ejercicios/ud02.md#introduccion-al-lenguaje-php) | Código embebido | `CE2c` |
| [Ficha de Presentación con Variables](../../ejercicios/ud02.md#ficha-de-presentacion-con-variables) | Código embebido | `CE2a` |
| [Artículo de Blog Sencillo](../../ejercicios/ud02.md#articulo-de-blog-sencillo) | Código embebido | `CE2a` |
| [Generando una Lista no Ordenada (`<ul>`)](../../ejercicios/ud02.md#generando-una-lista-no-ordenada) | Código embebido | `CE2a` |
| [Uso de variables en PHP](../../ejercicios/ud02.md#uso-de-variables-en-php) | Variables y tipos | `CE2g`, `CE2h` |
| [Variables y Concatenación](../../ejercicios/ud02.md#variables-y-concatenacion) | Variables y tipos | `CE2g` |
| [Gestión de strings en PHP](../../ejercicios/ud02.md#gestion-de-strings-en-php) | Variables y tipos | `CE2c` |
| [Tipos de Datos](../../ejercicios/ud02.md#tipos-de-datos) | Variables y tipos | `CE2g` |
| [Constantes](../../ejercicios/ud02.md#constantes) | Variables y tipos | `CE2g` |
| [Operadores Aritméticos](../../ejercicios/ud02.md#operadores-aritmeticos) | Operadores | `CE2g` |
| [Operadores aritméticos en PHP](../../ejercicios/ud02.md#operadores-aritmeticos-en-php) | Operadores | `CE2g` |
| [Funciones aritméticas en PHP](../../ejercicios/ud02.md#funciones-aritmeticas-en-php) | Operadores | `CE2g` |
| [Operadores lógicos en PHP](../../ejercicios/ud02.md#operadores-logicos-en-php) | Operadores | `CE2g` |
| [Estructura Condicional](../../ejercicios/ud02.md#estructura-condicional) | Control básico | `CE2g` |
| [Calculadora Simple](../../ejercicios/ud02.md#calculadora-simple) | Control básico | `CE2g` |
| [Bucle `for`](../../ejercicios/ud02.md#bucle-for) | Control básico | `CE2g` |
| [Variables Globales y Locales](../../ejercicios/ud02.md#variables-globales-y-locales) | Alcance y plantillas | `CE2h` |
| [Incluir Ficheros](../../ejercicios/ud02.md#incluir-ficheros) | Alcance y plantillas | `CE2a`, `CE2c` |

## Referencias

- [Manual oficial de PHP en español](https://www.php.net/manual/es/index.php)
- [PHP: The Right Way (en español)](https://phptherightway.com/)
- [Apuntes de PHP — Bartolomé Sintes (IES Abastos)](https://www.mclibre.org/consultar/php/)
- [ProyectoNetflix26-27 (rama `mejoras`) — Repositorio de clase](https://github.com/migueltomasamat/ProyectoNetflix26-27/tree/mejoras)
- [Desarrollo de Aplicaciones Web en Entorno Servidor — Aitor Medrano](https://aitor-medrano.github.io/dwes2122/02php.html#php)
