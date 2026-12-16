# Trabajando con Git y GitHub

**Git** es un sistema de control de versiones distribuido: cada copia local contiene el historial completo del repositorio y asegura la integridad de los cambios mediante *hashes* criptográficos.

## Configuración inicial y clave SSH

```bash title="Configuración global de Git y generación de clave SSH"
git config --global user.name "Tu Nombre y Apellidos"
git config --global user.email "tu.correo@ejemplo.es"
git config --global init.defaultBranch main
git config --list

# Generar clave SSH (ed25519 recomendada) para subir a GitHub sin contraseña
ssh-keygen -t ed25519 -C "tu.correo@ejemplo.es"
cat ~/.ssh/id_ed25519.pub   # Copia esta clave en GitHub → Settings → SSH and GPG keys
```

Git maneja tres niveles de configuración (cada uno sobrescribe al anterior): sistema (`/etc/gitconfig`), usuario (`~/.gitconfig` con `--global`) y repositorio (`.git/config`).

## Comandos esenciales del flujo diario

| Tarea | Comando Git moderno |
| :--- | :--- |
| **Iniciar / clonar** | `git init` · `git clone <url>` |
| **Consultar estado e historial** | `git status` · `git log --oneline --graph -10` |
| **Preparar y confirmar** | `git add <fichero>` (o `git add .`) · `git commit -m "feat: ..."` |
| **Sacar de *staged* / descartar cambios** | `git restore --staged <fichero>` · `git restore <fichero>` |
| **Revertir un commit publicado (seguro)** | `git revert <hash>` *(crea un commit inverso sin reescribir historia)* |
| **Crear rama y cambiar a ella** | `git switch -c feature/ofertas` |
| **Sincronizar y fusionar** | `git switch main && git pull && git merge feature/ofertas && git push` |
| **Borrar rama local fusionada** | `git branch -d feature/ofertas` |
| **Etiquetar una entrega (*tag*)** | `git tag -a v1.0 -m "Entrega 1.ª evaluación" && git push --tags` |

## Referencias recomendadas

- [Pro Git Book (en español)](https://git-scm.com/book/es/v2)
- [Tutoriales Git de Atlassian](https://www.atlassian.com/git/tutorials/advanced-overview)
- [Chuleta oficial de GitHub (PDF)](https://services.github.com/kit/downloads/github-git-cheat-sheet.pdf)
- [Learn Git Branching (práctica visual interactiva)](https://learngitbranching.js.org/?locale=es_ES)

---

[:lucide-arrow-left: Volver a manuales adicionales](index.md)
