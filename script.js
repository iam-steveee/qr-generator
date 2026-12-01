(() => {
  const form = document.getElementById("qr-form");
  const input = document.getElementById("url-input");
  const clearButton = document.getElementById("clear-button");
  const error = document.getElementById("url-error");
  const inputWrap = document.getElementById("input-wrap");
  const qrHost = document.getElementById("qrcode");
  const placeholder = document.getElementById("qr-placeholder");
  const resultUrl = document.getElementById("result-url");
  const actions = document.getElementById("result-actions");
  const downloadButton = document.getElementById("download-button");
  const copyButton = document.getElementById("copy-button");

  let currentUrl = "";
  let qr = null;

  function normalizeUrl(raw) {
    const value = raw.trim();
    if (!value) throw new Error("Please enter a link first.");
    const withProtocol = /^https?:\/\//i.test(value) ? value : `https://${value}`;
    let parsed;
    try { parsed = new URL(withProtocol); }
    catch { throw new Error("That doesn't look like a valid URL. Please check it and try again."); }
    if (!["http:", "https:"].includes(parsed.protocol) || !parsed.hostname.includes(".")) {
      throw new Error("Please enter a valid website link, such as https://example.com.");
    }
    return parsed.href;
  }

  function showError(message) {
    error.textContent = message;
    inputWrap.classList.add("has-error");
    input.setAttribute("aria-invalid", "true");
  }

  function clearError() {
    error.textContent = "";
    inputWrap.classList.remove("has-error");
    input.removeAttribute("aria-invalid");
  }

  function generate(url) {
    if (typeof QRCode === "undefined") {
      showError("The QR generator library couldn't load. Check your internet connection and refresh the page.");
      return;
    }
    qrHost.innerHTML = "";
    qrHost.style.display = "block";
    placeholder.style.display = "none";
    qr = new QRCode(qrHost, {
      text: url,
      width: 240,
      height: 240,
      colorDark: "#382832",
      colorLight: "#ffffff",
      correctLevel: QRCode.CorrectLevel.H
    });
    currentUrl = url;
    resultUrl.textContent = url;
    resultUrl.style.display = "block";
    actions.hidden = false;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearError();
    try {
      const url = normalizeUrl(input.value);
      generate(url);
    } catch (err) {
      showError(err.message);
      input.focus();
    }
  });

  clearButton.addEventListener("click", () => {
    input.value = "";
    input.focus();
    clearError();
  });

  input.addEventListener("input", clearError);

  downloadButton.addEventListener("click", () => {
    const canvas = qrHost.querySelector("canvas");
    const image = qrHost.querySelector("img");
    let dataUrl = canvas ? canvas.toDataURL("image/png") : image?.src;
    if (!dataUrl) return;
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = "pinkie-qr.png";
    document.body.appendChild(link);
    link.click();
    link.remove();
  });

  copyButton.addEventListener("click", async () => {
    if (!currentUrl) return;
    const original = copyButton.innerHTML;
    try {
      await navigator.clipboard.writeText(currentUrl);
      copyButton.textContent = "✓ Copied!";
    } catch {
      copyButton.textContent = "Copy unavailable";
    }
    window.setTimeout(() => { copyButton.innerHTML = original; }, 1600);
  });

  // Generate the example QR on first load once the QR library is ready.
  const initial = () => {
    if (typeof QRCode !== "undefined") {
      try { generate(normalizeUrl(input.value)); } catch {}
    } else {
      window.setTimeout(initial, 150);
    }
  };
  initial();
})();
