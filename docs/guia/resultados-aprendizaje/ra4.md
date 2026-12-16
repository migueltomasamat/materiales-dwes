---
hide:
  - navigation
---

# RA4. Desarrolla aplicaciones web embebidas en lenguajes de marcas analizando e incorporando funcionalidades según especificaciones.

| Propiedad | Valor |
| :--- | :--- |
| **Código** | `RA4` |
| **Peso en el módulo** | **15 %** |
| **Unidad didáctica asociada** | [UD5. Persistencia de información en aplicaciones web](../../temario/ud05/index.md) |
| **Boletín de prácticas** | [Boletín UD5](../../ejercicios/ud05.md) |
| **Número de criterios** | 6 |

## Criterios de evaluación

| Código | Criterio de evaluación | Peso en el RA | Peso global en el módulo |
| :---: | :--- | :---: | :---: |
| **CE4a** | Se han identificado los mecanismos disponibles para el mantenimiento de la información que concierne a un cliente web concreto y se han señalado sus ventajas. | 10 % | 1,50 % |
| **CE4b** | Se han utilizado mecanismos para mantener el estado de las aplicaciones web. | 20 % | 3,00 % |
| **CE4c** | Se han utilizado mecanismos para almacenar información en el cliente web y para recuperar su contenido. | 15 % | 2,25 % |
| **CE4d** | Se han identificado y caracterizado los mecanismos disponibles para la autentificación de usuarios. | 15 % | 2,25 % |
| **CE4e** | Se han escrito aplicaciones que integren mecanismos de autentificación de usuarios. | 30 % | 4,50 % |
| **CE4f** | Se han utilizado herramientas y entornos para facilitar la programación, prueba y depuración del código. | 10 % | 1,50 % |
| **Total** | **6 criterios de evaluación** | **100 %** | **15,00 %** |

---

## Rúbrica de evaluación (UD5 · Cookies, sesiones, autenticación, PHPUnit y Monolog en `ProyectoNetflix26-27`)

!!! info "Escala de consecución"
    Rúbrica alineada con los contenidos de [UD5](../../temario/ud05/index.md), los 10 ejercicios del [Boletín UD5](../../ejercicios/ud05.md) y el sistema de login, sesiones, roles, logs y tests de `ProyectoNetflix26-27`.

<div class="rubric-wrap" markdown>

| Criterio (Peso) | Nivel 1 · Insuficiente (0–2) | Nivel 2 · En proceso (3–4) | Nivel 3 · Suficiente (5–6) | Nivel 4 · Notable (7–8) | Nivel 5 · Excelente (9–10) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **CE4a** *(10 %)*<br>Mecanismos de mantenimiento de estado | Desconoce por qué HTTP es sin estado (*stateless*) y confunde cookies con sesiones de servidor. | Enumera cookies y sesiones de forma superficial, pero no identifica dónde se almacenan los datos ni sus límites de seguridad. | Explica con claridad el funcionamiento de **cookies** (cliente) frente a **sesiones** (servidor + `PHPSESSID`), detallando ventajas, límites de tamaño y casos de uso adecuados. | Compara con precisión cookies, sesiones, almacenamiento web y tokens, justificando qué datos deben permanecer siempre en el servidor (roles, identidad) y cuáles pueden ir al cliente (preferencias de idioma/tema). | Analiza riesgos de seguridad asociados al estado (*session hijacking*, *session fixation*, robo XSS de cookies) y justifica medidas defensivas concretas (`HttpOnly`, `Secure`, `SameSite`, regeneración de ID). |
| **CE4b** *(20 %)*<br>Mantenimiento de estado en el servidor (sesiones) | No logra iniciar, leer ni destruir sesiones correctamente, o provoca errores de cabeceras ya enviadas (*headers already sent*). | Inicia `session_start()` y guarda variables básicas en `$_SESSION`, pero no controla caducidad, cierre completo ni pérdida de estado entre peticiones. | Gestiona el ciclo completo de `$_SESSION` en `ProyectoNetflix26-27` (inicio, lectura, modificación y cierre con `session_unset()` + `session_destroy()` + expiración de cookie). | Implementa mensajes *flash* en sesión, persistencia de preferencias o listas del usuario (p. ej. lista de favoritos/mi lista) y regenera el identificador con `session_regenerate_id(true)` en cambios de privilegio. | Diseña una gestión de sesiones robusta y encapsulada (timeout por inactividad, configuración segura de `session_set_cookie_params`, limpieza completa al salir y cero fugas de estado entre usuarios). |
| **CE4c** *(15 %)*<br>Almacenamiento y recuperación en cliente (cookies) | No consigue crear ni leer cookies con `setcookie()` / `$_COOKIE`, o almacena información confidencial en texto plano en el cliente. | Crea cookies simples sin controlar expiración, ruta (`path`) ni eliminación, o presenta errores al leer la cookie en la misma petición en que se envía. | Crea, lee, actualiza y elimina cookies correctamente (`setcookie()` con `expires` y `path`), aplicándolas a preferencias no sensibles (idioma, modo oscuro, contador de visitas o recordar preferencia). | Configura `setcookie()` usando el array de opciones moderno (`httponly`, `secure`, `samesite => 'Lax'`), valida y sanea siempre el valor leído de `$_COOKIE` como entrada no confiable. | Aplica buenas prácticas integrales de almacenamiento en cliente: datos mínimos no sensibles, flags de seguridad completos, expiración coherente y degradación elegante si el navegador rechaza cookies. |
| **CE4d** *(15 %)*<br>Caracterización de mecanismos de autenticación | Confunde autenticación (*quién eres*) con autorización (*qué puedes hacer*) y propone almacenar contraseñas en texto plano o con MD5/SHA1. | Reconoce el uso de usuario y contraseña, pero desconoce por qué son necesarios el *salting*, algoritmos lentos (`bcrypt`/`Argon2id`) o el control de acceso por roles. | Diferencia autenticación y autorización, explica el flujo seguro de registro/login y justifica el uso de `password_hash()` y `password_verify()` frente a *hashes* inseguros. | Caracteriza múltiples mecanismos (autenticación basada en sesiones, HTTP Basic/Digest, tokens/OAuth2, 2FA) y detalla las defensas ante fuerza bruta, enumeración de usuarios y fijación de sesión. | Evalúa de forma crítica la arquitectura completa de identidad de una aplicación web (gestión de contraseñas con `PASSWORD_DEFAULT`/Argon2id, `password_needs_rehash()`, roles/permisos y trazabilidad de accesos). |
| **CE4e** *(30 %)*<br>Integración de autenticación en aplicaciones | La aplicación no autentica usuarios, permite acceder a rutas privadas sin login o guarda contraseñas sin cifrar. | Implementa un login básico, pero con fallos graves (bypass de rutas protegidas al escribir la URL directa, contraseñas en claro o sin cierre de sesión real). | Integra registro, inicio de sesión con `password_hash()`/`password_verify()`, protección de rutas privadas redirigiendo a `/login` y cierre de sesión limpio en `ProyectoNetflix26-27`. | Incorpora control de autorización por roles (p. ej. `admin` vs. `usuario` estándar en el panel de películas), regeneración de ID de sesión al autenticar y mensajes de error genéricos que no filtran si existe el email. | Entrega un flujo de autenticación/autorización de calidad profesional: protección consistente en todos los endpoints y acciones, bloqueo ante acceso indebido (`403`), `password_needs_rehash()` y registro de auditoría en logs. |
| **CE4f** *(10 %)*<br>Herramientas de prueba, depuración y logging | No utiliza depurador, pruebas automatizadas ni logs; depura únicamente con `echo` desordenado en producción. | Ejecuta alguna prueba manual o `var_dump()` puntual, pero no configura PHPUnit ni Monolog en el proyecto. | Instala y utiliza **PHPUnit** para escribir y ejecutar pruebas unitarias básicas (`assertEquals`, `assertTrue`, `expectException`) y registra eventos con **Monolog** en ficheros de log. | Aplica el ciclo **TDD** (Rojo → Verde → Refactor) sobre clases de `ProyectoNetflix26-27`, utiliza **Xdebug** con puntos de ruptura y estructura canales/niveles de Monolog (`INFO`, `WARNING`, `ERROR`) con contexto. | Automatiza baterías de pruebas con buena cobertura (incluyendo casos límite y excepciones), depura eficazmente con Xdebug y mantiene logs estructurados con rotación y cero exposición de contraseñas o secretos. |

</div>

---

[:lucide-arrow-left: Volver a resultados de aprendizaje](index.md) · [Guía didáctica](../index.md#resultados-de-aprendizaje)
