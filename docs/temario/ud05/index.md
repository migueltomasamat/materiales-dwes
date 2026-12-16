---
hide:
  - navigation
---

# UD5. Persistencia de información en aplicaciones web

- **Resultado de aprendizaje asociado:** [RA4. Desarrolla aplicaciones web embebidas en lenguajes de marcas analizando e incorporando funcionalidades según especificaciones](../../guia/resultados-aprendizaje/ra4.md) *(15 % del módulo)*
- **Temas clave:** `$_SERVER` · `validación` · `sticky-forms` · `cabeceras` · `cookies` · `sesiones` · `autenticación` · `monolog` · `phpDocumentor` · `scraping` · `phpunit`
- **Proyecto de referencia en clase:** [ProyectoNetflix26-27 (rama `mejoras`)](https://github.com/migueltomasamat/ProyectoNetflix26-27/tree/mejoras)
- **Práctica relacionada:** [Boletín de ejercicios UD5](../../ejercicios/ud05.md)

!!! tip "Ejemplos conectados con el proyecto de clase"
    Esta unidad conecta directamente con el sistema real de validación y autenticación de [**ProyectoNetflix26-27**](https://github.com/migueltomasamat/ProyectoNetflix26-27/tree/mejoras): validación con `Respect\Validation ^2.5` (`User::validateUserCreation`), rutas protegidas por filtro `auth` en `src/index.php`, contraseñas con `password_hash()`/`password_verify()`, sesiones en `UserController::signin()` y `logout()`, y herramientas profesionales (**Monolog 3**, **phpDocumentor**, **Symfony BrowserKit** y **PHPUnit**) sobre **PHP 8.6**.

---

## Variables de servidor (`$_SERVER`)

PHP agrupa la información del entorno, del servidor y de la petición HTTP entrante en **arrays superglobales** accesibles desde cualquier ámbito:

- **`$_ENV`**: variables de entorno (en *ProyectoNetflix* cargadas desde `.env` mediante `vlucas/phpdotenv`).
- **`$_GET`**: parámetros enviados en la *query string* de la URL.
- **`$_POST`**: datos enviados en el cuerpo de una petición `POST`.
- **`$_COOKIE`**: *cookies* recibidas del navegador en la cabecera `Cookie`.
- **`$_SESSION`**: datos persistentes de sesión almacenados en el servidor (disponibles tras `session_start()`).
- **`$_FILES`**: metadatos y rutas temporales de ficheros subidos por formulario.
- **`$_SERVER`**: metadatos del servidor web, cabeceras HTTP y detalles de la petición actual.

### Claves más utilizadas de `$_SERVER`

| Clave `$_SERVER[...]` | Qué contiene | Ejemplo |
| --- | --- | --- |
| `PHP_SELF` | Script ejecutado relativo al *DocumentRoot* | `/index.php` |
| `SERVER_SOFTWARE` | Servidor web y versión de PHP | `Apache/2.4.62 (Debian) PHP/8.6` |
| `SERVER_NAME` | Nombre de host / dominio configurado | `netflix.local` |
| `REQUEST_METHOD` | Verbo HTTP de la petición | `GET`, `POST`, `PUT`, `DELETE` |
| `REQUEST_URI` | Ruta solicitada con su *query string* (sin dominio) | `/api/user?page=2` |
| `QUERY_STRING` | Parte posterior a `?` en la URL | `page=2&genero=scifi` |
| `PATH_INFO` | Ruta extra tras el nombre del script (si aplica) | `/movie/42` |
| `REMOTE_ADDR` | Dirección IP del cliente (o proxy inverso) | `172.18.0.1` |
| `HTTP_USER_AGENT` | Navegador / cliente que origina la petición | `Mozilla/5.0 ...` |
| `HTTP_REFERER` | Página desde la que llegó el enlace (si el navegador la envía) | `http://netflix.local/login` |
| `AUTH_TYPE` / `REMOTE_USER` | Tipo de autenticación HTTP (`Basic`, etc.) y usuario autenticado | `Basic` / `admin` |

Apache y PHP-FPM exponen automáticamente cada cabecera HTTP con el prefijo `HTTP_`, en mayúsculas y cambiando guiones por guiones bajos (por ejemplo `Accept-Language` → `$_SERVER['HTTP_ACCEPT_LANGUAGE']`).

```php title="Inspección de la petición (como hace src/index.php en ProyectoNetflix)"
<?php
echo 'Método HTTP: ' . $_SERVER['REQUEST_METHOD'] . '<br>';
echo 'URI solicitada: ' . htmlspecialchars($_SERVER['REQUEST_URI'], ENT_QUOTES, 'UTF-8') . '<br>';
echo 'Query string: ' . htmlspecialchars($_SERVER['QUERY_STRING'] ?? '', ENT_QUOTES, 'UTF-8') . '<br>';
echo 'IP cliente: ' . ($_SERVER['REMOTE_ADDR'] ?? 'desconocida') . '<br>';
echo 'User-Agent: ' . htmlspecialchars($_SERVER['HTTP_USER_AGENT'] ?? '', ENT_QUOTES, 'UTF-8') . '<br>';
```

- :lucide-book-open: [Documentación oficial de `$_SERVER` en PHP](https://www.php.net/manual/es/reserved.variables.server.php)

---

## Formularios avanzados y validación

Como vimos en la [UD3](../ud03/index.md#trabajando-con-formularios), elegimos **`GET`** para consultas idempotentes, compartibles y cacheables (búsquedas, filtros, paginación) y **`POST`** para operaciones que modifican estado en servidor, envían credenciales o suben ficheros binarios.

### Validación doble (cliente + servidor)

La validación en JavaScript o mediante atributos HTML5 (`required`, `type="email"`, `minlength`) mejora la experiencia de usuario, pero **nunca es una barrera de seguridad**: cualquiera puede enviar una petición `POST` manipulada con `curl`, Postman o modificando el DOM.

Por ello aplicamos siempre **validación doble**:

1. **En el cliente (HTML5 / JS):** retroalimentación instantánea antes de enviar.
2. **En el servidor (PHP):** comprobación obligatoria antes de tocar modelos o bases de datos.

En PHP podemos validar con funciones nativas (`filter_var($email, FILTER_VALIDATE_EMAIL)`, `strlen()`, `ctype_*`) o con librerías declarativas como **`respect/validation`** (la que utilizamos en *ProyectoNetflix* en `composer.json` con `"respect/validation": "^2.5"`):

```php title="Validación real con Respect\Validation en ProyectoNetflix (src/app/Class/User.php)"
<?php
use Respect\Validation\Exceptions\NestedValidationException;
use Respect\Validation\Validator as v;

function validateUserCreation(array $userData): array|true
{
    try {
        v::key('name', v::stringType()->notEmpty())
            ->key('address', v::stringType(), false)
            ->key('phone', v::stringType()->length(9, 9), false)
            ->key('birthdate', v::date('Y-m-d'), false)
            ->key('password', v::stringType()->length(8, 25))
            ->key('email', v::email())
            ->assert($userData);
    } catch (NestedValidationException $e) {
        return $e->getMessages();
    }

    return true;
}
```

- :lucide-book-open: [Documentación oficial de Respect\Validation](https://respect-validation.readthedocs.io/en/latest/) *(cuando estudiemos Laravel en la UD7 veremos también la validación declarativa mediante Form Requests)*.

### Parámetros multivalor y *Sticky Forms*

Cuando un formulario incluye elementos multivalor (`<select multiple>` o varios `<input type="checkbox">`), su atributo `name` debe terminar en `[]` para que PHP los reciba como array (por ejemplo `name="generos[]"` en `admin.movie.add.php`).

Un ***sticky form*** («formulario pegajoso») conserva los valores ya tecleados por el usuario cuando falla la validación de algún campo, evitando que tenga que rellenar todo desde cero:

```php title="Sticky form con escape seguro contra XSS"
<?php
$errores = [];
$titulo  = trim($_POST['titulo'] ?? '');
$generos = $_POST['generos'] ?? [];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if ($titulo === '') {
        $errores[] = 'El título es obligatorio.';
    }
    if (empty($generos)) {
        $errores[] = 'Selecciona al menos un género.';
    }
    if (empty($errores)) {
        echo '<p>Película válida y lista para guardar.</p>';
        exit;
    }
}
?>
<form action="<?= htmlspecialchars($_SERVER['PHP_SELF'], ENT_QUOTES, 'UTF-8') ?>" method="post">
    <?php foreach ($errores as $err): ?>
        <p class="error"><?= htmlspecialchars($err, ENT_QUOTES, 'UTF-8') ?></p>
    <?php endforeach; ?>

    <p>
        <label for="titulo">Título:</label>
        <input type="text" name="titulo" id="titulo"
               value="<?= htmlspecialchars($titulo, ENT_QUOTES, 'UTF-8') ?>">
    </p>

    <p>
        <label>
            <input type="checkbox" name="generos[]" value="scifi"
                <?= in_array('scifi', $generos, true) ? 'checked' : '' ?>>
            Ciencia Ficción
        </label>
        <label>
            <input type="checkbox" name="generos[]" value="drama"
                <?= in_array('drama', $generos, true) ? 'checked' : '' ?>>
            Drama
        </label>
    </p>

    <button type="submit">Guardar película</button>
</form>
```

!!! warning "Nunca repueblas contraseñas ni olvides `htmlspecialchars()`"
    En un *sticky form*, **nunca** rellenes el atributo `value` de campos `type="password"`, y **escapa siempre** con `htmlspecialchars(..., ENT_QUOTES, 'UTF-8')` tanto los valores repoblados como `$_SERVER['PHP_SELF']` para evitar inyecciones XSS.

### Subida segura de archivos (resumen de seguridad)

Además de `enctype="multipart/form-data"` y las directivas de `php.ini` (`file_uploads`, `upload_max_filesize`, `post_max_size`, `max_file_uploads`) vistas en la [UD3](../ud03/index.md#subida-de-archivos-desde-un-formulario-_files), en producción debemos reforzar la subida de archivos comprobando:

1. `$_FILES['archivo']['error'] === UPLOAD_ERR_OK` e `is_uploaded_file($tmpName)`.
2. Tamaño real (`$_FILES['archivo']['size'] <= 2 * 1024 * 1024`).
3. **Tipo MIME real** inspeccionando los bytes mágicos con `finfo` (no fiarse solo de `$_FILES['archivo']['type']` ni de la extensión).
4. **Nombre generado en servidor** (`bin2hex(random_bytes(16)) . '.jpg'`) para evitar *path traversal* (`../../`) y sobrescrituras.

```php title="Validación MIME real con finfo en subida de carátulas"
<?php
$tmp = $_FILES['caratula']['tmp_name'] ?? '';
if (is_uploaded_file($tmp) && $_FILES['caratula']['error'] === UPLOAD_ERR_OK) {
    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mimeReal = $finfo->file($tmp);
    $permitidos = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];

    if (isset($permitidos[$mimeReal]) && $_FILES['caratula']['size'] <= 2_000_000) {
        $destino = __DIR__ . '/uploads/' . bin2hex(random_bytes(12)) . '.' . $permitidos[$mimeReal];
        move_uploaded_file($tmp, $destino);
    }
}
```

---

## Cabeceras de respuesta HTTP (`header()`)

Las cabeceras HTTP se envían **siempre antes que cualquier salida al navegador** (ni siquiera un espacio o salto de línea antes de `<?php`). Se envían mediante **`header(string $header)`** y el código de estado con **`http_response_code(int $code)`**. Puedes inspeccionarlas en *DevTools → Network → Headers*.

```php title="Tipos de contenido y redirecciones (como en UserController)"
<?php
// Respuesta JSON en la API REST de ProyectoNetflix
header('Content-Type: application/json; charset=UTF-8');
http_response_code(200);

// Redirección HTTP 302 (siempre seguida de exit para detener el script)
header('Location: /login');
exit;
```

### Control de caché con cabeceras HTTP

Para controlar si navegadores y proxies intermedios cachean una respuesta dinámica (o para forzar que **nunca** se cacheen páginas privadas con datos de sesión), configuramos `Cache-Control`, `Expires` y `Last-Modified` usando **`gmdate()`** *(en PHP 8.6 `gmstrftime()` está obsoleta/eliminada)*:

```php title="Cabeceras de caché en PHP 8.6 (usando gmdate)"
<?php
// 1. Permitir caché pública durante 3 horas (ej. catálogo público estático)
$enTresHoras = gmdate('D, d M Y H:i:s \G\M\T', time() + 60 * 60 * 3);
header("Expires: $enTresHoras");
header('Cache-Control: public, max-age=10800');

// 2. Deshabilitar completamente la caché (ej. panel privado /user o checkout)
header('Expires: Mon, 26 Jul 1997 05:00:00 GMT');
header('Last-Modified: ' . gmdate('D, d M Y H:i:s \G\M\T'));
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
```

---

## Gestión del estado: Cookies y Sesiones

HTTP es un protocolo **sin estado (*stateless*)**: el servidor trata cada petición como si fuera la primera. Para mantener un carrito, recordar el tema visual o identificar al usuario autenticado existen dos mecanismos principales:

| Aspecto | Cookies (`$_COOKIE`) | Sesiones (`$_SESSION`) |
| --- | --- | --- |
| Dónde se guardan los datos | En el **navegador del cliente** | En el **servidor** (disco, Redis, BD...) |
| Qué viaja en la cabecera HTTP | Los propios pares `clave=valor` | Solo el identificador `PHPSESSID` |
| Capacidad | ~4 KB por cookie (límite práctico por dominio) | Solo limitada por el servidor |
| Seguridad | El usuario puede leer y modificar su contenido | Datos privados inaccesibles desde el cliente |
| Uso típico | Tema claro/oscuro, idioma, aceptar aviso legal | Usuario autenticado, carrito, mensajes *flash* |

### Cookies (`setcookie` y `$_COOKIE`)

En **PHP 8.6** la forma recomendada de crear una cookie es pasar el **array de opciones** con atributos de seguridad (`httponly`, `secure`, `samesite`):

```php title="Crear, leer y borrar una cookie de preferencia de tema"
<?php
// Crear cookie válida durante 30 días (debe llamarse ANTES de imprimir HTML)
setcookie('tema', 'oscuro', [
    'expires'  => time() + 60 * 60 * 24 * 30,
    'path'     => '/',
    'secure'   => false, // true en producción bajo HTTPS
    'httponly' => true,  // no accesible desde document.cookie en JS
    'samesite' => 'Lax', // protección básica frente a CSRF
]);

// Leer la cookie en peticiones posteriores
$temaActual = $_COOKIE['tema'] ?? 'claro';

// Borrar una cookie: reenviar con fecha en el pasado
setcookie('tema', '', [
    'expires' => time() - 3600,
    'path'    => '/',
]);
```

!!! info "Inspección y alternativas en cliente"
    Puedes inspeccionar las cookies en *DevTools → Application → Storage → Cookies*. Para preferencias que no necesite leer el servidor PHP, existe también la API del navegador [`localStorage`](https://developer.mozilla.org/es/docs/Web/API/Window/localStorage).

### Sesiones (`session_start` y `$_SESSION`)

Las sesiones almacenan los datos en el servidor y entregan al navegador únicamente una cookie identificadora (por defecto **`PHPSESSID`**). Cada script que necesite leer o escribir `$_SESSION` debe invocar **`session_start()`** al inicio (como hace `src/index.php` en la línea 10 de *ProyectoNetflix*):

```php title="Uso básico de sesiones entre dos scripts"
<?php
// pagina1.php
session_start();
$_SESSION['ultimo_genero'] = 'Ciencia Ficción';
echo 'ID de sesión actual: ' . session_id();
echo '<br><a href="pagina2.php">Ir a página 2</a>';
```

```php title="Recuperación en la siguiente petición"
<?php
// pagina2.php
session_start();
$genero = $_SESSION['ultimo_genero'] ?? 'Sin preferencia';
echo 'Último género consultado: ' . htmlspecialchars($genero, ENT_QUOTES, 'UTF-8');

// Eliminar una sola clave:
unset($_SESSION['ultimo_genero']);
```

#### Directivas clave de sesiones en `php.ini`

| Directiva `php.ini` | Función |
| --- | --- |
| `session.save_handler` | Almacén de sesiones (`files` por defecto; en producción suele usarse `redis` o `memcached`). |
| `session.save_path` | Carpeta del servidor donde se guardan los archivos `sess_*` (o ruta compartida en clúster). |
| `session.name` | Nombre de la cookie identificadora (por defecto `PHPSESSID`). |
| `session.auto_start` | Si se inicia sesión automáticamente en cada script (recomendado `0` / desactivado). |
| `session.cookie_lifetime` | Tiempo de vida en segundos (`0` = hasta cerrar el navegador). |
| `session.cookie_httponly` / `cookie_samesite` | Impide acceso desde JS (`1`) y mitiga ataques CSRF (`Lax` o `Strict`). |

- :lucide-book-open: [Configuración oficial de sesiones en PHP](https://www.php.net/manual/es/session.configuration.php)

<iframe class="anatomy-embed" src="../../assets/ud05/cookies-vs-sesiones.html" title="Figura 15: Persistencia HTTP con Cookies vs. Sesiones PHPSESSID" loading="lazy"></iframe>

---

## Autenticación de usuarios

Una sesión por sí sola mantiene el estado de un visitante anónimo. Al combinarla con un formulario de credenciales y contraseñas cifradas con *hash* construimos un **sistema de autenticación** completo, exactamente como está implementado en **ProyectoNetflix26-27**:

1. **Registro seguro (`User.php`):** nunca guardamos contraseñas en texto plano ni con `md5()`. Usamos **`password_hash($password, PASSWORD_DEFAULT)`**.
2. **Formulario de login (`frontend/login.html`):** envía `email` y `password` por `POST /signin`.
3. **Verificación (`UserController::signin()`):** busca al usuario por email, valida con **`password_verify()`**, regenera el ID de sesión (`session_regenerate_id(true)` para prevenir *session fixation*) y guarda el usuario en `$_SESSION['user']`.
4. **Protección de rutas (`src/index.php`):** un filtro (`auth`) comprueba `isset($_SESSION['user'])` antes de entrar en rutas privadas (`/user`, `/user/create`, `/user/{id}/edit`).
5. **Cierre de sesión (`UserController::logout()`):** vacía `$_SESSION`, expira la cookie `PHPSESSID`, llama a `session_destroy()` y redirige a `/`.

```php title="Filtro auth y rutas protegidas en ProyectoNetflix (src/index.php)"
<?php
session_start();

$router->filter('auth', function () {
    if (!isset($_SESSION['user'])) {
        header('Location: /login');
        return false;
    }
});

// Rutas protegidas: ejecutan 'auth' antes del controlador
$router->get('/user', [UserController::class, 'index'], ['before' => 'auth']);
$router->get('/user/create', [UserController::class, 'create'], ['before' => 'auth']);
$router->get('/user/{id}/edit', [UserController::class, 'edit'], ['before' => 'auth']);

// Rutas públicas de autenticación
$router->get('/login', [UserController::class, 'login']);
$router->post('/signin', [UserController::class, 'signin']);
$router->get('/logout', [UserController::class, 'logout']);
```

```php title="Controlador de login y logout seguro (adaptado de UserController.php)"
<?php
public function signin(): void
{
    $email = trim($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';

    $usuario = UserModel::getUserByEmail($email);

    if ($usuario && password_verify($password, $usuario->getPassword())) {
        session_regenerate_id(true); // Previene fijación de sesión
        $_SESSION['user'] = $usuario;
        header('Location: /user');
        exit;
    }

    $error = 'Credenciales incorrectas.';
    include_once 'app/Views/error.php';
}

public function logout(): void
{
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(
            session_name(),
            '',
            time() - 42000,
            $params['path'],
            $params['domain'],
            $params['secure'],
            $params['httponly']
        );
    }
    session_destroy();
    header('Location: /');
    exit;
}
```

<iframe class="anatomy-embed" src="../../assets/ud05/flujo-autenticacion.html" title="Figura 16: Flujo de autenticación en ProyectoNetflix (Login, filtro auth y Logout)" loading="lazy"></iframe>

!!! note "Autenticación en producción"
    En aplicaciones reales de gran escala no suele gestionarse todo manualmente: los frameworks como **Laravel** (UD7) proveen sistemas completos con protección CSRF, limitación de intentos (*rate limiting*), restablecimiento de contraseña y estándares como **OAuth 2.0 / OpenID Connect** o tokens **JWT** para APIs REST (UD8).

---

## Herramientas web

El criterio **`CE4f`** evalúa el uso de herramientas profesionales para registrar eventos, documentar, automatizar y probar nuestras aplicaciones web.

### Registro de eventos con Monolog 3 (PSR-3)

[**Monolog**](https://github.com/Seldaek/monolog) es la biblioteca estándar de *logging* en PHP (compatible con **PSR-3** y utilizada internamente por Laravel y Symfony). En **PHP 8.6** instalamos **Monolog 3**:

```bash
composer require monolog/monolog:^3.0
```

Conviene registrar logs para auditar inicios de sesión, errores de validación, transacciones críticas, caídas de base de datos y métricas de diagnóstico. Monolog soporta los **8 niveles PSR-3** mediante el *enum* `Monolog\Level`:

| Nivel (`Monolog\Level`) | Código | Cuándo usarlo |
| --- | :---: | --- |
| `Level::Debug` | `100` | Información detallada de depuración (solo desarrollo). |
| `Level::Info` | `200` | Eventos normales relevantes (p. ej. login exitoso de un usuario). |
| `Level::Notice` | `250` | Eventos normales pero significativos. |
| `Level::Warning` | `300` | Incidencias no fatales (p. ej. intento de login fallido o recurso ausente). |
| `Level::Error` | `400` | Errores de ejecución que requieren seguimiento sin tumbar el servicio. |
| `Level::Critical` | `500` | Excepciones graves o fallo de un componente esencial. |
| `Level::Alert` | `550` | Requiere acción inmediata (p. ej. base de datos caída; suele notificar por correo/Slack). |
| `Level::Emergency` | `600` | Sistema completamente inutilizable. |

#### Canales, manejadores, procesadores y formateadores

Cada instancia de `Logger` define un **canal** (p. ej. `'auth'`, `'catalogo'`) y una pila de **manejadores (*handlers*)** que se evalúan en orden LIFO:

- **`StreamHandler($ruta, $nivel)`**: escribe en un fichero (`logs/app.log`) o en la salida de error del contenedor Docker (`php://stderr`).
- **`RotatingFileHandler($ruta, $maxFiles, $nivel)`**: rota automáticamente el archivo por fecha.
- **`NativeMailerHandler(...)`**: envía alertas críticas por email.
- **Procesadores (`pushProcessor`)**: enriquecen cada entrada con datos extra (`IntrospectionProcessor` añade archivo/línea, `WebProcessor` añade URI/IP, `GitProcessor` añade rama/commit).
- **Formateadores (`setFormatter`)**: definen la salida (`LineFormatter`, `HtmlFormatter`, `JsonFormatter`).

```php title="Configuración de Monolog 3 con contexto, procesador y formateador JSON"
<?php
declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Monolog\Formatter\JsonFormatter;
use Monolog\Handler\RotatingFileHandler;
use Monolog\Handler\StreamHandler;
use Monolog\Level;
use Monolog\Logger;
use Monolog\Processor\WebProcessor;

$log = new Logger('auth');

$fileHandler = new RotatingFileHandler(__DIR__ . '/logs/netflix.log', 7, Level::Info);
$fileHandler->setFormatter(new JsonFormatter());

$log->pushHandler($fileHandler);
$log->pushHandler(new StreamHandler('php://stderr', Level::Warning));
$log->pushProcessor(new WebProcessor());

// El segundo parámetro es el array asociativo de contexto:
$log->info('Inicio de sesión correcto', ['email' => 'elena@netflix.local']);
$log->warning('Contraseña incorrecta', ['email' => 'elena@netflix.local', 'intentos' => 3]);
```

#### Patrón Factoría devolviendo `Psr\Log\LoggerInterface`

Para no acoplar nuestras clases a Monolog ni repetir su configuración, encapsulamos la creación en una factoría (*Factory Method*) tipada con la interfaz estándar **`Psr\Log\LoggerInterface`**:

```php title="src/app/Util/LogFactory.php"
<?php
declare(strict_types=1);

namespace Matomas\Proyecto1\Util;

use Monolog\Handler\StreamHandler;
use Monolog\Level;
use Monolog\Logger;
use Psr\Log\LoggerInterface;

class LogFactory
{
    public static function getLogger(string $canal = 'proyectoNetflix'): LoggerInterface
    {
        $log = new Logger($canal);
        $log->pushHandler(new StreamHandler(__DIR__ . '/../../logs/app.log', Level::Debug));
        return $log;
    }
}
```

- :lucide-book-open: [Handlers, Formatters y Processors en Monolog](https://github.com/Seldaek/monolog/blob/main/doc/02-handlers-formatters-processors.md) · [Patrón Factory Method (Refactoring.Guru)](https://refactoring.guru/es/design-patterns/factory-method)

---

### Documentación automática con *phpDocumentor*

[**phpDocumentor**](https://www.phpdoc.org/) analiza los comentarios estructurados (*DocBlocks*) de nuestro código fuente y genera automáticamente un sitio web HTML con toda la documentación de la API (similar a *Javadoc*).

#### Ejecución con Docker (recomendado) o binario `.phar`

```bash
# Opción 1 (recomendada): contenedor efímero Docker sin instalar nada localmente
docker run --rm -v "$(pwd)":/data phpdoc/phpdoc:3 -d ./src/app -t ./docs/api

# Opción 2: binario ejecutable phpDocumentor.phar
curl -LO https://phpdoc.org/phpDocumentor.phar
chmod +x phpDocumentor.phar
./phpDocumentor.phar -d ./src/app -t ./docs/api
```

#### Etiquetas principales en un *DocBlock*

- **Clases:** `@package` (namespace), `@author`.
- **Propiedades:** `@var tipo descripción`.
- **Métodos / funciones:** `@param tipo $nombre descripción`, `@throws Excepcion descripción`, `@return tipo descripción`.

```php title="Ejemplo de DocBlock documentando User en ProyectoNetflix"
<?php
/**
 * Representa un usuario registrado en la plataforma ProyectoNetflix.
 *
 * Gestiona las credenciales cifradas, los datos de perfil y la validación
 * previa al almacenamiento en base de datos.
 *
 * @package Matomas\Proyecto1\Class
 * @author  Miguel Ángel Tomás <ma.tomasamat@edu.gva.es>
 */
class User
{
    /**
     * Listado de contenidos reproducidos por el usuario.
     * @var array<int, string>
     */
    private array $usedContent = [];

    /**
     * Valida los datos de registro de un nuevo usuario.
     *
     * @param array<string, mixed> $userData Datos recibidos desde $_POST o JSON.
     * @return array<string, string>|true True si es válido o mapa de errores por campo.
     */
    public static function validateUserCreation(array $userData): array|true
    {
        // ...
    }
}
```

Tras ejecutar el comando, abre `docs/api/index.html` en el navegador para explorar clases, métodos y jerarquías.

---

### *Web Scraping* ético en PHP

El ***web scraping*** consiste en automatizar peticiones HTTP para extraer información estructurada del HTML público de un sitio web.

!!! warning "Legalidad y ética: respeta siempre `robots.txt` y los términos de uso"
    Antes de extraer datos de cualquier sitio externo, revisa su archivo `/robots.txt` y sus condiciones legales. Nunca hagas *scraping* de contenido protegido detrás de login sin autorización ni sobrecargues un servidor con peticiones masivas. Para prácticas seguras usamos sitios diseñados para pruebas como [`https://books.toscrape.com/`](https://books.toscrape.com/).

#### De Goutte (legado) a `Symfony\Component\BrowserKit\HttpBrowser`

Históricamente se usaba `fabpot/goutte`, pero el propio equipo de Symfony la marcó como **obsoleta** porque toda su funcionalidad pasó directamente al componente oficial **`symfony/browser-kit`** combinado con `symfony/http-client`, `symfony/dom-crawler` y `symfony/css-selector` (conservando exactamente los mismos métodos `request()`, `filter()`, `selectLink()` y `click()`):

```bash
composer require symfony/browser-kit symfony/http-client symfony/css-selector
```

```php title="Extracción con selectores CSS y recorrido de paginación (Crawler)"
<?php
declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Symfony\Component\BrowserKit\HttpBrowser;
use Symfony\Component\HttpClient\HttpClient;

$browser = new HttpBrowser(HttpClient::create(['timeout' => 30]));
$crawler = $browser->request(
    'GET',
    'https://books.toscrape.com/catalogue/category/books/fantasy_19/index.html'
);

$precios = [];
$continuar = true;

while ($continuar) {
    $crawler->filter('.row li article div.product_price p.price_color')->each(
        function ($node) use (&$precios): void {
            // Eliminamos el símbolo de moneda (£) y convertimos a float
            $soloNumero = preg_replace('/[^0-9.]/', '', $node->text());
            $precios[] = (float) $soloNumero;
        }
    );

    $siguiente = $crawler->selectLink('next');
    if ($siguiente->count() > 0) {
        $crawler = $browser->click($siguiente->link());
    } else {
        $continuar = false;
    }
}

echo 'Libros analizados: ' . count($precios) . ' · Suma total: £' . number_format(array_sum($precios), 2);
```

---

### Pruebas unitarias y TDD con PHPUnit

Las pruebas unitarias automatizadas verifican que cada clase y función se comporta como se espera y evitan regresiones al refactorizar. La metodología **TDD (*Test Driven Development*)** organiza el desarrollo en un ciclo continuo de tres fases: **Rojo** (escribir el test que falla) → **Verde** (implementar el código mínimo para que pase) → **Refactor** (mejorar el diseño manteniendo los tests en verde).

<iframe class="anatomy-embed" src="../../assets/ud05/ciclo-tdd-monolog.html" title="Figura 17: Ciclo TDD Rojo, Verde y Refactor con PHPUnit" loading="lazy"></iframe>

#### Instalación y configuración en `composer.json`

En **PHP 8.6** instalamos **PHPUnit** como dependencia de desarrollo (`--dev`, de modo que no se instala en producción) y definimos atajos en `scripts`:

```bash
composer require --dev phpunit/phpunit
```

```json title="composer.json (extracto de scripts de pruebas y cobertura)"
{
    "scripts": {
        "test": "phpunit --testdox --colors=always tests",
        "coverage": "phpunit --coverage-html coverage --coverage-filter src/app tests"
    }
}
```

#### Estructura, aserciones, `#[DataProvider]` y excepciones

- Cada clase de prueba se guarda en `tests/`, hereda de `PHPUnit\Framework\TestCase` y su nombre termina en `Test`.
- Cada método público de prueba comienza por `test` (o lleva el atributo `#[Test]`).

| Aserción / Expectativa | Qué comprueba |
| --- | --- |
| `assertTrue($cond)` / `assertFalse($cond)` | Comprueba exactamente `true` o `false`. |
| `assertSame($esperado, $actual)` | Igualdad **estricta** (`===`, mismo valor y mismo tipo). Recomendada por defecto. |
| `assertEquals($esperado, $actual)` | Igualdad no estricta (`==`). |
| `assertArrayHasKey($k, $arr)` / `assertContains($v, $arr)` | Existencia de clave o valor dentro de un array. |
| `assertIsArray($v)` / `assertCount($n, $arr)` | Tipo array y número exacto de elementos. |
| `expectOutputString($txt)` / `expectOutputRegex($rx)` | Verifica la salida impresa por `echo`/`print` (se declara **antes** de invocar el método). |
| `expectException(Clase::class)` / `expectExceptionMessage($m)` | Verifica que el código lanza la excepción esperada (también declarada antes de invocar). |

```php title="tests/UserTest.php (con #[DataProvider] moderno de PHPUnit 11/12)"
<?php
declare(strict_types=1);

namespace Tests;

use Matomas\Proyecto1\Class\User;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

final class UserTest extends TestCase
{
    public function testCreaUsuarioConPasswordCifrada(): void
    {
        $user = User::createFromArray([
            'name'     => 'Elena',
            'email'    => 'elena@netflix.local',
            'password' => 'Secreta123!',
        ]);

        $this->assertSame('Elena', $user->getName());
        $this->assertNotSame('Secreta123!', $user->getPassword());
        $this->assertTrue(password_verify('Secreta123!', $user->getPassword()));
    }

    /**
     * @return array<string, array{array<string, mixed>, bool}>
     */
    public static function datosRegistroProvider(): array
    {
        return [
            'registro_valido' => [
                ['name' => 'Carlos', 'email' => 'carlos@nfx.es', 'password' => 'ClaveSegura99'],
                true,
            ],
            'email_invalido' => [
                ['name' => 'Carlos', 'email' => 'sin-arroba', 'password' => 'ClaveSegura99'],
                false,
            ],
            'password_corta' => [
                ['name' => 'Carlos', 'email' => 'carlos@nfx.es', 'password' => 'a'],
                false,
            ],
        ];
    }

    #[DataProvider('datosRegistroProvider')]
    public function testValidacionRegistro(array $datos, bool $esValido): void
    {
        $resultado = User::validateUserCreation($datos);
        $this->assertSame($esValido, $resultado === true);
    }
}
```

#### Cobertura de código y métrica CRAP

Para generar informes HTML de cobertura con `composer coverage` necesitamos habilitar **Xdebug** en modo cobertura dentro de `php.ini` / `debug.ini` (como configuramos en el entorno Docker de la UD1):

```ini title=".docker/debug.ini"
xdebug.mode=debug,coverage
```

El informe muestra el porcentaje de líneas cubiertas (objetivo orientativo en lógica crítica: 80 %–100 %) y el índice **CRAP (*Change Risk Anti-Patterns*)**, que combina complejidad ciclomática con falta de pruebas; conviene mantenerlo **por debajo de 5** en cada método.

!!! info "Para profundizar en PHPUnit"
    - Configuración completa en `phpunit.xml` ([documentación oficial](https://docs.phpunit.de/en/latest/configuration.html)).
    - Ciclo de vida de pruebas con `setUp()`, `tearDown()`, `setUpBeforeClass()` y `tearDownAfterClass()`.
    - Dobles de prueba (*mocks* y *stubs*) mediante `$this->createMock(...)` y dependencias entre tests con `#[Depends('...')]`.

---

## Actividades

El boletín completo de la unidad reúne las 10 prácticas adaptadas al proyecto de clase:

- :lucide-clipboard-list: [Boletín completo de ejercicios UD5](../../ejercicios/ud05.md)

| # | Actividad | Criterios de evaluación |
| --- | --- | --- |
| 1 | [Uso de `$_SERVER` para información de la petición](../../ejercicios/ud05.md#uso-de-server-para-informacion-de-la-peticion) | `CE4a` |
| 2 | [Configuración de cabeceras HTTP para control de caché](../../ejercicios/ud05.md#configuracion-de-cabeceras-http-para-control-de-cache) | `CE4a`, `CE4c` |
| 3 | [Gestión de preferencias de usuario con cookies](../../ejercicios/ud05.md#gestion-de-preferencias-de-usuario-con-cookies) | `CE4a`, `CE4c` |
| 4 | [Mantenimiento de un carrito de compras con sesiones](../../ejercicios/ud05.md#mantenimiento-de-un-carrito-de-compras-con-sesiones) | `CE4b` |
| 5 | [Sistema de login y logout básico](../../ejercicios/ud05.md#sistema-de-login-y-logout-basico) | `CE4d`, `CE4e` |
| 6 | [Validación de formularios en el servidor](../../ejercicios/ud05.md#validacion-de-formularios-en-el-servidor) | `CE4f` |
| 7 | [Implementación de «Sticky Forms»](../../ejercicios/ud05.md#implementacion-de-sticky-forms) | `CE4f` |
| 8 | [Subida segura de archivos](../../ejercicios/ud05.md#subida-segura-de-archivos) | `CE4f` |
| 9 | [Integración de Monolog para registro de eventos](../../ejercicios/ud05.md#integracion-de-monolog-para-registro-de-eventos) | `CE4f` |
| 10 | [Documentación de código con phpDocumentor](../../ejercicios/ud05.md#documentacion-de-codigo-con-phpdocumentor) | `CE4f` |

---

## Vídeos

- :lucide-youtube: [Vídeo de apoyo · Persistencia, cookies, sesiones y herramientas en PHP](https://youtu.be/EIe8XMrnG3Y)

---

## Referencias

- [Cookies en PHP (Manual oficial)](https://www.php.net/manual/es/features.cookies.php)
- [Manejo de sesiones en PHP (Manual oficial)](https://www.php.net/manual/es/book.session.php)
- [Documentación oficial de PHPUnit](https://docs.phpunit.de/en/latest/)
- [Documentación oficial de Monolog](https://github.com/Seldaek/monolog)
- [Documentación oficial de phpDocumentor](https://www.phpdoc.org/)
- [Tutorial de Composer (DesarrolloWeb)](https://desarrolloweb.com/manuales/tutorial-composer.html)
- [Web Scraping with PHP – How to Crawl Web Pages Using Open Source Tools (freeCodeCamp)](https://www.freecodecamp.org/news/web-scraping-with-php-crawl-web-pages/)
- [PHP Monolog (ZetCode)](https://zetcode.com/php/monolog/)
- [Unit Testing con PHPUnit — Parte 1](https://medium.com/@emilianozublena/unit-testing-con-phpunit-parte-1-148c6d73e822), de Emiliano Zublena
- [Apuntes de Desarrollo Web en Entorno Servidor](https://aitor-medrano.github.io/dwes2122/02php.html#php) de Aitor Medrano
