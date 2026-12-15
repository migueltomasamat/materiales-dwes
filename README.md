# Desarrollo Web en Entorno Servidor (DWES)

Apuntes y materiales docentes del módulo **Desarrollo Web en Entorno Servidor** del Ciclo Formativo de Grado Superior en **Desarrollo de Aplicaciones Web (DAW)**.

## Desarrollo local

Este sitio está generado con [Zensical](https://zensical.org/).

```bash
# Vista previa local con recarga automática
uvx zensical serve

# Compilar el sitio estático en ./site
uvx zensical build --clean
```

## Despliegue

Cada `push` a la rama `main` ejecuta automáticamente el flujo de GitHub Actions ([`.github/workflows/docs.yml`](.github/workflows/docs.yml)) y publica el sitio en **GitHub Pages**.
