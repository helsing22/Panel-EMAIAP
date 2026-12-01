# Panel de Gestión EMAIAP

Panel web para que el gerente de la **Empresa Municipal Agroindustrial de Aguada de Pasajeros (EMAIAP)** gestione el catálogo de su tienda (productos, precios, categorías y datos de contacto) **sin tocar código y sin costo de infraestructura**.

La tienda pública vive en `Gabrielplay79/Empresa-Municipal-Agroindustrial-Aguada-de-Pasajeros` y este panel escribe directamente en ese repositorio a través de la API de GitHub. Todo está alojado en **GitHub Pages**: $0 de servidores, $0 de bases de datos.

## Activar la demo (1 clic)

1. Entra a este repositorio: **Settings → Pages**.
2. En *Build and deployment* → *Source*: **Deploy from a branch**.
3. Branch: **main** / carpeta: **/ (root)** → **Save**.
4. En 1-2 minutos queda online en:
   `https://<usuario>.github.io/Panel-EMAIAP/`

## Credenciales de la demo

- **Usuario:** `gerente`
- **Contraseña:** `emaiap2026`

## Qué puede hacer el gerente

| Pestaña | Qué hace |
|---|---|
| **Productos** | Crear, editar, eliminar, activar/desactivar; buscar y filtrar por categoría/estado. Tabla en PC, tarjetas en móvil. |
| **Categorías** | Crear, editar, reordenar (flechas) y eliminar categorías. |
| **Contacto** | Número de WhatsApp de pedidos, teléfonos fijos/móviles, nota de servicios. |
| **Ajustes** | Modo demo/GitHub, conexión al repositorio, historial de cambios, descarga de archivos. |

Todo cambio queda **pendiente de publicación** (badge superior) hasta pulsar **Publicar cambios**.

## Cómo funciona la publicación

El panel escribe **un solo commit** en el repositorio de la tienda con:

1. `data/products.json` — el catálogo (fuente de verdad).
2. `data/products.js` — la copia de respaldo (`window.PRODUCTS_DATA`), regenerada automáticamente.
3. `js/products.js` — solo si tiene los marcadores `/* CATALOG_EMBED:START */` y `/* CATALOG_EMBED:END */` alrededor de `CATALOG_EMBED` (ver "Paso 0").

Con eso desaparece la sincronización manual entre las 3 copias que hoy existen en la tienda.

## Paso 0 (recomendado, ~1 hora): fuente única en la tienda

Antes de usar el panel contra la tienda real, en el repo de la tienda:

1. En `js/products.js`, envolver la declaración de `CATALOG_EMBED` con los marcadores:
   ```js
   /* CATALOG_EMBED:START */
   var CATALOG_EMBED = { ... };
   /* CATALOG_EMBED:END */
   ```
2. (Opcional) En `js/products.js`, filtrar productos inactivos tras cargar:
   ```js
   products = data.products.filter(function (p) { return p.active !== false; });
   ```
3. (Opcional) En `js/app.js`, leer el WhatsApp del catálogo:
   ```js
   var WHATSAPP_NUMBER = (global.PRODUCTS_DATA && global.PRODUCTS_DATA.whatsapp) || "5363515950";
   ```

## Conectar el panel al repositorio real

1. En GitHub, con la cuenta propietaria del repo de la tienda:
   **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. *Repository access*: **Only select repositories** → solo el repo de la tienda.
3. *Permissions* → **Contents: Read and write**. Nada más.
4. Copiar el token (empieza por `github_pat_...`).
5. En el panel: pestaña **Ajustes** → modo **GitHub** → pegar el token → **Probar conexión** → **Cargar catálogo desde GitHub**.

## Seguridad (leer antes de usar en producción)

- El login usuario/contraseña de una web sin servidor es un **candado de cortesía**: el código viaja al navegador. La **llave real** es el token.
- El daño máximo posible con el token es *editar el catálogo público* (precios/productos): no da acceso a nada más del repositorio si se crea como se indica (solo Contents).
- Cada publicación es un commit de Git: queda **auditoría completa** y cualquier cambio se puede **revertir** desde el historial del repositorio.
- Recomendaciones: 1 token solo para el gerente, caducidad (p. ej. 6 meses), no compartirlo, y regenerarlo si cambia de persona.

## Estructura de archivos

```
index.html        Interfaz (login, pestañas, modales)
css/panel.css     Estilos responsive (verde EMAIAP)
js/config.js      Credenciales (hash SHA-256) y rutas destino
js/data.js        Catálogo de partida (copia de la tienda actual)
js/github.js      Cliente de la API de GitHub (commit atómico multi-archivo)
js/panel.js       Lógica del panel (CRUD, publicación, validación)
```

## Cambiar usuario o contraseña

Generar el nuevo hash y ponerlo en `js/config.js`:

```bash
echo -n "usuario:contrasena:emaiap-2026-panel" | sha256sum
```
