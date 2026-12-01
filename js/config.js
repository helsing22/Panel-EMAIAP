/* ==========================================================================
   config.js — Configuración del Panel de Gestión EMAIAP
   --------------------------------------------------------------------------
   - Credenciales de acceso (hash SHA-256, nunca la contraseña en claro).
   - Repositorio destino por defecto (la tienda pública).
   - Rutas de los archivos que el panel mantiene sincronizados.
   - Para cambiar usuario/contraseña: genera el nuevo hash con
     sha256(usuario + ":" + contrasena + ":" + SALT) y actualiza USER_HASH.
   ========================================================================== */

var PANEL_CONFIG = {
  /* Login del gerente (demo). */
  SALT: "emaiap-2026-panel",
  USER: "gerente",
  // sha256("gerente:emaiap2026:emaiap-2026-panel")
  USER_HASH: "1d30461e3460877ef20f2590110f77719580f09f107dc8b75593c2ba9bc3858a",

  /* Repositorio de la tienda pública (se puede cambiar en Ajustes). */
  TARGET: {
    owner: "Gabrielplay79",
    repo: "Empresa-Municipal-Agroindustrial-Aguada-de-Pasajeros",
    branch: "main",
    jsonPath: "data/products.json"
  },

  /* Copia de respaldo en JS que el panel regenera automáticamente. */
  WRAPPER_PATH: "data/products.js",

  /* Tercera copia (embebida en js/products.js de la tienda).
     Solo se actualiza si el archivo contiene estos marcadores
     (los añade el "Paso 0" del plan de despliegue). */
  EMBED_PATH: "js/products.js",
  EMBED_MARK_START: "/* CATALOG_EMBED:START */",
  EMBED_MARK_END: "/* CATALOG_EMBED:END */",

  /* Unidades de venta habituales. */
  UNITS: ["KG", "LIB", "LIT", "U", "Sac"]
};
