# Docker Compose v2 (`docker compose`)

El antiguo binario independiente `docker-compose` (v1, con guion) quedó obsoleto y fue sustituido por el plugin oficial **`docker compose`** (v2+, con espacio), integrado directamente en el CLI de Docker.

## Instalar o actualizar en Debian / Ubuntu

Si tienes instalada la versión antigua `docker-compose` v1, retírala e instala el plugin oficial:

```bash title="Instalar o actualizar Docker Compose v2 en Linux"
sudo apt-get update
sudo apt-get remove -y docker-compose
sudo apt-get install -y docker-compose-plugin
docker compose version
```

En **Windows** y **macOS**, `docker compose` v2 ya viene incluido y actualizado automáticamente dentro de **Docker Desktop**.

## Documentación oficial

- [Instalación oficial de Docker Compose](https://docs.docker.com/compose/install/)
- [Curso de introducción a Docker — Sergi García Barea](https://sergarb1.github.io/CursoIntroduccionADocker/)

---

[:lucide-arrow-left: Volver a manuales adicionales](index.md)
