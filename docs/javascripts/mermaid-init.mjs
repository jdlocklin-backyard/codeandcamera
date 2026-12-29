// Renders Mermaid diagrams, and redraws them when the color mode changes.
// Mermaid is downloaded only on pages that contain a diagram.
const MERMAID_URL =
  "https://cdn.jsdelivr.net/npm/mermaid@12.4.1/dist/mermaid.esm.min.mjs";

const diagrams = [...document.querySelectorAll("div.mermaid")];

if (diagrams.length > 0) {
  // Rendering replaces the source text, so keep it for redraws.
  const sources = diagrams.map((el) => el.textContent);
  const root = document.documentElement;
  const currentMode = () =>
    root.classList.contains("dark") ? "dark" : "light";

  try {
    const { default: mermaid } = await import(MERMAID_URL);

    const draw = async () => {
      mermaid.initialize({
        startOnLoad: false,
        theme: currentMode() === "dark" ? "dark" : "neutral",
      });
      diagrams.forEach((el, i) => {
        el.removeAttribute("data-processed");
        el.textContent = sources[i];
      });
      await mermaid.run({ nodes: diagrams, suppressErrors: true });
      diagrams.forEach((el) => el.classList.add("mermaid-ready"));
    };

    // Queue redraws so quick toggling can't overlap two renders.
    let drawnMode = currentMode();
    let queue = draw();
    new MutationObserver(() => {
      if (currentMode() === drawnMode) return;
      drawnMode = currentMode();
      queue = queue.then(draw);
    }).observe(root, { attributes: true, attributeFilter: ["class"] });
  } catch (error) {
    // The diagram source stays readable on the page.
    console.error("Mermaid could not be loaded:", error);
  }
}
