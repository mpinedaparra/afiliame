(function () {
  "use strict";

  var affiliateId = window.AFFILIATE_ID;
  if (!affiliateId) {
    console.error("AFFILIATE_ID no está definido en esta página.");
    return;
  }

  var inputEl = document.getElementById("input-url");
  var generateBtn = document.getElementById("btn-generate");
  var resultEl = document.getElementById("result");
  var resultUrlEl = document.getElementById("result-url");
  var copyBtn = document.getElementById("btn-copy");
  var openLink = document.getElementById("link-open");
  var errorEl = document.getElementById("error");

  function buildAffiliateUrl(raw, id) {
    var trimmed = (raw || "").trim();
    if (!trimmed) {
      throw new Error("Pega una URL de Buscalibre primero.");
    }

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

    return (
      parsed.origin +
      parsed.pathname +
      "?afiliado=" +
      encodeURIComponent(id)
    );
  }

  function clearMessages() {
    errorEl.hidden = true;
    errorEl.textContent = "";
  }

  function showError(message) {
    resultEl.hidden = true;
    errorEl.hidden = false;
    errorEl.textContent = message;
  }

  function showResult(url) {
    clearMessages();
    resultUrlEl.textContent = url;
    openLink.href = url;
    resultEl.hidden = false;
  }

  function generate() {
    try {
      var result = buildAffiliateUrl(inputEl.value, affiliateId);
      showResult(result);
    } catch (err) {
      showError(err.message);
    }
  }

  generateBtn.addEventListener("click", generate);

  inputEl.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
      event.preventDefault();
      generate();
    }
  });

  inputEl.addEventListener("input", function () {
    if (!errorEl.hidden) clearMessages();
  });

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

  function flashCopied() {
    var original = copyBtn.textContent;
    copyBtn.textContent = "¡Copiado!";
    copyBtn.disabled = true;
    setTimeout(function () {
      copyBtn.textContent = original;
      copyBtn.disabled = false;
    }, 1500);
  }

  copyBtn.addEventListener("click", function () {
    var text = resultUrlEl.textContent || "";
    if (!text) return;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(flashCopied, function () {
        if (fallbackCopy(text)) flashCopied();
      });
    } else if (fallbackCopy(text)) {
      flashCopied();
    }
  });
})();
