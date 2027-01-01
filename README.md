# Portal Web · pitiolague.github.io

Portal personal de aplicaciones web alojadas de forma gratuita en **GitHub Pages**.

- **Sitio en vivo:** https://pitiolague.github.io/

## Cómo se agrega una nueva aplicación

1. Crear una carpeta dentro de `apps/`, por ejemplo `apps/mi-app/`, con su `index.html` y demás archivos estáticos.
2. Registrar la app en [`apps.json`](./apps.json) con este formato:

```json
{
  "slug": "mi-app",
  "name": "Mi App",
  "description": "Breve descripción de qué hace.",
  "category": "Utilidades",
  "url": "./apps/mi-app/",
  "icon": "rocket",
  "addedAt": "2027-01-01"
}
```

Iconos incluidos: `grid`, `rocket`, `wrench`, `chart`, `gamepad`, `note`, `clock`.

## Nota importante

Al ser un sitio gratuito de GitHub Pages, este repositorio es **público** y solo aloja archivos estáticos (HTML, CSS, JS). No guardes contraseñas ni claves privadas en este repositorio.
