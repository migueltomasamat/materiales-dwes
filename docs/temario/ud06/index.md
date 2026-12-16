---
hide:
  - navigation
---

# UD6. Acceso a datos

- **Resultado de aprendizaje asociado:** [RA6. Desarrolla aplicaciones web de acceso a almacenes de datos, aplicando medidas para mantener la seguridad y la integridad de la información](../../guia/resultados-aprendizaje/ra6.md) *(10 % del módulo)*
- **Temas clave:** `sqlite` · `mariadb` · `sql` · `mysqli` · `pdo` · `sentencias-preparadas` · `blob` · `nosql` · `mongodb`
- **Proyecto de referencia en clase:** [ProyectoNetflix26-27 (rama `mejoras`)](https://github.com/migueltomasamat/ProyectoNetflix26-27/tree/mejoras)
- **Práctica relacionada:** [Boletín de ejercicios UD6](../../ejercicios/ud06.md)

!!! tip "Ejemplos conectados con el proyecto de clase"
    Todos los ejemplos de acceso a datos siguen el esquema real de [**ProyectoNetflix26-27**](https://github.com/migueltomasamat/ProyectoNetflix26-27/tree/mejoras) (`sql/database.sql` con `users`, `peliculas` y `users_peliculas`, además de `src/app/Models/UserModel.php`), ejecutado sobre **PHP 8.6**, **MariaDB 11** y **MongoDB 7** en Docker.

---

## Persistencia y bases de datos embebidas (SQLite)

Existen diversas formas de persistir información en el servidor: desde ficheros planos (UD3) hasta bases de datos **embebidas** (SQLite), bases de datos **relacionales cliente-servidor** (MariaDB, MySQL, PostgreSQL) o bases de datos **NoSQL** (MongoDB, Redis).

Una **base de datos embebida** se integra directamente dentro de la aplicación mediante una librería, sin proceso de servidor externo:

- **Sin servidor:** no requiere ningún *daemon* independiente.
- **Cero configuración:** lista para usar al instante.
- **Portátil y ligera:** toda la base de datos cabe en un único fichero local (`.db` / `.sqlite`), muy utilizada en Android, iOS, prototipos y baterías de tests.

### Conexión y CRUD básico con SQLite mediante PDO

Si el fichero `netflix.db` no existe, el driver `pdo_sqlite` lo crea automáticamente:

```php title="Conexión, creación de tablas y CRUD en SQLite con PDO"
<?php
declare(strict_types=1);

try {
    $db = new PDO('sqlite:' . __DIR__ . '/netflix.db');
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // 1. Creación de tablas
    $db->exec('CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL
    )');

    $db->exec('CREATE TABLE IF NOT EXISTS peliculas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        titulo TEXT NOT NULL,
        genero TEXT NOT NULL,
        anio INTEGER NOT NULL
    )');

    // 2. Insertar (Create)
    $stmt = $db->prepare('INSERT OR IGNORE INTO peliculas (titulo, genero, anio) VALUES (:titulo, :genero, :anio)');
    $stmt->execute([
        ':titulo' => 'Inception',
        ':genero' => 'Ciencia Ficción',
        ':anio'   => 2010,
    ]);

    // 3. Leer (Read)
    $peliculas = $db->query('SELECT * FROM peliculas')->fetchAll(PDO::FETCH_ASSOC);

    // 4. Actualizar (Update)
    $upd = $db->prepare('UPDATE peliculas SET anio = :anio WHERE titulo = :titulo');
    $upd->execute([':anio' => 2010, ':titulo' => 'Inception']);

    // 5. Eliminar (Delete)
    $del = $db->prepare('DELETE FROM peliculas WHERE id = :id');
    $del->execute([':id' => 999]);
} catch (PDOException $e) {
    echo 'Error SQLite: ' . $e->getMessage();
}
```

---

## Acceso a bases de datos relacionales (MariaDB / MySQL)

En una arquitectura web clásica de **3 niveles** (repasa la [Figura 4 de la UD1](../ud01/index.md#arquitectura-de-3-capas)), el navegador envía la petición a Apache + PHP 8.6 y la capa de modelos se comunica con el servidor de base de datos (**MariaDB 11** en nuestro entorno Docker de clase).

### Entorno local y administración con phpMyAdmin

Aunque existen paquetes todo-en-uno como [XAMPP](https://www.apachefriends.org/es/download.html) o [Laragon](https://laragon.org/), en clase trabajamos con **Docker Compose** (partiendo de la plantilla `proyecto.zip` de la [UD1](../ud01/index.md#configuracion-de-docker-para-el-proyecto)) levantando `php:8.6-apache`, `mariadb:11` y `phpmyadmin` (accesible habitualmente en `http://localhost:8000` o `http://localhost:8080`).

Al crear una base de datos nueva desde **phpMyAdmin** (o por SQL), establece siempre el cotejamiento **`utf8mb4_unicode_ci`** para admitir correctamente tildes, `ñ`, alfabetos internacionales y emojis. Desde phpMyAdmin dispones de pestañas para explorar **Estructura**, ejecutar **SQL**, **Buscar**, **Exportar/Importar** volcados `.sql`, revisar **Operaciones** y visualizar relaciones gráficas en **Más → Diseñador**.

### Esquema relacional real de *ProyectoNetflix* (`sql/database.sql`)

```sql title="sql/database.sql (esquema simplificado de ProyectoNetflix)"
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    address VARCHAR(255),
    phone VARCHAR(16),
    birthdate DATE,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE peliculas (
    uuid CHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    length INT NOT NULL,
    synopsis LONGTEXT,
    type VARCHAR(50)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE users_peliculas (
    id_user INT NOT NULL,
    uuid_pelicula CHAR(36) NOT NULL,
    PRIMARY KEY (id_user, uuid_pelicula),
    CONSTRAINT fk_up_user FOREIGN KEY (id_user) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_up_peli FOREIGN KEY (uuid_pelicula) REFERENCES peliculas(uuid) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### Breve referencia a MySQLi

PHP ofrece dos extensiones principales para MariaDB/MySQL:

- **`mysqli`**: específica solo para MySQL/MariaDB, con interfaz procedimental y orientada a objetos (`mysqli_connect()`, `mysqli_prepare()`, `mysqli_query()`).
- **`PDO` (*PHP Data Objects*)**: interfaz orientada a objetos **independiente del motor** (MySQL, MariaDB, PostgreSQL, SQLite, SQL Server...), con manejo nativo de excepciones y parámetros con nombre. **Es el estándar que utilizamos en el módulo.**

```php title="Referencia rápida: conexión básica con MySQLi"
<?php
// En Docker, el host es el nombre del servicio definido en docker-compose.yml (ej. "mariadb")
$conexion = mysqli_connect('mariadb', 'usuario', 'secreto', 'netflix');

if (mysqli_connect_errno()) {
    exit('Error de conexión MySQLi: ' . mysqli_connect_error());
}

$resultado = mysqli_query($conexion, 'SELECT id, name FROM users');
while ($fila = mysqli_fetch_assoc($resultado)) {
    echo $fila['id'] . ' - ' . htmlspecialchars($fila['name'], ENT_QUOTES, 'UTF-8') . '<br>';
}
mysqli_close($conexion);
```

---

## PHP Data Objects (PDO)

### Conexión segura y credenciales en `.env`

Nunca escribas contraseñas de base de datos directamente en el código ni las subas a Git. En *ProyectoNetflix* cargamos las variables desde `.env` mediante `vlucas/phpdotenv` (`src/index.php`) y centralizamos la conexión en una clase reutilizable:

```php title="src/app/Models/Database.php (conexión PDO centralizada con .env)"
<?php
declare(strict_types=1);

namespace Matomas\Proyecto1\Models;

use PDO;

final class Database
{
    private static ?PDO $conexion = null;

    public static function getConnection(): PDO
    {
        if (self::$conexion === null) {
            $host = $_ENV['MARIADB_HOST'] ?? 'mariadb';
            $db   = $_ENV['MARIADB_DBNAME'] ?? 'netflix';
            $user = $_ENV['MARIADB_USER'] ?? 'root';
            $pass = $_ENV['MARIADB_PASSWORD'] ?? '';

            $dsn = "mysql:host=$host;dbname=$db;charset=utf8mb4";

            self::$conexion = new PDO($dsn, $user, $pass, [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION, // Lanza PDOException
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,       // Arrays asociativos por defecto
                PDO::ATTR_EMULATE_PREPARES   => false,                  // Sentencias preparadas reales
            ]);
        }

        return self::$conexion;
    }
}
```

### Sentencias preparadas y prevención de SQL Injection

Las **sentencias preparadas** separan completamente la estructura SQL de los datos recibidos del usuario, neutralizando los ataques de **inyección SQL (*SQL Injection*)** y permitiendo reutilizar el plan de ejecución en el servidor:

1. **`prepare($sql)`**: compila la plantilla SQL con marcadores posicionales (`?`) o nominales (`:email`).
2. **`bindValue()` / `bindParam()`** (o pasar el array directamente a `execute([...])`).
   - **`bindValue(':cant', $valor)`**: enlaza el valor que tiene la variable **en ese instante** (por valor; la opción más habitual).
   - **`bindParam(':cant', $valor)`**: enlaza la variable **por referencia** (se evalúa al llamar a `execute()`, útil dentro de un bucle).
3. **`execute()`**: ejecuta la sentencia y permite comprobar filas afectadas con **`rowCount()`** o el ID autogenerado en un `INSERT` con **`$pdo->lastInsertId()`**.

<iframe class="anatomy-embed" src="../../assets/ud06/pdo-sentencias-preparadas.html" title="Figura 6.1: Sentencias preparadas en PDO frente a Inyección SQL" loading="lazy"></iframe>

### Operaciones CRUD, `LIKE` y paginación en *ProyectoNetflix*

```php title="CRUD completo con PDO (inspirado en src/app/Models/UserModel.php)"
<?php
declare(strict_types=1);

$pdo = Database::getConnection();

// INSERT + lastInsertId()
$sql = 'INSERT INTO users (name, address, phone, birthdate, password, email)
        VALUES (:nombre, :direccion, :telefono, :fechanac, :contrasenya, :correo)';
$stmt = $pdo->prepare($sql);
$stmt->execute([
    ':nombre'      => $user->getName(),
    ':direccion'   => $user->getAddress(),
    ':telefono'    => $user->getPhone(),
    ':fechanac'    => $user->getBirthdate()->format('Y-m-d'),
    ':contrasenya' => password_hash($passwordPlano, PASSWORD_DEFAULT),
    ':correo'      => $user->getEmail(),
]);
$nuevoId = (int) $pdo->lastInsertId();

// Búsqueda segura con LIKE (el comodín % va SIEMPRE en el parámetro PHP, nunca en la SQL)
$busqueda = trim($_GET['q'] ?? '');
$stmtBuscar = $pdo->prepare('SELECT id, name, email FROM users WHERE name LIKE :q OR email LIKE :q');
$stmtBuscar->execute([':q' => '%' . $busqueda . '%']);
$coincidencias = $stmtBuscar->fetchAll();

// Paginación segura con LIMIT y OFFSET (enlazando como PDO::PARAM_INT)
$pagina = max(1, (int) ($_GET['page'] ?? 1));
$porPagina = 10;
$offset = ($pagina - 1) * $porPagina;

$stmtPag = $pdo->prepare('SELECT id, name, email FROM users ORDER BY id DESC LIMIT :lim OFFSET :off');
$stmtPag->bindValue(':lim', $porPagina, PDO::PARAM_INT);
$stmtPag->bindValue(':off', $offset, PDO::PARAM_INT);
$stmtPag->execute();
$paginaUsuarios = $stmtPag->fetchAll();

// UPDATE y DELETE con comprobación de filas afectadas
$stmtDel = $pdo->prepare('DELETE FROM users WHERE id = ?');
$stmtDel->execute([$idBorrar]);
$borrado = $stmtDel->rowCount() > 0;
```

- :lucide-book-open: [Constantes predefinidas de PDO](https://www.php.net/manual/es/pdo.constants.php) · [Guía práctica de PDO y objetos (PHP Delusions)](https://phpdelusions.net/pdo/objects)

### Modos de recuperación (`fetch` / `fetchAll`) y mapeo a objetos

Al leer resultados con `fetch()` (fila a fila, ideal para grandes conjuntos) o `fetchAll()` (todas las filas en un array) podemos elegir el formato devuelto:

- **`PDO::FETCH_ASSOC`**: array asociativo por nombre de columna (usado en `UserModel.php` junto a `User::createMultipleUsersFromArray()`).
- **`PDO::FETCH_NUM`**: array indexado numéricamente (`0, 1, 2...`).
- **`PDO::FETCH_BOTH`**: ambos índices a la vez (duplica memoria; evitar).
- **`PDO::FETCH_OBJ`**: objeto anónimo `stdClass`.
- **`PDO::FETCH_CLASS | PDO::FETCH_PROPS_LATE`**: instancia directamente objetos de tu propia clase de dominio llamando primero a `__construct()` y asignando después las columnas a sus propiedades.

<iframe class="anatomy-embed" src="../../assets/ud06/pdo-modos-fetch.html" title="Figura 6.2: Modos de lectura en PDO (FETCH_ASSOC, FETCH_NUM, FETCH_OBJ y FETCH_CLASS)" loading="lazy"></iframe>

### Login y contraseñas cifradas en BD

Al registrar un usuario nunca almacenamos la clave en claro: generamos un *hash* con **`password_hash($pass, PASSWORD_DEFAULT)`** (bcrypt/argon2 con *salt* aleatoria) y al autenticar comparamos con **`password_verify($passInput, $usuario['password'])`**, exactamente como vimos en `UserController::signin()` de la [UD5](../ud05/index.md#autenticacion-de-usuarios).

---

## Almacenamiento de imágenes en BD con `BLOB`

El tipo **`BLOB`** (`TINYBLOB`, `BLOB`, `MEDIUMBLOB` hasta 16 MB, `LONGBLOB` hasta 4 GB) permite almacenar datos binarios (imágenes, PDFs) directamente dentro de una columna de la base de datos.

!!! note "¿Fichero en disco (`uploads/`) o columna `BLOB`?"
    - **Sistema de ficheros + ruta en BD** *(recomendado en la mayoría de webs)*: menor tamaño de BD, caché directa por Nginx/Apache/CDN y copias de seguridad SQL más rápidas.
    - **Columna `MEDIUMBLOB` en BD**: útil cuando se exige que el binario viaje de forma atómica con el registro (transacciones y *dumps* autocontenidos).

```php title="Guardar y leer una carátula en MEDIUMBLOB con PDO"
<?php
declare(strict_types=1);

// 1. Inserción binaria con PDO::PARAM_LOB
$stream = fopen($_FILES['caratula']['tmp_name'], 'rb');
$stmt = $pdo->prepare('INSERT INTO caratulas (uuid_pelicula, mime, imagen) VALUES (:uuid, :mime, :img)');
$stmt->bindValue(':uuid', $uuidPelicula);
$stmt->bindValue(':mime', $mimeValidado); // validado previamente con finfo
$stmt->bindParam(':img', $stream, PDO::PARAM_LOB);
$stmt->execute();
fclose($stream);

// 2. Lectura y envío como imagen (o embebida en Base64)
$stmtSel = $pdo->prepare('SELECT mime, imagen FROM caratulas WHERE uuid_pelicula = :uuid');
$stmtSel->execute([':uuid' => $uuidPelicula]);
$fila = $stmtSel->fetch();

if ($fila) {
    $src = 'data:' . $fila['mime'] . ';base64,' . base64_encode($fila['imagen']);
    echo '<img src="' . $src . '" alt="Carátula" width="120">';
}
```

---

## Acceso a bases de datos NoSQL (MongoDB 7)

Las bases de datos **NoSQL** rompen con el modelo tabular rígido ofreciendo paradigmas clave-valor (Redis), documentales (MongoDB), columnares o de grafos. **MongoDB** almacena **documentos BSON** (equivalente binario a JSON) agrupados en **colecciones** (análogas a las tablas SQL, pero con esquema flexible).

### Configuración en Docker con PHP 8.6 + MongoDB 7

En **PHP 8.6** instalamos la extensión `mongodb` mediante `mlocati/php-extension-installer` (sin `pecl`, retirado en PHP 8.6) y la biblioteca de alto nivel con Composer:

```dockerfile title=".docker/Dockerfile (extracto con MariaDB + MongoDB + Xdebug)"
FROM php:8.6-apache

RUN a2enmod rewrite
WORKDIR /var/www/html

COPY --from=mlocati/php-extension-installer /usr/bin/install-php-extensions /usr/local/bin/
RUN install-php-extensions pdo_mysql pdo_sqlite intl zip gd mongodb apcu xdebug

COPY --from=composer:2 /usr/bin/composer /usr/local/bin/composer
```

```yaml title="docker-compose.yml (servicios MariaDB 11 + MongoDB 7 + Mongo Express)"
services:
  app:
    build:
      context: ./.docker
      dockerfile: Dockerfile
    volumes:
      - ./src:/var/www/html
    ports:
      - "8081:80"
    depends_on:
      - mariadb
      - mongo

  mariadb:
    image: mariadb:11
    environment:
      MARIADB_ROOT_PASSWORD: toor
      MARIADB_DATABASE: netflix
      MARIADB_USER: miguel
      MARIADB_PASSWORD: secret
    ports:
      - "3307:3306"
    volumes:
      - mariadb_data:/var/lib/mysql

  mongo:
    image: mongo:7
    restart: unless-stopped
    environment:
      MONGO_INITDB_ROOT_USERNAME: root
      MONGO_INITDB_ROOT_PASSWORD: example

  mongo-express:
    image: mongo-express:latest
    restart: unless-stopped
    ports:
      - "8001:8081"
    environment:
      ME_CONFIG_MONGODB_ADMINUSERNAME: root
      ME_CONFIG_MONGODB_ADMINPASSWORD: example
      ME_CONFIG_MONGODB_URL: mongodb://root:example@mongo:27017/
    depends_on:
      - mongo

volumes:
  mariadb_data:
```

Instalamos el cliente oficial dentro del contenedor:

```bash
composer require mongodb/mongodb
```

### Operaciones CRUD modernas en MongoDB (`MongoDB\Client`)

```php title="CRUD completo con mongodb/mongodb en PHP 8.6"
<?php
declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use MongoDB\Client;

// 1. Conectar y seleccionar base de datos y colección (se crean automáticamente al insertar)
$client = new Client('mongodb://root:example@mongo:27017');
$coleccion = $client->selectCollection('netflix', 'peliculas');

// 2. Insertar un documento (insertOne / insertMany)
$resInsert = $coleccion->insertOne([
    'titulo'     => 'Dune: Parte Dos',
    'anio'       => 2024,
    'duracion'   => 166,
    'generos'    => ['Ciencia Ficción', 'Aventura'],
    'disponible' => true,
]);
echo 'ID insertado: ' . $resInsert->getInsertedId() . '<br>';

// 3. Consultar documentos (find / findOne con proyección, sort, limit y skip)
$cursor = $coleccion->find(
    ['disponible' => true],
    ['sort' => ['anio' => -1], 'limit' => 10, 'skip' => 0]
);
foreach ($cursor as $doc) {
    echo htmlspecialchars($doc['titulo'], ENT_QUOTES, 'UTF-8') . " ({$doc['anio']})<br>";
}

// 4. Actualizar un documento (updateOne / updateMany con $set)
$coleccion->updateOne(
    ['titulo' => 'Dune: Parte Dos'],
    ['$set' => ['disponible' => false, 'duracion' => 167]]
);

// 5. Eliminar un documento (deleteOne / deleteMany)
$coleccion->deleteOne(['titulo' => 'Dune: Parte Dos']);
```

<iframe class="anatomy-embed" src="../../assets/ud06/sql-vs-nosql-netflix.html" title="Figura 6.3: Comparativa SQLite vs. MariaDB (SQL) vs. MongoDB (NoSQL) en ProyectoNetflix" loading="lazy"></iframe>

---

## Referencia rápida: tipos de datos en MariaDB / MySQL

### Cadenas y datos binarios

| Tipo | Capacidad máxima | Uso habitual |
| --- | --- | --- |
| `CHAR(n)` | Hasta 255 caracteres (longitud fija) | Códigos fijos (`CHAR(36)` para UUID, códigos ISO de país) |
| `VARCHAR(n)` | Variable (hasta 65.535 bytes por fila) | Nombres, emails, títulos, rutas de carátula |
| `TEXT` / `MEDIUMTEXT` / `LONGTEXT` | 64 KB / 16 MB / 4 GB | Sinopsis, reseñas largas, artículos |
| `BLOB` / `MEDIUMBLOB` / `LONGBLOB` | 64 KB / 16 MB / 4 GB | Imágenes o documentos binarios |
| `ENUM(...)` / `JSON` | Conjunto cerrado / documento JSON validado | Roles, clasificaciones, metadatos semiestructurados |

### Numéricos y fechas

| Tipo | Rango / precisión | Uso habitual |
| --- | --- | --- |
| `TINYINT` / `BOOLEAN` | 1 byte (`-128..127` o `0..255` unsigned) | Banderas `0/1`, edad, valoraciones |
| `SMALLINT` / `INT` / `BIGINT` | 2 / 4 / 8 bytes | Claves primarias autoincrementales, duraciones, contadores |
| `DECIMAL(p, s)` | Precisión exacta (p. ej. `DECIMAL(10,2)`) | **Siempre para importes monetarios y precios** |
| `FLOAT` / `DOUBLE` | Coma flotante aproximada (4 / 8 bytes) | Cálculos científicos o coordenadas GPS |
| `DATE` | `YYYY-MM-DD` (3 bytes) | Fecha de nacimiento (`birthdate`), fecha de estreno |
| `TIME` | `HH:MM:SS` (3 bytes) | Duraciones u horas sin fecha |
| `DATETIME` | `YYYY-MM-DD HH:MM:SS` (sin zona horaria) | Fechas de publicación o eventos locales |
| `TIMESTAMP` | Marca UTC (`1970..2038+`), actualización automática | `created_at` / `updated_at` de auditoría |

---

## Actividades

El boletín completo de la unidad reúne las 10 prácticas de acceso a datos adaptadas a *ProyectoNetflix*:

- :lucide-clipboard-list: [Boletín completo de ejercicios UD6](../../ejercicios/ud06.md)

| # | Actividad | Criterios de evaluación |
| --- | --- | --- |
| 1 | [Conexión a base de datos y consulta básica](../../ejercicios/ud06.md#conexion-a-base-de-datos-y-consulta-basica) | `CE6a`, `CE6b`, `CE6c`, `CE6d` |
| 2 | [Uso de PDO para acceso a datos](../../ejercicios/ud06.md#uso-de-pdo-para-acceso-a-datos) | `CE6a`, `CE6b` |
| 3 | [Inserción de datos en base de datos desde un formulario](../../ejercicios/ud06.md#insercion-de-datos-en-base-de-datos-desde-un-formulario) | `CE6b`, `CE6f` |
| 4 | [Actualización de registros en base de datos](../../ejercicios/ud06.md#actualizacion-de-registros-en-base-de-datos) | `CE6f` |
| 5 | [Eliminación de registros con confirmación](../../ejercicios/ud06.md#eliminacion-de-registros-con-confirmacion) | `CE6f` |
| 6 | [Búsqueda de productos en base de datos](../../ejercicios/ud06.md#busqueda-de-productos-en-base-de-datos) | `CE6c`, `CE6d`, `CE6f` |
| 7 | [Paginación de resultados de consulta](../../ejercicios/ud06.md#paginacion-de-resultados-de-consulta) | `CE6c`, `CE6d` |
| 8 | [Implementación de un conjunto de datos (Array de Objetos)](../../ejercicios/ud06.md#implementacion-de-un-conjunto-de-datos-array-de-objetos) | `CE6e` |
| 9 | [Manejo de errores en operaciones de base de datos](../../ejercicios/ud06.md#manejo-de-errores-en-operaciones-de-base-de-datos) | `CE6g` |
| 10 | [Documentación de la capa de acceso a datos](../../ejercicios/ud06.md#documentacion-de-la-capa-de-acceso-a-datos) | `CE6g` |

---

## Vídeos

- :lucide-youtube: [Vídeo de apoyo 1 · Conexión y consultas preparadas con PDO](https://youtu.be/rtyMvRiKwws)
- :lucide-youtube: [Vídeo de apoyo 2 · Persistencia avanzada y NoSQL con MongoDB](https://youtu.be/R5Kh96Fyfi0)

---

## Referencias

- [Manual oficial de PDO en PHP](https://www.php.net/manual/es/book.pdo.php)
- [Documentación oficial de MongoDB PHP Library](https://www.mongodb.com/docs/php-library/current/)
- [PHP Delusions · PDO Tutorial](https://phpdelusions.net/pdo)
- [Manejo de datos BLOB con PHP y MySQL](https://programacion.net/articulo/manejo_de_datos_blob_con_php_y_mysql_194), Programación en Castellano
- [Cómo utilizar el tipo de datos BLOB de MySQL para almacenar imágenes con PHP](https://www.digitalocean.com/community/tutorials/how-to-use-the-mysql-blob-data-type-to-store-images-with-php-on-ubuntu-18-04-es), DigitalOcean
- [Apuntes de Desarrollo Web en Entorno Servidor](https://aitor-medrano.github.io/dwes2122/02php.html#php) de Aitor Medrano
