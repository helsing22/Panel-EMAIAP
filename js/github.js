/* ==========================================================================
   github.js — Cliente de la API REST de GitHub
   --------------------------------------------------------------------------
   - getContents(): lee un archivo del repositorio (devuelve texto + sha).
   - listCommits(): historial de cambios de un archivo.
   - putFiles(): escribe VARIOS archivos en UN solo commit (API de datos
     de Git: blobs -> árbol -> commit -> actualizar la rama). Así el
     catálogo y sus copias nunca quedan a medias.
   - Errores traducidos a mensajes claros en español.

   La API de GitHub permite llamadas directas desde el navegador (CORS),
   así que este panel funciona 100% en GitHub Pages, sin servidor propio.
   ========================================================================== */

(function (global) {
  "use strict";

  var API = "https://api.github.com";

  /* ---------- Utilidades internas ---------- */

  function headers(token, extra) {
    var h = {
      "Accept": "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28"
    };
    if (token) h["Authorization"] = "Bearer " + token;
    for (var k in (extra || {})) h[k] = extra[k];
    return h;
  }

  function friendlyError(status, body) {
    var msg = "";
    try {
      var parsed = typeof body === "string" ? JSON.parse(body) : body;
      msg = parsed && parsed.message ? parsed.message : "";
    } catch (e) { /* sin cuerpo */ }

    if (status === 401) return "Token inválido o expirado. Genera uno nuevo en GitHub (Ajustes → Developer settings → Fine-grained tokens).";
    if (status === 403) return "Acceso denegado (403). Revisa que el token tenga permiso de Contents: Read and write sobre este repositorio. " + (msg || "");
    if (status === 404) return "No encontrado (404). Revisa propietario, repositorio, rama y ruta del catálogo.";
    if (status === 409) return "Conflicto (409): la rama cambió mientras se publicaba. Vuelve a cargar el catálogo desde GitHub e inténtalo otra vez.";
    return "Error " + status + (msg ? ": " + msg : "");
  }

  function request(method, path, token, bodyObj) {
    var opts = { method: method, headers: headers(token) };
    if (bodyObj !== undefined) {
      opts.body = JSON.stringify(bodyObj);
      opts.headers["Content-Type"] = "application/json";
    }
    return fetch(API + path, opts).then(function (res) {
      return res.text().then(function (text) {
        if (!res.ok) throw new Error(friendlyError(res.status, text));
        if (!text) return null;
        try { return JSON.parse(text); } catch (e) { return text; }
      });
    });
  }

  /* Decodifica base64 (UTF-8) que devuelve la API de contenidos. */
  function b64ToUtf8(b64) {
    var bin = atob(String(b64).replace(/\s/g, ""));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder("utf-8").decode(bytes);
  }

  /* ---------- API pública ---------- */

  /**
   * Lee un archivo de texto del repositorio.
   * cfg: {owner, repo, branch, jsonPath, token}
   * Devuelve {sha, text, htmlUrl, size}.
   */
  function getContents(cfg, path) {
    var url = "/repos/" + cfg.owner + "/" + cfg.repo + "/contents/" +
      encodeURIComponent(path).replace(/%2F/g, "/") +
      "?ref=" + encodeURIComponent(cfg.branch) + "&t=" + Date.now();
    return request("GET", url, cfg.token).then(function (data) {
      if (!data || data.type !== "file" || typeof data.content !== "string") {
        throw new Error("La ruta «" + path + "» no es un archivo válido.");
      }
      return {
        sha: data.sha,
        text: b64ToUtf8(data.content),
        htmlUrl: data.html_url,
        size: data.size
      };
    });
  }

  /**
   * Historial de commits de un archivo (para auditoría).
   * Devuelve [{sha, message, author, date, url}]
   */
  function listCommits(cfg, path, limit) {
    var url = "/repos/" + cfg.owner + "/" + cfg.repo + "/commits" +
      "?path=" + encodeURIComponent(path) +
      "&sha=" + encodeURIComponent(cfg.branch) +
      "&per_page=" + (limit || 8);
    return request("GET", url, cfg.token).then(function (list) {
      return (list || []).map(function (c) {
        return {
          sha: c.sha ? c.sha.slice(0, 7) : "",
          message: (c.commit && c.commit.message) || "(sin mensaje)",
          author: (c.commit && c.commit.author && c.commit.author.name) || "anónimo",
          date: c.commit && c.commit.author && c.commit.author.date ? new Date(c.commit.author.date) : null,
          url: c.html_url || ("https://github.com/" + cfg.owner + "/" + cfg.repo + "/commits")
        };
      });
    });
  }

  /**
   * Escribe varios archivos en UN commit atómico.
   * cfg: {owner, repo, branch, token}
   * files: [{path, content}]
   * message: mensaje del commit
   * Devuelve {sha, url}
   */
  function putFiles(cfg, files, message) {
    var base = "/repos/" + cfg.owner + "/" + cfg.repo;
    var refPath = "/git/ref/heads/" + encodeURIComponent(cfg.branch);

    return request("GET", refPath, cfg.token)
      .then(function (ref) {
        var headSha = ref.object.sha;
        // Árbol del commit actual (base del nuevo árbol)
        return request("GET", base + "/git/commits/" + headSha, cfg.token)
          .then(function (commit) {
            return { headSha: headSha, baseTree: commit.tree.sha };
          });
      })
      .then(function (ctx) {
        // Crear blobs (uno por archivo)
        var blobJobs = files.map(function (f) {
          return request("POST", base + "/git/blobs", cfg.token, {
            content: f.content,
            encoding: "utf-8"
          }).then(function (blob) {
            return { path: f.path, mode: "100644", type: "blob", sha: blob.sha };
          });
        });
        return Promise.all(blobJobs).then(function (tree) {
          return { ctx: ctx, tree: tree };
        });
      })
      .then(function (step) {
        // Nuevo árbol a partir del existente (solo cambian nuestros archivos)
        return request("POST", base + "/git/trees", cfg.token, {
          base_tree: step.ctx.baseTree,
          tree: step.tree
        }).then(function (newTree) {
          return { ctx: step.ctx, treeSha: newTree.sha };
        });
      })
      .then(function (step) {
        // Commit con el árbol nuevo, hijo del HEAD actual
        return request("POST", base + "/git/commits", cfg.token, {
          message: message,
          tree: step.treeSha,
          parents: [step.ctx.headSha]
        });
      })
      .then(function (newCommit) {
        // Mover la rama al nuevo commit
        return request("PATCH", base + "/git/refs/heads/" + encodeURIComponent(cfg.branch), cfg.token, {
          sha: newCommit.sha,
          force: false
        }).then(function () {
          return {
            sha: newCommit.sha.slice(0, 7),
            url: newCommit.html_url ||
              ("https://github.com/" + cfg.owner + "/" + cfg.repo + "/commit/" + newCommit.sha)
          };
        });
      });
  }

  global.GitHub = {
    getContents: getContents,
    listCommits: listCommits,
    putFiles: putFiles
  };
})(window);
