(function () {
  function currentTheme() {
    const scheme = document.body.getAttribute("data-md-color-scheme");
    return scheme === "slate" ? "dark" : "light";
  }

  function pushTheme(frame) {
    if (!frame || !frame.contentWindow) return;
    frame.contentWindow.postMessage({ type: "anatomy-theme", theme: currentTheme() }, "*");
  }

  function syncAllThemes() {
    document.querySelectorAll("iframe.anatomy-embed").forEach(pushTheme);
  }

  function initAnatomyEmbeds() {
    document.querySelectorAll("iframe.anatomy-embed").forEach((frame) => {
      if (frame.dataset.bound === "true") {
        pushTheme(frame);
        return;
      }
      frame.dataset.bound = "true";
      frame.addEventListener("load", () => pushTheme(frame));
      pushTheme(frame);
    });
  }

  window.addEventListener("message", (event) => {
    const data = event.data;
    if (!data || data.type !== "anatomy-resize" || typeof data.height !== "number") return;
    document.querySelectorAll("iframe.anatomy-embed").forEach((frame) => {
      if (frame.contentWindow === event.source) {
        frame.style.height = Math.ceil(data.height) + "px";
      }
    });
  });

  new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.attributeName === "data-md-color-scheme") {
        syncAllThemes();
        break;
      }
    }
  }).observe(document.body, { attributes: true, attributeFilter: ["data-md-color-scheme"] });

  if (typeof document$ !== "undefined" && document$.subscribe) {
    document$.subscribe(initAnatomyEmbeds);
  } else {
    document.addEventListener("DOMContentLoaded", initAnatomyEmbeds);
  }
})();
