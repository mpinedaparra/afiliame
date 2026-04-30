# Afiliame

Sitio estático para generar links de afiliado de Buscalibre. Pega la URL del producto, le quita los query params y le agrega `?afiliado=<ID>` con el ID hardcodeado por persona.

Tres páginas, una por persona: `manuel.html`, `seba.html`, `chepu.html`. La raíz (`index.html`) redirige a `manuel.html`.

## Estructura

```
index.html        → redirige a manuel.html
manuel.html       → ID de Manuel
seba.html         → ID de Seba
chepu.html        → ID de Chepu
styles.css        → estilos compartidos (mobile-first)
app.js            → lógica de transformación de URL
```

## Desarrollo local

Sin dependencias, sin build. Basta con abrir cualquier `*.html` directamente en el navegador, o servir la carpeta con cualquier servidor estático:

```bash
python3 -m http.server 8000
# luego http://localhost:8000/manuel.html
```

## Deploy

### Cloudflare Pages

1. **Create a project** → conectar este repo de GitHub.
2. **Framework preset**: `None`.
3. **Build command**: dejar vacío.
4. **Build output directory**: `/`.
5. Deploy. Cada push a `main` redepliega.

### Netlify

1. **Add new site** → **Import from Git** → seleccionar este repo.
2. **Build command**: dejar vacío.
3. **Publish directory**: `.`.
4. Deploy.

## Cambiar IDs de afiliado

Cada página tiene un bloque inline justo antes de `app.js`:

```html
<script>
  window.AFFILIATE_ID = "...";
  window.AFFILIATE_NAME = "Manuel";
</script>
```

Editar el `AFFILIATE_ID` en el archivo de la persona correspondiente y volver a desplegar.

## Cómo funciona

1. El usuario pega una URL (ej. `https://www.buscalibre.cl/libro-x/12345/p/67890?sort=12&ugcid=122`).
2. El navegador la parsea con `new URL()`.
3. Se valida que el host sea `buscalibre.*` (cualquier TLD).
4. Se reconstruye como `origin + pathname + ?afiliado=<ID>`, descartando query params y hash originales.
5. Se muestra el resultado con botones de Copiar y Abrir.

Todo ocurre en el cliente: no hay servidor, ni cookies, ni tracking.
