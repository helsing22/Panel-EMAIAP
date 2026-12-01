/* ==========================================================================
   panel.js — Lógica del Panel de Gestión EMAIAP
   --------------------------------------------------------------------------
   Secciones:
     1. Utilidades (SHA-256, formato, slug, almacenamiento)
     2. Estado y persistencia (borrador + publicado + operaciones)
     3. Login
     4. Navegación por pestañas
     5. Productos (tabla en PC, tarjetas en móvil, alta/edición/borrado)
     6. Categorías (crear, editar, reordenar, borrar)
     7. Contacto (WhatsApp, teléfonos, nota de servicios)
     8. Ajustes (modo demo/GitHub, conexión, historial, descargas)
     9. Publicación (validación, archivos generados, commit en GitHub)
   ========================================================================== */

(function (global) {
  "use strict";

  /* ======================================================================
     1. UTILIDADES
     ====================================================================== */

  var $ = function (id) { return document.getElementById(id); };

  var DRAFT_KEY = "emaiap_panel_catalog_v1";
  var PUB_KEY = "emaiap_panel_published_v1";
  var OPS_KEY = "emaiap_panel_ops_v1";
  var SETTINGS_KEY = "emaiap_panel_settings_v1";
  var AUTH_KEY = "emaiap_panel_auth";

  /* SHA-256 compacto (solo ASCII; la entrada se convierte antes a bytes). */
  function sha256(ascii) {
    function rightRotate(value, amount) { return (value >>> amount) | (value << (32 - amount)); }
    var maxWord = Math.pow(2, 32);
    var result = "";
    var words = [];
    var asciiBitLength = ascii.length * 8;
    var hash = sha256.h = sha256.h || [];
    var k = sha256.k = sha256.k || [];
    var primeCounter = k.length;
    var isComposite = {};
    for (var candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (var pc = 0; pc < 313; pc += candidate) isComposite[pc] = candidate;
        hash[primeCounter] = (Math.pow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (Math.pow(candidate, 1 / 3) * maxWord) | 0;
      }
    }
    ascii += "\x80";
    while (ascii.length % 64 - 56) ascii += "\x00";
    for (var i = 0; i < ascii.length; i++) {
      var j = ascii.charCodeAt(i);
      if (j >> 8) return; // solo ASCII
      words[i >> 2] |= j << ((3 - i) % 4) * 8;
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength;
    for (var jw = 0; jw < words.length;) {
      var w = words.slice(jw, jw += 16);
      var oldHash = hash;
      hash = hash.slice(0, 8);
      for (var it = 0; it < 64; it++) {
        var w15 = w[it - 15], w2 = w[it - 2];
        var a = hash[0], e = hash[4];
        var temp1 = hash[7]
          + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25))
          + ((e & hash[5]) ^ (~e & hash[6]))
          + k[it]
          + (w[it] = it < 16 ? w[it] : (
              w[it - 16]
              + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3))
              + w[it - 7]
              + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))
            ) | 0);
        var temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22))
          + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash = [temp1 + temp2].concat(hash);
        hash[4] = (hash[4] + temp1) | 0;
      }
      for (var ih = 0; ih < 8; ih++) {
        hash[ih] = (hash[ih] + oldHash[ih]) | 0;
      }
    }
    for (var ii = 0; ii < 8; ii++) {
      for (var jj = 3; jj + 1; jj--) {
        var b = (hash[ii] >> (jj * 8)) & 255;
        result += (b < 16 ? "0" : "") + b.toString(16);
      }
    }
    return result;
  }

  function hashLogin(user, pass) {
    var str = unescape(encodeURIComponent(user + ":" + pass + ":" + PANEL_CONFIG.SALT));
    return sha256(str);
  }

  function fmt(n) {
    return (Number(n) || 0).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  function slugify(s) {
    var r = String(s).toLowerCase().trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    r = r.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    return r || "producto";
  }

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }

  function readLS(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; }
  }

  function writeLS(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* almacenamiento lleno */ }
  }

  function showToast(msg, type) {
    var t = $("toast");
    t.textContent = msg;
    t.className = "toast" + (type === "err" ? " err" : "");
    t.hidden = false;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(function () { t.hidden = true; }, 3400);
  }

  function download(filename, text) {
    var blob = new Blob([text], { type: "application/json;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 500);
  }

  /* ======================================================================
     2. ESTADO Y PERSISTENCIA
     ====================================================================== */

  var State = {
    catalog: null,          // {categories, products, serviceContact, whatsapp}
    publishedStr: "",       // JSON del último estado publicado
    ops: [],                // registro de operaciones ("qué cambió")
    editingProductId: null,
    editingCategoryId: null,
    confirmAction: null,
    settings: {
      mode: "demo",
      owner: PANEL_CONFIG.TARGET.owner,
      repo: PANEL_CONFIG.TARGET.repo,
      branch: PANEL_CONFIG.TARGET.branch,
      path: PANEL_CONFIG.TARGET.jsonPath,
      token: "",
      remember: false
    }
  };

  function normalizeCatalog(cat) {
    var c = cat || {};
    var out = {
      categories: Array.isArray(c.categories) ? c.categories : [],
      products: Array.isArray(c.products) ? c.products : [],
      serviceContact: (c.serviceContact && typeof c.serviceContact === "object") ? c.serviceContact : {},
      whatsapp: c.whatsapp || SEED_CATALOG.whatsapp
    };
    if (!Array.isArray(out.serviceContact.fijos)) out.serviceContact.fijos = [];
    if (!Array.isArray(out.serviceContact.moviles)) out.serviceContact.moviles = [];
    if (typeof out.serviceContact.note !== "string") out.serviceContact.note = "";
    return out;
  }

  function validDraft(v) {
    return v && Array.isArray(v.categories) && Array.isArray(v.products);
  }

  function loadState() {
    var draft = readLS(DRAFT_KEY);
    State.catalog = validDraft(draft) ? normalizeCatalog(draft) : clone(SEED_CATALOG);
    var pub = readLS(PUB_KEY);
    State.publishedStr = (typeof pub === "string") ? pub : JSON.stringify(State.catalog);
    State.ops = readLS(OPS_KEY) || [];
    var st = readLS(SETTINGS_KEY);
    if (st && typeof st === "object") {
      for (var k in State.settings) {
        if (st[k] !== undefined) State.settings[k] = st[k];
      }
    }
  }

  function persistDraft() {
    writeLS(DRAFT_KEY, State.catalog);
    writeLS(PUB_KEY, State.publishedStr);
    writeLS(OPS_KEY, State.ops);
  }

  function persistSettings() {
    var toStore = clone(State.settings);
    if (!toStore.remember) toStore.token = "";
    writeLS(SETTINGS_KEY, toStore);
  }

  function currentJson() { return JSON.stringify(State.catalog, null, 2); }

  function hasChanges() { return currentJson() !== State.publishedStr; }

  function markOp(label) {
    State.ops.push(label);
    if (State.ops.length > 60) State.ops = State.ops.slice(-60);
  }

  function updateDirty() {
    $("dirtyBadge").hidden = !hasChanges();
  }

  function updateModePill() {
    var pill = $("modePill");
    if (State.settings.mode === "github") {
      pill.textContent = "Modo GitHub";
      pill.className = "pill pill-neutral";
    } else {
      pill.textContent = "Modo demo";
      pill.className = "pill pill-neutral";
    }
  }

  /* ======================================================================
     3. LOGIN
     ====================================================================== */

  function bindLogin() {
    $("loginForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var user = $("loginUser").value.trim();
      var pass = $("loginPass").value;
      var h = hashLogin(user, pass);
      if (h && h === PANEL_CONFIG.USER_HASH) {
        try { sessionStorage.setItem(AUTH_KEY, "1"); } catch (e2) { /* sin sesión */ }
        $("loginError").hidden = true;
        $("loginPass").value = "";
        showApp();
      } else {
        $("loginError").hidden = false;
      }
    });

    $("btnLogout").addEventListener("click", function () {
      try { sessionStorage.removeItem(AUTH_KEY); } catch (e) { /* sin sesión */ }
      $("app").hidden = true;
      $("loginScreen").hidden = false;
    });
  }

  function showApp() {
    $("loginScreen").hidden = true;
    $("app").hidden = false;
    loadState();
    renderAll();
    renderContacto();
    renderAjustes();
  }

  /* ======================================================================
     4. PESTAÑAS
     ====================================================================== */

  function bindTabs() {
    var tabs = document.querySelectorAll(".tab");
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        document.querySelectorAll(".tab").forEach(function (t) { t.classList.remove("active"); });
        tab.classList.add("active");
        ["productos", "categorias", "contacto", "ajustes"].forEach(function (name) {
          $("tab" + name.charAt(0).toUpperCase() + name.slice(1)).hidden = (name !== tab.getAttribute("data-tab"));
        });
      });
    });
  }

  /* ======================================================================
     5. PRODUCTOS
     ====================================================================== */

  function sortedCats() {
    return State.catalog.categories.slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
  }

  function catName(id) {
    for (var i = 0; i < State.catalog.categories.length; i++) {
      if (State.catalog.categories[i].id === id) return State.catalog.categories[i].name;
    }
    return id;
  }

  function isActive(p) { return p.active !== false; }

  function getFilteredProducts() {
    var q = ($("qInput").value || "").toLowerCase().trim();
    var cat = $("filterCat").value || "all";
    var status = $("filterStatus").value || "all";
    return State.catalog.products.filter(function (p) {
      if (cat !== "all" && p.category !== cat) return false;
      if (status === "active" && !isActive(p)) return false;
      if (status === "inactive" && isActive(p)) return false;
      if (q) {
        var hay = (p.name + " " + (p.description || "") + " " + p.id + " " + catName(p.category)).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function renderProducts() {
    var tbody = $("prodTableBody");
    var cards = $("prodCardsWrap");
    tbody.innerHTML = "";
    cards.innerHTML = "";
    var list = getFilteredProducts();
    $("prodCount").textContent = list.length + " de " + State.catalog.products.length + " productos";
    $("prodEmpty").hidden = list.length !== 0;
    list.forEach(function (p) {
      tbody.appendChild(buildRow(p));
      cards.appendChild(buildCard(p));
    });
  }

  function statePill(p) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "state-pill " + (isActive(p) ? "on" : "off");
    b.textContent = isActive(p) ? "Activo" : "Inactivo";
    b.addEventListener("click", function () { toggleActive(p.id); });
    return b;
  }

  function editBtn(p) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "btn btn-outline btn-sm";
    b.textContent = "Editar";
    b.addEventListener("click", function () { openProductModal(p.id); });
    return b;
  }

  function delBtn(p) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "btn btn-danger btn-sm";
    b.textContent = "Eliminar";
    b.addEventListener("click", function () { deleteProduct(p.id); });
    return b;
  }

  function buildRow(p) {
    var tr = document.createElement("tr");

    var tdP = document.createElement("td");
    tdP.className = "product-cell";
    var n = document.createElement("div");
    n.className = "p-name";
    n.textContent = p.name + (p.type === "service" ? " (servicio)" : p.type === "request" ? " (solicitud)" : "");
    var d = document.createElement("div");
    d.className = "p-desc";
    d.textContent = p.description || "";
    tdP.appendChild(n);
    if (p.description) tdP.appendChild(d);

    var tdC = document.createElement("td");
    tdC.className = "cat-cell";
    tdC.textContent = catName(p.category);

    var tdPr = document.createElement("td");
    tdPr.className = "num price-cell";
    tdPr.textContent = p.price != null ? "$" + fmt(p.price) : "—";

    var tdU = document.createElement("td");
    tdU.textContent = p.unit || "—";

    var tdS = document.createElement("td");
    tdS.appendChild(statePill(p));

    var tdA = document.createElement("td");
    tdA.className = "actions-cell";
    tdA.appendChild(editBtn(p));
    tdA.appendChild(delBtn(p));

    tr.appendChild(tdP); tr.appendChild(tdC); tr.appendChild(tdPr);
    tr.appendChild(tdU); tr.appendChild(tdS); tr.appendChild(tdA);
    return tr;
  }

  function buildCard(p) {
    var card = document.createElement("div");
    card.className = "m-card";

    var top = document.createElement("div");
    top.className = "m-card-top";
    var left = document.createElement("div");
    var n = document.createElement("p");
    n.className = "m-name";
    n.textContent = p.name;
    var c = document.createElement("div");
    c.className = "m-cat";
    c.textContent = catName(p.category);
    left.appendChild(n); left.appendChild(c);

    var price = document.createElement("div");
    price.className = "m-price";
    price.textContent = p.price != null ? "$" + fmt(p.price) : "Servicio";
    var unit = document.createElement("span");
    unit.className = "m-unit";
    unit.textContent = p.unit ? " / " + p.unit : "";
    price.appendChild(unit);
    top.appendChild(left); top.appendChild(price);
    card.appendChild(top);

    if (p.description) {
      var d = document.createElement("p");
      d.className = "m-desc";
      d.textContent = p.description;
      card.appendChild(d);
    }

    var actions = document.createElement("div");
    actions.className = "m-actions";
    actions.appendChild(statePill(p));
    actions.appendChild(editBtn(p));
    actions.appendChild(delBtn(p));
    card.appendChild(actions);
    return card;
  }

  function toggleActive(id) {
    var p = findProduct(id);
    if (!p) return;
    if (p.active === false) { delete p.active; } else { p.active = false; }
    markOp("Estado cambiado: " + p.name);
    persistDraft();
    renderProducts();
    updateDirty();
  }

  function findProduct(id) {
    for (var i = 0; i < State.catalog.products.length; i++) {
      if (State.catalog.products[i].id === id) return State.catalog.products[i];
    }
    return null;
  }

  function deleteProduct(id) {
    var p = findProduct(id);
    if (!p) return;
    showConfirm(
      "Eliminar producto",
      "¿Eliminar «" + p.name + "» del catálogo? El cambio quedará pendiente de publicación y podrás deshacerlo antes de publicar.",
      function () {
        State.catalog.products = State.catalog.products.filter(function (x) { return x.id !== id; });
        markOp("Producto eliminado: " + p.name);
        persistDraft();
        renderProducts();
        renderCategories();
        renderCatFilter();
        updateDirty();
        showToast("Producto eliminado (pendiente de publicar)");
      }
    );
  }

  /* ---------- Modal de producto ---------- */

  function openProductModal(productId) {
    State.editingProductId = productId || null;
    var p = productId ? findProduct(productId) : null;

    $("productModalTitle").textContent = p ? "Editar producto" : "Nuevo producto";
    $("pfName").value = p ? p.name : "";
    $("pfId").textContent = p ? p.id : "(se genera a partir del nombre)";
    $("pfDesc").value = p ? (p.description || "") : "";
    $("pfActive").checked = p ? isActive(p) : true;
    $("pfError").hidden = true;

    // Categorías
    var sel = $("pfCat");
    sel.innerHTML = "";
    sortedCats().forEach(function (cat) {
      var opt = document.createElement("option");
      opt.value = cat.id;
      opt.textContent = cat.name;
      sel.appendChild(opt);
    });
    if (p) sel.value = p.category;

    // Tipo
    var type = p && p.type === "service" ? "servicio" : p && p.type === "request" ? "solicitud" : "producto";
    document.querySelectorAll('input[name="pfType"]').forEach(function (r) {
      r.checked = (r.value === type);
    });

    // Precio / unidad
    $("pfPrice").value = p && p.price != null ? p.price : "";
    var unitSel = $("pfUnit");
    var known = PANEL_CONFIG.UNITS.indexOf(p && p.unit) !== -1;
    if (p && p.unit && !known) {
      unitSel.value = "otro";
      $("pfUnitOther").value = p.unit;
      $("pfUnitOtherWrap").hidden = false;
    } else {
      unitSel.value = p && p.unit ? p.unit : "KG";
      $("pfUnitOther").value = "";
      $("pfUnitOtherWrap").hidden = true;
    }

    $("pfContact").value = p && p.contactText ? p.contactText : "";
    $("pfRequest").value = p && p.requestText ? p.requestText : "";

    updateTypeFields();
    $("productOverlay").hidden = false;
    $("pfName").focus();
  }

  function currentType() {
    var checked = document.querySelector('input[name="pfType"]:checked');
    return checked ? checked.value : "producto";
  }

  function updateTypeFields() {
    var type = currentType();
    $("pfPriceWrap").hidden = (type === "servicio");
    $("pfContactWrap").hidden = (type !== "servicio");
    $("pfRequestWrap").hidden = (type !== "solicitud");
    $("pfPriceLabel").textContent = type === "solicitud" ? "Precio de referencia (CUP)" : "Precio (CUP) *";
  }

  function bindProductModal() {
    document.querySelectorAll('input[name="pfType"]').forEach(function (r) {
      r.addEventListener("change", updateTypeFields);
    });
    $("pfUnit").addEventListener("change", function () {
      $("pfUnitOtherWrap").hidden = ($("pfUnit").value !== "otro");
    });
    $("pfName").addEventListener("input", function () {
      if (!State.editingProductId) {
        $("pfId").textContent = slugify($("pfName").value) || "(se genera a partir del nombre)";
      }
    });
    $("btnProductCancel").addEventListener("click", function () {
      $("productOverlay").hidden = true;
    });

    $("pfForm").addEventListener("submit", function (e) {
      e.preventDefault();
      saveProductFromForm();
    });
  }

  function allIds(excludeId) {
    return State.catalog.products
      .filter(function (x) { return x.id !== excludeId; })
      .map(function (x) { return x.id; });
  }

  function saveProductFromForm() {
    var err = $("pfError");
    err.hidden = true;

    var name = $("pfName").value.trim();
    var cat = $("pfCat").value;
    var type = currentType();
    var desc = $("pfDesc").value.trim();
    var active = $("pfActive").checked;

    if (!name) return formError("Escribe el nombre del producto.");
    if (!cat) return formError("Selecciona una categoría.");

    var unit;
    if (type !== "servicio") {
      unit = $("pfUnit").value;
      if (unit === "otro") {
        unit = $("pfUnitOther").value.trim() || "U";
      }
    }

    var price = null;
    if (type !== "servicio") {
      price = parseFloat($("pfPrice").value);
      if (isNaN(price) || price < 0) return formError("Escribe un precio válido (número mayor o igual que 0).");
    }

    var p = State.editingProductId ? findProduct(State.editingProductId) : null;
    var id;
    if (p) {
      id = p.id;
    } else {
      var ids = allIds(null);
      id = slugify(name);
      if (ids.indexOf(id) !== -1) {
        var n = 2;
        while (ids.indexOf(id + "-" + n) !== -1) n++;
        id = id + "-" + n;
      }
    }

    var obj = { id: id, name: name };
    if (type === "servicio") {
      obj.type = "service";
    } else if (type === "solicitud") {
      obj.type = "request";
    }
    if (price != null) obj.price = price;
    obj.category = cat;
    if (unit) obj.unit = unit;
    if (type === "servicio") {
      obj.contactText = $("pfContact").value.trim() ||
        "Para solicitar este servicio y coordinar el horario, llame o escriba a los números de contacto de la empresa.";
    }
    if (type === "solicitud") {
      obj.requestText = $("pfRequest").value.trim() ||
        "Este producto se solicita por acuerdo. Indique cantidad y detalles; coordinamos disponibilidad y entrega.";
    }
    if (!active) obj.active = false;
    if (desc) obj.description = desc;

    if (p) {
      State.catalog.products = State.catalog.products.map(function (x) { return x.id === id ? obj : x; });
      markOp("Producto editado: " + name);
    } else {
      State.catalog.products.push(obj);
      markOp("Producto añadido: " + name);
    }

    persistDraft();
    renderProducts();
    renderCategories();
    renderCatFilter();
    updateDirty();
    $("productOverlay").hidden = true;
    showToast("Guardado (pendiente de publicar)");
  }

  function formError(msg) {
    var err = $("pfError");
    err.textContent = msg;
    err.hidden = false;
  }

  /* ======================================================================
     6. CATEGORÍAS
     ====================================================================== */

  function renderCategories() {
    var ul = $("catList");
    ul.innerHTML = "";
    var cats = sortedCats();
    cats.forEach(function (cat, idx) {
      var count = State.catalog.products.filter(function (p) { return p.category === cat.id; }).length;

      var li = document.createElement("li");
      li.className = "cat-row";

      var orderCol = document.createElement("div");
      orderCol.className = "cat-order";

      var up = document.createElement("button");
      up.type = "button";
      up.className = "btn btn-outline btn-sm";
      up.textContent = "↑";
      up.disabled = idx === 0;
      up.addEventListener("click", function () { moveCategory(cat.id, -1); });

      var down = document.createElement("button");
      down.type = "button";
      down.className = "btn btn-outline btn-sm";
      down.textContent = "↓";
      down.disabled = idx === cats.length - 1;
      down.addEventListener("click", function () { moveCategory(cat.id, 1); });

      orderCol.appendChild(up);
      orderCol.appendChild(down);

      var body = document.createElement("div");
      body.className = "cat-body";
      var cn = document.createElement("div");
      cn.className = "cat-name";
      cn.textContent = cat.name;
      body.appendChild(cn);
      if (cat.description) {
        var cd = document.createElement("div");
        cd.className = "cat-desc";
        cd.textContent = cat.description;
        body.appendChild(cd);
      }
      var cm = document.createElement("div");
      cm.className = "cat-meta";
      cm.textContent = count + (count === 1 ? " producto" : " productos") + " · orden " + (cat.order || idx + 1);
      body.appendChild(cm);

      var actions = document.createElement("div");
      actions.className = "cat-actions";
      var eb = document.createElement("button");
      eb.type = "button";
      eb.className = "btn btn-outline btn-sm";
      eb.textContent = "Editar";
      eb.addEventListener("click", function () { openCategoryModal(cat.id); });
      var db = document.createElement("button");
      db.type = "button";
      db.className = "btn btn-danger btn-sm";
      db.textContent = "Eliminar";
      db.addEventListener("click", function () { deleteCategory(cat.id); });
      actions.appendChild(eb);
      actions.appendChild(db);

      li.appendChild(orderCol);
      li.appendChild(body);
      li.appendChild(actions);
      ul.appendChild(li);
    });
  }

  function renderCatFilter() {
    var sel = $("filterCat");
    var prev = sel.value || "all";
    sel.innerHTML = "";
    var all = document.createElement("option");
    all.value = "all";
    all.textContent = "Todas las categorías";
    sel.appendChild(all);
    sortedCats().forEach(function (cat) {
      var opt = document.createElement("option");
      opt.value = cat.id;
      opt.textContent = cat.name;
      sel.appendChild(opt);
    });
    sel.value = prev;
    if (sel.selectedIndex === -1) sel.value = "all";
  }

  function moveCategory(id, dir) {
    var cats = sortedCats();
    var idx = -1;
    cats.forEach(function (c, i) { if (c.id === id) idx = i; });
    var target = idx + dir;
    if (idx === -1 || target < 0 || target >= cats.length) return;
    var a = cats[idx], b = cats[target];
    var tmp = a.order;
    a.order = b.order;
    b.order = tmp;
    // Renumerar 1..n según el orden final
    sortedCats().forEach(function (c, i) { c.order = i + 1; });
    markOp("Categorías reordenadas");
    persistDraft();
    renderCategories();
    renderCatFilter();
    updateDirty();
  }

  function openCategoryModal(catId) {
    State.editingCategoryId = catId || null;
    var cat = null;
    State.catalog.categories.forEach(function (c) { if (c.id === catId) cat = c; });

    $("catModalTitle").textContent = cat ? "Editar categoría" : "Nueva categoría";
    $("cfName").value = cat ? cat.name : "";
    $("cfId").textContent = cat ? cat.id : "(se genera a partir del nombre)";
    $("cfDesc").value = cat ? (cat.description || "") : "";
    $("cfError").hidden = true;
    $("categoryOverlay").hidden = false;
    $("cfName").focus();
  }

  function bindCategoryModal() {
    $("cfName").addEventListener("input", function () {
      if (!State.editingCategoryId) {
        $("cfId").textContent = slugify($("cfName").value) || "(se genera a partir del nombre)";
      }
    });
    $("btnCatCancel").addEventListener("click", function () {
      $("categoryOverlay").hidden = true;
    });
    $("cfForm").addEventListener("submit", function (e) {
      e.preventDefault();
      saveCategoryFromForm();
    });
  }

  function saveCategoryFromForm() {
    var name = $("cfName").value.trim();
    var desc = $("cfDesc").value.trim();
    if (!name) {
      var err = $("cfError");
      err.textContent = "Escribe el nombre de la categoría.";
      err.hidden = false;
      return;
    }

    var cat = State.editingCategoryId ? null : null;
    State.catalog.categories.forEach(function (c) { if (c.id === State.editingCategoryId) cat = c; });

    if (cat) {
      cat.name = name;
      cat.description = desc;
      markOp("Categoría editada: " + name);
    } else {
      var id = slugify(name);
      var used = State.catalog.categories.some(function (c) { return c.id === id; });
      if (used) {
        var e2 = $("cfError");
        e2.textContent = "Ya existe una categoría con un nombre parecido («" + id + "»).";
        e2.hidden = false;
        return;
      }
      var maxOrder = 0;
      State.catalog.categories.forEach(function (c) { maxOrder = Math.max(maxOrder, c.order || 0); });
      State.catalog.categories.push({ id: id, name: name, order: maxOrder + 1, description: desc });
      markOp("Categoría añadida: " + name);
    }

    persistDraft();
    renderCategories();
    renderCatFilter();
    updateDirty();
    $("categoryOverlay").hidden = true;
    showToast("Categoría guardada (pendiente de publicar)");
  }

  function deleteCategory(id) {
    var count = State.catalog.products.filter(function (p) { return p.category === id; }).length;
    if (count > 0) {
      showToast("No se puede eliminar: tiene " + count + " productos. Muévelos o elimínalos primero.", "err");
      return;
    }
    showConfirm(
      "Eliminar categoría",
      "¿Eliminar esta categoría? No tiene productos asociados.",
      function () {
        var name = "";
        State.catalog.categories.forEach(function (c) { if (c.id === id) name = c.name; });
        State.catalog.categories = State.catalog.categories.filter(function (c) { return c.id !== id; });
        sortedCats().forEach(function (c, i) { c.order = i + 1; });
        markOp("Categoría eliminada: " + name);
        persistDraft();
        renderCategories();
        renderCatFilter();
        updateDirty();
        showToast("Categoría eliminada (pendiente de publicar)");
      }
    );
  }

  /* ======================================================================
     7. CONTACTO
     ====================================================================== */

  function phoneItem(value) {
    var item = document.createElement("div");
    item.className = "phone-item";
    var input = document.createElement("input");
    input.type = "text";
    input.value = value || "";
    input.placeholder = "Número de teléfono";
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-danger btn-sm";
    btn.textContent = "Quitar";
    btn.addEventListener("click", function () { item.remove(); });
    item.appendChild(input);
    item.appendChild(btn);
    return item;
  }

  function renderContacto() {
    $("whatsappInput").value = State.catalog.whatsapp || "";
    $("contactNote").value = State.catalog.serviceContact.note || "";
    var fijos = $("fijosList");
    var moviles = $("movilesList");
    fijos.innerHTML = "";
    moviles.innerHTML = "";
    (State.catalog.serviceContact.fijos || []).forEach(function (n) { fijos.appendChild(phoneItem(n)); });
    (State.catalog.serviceContact.moviles || []).forEach(function (n) { moviles.appendChild(phoneItem(n)); });
    if (!fijos.children.length) fijos.appendChild(phoneItem(""));
    if (!moviles.children.length) moviles.appendChild(phoneItem(""));
  }

  function collectPhones(listId) {
    var out = [];
    document.querySelectorAll("#" + listId + " input").forEach(function (input) {
      var v = input.value.trim();
      if (v) out.push(v);
    });
    return out;
  }

  function bindContacto() {
    $("btnAddFijo").addEventListener("click", function () {
      $("fijosList").appendChild(phoneItem(""));
    });
    $("btnAddMovil").addEventListener("click", function () {
      $("movilesList").appendChild(phoneItem(""));
    });
    $("btnContactSave").addEventListener("click", function () {
      var wa = ($("whatsappInput").value || "").replace(/\D/g, "");
      if (!wa) {
        showToast("Escribe un número de WhatsApp válido (ej.: 5363515950).", "err");
        return;
      }
      State.catalog.whatsapp = wa;
      State.catalog.serviceContact = {
        fijos: collectPhones("fijosList"),
        moviles: collectPhones("movilesList"),
        note: $("contactNote").value.trim()
      };
      markOp("Datos de contacto actualizados");
      persistDraft();
      updateDirty();
      showToast("Contacto guardado (pendiente de publicar)");
    });
  }

  /* ======================================================================
     8. AJUSTES
     ====================================================================== */

  function getTargetCfg() {
    var s = State.settings;
    return {
      owner: s.owner || PANEL_CONFIG.TARGET.owner,
      repo: s.repo || PANEL_CONFIG.TARGET.repo,
      branch: s.branch || "main",
      jsonPath: s.path || PANEL_CONFIG.TARGET.jsonPath,
      token: s.token || ""
    };
  }

  function renderAjustes() {
    var s = State.settings;
    if (s.mode === "github") $("modeGithub").checked = true;
    else $("modeDemo").checked = true;
    $("ghOwner").value = s.owner || "";
    $("ghRepo").value = s.repo || "";
    $("ghBranch").value = s.branch || "";
    $("ghPath").value = s.path || "";
    $("ghToken").value = s.token || "";
    $("ghRemember").checked = !!s.remember;
    updateModePill();
  }

  function bindAjustes() {
    $("modeDemo").addEventListener("change", function () {
      State.settings.mode = "demo"; persistSettings(); updateModePill();
    });
    $("modeGithub").addEventListener("change", function () {
      State.settings.mode = "github"; persistSettings(); updateModePill();
    });

    [["ghOwner", "owner"], ["ghRepo", "repo"], ["ghBranch", "branch"], ["ghPath", "path"]].forEach(function (pair) {
      $(pair[0]).addEventListener("input", function () {
        State.settings[pair[1]] = $(pair[0]).value.trim();
        persistSettings();
      });
    });

    $("ghToken").addEventListener("input", function () {
      State.settings.token = $("ghToken").value.trim();
      persistSettings();
    });
    $("ghRemember").addEventListener("change", function () {
      State.settings.remember = $("ghRemember").checked;
      persistSettings();
    });

    $("btnTestConn").addEventListener("click", function () {
      var status = $("connStatus");
      var cfg = getTargetCfg();
      if (!cfg.token) {
        status.hidden = false;
        status.className = "status err";
        status.textContent = "Falta el token. Genera un fine-grained PAT con permiso Contents: Read and write sobre el repositorio.";
        return;
      }
      status.hidden = false;
      status.className = "status ok";
      status.textContent = "Probando conexión...";
      GitHub.getContents(cfg, cfg.jsonPath)
        .then(function (file) {
          status.className = "status ok";
          status.textContent = "Conexión correcta. «" + cfg.jsonPath + "» encontrado (" + file.size + " bytes, sha " + file.sha.slice(0, 7) + ").";
        })
        .catch(function (err) {
          status.className = "status err";
          status.textContent = err.message || "Error de conexión.";
        });
    });

    $("btnPull").addEventListener("click", function () {
      showConfirm(
        "Cargar catálogo desde GitHub",
        "Se reemplazará el borrador local por el catálogo actual del repositorio. Los cambios no publicados se perderán.",
        function () {
          var status = $("connStatus");
          var cfg = getTargetCfg();
          if (!cfg.token) {
            status.hidden = false;
            status.className = "status err";
            status.textContent = "Falta el token para leer el repositorio.";
            return;
          }
          status.hidden = false;
          status.className = "status ok";
          status.textContent = "Descargando catálogo...";
          GitHub.getContents(cfg, cfg.jsonPath)
            .then(function (file) {
              var parsed = JSON.parse(file.text);
              State.catalog = normalizeCatalog(parsed);
              State.publishedStr = JSON.stringify(State.catalog);
              State.ops = [];
              persistDraft();
              renderAll();
              renderContacto();
              renderAjustes();
              status.className = "status ok";
              status.textContent = "Catálogo cargado: " + State.catalog.products.length + " productos.";
              showToast("Catálogo cargado desde GitHub");
            })
            .catch(function (err) {
              status.className = "status err";
              status.textContent = (err.message || "Error") + " (comprueba que el JSON del catálogo sea válido).";
            });
        }
      );
    });

    $("btnHistory").addEventListener("click", function () {
      var list = $("historyList");
      var cfg = getTargetCfg();
      list.hidden = false;
      list.innerHTML = "<li>Cargando historial...</li>";
      GitHub.listCommits(cfg, cfg.jsonPath, 8)
        .then(function (commits) {
          list.innerHTML = "";
          if (!commits.length) {
            var li0 = document.createElement("li");
            li0.textContent = "Sin commits recientes para «" + cfg.jsonPath + "».";
            list.appendChild(li0);
            return;
          }
          commits.forEach(function (c) {
            var li = document.createElement("li");
            var line = document.createElement("div");
            line.textContent = c.message.split("\n")[0];
            var meta = document.createElement("div");
            meta.className = "h-date";
            var fecha = c.date
              ? c.date.toLocaleDateString("es-ES", { day: "2-digit", month: "short", year: "numeric" })
              : "";
            meta.textContent = fecha + " · " + c.author + " · " + c.sha + " · ";
            var link = document.createElement("a");
            link.href = c.url;
            link.target = "_blank";
            link.rel = "noopener";
            link.textContent = "ver en GitHub";
            meta.appendChild(link);
            li.appendChild(line);
            li.appendChild(meta);
            list.appendChild(li);
          });
        })
        .catch(function (err) {
          list.innerHTML = "";
          var li = document.createElement("li");
          li.textContent = err.message || "No se pudo cargar el historial.";
          list.appendChild(li);
        });
    });

    $("btnDownloadJson").addEventListener("click", function () {
      download("products.json", generateJsonText());
    });
    $("btnDownloadJs").addEventListener("click", function () {
      download("products.js", generateWrapperText());
    });

    $("btnResetDemo").addEventListener("click", function () {
      showConfirm(
        "Restablecer demo",
        "Se descartarán todos los cambios hechos en esta demo y el catálogo volverá al estado de fábrica.",
        function () {
          try {
            localStorage.removeItem(DRAFT_KEY);
            localStorage.removeItem(PUB_KEY);
            localStorage.removeItem(OPS_KEY);
          } catch (e) { /* sin almacenamiento */ }
          State.catalog = clone(SEED_CATALOG);
          State.publishedStr = JSON.stringify(State.catalog);
          State.ops = [];
          renderAll();
          renderContacto();
          showToast("Demo restablecida");
        }
      );
    });
  }

  /* ======================================================================
     9. PUBLICACIÓN
     ====================================================================== */

  function generateJsonText() {
    return JSON.stringify(State.catalog, null, 2) + "\n";
  }

  function generateWrapperText() {
    return "/* Fallback catalog data for file:// and offline — synced from products.json */\n" +
      "/* Generado automáticamente por Panel-EMAIAP. No editar a mano. */\n" +
      "window.PRODUCTS_DATA = " + JSON.stringify(State.catalog, null, 2) + ";\n";
  }

  function validateCatalog() {
    var errors = [];
    var cat = State.catalog;
    if (!cat.categories.length) errors.push("No hay categorías: debe existir al menos una.");
    var catIds = {};
    cat.categories.forEach(function (c) {
      if (!c.id || !c.name) errors.push("Categoría sin id o sin nombre.");
      catIds[c.id] = true;
    });
    var prodIds = {};
    cat.products.forEach(function (p) {
      if (!p.id) { errors.push("Producto sin id: " + (p.name || "(sin nombre)")); return; }
      if (prodIds[p.id]) errors.push("Id repetido: " + p.id);
      prodIds[p.id] = true;
      if (!p.name) errors.push("Producto sin nombre: " + p.id);
      if (!catIds[p.category]) errors.push("«" + (p.name || p.id) + "» usa una categoría que no existe: " + p.category);
      if (p.price != null && (isNaN(p.price) || p.price < 0)) errors.push("Precio inválido en: " + p.name);
    });
    try { JSON.parse(JSON.stringify(cat)); } catch (e) {
      errors.push("El catálogo no se puede serializar a JSON.");
    }
    return errors;
  }

  function openPublishModal() {
    if (!hasChanges()) {
      showToast("No hay cambios pendientes de publicación.");
      return;
    }
    var errors = validateCatalog();
    var errBox = $("pubErrors");
    if (errors.length) {
      errBox.hidden = false;
      errBox.innerHTML = "";
      errors.slice(0, 8).forEach(function (e2) {
        var div = document.createElement("div");
        div.textContent = "— " + e2;
        errBox.appendChild(div);
      });
      $("btnSimulate").disabled = true;
      $("btnDoPublish").disabled = true;
    } else {
      errBox.hidden = true;
      $("btnSimulate").disabled = false;
      $("btnDoPublish").disabled = false;
    }

    var cat = State.catalog;
    var servicios = cat.products.filter(function (p) { return p.type === "service"; }).length;
    var inactivos = cat.products.filter(function (p) { return !isActive(p); }).length;

    var summary = $("pubSummary");
    summary.innerHTML = "";
    var title = document.createElement("p");
    title.textContent = "Resumen del próximo commit:";
    summary.appendChild(title);
    var ul = document.createElement("ul");
    [
      cat.products.length + " productos en " + cat.categories.length + " categorías",
      servicios + " servicios · " + inactivos + " productos inactivos",
      "WhatsApp de pedidos: " + (cat.whatsapp || "—"),
      "Se escribirán: " + (getTargetCfg().jsonPath) + " y " + PANEL_CONFIG.WRAPPER_PATH
    ].forEach(function (t) {
      var li = document.createElement("li");
      li.textContent = t;
      ul.appendChild(li);
    });
    summary.appendChild(ul);

    if (State.ops.length) {
      var opsTitle = document.createElement("p");
      opsTitle.textContent = "Últimas operaciones:";
      summary.appendChild(opsTitle);
      var opsUl = document.createElement("ul");
      State.ops.slice(-10).forEach(function (op) {
        var li = document.createElement("li");
        li.textContent = op;
        opsUl.appendChild(li);
      });
      if (State.ops.length > 10) {
        var more = document.createElement("li");
        more.className = "muted";
        more.textContent = "y " + (State.ops.length - 10) + " operaciones más...";
        opsUl.appendChild(more);
      }
      summary.appendChild(opsUl);
    }

    var demo = State.settings.mode !== "github";
    $("pubDemoNote").hidden = !demo;
    $("pubGhSection").hidden = demo;
    if (!demo) {
      var cfg = getTargetCfg();
      $("pubGhTarget").textContent = cfg.owner + "/" + cfg.repo + "@" + cfg.branch + ":" + cfg.jsonPath;
    }
    $("pubResult").hidden = true;
    $("publishOverlay").hidden = false;
  }

  function finishPublish() {
    State.publishedStr = currentJson();
    State.ops = [];
    persistDraft();
    updateDirty();
  }

  function bindPublish() {
    $("btnPublish").addEventListener("click", openPublishModal);
    $("btnPublishClose").addEventListener("click", function () {
      $("publishOverlay").hidden = true;
    });
    $("btnDownloadJson2").addEventListener("click", function () {
      download("products.json", generateJsonText());
    });

    $("btnSimulate").addEventListener("click", function () {
      finishPublish();
      $("publishOverlay").hidden = true;
      showToast("Publicación simulada (modo demo). Los archivos generados se pueden descargar desde Ajustes.");
    });

    $("btnDoPublish").addEventListener("click", function () {
      var cfg = getTargetCfg();
      var res = $("pubResult");
      if (State.settings.mode !== "github") return;
      if (!cfg.token) {
        res.hidden = false;
        res.className = "status err";
        res.textContent = "Falta el token. Configúralo en la pestaña Ajustes (se necesita solo una vez si marcas «recordar»).";
        return;
      }
      if (validateCatalog().length) {
        res.hidden = false;
        res.className = "status err";
        res.textContent = "Hay errores de validación; corrígelos antes de publicar.";
        return;
      }

      var btn = $("btnDoPublish");
      btn.disabled = true;
      res.hidden = false;
      res.className = "status ok";
      res.textContent = "Publicando en GitHub...";

      var files = [
        { path: cfg.jsonPath, content: generateJsonText() },
        { path: PANEL_CONFIG.WRAPPER_PATH, content: generateWrapperText() }
      ];
      var embedNote = "";
      var embedJob = GitHub.getContents(cfg, PANEL_CONFIG.EMBED_PATH)
        .then(function (file) {
          var s = file.text.indexOf(PANEL_CONFIG.EMBED_MARK_START);
          var e = file.text.indexOf(PANEL_CONFIG.EMBED_MARK_END);
          if (s !== -1 && e !== -1 && e > s) {
            var block = PANEL_CONFIG.EMBED_MARK_START +
              "\nvar CATALOG_EMBED = " + JSON.stringify(State.catalog) + ";\n" +
              PANEL_CONFIG.EMBED_MARK_END;
            files.push({
              path: PANEL_CONFIG.EMBED_PATH,
              content: file.text.slice(0, s) + block + file.text.slice(e + PANEL_CONFIG.EMBED_MARK_END.length)
            });
          } else {
            embedNote = "Nota: js/products.js no tiene los marcadores (Paso 0), así que su copia embebida no se actualizó.";
          }
        })
        .catch(function () {
          embedNote = "Nota: no se pudo leer js/products.js; solo se actualizaron el JSON y su respaldo.";
        });

      embedJob
        .then(function () {
          var msg = "Actualizar catálogo desde el panel (" + State.catalog.products.length + " productos)";
          return GitHub.putFiles(cfg, files, msg);
        })
        .then(function (commit) {
          finishPublish();
          res.className = "status ok";
          res.textContent = "";
          var link = document.createElement("a");
          link.href = commit.url;
          link.target = "_blank";
          link.rel = "noopener";
          link.textContent = "Publicado, commit " + commit.sha;
          res.appendChild(link);
          res.appendChild(document.createTextNode(". La tienda se refresca en unos 1-2 minutos (GitHub Pages)."));
          if (embedNote) {
            var n = document.createElement("div");
            n.textContent = embedNote;
            res.appendChild(n);
          }
          showToast("Cambios publicados en GitHub");
        })
        .catch(function (err) {
          res.className = "status err";
          res.textContent = err.message || "No se pudo publicar.";
        })
        .then(function () {
          btn.disabled = false;
        });
    });
  }

  /* ======================================================================
     MODAL DE CONFIRMACIÓN
     ====================================================================== */

  function showConfirm(title, text, onYes) {
    State.confirmAction = onYes;
    $("confirmTitle").textContent = title;
    $("confirmText").textContent = text;
    $("confirmOverlay").hidden = false;
  }

  function bindConfirm() {
    $("btnConfirmNo").addEventListener("click", function () {
      State.confirmAction = null;
      $("confirmOverlay").hidden = true;
    });
    $("btnConfirmYes").addEventListener("click", function () {
      var fn = State.confirmAction;
      State.confirmAction = null;
      $("confirmOverlay").hidden = true;
      if (fn) fn();
    });
  }

  /* ======================================================================
     RENDER GLOBAL E INICIO
     ====================================================================== */

  function renderAll() {
    renderProducts();
    renderCatFilter();
    renderCategories();
    updateDirty();
    updateModePill();
  }

  function bindToolbar() {
    ["qInput", "filterCat", "filterStatus"].forEach(function (id) {
      $(id).addEventListener("input", renderProducts);
      $(id).addEventListener("change", renderProducts);
    });
    $("btnNewProduct").addEventListener("click", function () { openProductModal(null); });
    $("btnNewCategory").addEventListener("click", function () { openCategoryModal(null); });
    $("btnExportJson").addEventListener("click", function () {
      download("products.json", generateJsonText());
    });
  }

  function init() {
    bindLogin();
    bindTabs();
    bindToolbar();
    bindProductModal();
    bindCategoryModal();
    bindConfirm();
    bindContacto();
    bindAjustes();
    bindPublish();

    var authed = false;
    try { authed = sessionStorage.getItem(AUTH_KEY) === "1"; } catch (e) { /* sin sesión */ }
    if (authed) showApp();
  }

  document.addEventListener("DOMContentLoaded", init);
})(window);
