import { highlightTess } from "./highlight.js";

function attachCodeActions() {
  for (const pre of document.querySelectorAll("pre.doc-code")) {
    const codeEl = pre.querySelector("code");
    if (!codeEl) continue;
    const lang = codeEl.dataset.lang || "";
    const raw = codeEl.textContent.trimEnd();

    if (lang === "tess") {
      codeEl.innerHTML = highlightTess(raw);
    }

    if (pre.closest(".doc-content")) {
      if (!lang) {
        pre.classList.add("doc-code-plain");
        continue;
      }

      const shell = document.createElement("div");
      shell.className = "code-block-shell";
      const bar = document.createElement("div");
      bar.className = "code-block-bar";

      const label = document.createElement("span");
      label.textContent = codeEl.dataset.title || lang;
      bar.appendChild(label);

      const actions = document.createElement("div");
      actions.className = "code-card-actions";

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "code-action-btn";
      copyBtn.textContent = "Copy";
      copyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(raw);
          copyBtn.textContent = "Copied";
          setTimeout(() => { copyBtn.textContent = "Copy"; }, 1400);
        } catch (_) {
          copyBtn.textContent = "Failed";
        }
      });
      actions.appendChild(copyBtn);
      bar.appendChild(actions);

      pre.parentNode.insertBefore(shell, pre);
      shell.appendChild(bar);
      shell.appendChild(pre);
    }
  }
}

function initMobileToc() {
  const btn = document.getElementById("toc-toggle");
  const sidebar = document.getElementById("docs-sidebar");
  if (!btn || !sidebar) return;
  btn.addEventListener("click", () => {
    const open = sidebar.classList.toggle("open");
    btn.setAttribute("aria-expanded", String(open));
  });
  for (const a of sidebar.querySelectorAll("a")) {
    a.addEventListener("click", () => {
      sidebar.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
    });
  }
}

attachCodeActions();
initMobileToc();
