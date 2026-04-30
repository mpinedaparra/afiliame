(function () {
  "use strict";

  var affiliateId = window.AFFILIATE_ID;
  var affiliateName = window.AFFILIATE_NAME || "default";
  if (!affiliateId) {
    console.error("AFFILIATE_ID no está definido en esta página.");
    return;
  }

  var STORAGE_KEY = "afiliame.history.v1." + affiliateName;

  var inputEl = document.getElementById("input-url");
  var generateBtn = document.getElementById("btn-generate");
  var errorEl = document.getElementById("error");
  var historyEl = document.getElementById("history");
  var emptyEl = document.getElementById("empty");
  var clearBtn = document.getElementById("btn-clear");
  var clearWrapEl = document.getElementById("clear-wrap");

  function buildAffiliateUrl(raw, id) {
    var trimmed = (raw || "").trim();
    if (!trimmed) throw new Error("Pega una URL de Buscalibre primero.");

    var parsed;
    try {
      parsed = new URL(trimmed);
    } catch (e) {
      throw new Error("La URL no parece válida.");
    }

    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      throw new Error("La URL debe usar http o https.");
    }
    if (!/(^|\.)buscalibre\./i.test(parsed.hostname)) {
      throw new Error("La URL debe ser de buscalibre.");
    }

    var clean = parsed.origin + parsed.pathname;
    return {
      dedupKey: clean,
      url: clean + "?afiliado=" + encodeURIComponent(id),
      pathname: parsed.pathname,
    };
  }

  function extractTitle(pathname) {
    var segments = pathname.split("/").filter(Boolean);
    if (!segments.length) return "(sin título)";
    var slug = segments[0];
    try {
      slug = decodeURIComponent(slug);
    } catch (e) {
      // leave as-is if malformed
    }
    slug = slug.replace(/^libros?-/i, "");
    if (!slug) return "(sin título)";
    return slug
      .split("-")
      .filter(Boolean)
      .map(function (w) {
        return w.charAt(0).toUpperCase() + w.slice(1);
      })
      .join(" ");
  }

  function loadHistory() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveHistory(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (e) {
      // localStorage disabled or full — silent fail; in-memory state still works
    }
  }

  var items = loadHistory();

  function render(highlightKey) {
    historyEl.innerHTML = "";

    if (!items.length) {
      emptyEl.hidden = false;
      clearWrapEl.hidden = true;
      return;
    }
    emptyEl.hidden = true;
    clearWrapEl.hidden = false;

    items.forEach(function (item) {
      var li = document.createElement("li");
      li.className = "history-item";
      if (item.dedupKey === highlightKey) li.classList.add("is-new");

      var title = document.createElement("a");
      title.className = "history-title";
      title.href = item.url;
      title.target = "_blank";
      title.rel = "noopener noreferrer";
      title.textContent = item.title;

      var url = document.createElement("code");
      url.className = "history-url";
      url.textContent = item.url;

      var actions = document.createElement("div");
      actions.className = "history-actions";

      var copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "history-copy";
      copyBtn.textContent = "Copiar";
      copyBtn.addEventListener("click", function () {
        handleCopy(item.url, copyBtn);
      });

      var delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "history-delete";
      delBtn.setAttribute("aria-label", "Eliminar de la lista");
      delBtn.title = "Eliminar";
      delBtn.textContent = "×";
      delBtn.addEventListener("click", function () {
        handleDelete(item.dedupKey);
      });

      actions.appendChild(copyBtn);
      actions.appendChild(delBtn);

      li.appendChild(title);
      li.appendChild(url);
      li.appendChild(actions);
      historyEl.appendChild(li);
    });
  }

  function handleGenerate() {
    clearError();
    var built;
    try {
      built = buildAffiliateUrl(inputEl.value, affiliateId);
    } catch (err) {
      showError(err.message);
      return;
    }

    items = items.filter(function (x) {
      return x.dedupKey !== built.dedupKey;
    });
    items.unshift({
      dedupKey: built.dedupKey,
      url: built.url,
      title: extractTitle(built.pathname),
      createdAt: Date.now(),
    });
    saveHistory(items);
    inputEl.value = "";
    render(built.dedupKey);
  }

  function handleDelete(key) {
    items = items.filter(function (x) {
      return x.dedupKey !== key;
    });
    saveHistory(items);
    render();
  }

  function handleClear() {
    if (!items.length) return;
    var ok = window.confirm(
      "¿Eliminar todo el historial? Esta acción no se puede deshacer."
    );
    if (!ok) return;
    items = [];
    saveHistory(items);
    render();
  }

  function flashCopied(button) {
    var original = button.textContent;
    button.textContent = "¡Copiado!";
    button.disabled = true;
    setTimeout(function () {
      button.textContent = original;
      button.disabled = false;
    }, 1500);
  }

  function fallbackCopy(text) {
    var textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "absolute";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(textarea);
    return ok;
  }

  function handleCopy(text, button) {
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () {
          flashCopied(button);
        },
        function () {
          if (fallbackCopy(text)) flashCopied(button);
        }
      );
    } else if (fallbackCopy(text)) {
      flashCopied(button);
    }
  }

  function clearError() {
    errorEl.hidden = true;
    errorEl.textContent = "";
  }

  function showError(msg) {
    errorEl.hidden = false;
    errorEl.textContent = msg;
  }

  generateBtn.addEventListener("click", handleGenerate);
  inputEl.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      handleGenerate();
    }
  });
  inputEl.addEventListener("input", function () {
    if (!errorEl.hidden) clearError();
  });
  clearBtn.addEventListener("click", handleClear);

  render();
})();
