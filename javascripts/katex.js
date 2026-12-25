function typeset(root) {
  root.querySelectorAll(".arithmatex:not([data-rendered])").forEach((el) => {
    const src = el.textContent.trim();
    el.dataset.rendered = "true";
    katex.render(src.slice(2, -2), el, {
      displayMode: el.tagName === "DIV",
      throwOnError: false,
      strict: "ignore",
    });
  });
}
typeset(document);
const unlocked = document.getElementById("mkdocs-decrypted-content");
if (unlocked)
  new MutationObserver(() => typeset(unlocked)).observe(unlocked, {
    childList: true,
  });
