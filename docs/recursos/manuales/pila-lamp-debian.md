# Instalación de la pila LAMP en Debian

La pila **LAMP** (*Linux + Apache + MariaDB + PHP*) permite desplegar aplicaciones web dinámicas directamente en un servidor Linux sin utilizar contenedores.

## 1. Instalación de Apache, MariaDB y PHP

```bash title="Instalación de paquetes base en Debian"
sudo apt update && sudo apt upgrade -y
sudo apt install -y apache2 mariadb-server php libapache2-mod-php php-mysql php-xml php-mbstring php-curl
sudo mysql_secure_installation
```

### Gestión del servicio Apache con `systemd`

- `sudo systemctl start apache2` / `stop` / `restart`
- `sudo systemctl reload apache2` *(recarga configuración sin cortar conexiones activas)*
- `sudo systemctl enable apache2` / `disable` *(arranque automático con el sistema)*

### Directorios clave de Apache en Debian

| Ruta | Función |
| :--- | :--- |
| `/var/www/html` | *DocumentRoot* por defecto |
| `/etc/apache2/apache2.conf` y `ports.conf` | Configuración global y puertos de escucha (`80`, `443`) |
| `/etc/apache2/sites-available/` y `sites-enabled/` | Definición y activación de *VirtualHosts* (`a2ensite` / `a2dissite`) |
| `/etc/apache2/mods-available/` y `mods-enabled/` | Módulos disponibles y activos (`a2enmod` / `a2dismod`) |
| `/var/log/apache2/access.log` y `error.log` | Registros de accesos y errores |

## 2. Creación de usuario en MariaDB

```sql title="Creación de usuario específico en la consola mariadb"
CREATE USER 'dwes_user'@'localhost' IDENTIFIED BY 'clave_segura';
GRANT ALL PRIVILEGES ON dawmobiliaria.* TO 'dwes_user'@'localhost';
FLUSH PRIVILEGES;
```

## 3. Configurar un *VirtualHost*

```apache title="/etc/apache2/sites-available/dawmobiliaria.local.conf"
<VirtualHost *:80>
    ServerName dawmobiliaria.local
    DocumentRoot /var/www/dawmobiliaria/public

    <Directory /var/www/dawmobiliaria/public>
        Options -Indexes +FollowSymLinks
        AllowOverride All
        Require all granted
    </Directory>

    ErrorLog ${APACHE_LOG_DIR}/dawmobiliaria-error.log
    CustomLog ${APACHE_LOG_DIR}/dawmobiliaria-access.log combined
</VirtualHost>
```

```bash title="Activar sitio, módulo rewrite y verificar sintaxis"
sudo a2enmod rewrite
sudo a2ensite dawmobiliaria.local.conf
sudo apache2ctl configtest
sudo systemctl reload apache2
```

!!! warning "Seguridad tras la comprobación"
    Si creas un fichero temporal `info.php` con `phpinfo();` para verificar la versión de PHP, **elimínalo siempre al terminar** para no exponer información sensible del servidor.

---

[:lucide-arrow-left: Volver a manuales adicionales](index.md)
