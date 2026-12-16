---
hide:
  - navigation
---

# UD4. Programación orientada a objetos

- **Resultado de aprendizaje asociado:** [RA5. Desarrolla aplicaciones web identificando y aplicando mecanismos para separar el código de presentación de la lógica de negocio](../../guia/resultados-aprendizaje/ra5.md) *(10 % del módulo)*
- **Temas clave:** `clases` · `encapsulación` · `herencia` · `abstractas` · `interfaces` · `métodos-mágicos` · `namespaces` · `autoload` · `excepciones` · `enums` · `SPL` · `DateTime`
- **Proyecto de referencia en clase:** [ProyectoNetflix26-27 (rama `mejoras`)](https://github.com/migueltomasamat/ProyectoNetflix26-27/tree/mejoras)
- **Práctica relacionada:** [Boletín de ejercicios UD4](../../ejercicios/ud04.md)

!!! tip "Ejemplos conectados con el proyecto de clase"
    Todo el modelo orientado a objetos de esta unidad refleja la arquitectura real de [**ProyectoNetflix26-27**](https://github.com/migueltomasamat/ProyectoNetflix26-27/tree/mejoras): jerarquía `Content` → `Pelicula` y `Videojuego`, interfaz `ControllerInterface`, `\JsonSerializable`, enumeraciones `MovieClassification` y `PlatformType`, espacios de nombres `Matomas\Proyecto1\*` con autoload PSR-4 y gestión de excepciones sobre **PHP 8.6**.

---

## Entorno Docker y Apache `mod_rewrite` para POO

Al separar la lógica de negocio (clases en `src/app/`) del punto de entrada único (`src/index.php`), configuramos nuestro contenedor con **PHP 8.6** y `mod_rewrite` activado para redirigir todas las peticiones limpias hacia el *front controller* (puedes repasar su funcionamiento visual en la [Figura 11 de la UD2](../ud02/index.md#configuracion-de-apache-para-reescritura-de-urls)):

```dockerfile title=".docker/Dockerfile"
FROM php:8.6-apache

RUN a2enmod rewrite

RUN apt-get update && apt-get install -y git unzip zip \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /var/www/html

COPY --from=mlocati/php-extension-installer /usr/bin/install-php-extensions /usr/local/bin/
RUN install-php-extensions gd pdo_mysql bcmath zip intl
```

```yaml title="docker-compose.yml"
services:
  apache_php_oo:
    build:
      context: ./.docker
      dockerfile: Dockerfile
    container_name: proyecto_netflix_oo
    volumes:
      - ./src/:/var/www/html
      - ./.docker/apache/000-default.conf:/etc/apache2/sites-enabled/000-default.conf
      - ./.docker/php/php.ini:/usr/local/etc/php/conf.d/custom.ini
    ports:
      - "8081:80"
```

```apache title=".docker/apache/000-default.conf"
<VirtualHost *:80>
    ServerAdmin docente@centro.edu
    DocumentRoot /var/www/html

    # Bloquear acceso directo externo a archivos .php internos
    <Files "*.php">
        Require ip 127.0.0.1
    </Files>

    # Permitir únicamente el front controller index.php
    <Files "index.php">
        Require all granted
    </Files>

    <Directory "/var/www/html">
        <IfModule mod_rewrite.c>
            RewriteEngine On
            RewriteCond %{HTTP:Authorization} ^(.*)
            RewriteRule . - [e=HTTP_AUTHORIZATION:%1]

            RewriteCond %{REQUEST_FILENAME} !-d
            RewriteCond %{REQUEST_FILENAME} !-f
            RewriteRule ^(.+)$ index.php [QSA,L]
        </IfModule>
    </Directory>

    ErrorLog ${APACHE_LOG_DIR}/error.log
    CustomLog ${APACHE_LOG_DIR}/access.log combined
</VirtualHost>
```

---

## Clases, objetos y encapsulación

PHP implementa programación orientada a objetos (POO) basada en clases. Una **clase** es la plantilla que define propiedades y métodos; un **objeto** es cada instancia concreta creada con `new`.

### Visibilidad y convenciones

| Modificador | Símbolo UML | Quién puede acceder |
| --- | :---: | --- |
| `public` | `+` | Cualquier código externo o interno. |
| `protected` | `#` | La propia clase y las clases que hereden de ella. |
| `private` | `-` | Únicamente la propia clase. |

- Los nombres de clase comienzan siempre en mayúscula (*PascalCase*: `Content`, `Pelicula`, `User`).
- **Una clase por archivo**, cuyo nombre coincida exactamente con el de la clase (`Pelicula.php`).
- Accedemos a miembros desde fuera con `$objeto->propiedad` / `$objeto->metodo()` y desde dentro con **`$this->`**.

### Encapsulación, propiedades tipadas y constructores (PHP 8.6)

Ocultamos las propiedades como `private` o `protected` y exponemos acceso controlado mediante *getters* y *setters* tipados.

El método mágico **`__construct()`** inicializa el objeto al crearlo. Desde PHP 8.0 disponemos de la **promoción de propiedades del constructor** (*constructor property promotion*) y desde PHP 8.1+ del modificador **`readonly`**, que elimina gran parte del código repetitivo:

```php title="Constructor clásico vs. promoción de propiedades (PHP 8.6)"
<?php
declare(strict_types=1);

// Estilo clásico
class PerfilClasico
{
    private string $nombre;
    private bool $infantil;

    public function __construct(string $nombre, bool $infantil = false)
    {
        $this->nombre = $nombre;
        $this->infantil = $infantil;
    }
}

// Estilo moderno PHP 8.6 (promoción de propiedades + readonly)
class Perfil
{
    public function __construct(
        public readonly string $id,
        private string $nombre,
        private bool $infantil = false,
    ) {}

    public function getNombre(): string
    {
        return $this->nombre;
    }

    public function setNombre(string $nombre): void
    {
        $this->nombre = trim($nombre);
    }

    public function esInfantil(): bool
    {
        return $this->infantil;
    }
}

$perfil = new Perfil('prf-01', 'Elena');
echo $perfil->getNombre();
```

!!! tip "Orden recomendado dentro de una clase"
    Mantén siempre una estructura consistente: **constantes** → **propiedades** → **`__construct()`** → ***getters* y *setters*** → **métodos de negocio**.

### Paso de objetos y retorno *nullable* (`?Clase`)

Los objetos en PHP se pasan siempre mediante su **identificador interno de objeto** (comportamiento equivalente a referencia: modificar una propiedad dentro de una función afecta al objeto original). Si una función o método puede devolver un objeto o `null`, anteponemos `?` al tipo de retorno:

```php title="Recibiendo y devolviendo objetos (?User)"
<?php
function buscarUsuarioPorEmail(array $usuarios, string $email): ?Perfil
{
    foreach ($usuarios as $perfil) {
        if ($perfil->getNombre() === $email) {
            return $perfil;
        }
    }
    return null;
}
```

---

## Miembros estáticos, introspección y clonado

### Propiedades, constantes y métodos estáticos (`static` / `::`)

Los miembros **`static`** pertenecen a la **clase** y se comparten entre todas sus instancias. Se referencian con el operador de resolución de ámbito **`::`** desde fuera (`User::createFromArray($datos)`) y con **`self::`** desde dentro de la propia clase:

```php title="Constantes de clase y miembros estáticos"
<?php
declare(strict_types=1);

class Suscripcion
{
    public const float IVA = 0.21;
    private static int $totalActivas = 0;

    public function __construct(
        private string $plan,
        private float $baseImponible,
    ) {
        self::$totalActivas++;
    }

    public static function getTotalActivas(): int
    {
        return self::$totalActivas;
    }

    public function calcularTotalConIva(): float
    {
        return round($this->baseImponible * (1 + self::IVA), 2);
    }
}

$s1 = new Suscripcion('Estándar', 10.74);
$s2 = new Suscripcion('Premium', 14.87);
echo 'Suscripciones activas: ' . Suscripcion::getTotalActivas(); // 2
```

### Introspección y clonado de objetos

PHP proporciona utilidades integradas para inspeccionar clases y objetos en tiempo de ejecución:

- **`$obj instanceof Clase`**: comprueba si `$obj` es instancia de una clase, subclase o interfaz.
- **`get_class($obj)`** (o `$obj::class` en PHP 8.x): devuelve el nombre completo de la clase.
- **`get_declared_classes()`**, **`class_alias()`**, **`class_exists()`**, **`method_exists()`**, **`property_exists()`**.
- **`get_class_methods()`**, **`get_class_vars()`**, **`get_object_vars()`**.

Al asignar `$copia = $original;` **no se duplica el objeto**, sino que ambas variables apuntan al mismo objeto en memoria. Para crear una copia independiente usamos **`clone $original`**, pudiendo personalizar qué se duplica implementando el método mágico **`__clone()`** ([documentación oficial de clonado](https://www.php.net/manual/es/language.oop5.cloning.php)).

---

## Herencia, clases abstractas, finales e interfaces

### Herencia simple (`extends`) y sobreescritura

PHP admite **herencia simple**: una clase hija hereda los miembros `public` y `protected` de una única clase padre usando `extends`.

- Para reutilizar la lógica del padre desde un método sobreescrito o desde el constructor invocamos **`parent::metodo()`** / **`parent::__construct(...)`**.
- Podemos comprobar relaciones de herencia en tiempo de ejecución con **`instanceof`**, **`get_parent_class($obj)`** e **`is_subclass_of($obj, Content::class)`**.

### Clases y métodos abstractos (`abstract`)

Una **`abstract class`** no se puede instanciar directamente: sirve como base común que puede mezclar implementación compartida con **métodos `abstract`** que todas las subclases están **obligadas a implementar**:

```php title="Clase base abstracta Content (evolución de ProyectoNetflix)"
<?php
declare(strict_types=1);

abstract class Content
{
    public function __construct(
        protected string $uuid,
        protected string $name = '',
    ) {}

    public function getUuid(): string
    {
        return $this->uuid;
    }

    // Contrato obligatorio para Pelicula, Videojuego, Serie...
    abstract public function mostrarResumen(): string;
}
```

### Clases y métodos finales (`final`)

El modificador **`final`** bloquea la herencia: una `final class` no puede tener subclases y un `final public function` no puede ser sobreescrito en clases hijas.

### Interfaces (`interface` / `implements`)

Una interfaz define un **contrato puro** (firmas de métodos públicos sin implementación) que cualquier clase puede comprometerse a cumplir con **`implements`**. A diferencia de las clases, **una clase sí puede implementar múltiples interfaces** y una interfaz puede extender otra.

En *ProyectoNetflix* utilizamos tanto nuestra propia `ControllerInterface` (implementada por `UserController` y `PeliculaController`) como la interfaz nativa `\JsonSerializable` (implementada por `User` y `Pelicula`):

```php title="src/app/Interfaces/ControllerInterface.php"
<?php
namespace Matomas\Proyecto1\Interfaces;

interface ControllerInterface
{
    public function index();
    public function show(int $id);
    public function create();
    public function store();
    public function edit(int $id);
    public function update(int $id);
    public function destroy(int $id);
}
```

<iframe class="anatomy-embed" src="../../assets/ud04/uml-herencia-netflix.html" title="Figura 4.1: Diagrama UML de ProyectoNetflix (Encapsulación, Herencia, Interfaces y Enums)" loading="lazy"></iframe>

---

## Encadenamiento de métodos y métodos mágicos

### Encadenamiento de métodos (*Method Chaining*)

Consiste en devolver **`$this`** en los métodos mutadores (*setters*) para invocar varias operaciones seguidas sobre el mismo objeto, exactamente como hacen `Content` y `Pelicula` en *ProyectoNetflix*:

```php title="Method chaining sobre Pelicula"
<?php
$pelicula = (new Pelicula())
    ->setName('Dune: Parte Dos')
    ->setLength(166)
    ->setSynopsis('Paul Atreides se une a los Fremen en Arrakis.')
    ->setClassification(MovieClassification::PG_13);
```

### Métodos mágicos principales

Los métodos cuyo nombre comienza por doble guion bajo (`__`) son invocados automáticamente por PHP en momentos concretos del ciclo de vida del objeto:

| Método mágico | Cuándo se ejecuta | Uso habitual |
| --- | --- | --- |
| `__construct()` | Al instanciar con `new` | Inicializar propiedades y dependencias |
| `__destruct()` | Al destruir el objeto / finalizar script | Liberar recursos, ficheros o conexiones |
| `__toString(): string` | Al convertir el objeto a texto (`echo $obj`) | Representación legible del objeto |
| `__clone()` | Tras ejecutar `clone $obj` | Clonar referencias internas (copia profunda) |
| `__get($p)` / `__set($p, $v)` | Al leer/escribir una propiedad inaccesible | Proxies o acceso dinámico controlado |
| `__isset($p)` / `__unset($p)` | Al usar `isset()`/`unset()` en propiedad inaccesible | Complemento de `__get`/`__set` |
| `__serialize()` / `__unserialize()` | Al serializar/deserializar (p. ej. en `$_SESSION`) | Sustituto moderno de `__sleep()`/`__wakeup()` |
| `__call($m, $a)` / `__callStatic()` | Al invocar un método inexistente o privado | Delegación dinámica / *builders* |

---

## Espacios de nombres (*Namespaces*) y *Autoloading*

### Espacios de nombres (`namespace` y `use`)

Los *namespaces* organizan clases, interfaces, *enums*, funciones y constantes en jerarquías lógicas (como los paquetes de Java), evitando colisiones de nombres entre tu código y las librerías de `vendor/`.

- Se declaran en la primera línea ejecutable del archivo: `namespace Matomas\Proyecto1\Class;` *(sin barra inicial `\`)*.
- Existen tres formas de referenciar un símbolo:
  - **Sin cualificar:** `Pelicula` (busca en el *namespace* actual).
  - **Cualificado:** `Enums\MovieClassification` (relativo al *namespace* actual).
  - **Totalmente cualificado:** `\Matomas\Proyecto1\Class\Pelicula` (ruta absoluta desde la raíz global, obligatorio para clases nativas como `\DateTimeImmutable` o `\Exception` si no se importan con `use`).
- Importamos símbolos de otros *namespaces* con **`use`** (y podemos renombrarlos con **`as`**):

```php title="Importación con use y alias (src/app/Class/User.php)"
<?php
namespace Matomas\Proyecto1\Class;

use DateTimeImmutable;
use Respect\Validation\Validator as v;
```

### *Autoloading* (`spl_autoload_register` y PSR-4 con Composer)

En lugar de escribir cadenas frágiles de `include_once`, PHP permite registrar un **autocargador** que busca e incluye automáticamente el archivo de cada clase la primera vez que se utiliza:

```php title="Autoloader manual con spl_autoload_register (portátil en Linux/Docker)"
<?php
spl_autoload_register(function (string $nombreClase): void {
    $ruta = __DIR__ . '/app/' . str_replace('\\', '/', $nombreClase) . '.php';
    if (is_file($ruta)) {
        require_once $ruta;
    }
});
```

En proyectos reales delegamos esta tarea a **Composer** siguiendo el estándar **PSR-4** (`composer.json` de *ProyectoNetflix*):

```json title="src/composer.json (extracto PSR-4)"
{
    "autoload": {
        "psr-4": {
            "Matomas\\Proyecto1\\": "app/"
        }
    }
}
```

Tras configurar `"psr-4"` ejecutamos `composer dump-autoload` y basta con un único `require_once './vendor/autoload.php';` en `src/index.php`.

<iframe class="anatomy-embed" src="../../assets/ud04/namespaces-autoload-psr4.html" title="Figura 4.2: Resolución de Namespaces y Autoloading PSR-4 con Composer" loading="lazy"></iframe>

---

## Gestión de errores y excepciones

### Niveles de error y configuración

PHP distingue niveles como `E_ERROR` (fatal, detiene el script), `E_WARNING` (advertencia en ejecución) y `E_NOTICE` / `E_DEPRECATED`. Se configuran en `php.ini` (`error_reporting = E_ALL`, `display_errors = On` en desarrollo y **`Off` en producción** junto a `log_errors = On`) o en ejecución con `error_reporting()` y `set_error_handler()` / `restore_error_handler()`.

- :lucide-book-open: [Constantes predefinidas de error en PHP](https://www.php.net/manual/es/errorfunc.constants.php)

### Excepciones: `try / catch / finally`, personalizadas y `Throwable`

Ante una situación anómala lanzamos una excepción con **`throw new ...`** y la gestionamos con **`try / catch / finally`**.

```php title="Excepción personalizada dentro de un namespace (PHP 8.6)"
<?php
declare(strict_types=1);

namespace Matomas\Proyecto1\Exceptions;

use Exception;
use Throwable;

class DatosInvalidosException extends Exception
{
    public function __construct(
        string $mensaje,
        int $codigo = 422,
        ?Throwable $previa = null,
    ) {
        parent::__construct($mensaje, $codigo, $previa);
    }

    public function __toString(): string
    {
        return __CLASS__ . ": [{$this->code}]: {$this->message}";
    }
}
```

- **Orden de captura:** siempre de la excepción **más específica** a la **más general** (`\Exception` o `\Throwable` al final).
- **Multi-catch:** podemos capturar varios tipos en un mismo bloque con `|`: `catch (InvalidArgumentException | DomainException $e)`.
- **Relanzar envolviendo contexto:** `throw new AppException('Fallo al procesar catálogo', 0, $e);` conserva la excepción original en `$e->getPrevious()`.
- **`\Throwable`** es la interfaz raíz que implementan tanto **`\Error`** (fallos internos del motor como `TypeError` o `DivisionByZeroError`) como **`\Exception`**.

<iframe class="anatomy-embed" src="../../assets/ud04/jerarquia-excepciones.html" title="Figura 4.3: Jerarquía Throwable y propagación try / catch / finally" loading="lazy"></iframe>

??? question "Autoevaluación: ¿qué mensaje imprime este código?"
    ```php
    class MainException extends Exception {}
    class SubException extends MainException {}

    try {
        throw new SubException('Lanzada SubException');
    } catch (MainException $e) {
        echo 'Capturada MainException: ' . $e->getMessage();
    } catch (SubException $e) {
        echo 'Capturada SubException: ' . $e->getMessage();
    } catch (Exception $e) {
        echo 'Capturada Exception: ' . $e->getMessage();
    }
    ```

    **Respuesta:** imprimirá **`Capturada MainException: Lanzada SubException`**. Como `SubException` hereda de `MainException`, el primer `catch` ya es compatible y captura la excepción, dejando inalcanzable el segundo `catch`. Por eso las subclases deben ir siempre **antes** que sus clases padre.

---

## Enumeraciones (`enum`)

Las enumeraciones (disponibles desde PHP 8.1 y clave en **PHP 8.6**) permiten definir un conjunto cerrado y tipado de valores válidos. En *ProyectoNetflix* las usamos en `src/app/Enums/`:

- **Enumeración pura (*Unit Enum*):** solo define casos simbólicos (`PlatformType::PS5`, `PlatformType::SWITCH2`).
- **Enumeración respaldada (*Backed Enum*):** asocia un valor escalar `string` o `int` a cada caso, permitiendo convertir desde texto externo con `::from()` o `::tryFrom()` (devuelve `null` si no existe).

```php title="Unit Enum y Backed Enum en ProyectoNetflix"
<?php
declare(strict_types=1);

namespace Matomas\Proyecto1\Enums;

// Enumeración pura (Unit Enum)
enum PlatformType
{
    case PS5;
    case XBOX;
    case PC;
    case SWITCH2;
}

// Enumeración respaldada (Backed Enum)
enum MovieClassification: string
{
    case G     = 'TP';
    case PG    = '+7';
    case PG_13 = '+12';
    case R     = '+16';
    case NC_17 = '+18';
}

$edad = MovieClassification::tryFrom('+12'); // MovieClassification::PG_13
echo $edad?->value; // '+12'
```

---

## SPL (*Standard PHP Library*)

La **SPL** es una colección integrada en el núcleo de PHP con utilidades orientadas a objetos:

- **Estructuras de datos:** pilas (`SplStack`), colas (`SplQueue`), colas de prioridad (`SplPriorityQueue`), listas doblemente enlazadas (`SplDoublyLinkedList`) y almacenamiento de objetos (`SplObjectStorage`).
- **Iteradores:** para recorrer directorios (`DirectoryIterator`), arrays, árboles y ficheros grandes de forma eficiente.
- **Jerarquía de excepciones estándar** listas para lanzar en tus clases:

| Rama `LogicException` *(errores de programación/contrato)* | Rama `RuntimeException` *(errores en tiempo de ejecución)* |
| --- | --- |
| `InvalidArgumentException` · `DomainException` · `LengthException` · `OutOfRangeException` · `BadFunctionCallException` · `BadMethodCallException` | `OutOfBoundsException` · `OverflowException` · `UnderflowException` · `RangeException` · `UnexpectedValueException` |

- :lucide-book-open: [Documentación oficial de SPL](https://www.php.net/manual/es/book.spl.php) · [Excepciones SPL](https://www.php.net/manual/es/spl.exceptions.php) · [Tutorial de SPL en español](https://diego.com.es/tutorial-de-la-libreria-spl-de-php)

---

## Trabajo orientado a objetos con fechas (`DateTimeImmutable` y `DateTime`)

PHP permite operar con fechas y horas mediante objetos de las clases **`DateTimeImmutable`** *(recomendada porque cada operación devuelve un nuevo objeto sin mutar el original)* y **`DateTime`**:

```php title="Creación, formato y aritmética de fechas con DateTimeImmutable"
<?php
declare(strict_types=1);

// 1. Construcción desde formato personalizado (como User::$birthdate en ProyectoNetflix)
$nacimiento = DateTimeImmutable::createFromFormat('Y-m-d', '2004-05-12');
echo 'Formato europeo: ' . $nacimiento->format('d/m/Y') . '<br>';

// 2. Sumar intervalos mediante DateInterval
$alta = new DateTimeImmutable('2026-10-01');
$renovacion = $alta->add(new DateInterval('P1M')); // +1 mes (P1D = 1 día, P1Y = 1 año)
$aviso = $alta->add(DateInterval::createFromDateString('25 days'));

echo 'Renovación: ' . $renovacion->format('d/m/Y') . '<br>';
echo 'Aviso previo: ' . $aviso->format('d/m/Y') . '<br>';

// 3. Capturar error si una cadena de fecha no es válida
try {
    $invalida = new DateTimeImmutable('fecha-incorrecta');
} catch (\DateMalformedStringException|\Exception $e) {
    echo 'Fecha no válida: ' . $e->getMessage();
}
```

- :lucide-book-open: [Manual de `DateTimeImmutable::createFromFormat()`](https://www.php.net/manual/es/datetimeimmutable.createfromformat.php) · [Carbon (librería de fechas usada por Laravel)](https://carbon.nesbot.com/docs/)
- :lucide-external-link: [Creación de una clase Router en PHP con Apache](https://medium.com/winkhosting/basic-route-managament-with-php-and-apache-httpd-98f9126b1384)

---

## Actividades

El boletín completo de la unidad recoge las 11 actividades adaptadas al proyecto de clase:

- :lucide-clipboard-list: [Boletín completo de ejercicios UD4](../../ejercicios/ud04.md)

| # | Actividad | Criterios de evaluación |
| --- | --- | --- |
| 1 | [Configuración de entorno y separación de lógica de negocio](../../ejercicios/ud04.md#configuracion-de-entorno-y-separacion-de-logica-de-negocio) | `CE5a`, `CE5e` |
| 2 | [Análisis de frameworks para separación de lógica y presentación](../../ejercicios/ud04.md#analisis-de-frameworks-para-separacion-de-logica-y-presentacion) | `CE5b` |
| 3 | [Diseño de clases para un sistema de gestión de biblioteca](../../ejercicios/ud04.md#diseno-de-clases-para-un-sistema-de-gestion-de-biblioteca) | `CE5a`, `CE5g` |
| 4 | [Implementación de herencia en un sistema de vehículos](../../ejercicios/ud04.md#implementacion-de-herencia-en-un-sistema-de-vehiculos) | `CE5g` |
| 5 | [Clases abstractas para definir estructuras comunes](../../ejercicios/ud04.md#clases-abstractas-para-definir-estructuras-comunes) | `CE5g` |
| 6 | [Uso de interfaces para comportamientos comunes](../../ejercicios/ud04.md#uso-de-interfaces-para-comportamientos-comunes) | `CE5g` |
| 7 | [Encadenamiento de métodos (*Method Chaining*)](../../ejercicios/ud04.md#encadenamiento-de-metodos-method-chaining) | `CE5g` |
| 8 | [Uso de métodos mágicos para representación de objetos](../../ejercicios/ud04.md#uso-de-metodos-magicos-para-representacion-de-objetos) | `CE5g` |
| 9 | [Implementación de *Namespaces* y *Autoloading*](../../ejercicios/ud04.md#implementacion-de-namespaces-y-autoloading) | `CE5e`, `CE5f` |
| 10 | [Gestión de errores y excepciones en procesamiento de datos](../../ejercicios/ud04.md#gestion-de-errores-y-excepciones-en-procesamiento-de-datos) | `CE5f`, `CE5h` |
| 11 | [Desarrollo de un formulario dinámico con objetos en el servidor](../../ejercicios/ud04.md#desarrollo-de-un-formulario-dinamico-con-objetos-en-el-servidor) | `CE5c`, `CE5d` |

---

## Vídeos

- :lucide-youtube: [Vídeo de apoyo 1 · Clases, encapsulación y constructores en PHP](https://youtu.be/ZWMlMD5oV0E)
- :lucide-youtube: [Vídeo de apoyo 2 · Herencia, interfaces y namespaces](https://youtu.be/GF90cK3TLYI)
- :lucide-youtube: [Vídeo de apoyo 3 · Excepciones, enums y fechas en PHP](https://youtu.be/V3F9mTpazZ4)

---

## Referencias

- [Manual oficial de POO en PHP](https://www.php.net/manual/es/language.oop5.php)
- [Propiedades tipadas en PHP (PHP.Watch)](https://php.watch/versions/7.4/typed-properties)
- [Manual de orientación a objetos en PHP (DesarrolloWeb)](https://desarrolloweb.com/manuales/manual-php.html#manual68)
- [Funciones y clases de fechas en PHP (DesarrolloWeb)](https://desarrolloweb.com/articulos/fechas-php)
- [Apuntes de Desarrollo Web en Entorno Servidor](https://aitor-medrano.github.io/dwes2122/02php.html#php) de Aitor Medrano
