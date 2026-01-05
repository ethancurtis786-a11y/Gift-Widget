(() => {
  // Prevent double-inject
  if (window.__GiftWidgetLoaded) return;
  window.__GiftWidgetLoaded = true;

  // ---- Config from script tag ----
  const scriptEl = document.currentScript || [...document.scripts].slice(-1)[0];
  const STORE_ID = scriptEl?.dataset?.storeId || "default";
  const API_BASE = (scriptEl?.dataset?.apiBase || "").replace(/\/$/, ""); // no trailing slash

  // ---- State ----
  const state = {
    storeId: STORE_ID,
    recipient: null,
    giftType: null,
    budget: null,
    brand: null,
    interests: [],
    extra: "",
  };

  // ---- Quiz definition (edit these!) ----
  const STEPS = [
    {
      key: "recipient",
      title: "Who is the gift for?",
      type: "single",
      options: [
        { label: "Player (Youth)", value: "player_youth" },
        { label: "Player (Adult)", value: "player_adult" },
        { label: "Coach", value: "coach" },
        { label: "Fan", value: "fan" },
        { label: "Team Gift", value: "team" },
      ],
    },
    {
      key: "giftType",
      title: "What kind of gift?",
      type: "single",
      options: [
        { label: "Cleats", value: "cleats" },
        { label: "Jersey", value: "jersey" },
        { label: "Ball", value: "ball" },
        { label: "Shin Guards", value: "shinguards" },
        { label: "Bag", value: "bag" },
        { label: "Training Gear", value: "training" },
        { label: "Gift Card", value: "giftcard" },
      ],
    },
    {
      key: "budget",
      title: "Budget",
      type: "single",
      options: [
        { label: "Under $25", value: "under_25" },
        { label: "$25–$60", value: "25_60" },
        { label: "$60–$120", value: "60_120" },
        { label: "$120+", value: "120_plus" },
      ],
    },
    {
      key: "brand",
      title: "Preferred brand (optional)",
      type: "single_optional",
      options: [
        { label: "No preference", value: null },
        { label: "Nike", value: "nike" },
        { label: "adidas", value: "adidas" },
        { label: "PUMA", value: "puma" },
      ],
    },
    {
      key: "interests",
      title: "Pick interests (optional)",
      type: "multi_optional",
      options: [
        { label: "Pro Club Jerseys", value: "club" },
        { label: "National Teams", value: "national" },
        { label: "Training", value: "training" },
        { label: "Goalkeeping", value: "goalkeeping" },
        { label: "Street style", value: "lifestyle" },
      ],
    },
    {
      key: "extra",
      title: "Anything else? (optional)",
      type: "text_optional",
      placeholder: "Team, favourite player, sizes, colours, etc.",
    },
  ];

  // ---- DOM inject ----
  const root = document.createElement("div");
  root.id = "gift-widget-root";
  document.body.appendChild(root);

  const style = document.createElement("style");
  style.textContent = `
  #gift-widget-root { all: initial; }
  #gw-btn {
    position: fixed; right: 18px; bottom: 18px; z-index: 2147483647;
    width: 56px; height: 56px; border-radius: 16px;
    border: 0; cursor: pointer;
    box-shadow: 0 10px 30px rgba(0,0,0,.18);
    background: linear-gradient(135deg, #ff7a59, #ffca3a);
    display: flex; align-items: center; justify-content: center;
  }
  #gw-btn span { font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial; font-size: 22px; }
  #gw-panel {
    position: fixed; right: 18px; bottom: 86px; z-index: 2147483647;
    width: 360px; max-width: calc(100vw - 36px);
    height: 520px; max-height: calc(100vh - 120px);
    background: rgba(255,255,255,.92);
    border: 1px solid rgba(0,0,0,.08);
    box-shadow: 0 20px 60px rgba(0,0,0,.22);
    border-radius: 20px;
    overflow: hidden;
    display: none;
    backdrop-filter: blur(10px);
  }
  #gw-header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 14px 14px 10px 14px;
    border-bottom: 1px solid rgba(0,0,0,.06);
    font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial;
  }
  #gw-title { font-weight: 700; font-size: 14px; color: #1f2937; }
  #gw-subtitle { font-weight: 500; font-size: 12px; color: #6b7280; margin-top: 2px; }
  #gw-close {
    border: 0; background: transparent; cursor: pointer;
    width: 34px; height: 34px; border-radius: 10px;
    font-size: 18px; line-height: 34px;
  }
  #gw-close:hover { background: rgba(0,0,0,.05); }

  #gw-body {
    padding: 14px;
    height: calc(100% - 58px);
    box-sizing: border-box;
    font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial;
    color: #111827;
    display: flex; flex-direction: column; gap: 12px;
  }

  .gw-card {
    background: rgba(255,255,255,.9);
    border: 1px solid rgba(0,0,0,.06);
    border-radius: 16px;
    padding: 12px;
  }

  .gw-step-title { font-size: 14px; font-weight: 800; margin-bottom: 10px; }
  .gw-grid { display: flex; flex-wrap: wrap; gap: 10px; }
  .gw-chip {
    border: 1px solid rgba(0,0,0,.10);
    background: white;
    padding: 10px 12px;
    border-radius: 999px;
    cursor: pointer;
    font-size: 13px;
    user-select: none;
  }
  .gw-chip[aria-pressed="true"] {
    border-color: rgba(255,122,89,.55);
    box-shadow: 0 0 0 3px rgba(255,122,89,.18);
  }

  .gw-actions { display: flex; gap: 10px; margin-top: auto; }
  .gw-btn {
    flex: 1;
    border: 0;
    padding: 11px 12px;
    border-radius: 14px;
    cursor: pointer;
    font-weight: 700;
  }
  .gw-btn.secondary { background: rgba(0,0,0,.06); }
  .gw-btn.primary { background: #111827; color: white; }
  .gw-btn:disabled { opacity: .5; cursor: not-allowed; }

  .gw-input {
    width: 100%;
    box-sizing: border-box;
    padding: 12px 12px;
    border-radius: 14px;
    border: 1px solid rgba(0,0,0,.12);
    outline: none;
    font-size: 13px;
  }

  .gw-loading { font-size: 13px; color: #6b7280; }
  .gw-result {
    display: grid; grid-template-columns: 64px 1fr; gap: 10px;
    padding: 10px; border-radius: 16px; border: 1px solid rgba(0,0,0,.06);
    background: white;
  }
  .gw-result img { width: 64px; height: 64px; object-fit: cover; border-radius: 14px; }
  .gw-result-title { font-size: 13px; font-weight: 800; margin-bottom: 2px; }
  .gw-result-meta { font-size: 12px; color: #6b7280; margin-bottom: 6px; }
  .gw-result-reason { font-size: 12px; color: #374151; margin-bottom: 8px; }
  .gw-mini-actions { display: flex; gap: 8px; flex-wrap: wrap; }
  .gw-mini {
    border: 1px solid rgba(0,0,0,.10);
    background: white;
    padding: 7px 10px;
    border-radius: 999px;
    cursor: pointer;
    font-size: 12px;
  }
  `;
  document.head.appendChild(style);

  root.innerHTML = `
    <button id="gw-btn" aria-label="Open Gift Finder"><span>🎁</span></button>
    <div id="gw-panel" role="dialog" aria-modal="true">
      <div id="gw-header">
        <div>
          <div id="gw-title">Find the Perfect Gift</div>
          <div id="gw-subtitle">Quick quiz → smart picks</div>
        </div>
        <button id="gw-close" aria-label="Close">✕</button>
      </div>
      <div id="gw-body"></div>
    </div>
  `;

  const btn = document.getElementById("gw-btn");
  const panel = document.getElementById("gw-panel");
  const closeBtn = document.getElementById("gw-close");
  const body = document.getElementById("gw-body");

  let stepIndex = 0;
  let lastRecommendations = [];

  function openPanel() {
    panel.style.display = "block";
    render();
  }
  function closePanel() {
    panel.style.display = "none";
  }

  btn.addEventListener("click", () => {
    if (panel.style.display === "block") closePanel();
    else openPanel();
  });
  closeBtn.addEventListener("click", closePanel);

  // ---- Render helpers ----
  function canGoNext() {
    const step = STEPS[stepIndex];
    if (!step) return false;

    if (step.type === "single") return state[step.key] !== null;
    // optional steps never block
    if (step.type.includes("optional")) return true;
    if (step.type === "text") return (state[step.key] || "").trim().length > 0;
    return true;
  }

  function render() {
    const step = STEPS[stepIndex];
    if (!step) return;

    // Results screen after last step
    if (stepIndex >= STEPS.length) return;

    // Step UI
    body.innerHTML = `
      <div class="gw-card">
        <div class="gw-step-title">${escapeHtml(step.title)}</div>
        <div id="gw-step-content"></div>
      </div>
      <div class="gw-actions">
        <button class="gw-btn secondary" id="gw-back" ${stepIndex === 0 ? "disabled" : ""}>Back</button>
        <button class="gw-btn primary" id="gw-next" ${canGoNext() ? "" : "disabled"}>
          ${stepIndex === STEPS.length - 1 ? "Get Picks" : "Next"}
        </button>
      </div>
    `;

    const content = document.getElementById("gw-step-content");
    const back = document.getElementById("gw-back");
    const next = document.getElementById("gw-next");

    back.addEventListener("click", () => {
      if (stepIndex > 0) stepIndex--;
      render();
    });

    next.addEventListener("click", async () => {
      if (stepIndex === STEPS.length - 1) {
        await submitQuiz();
      } else {
        stepIndex++;
        render();
      }
    });

    // Content by type
    if (step.type.startsWith("single")) {
      content.innerHTML = `<div class="gw-grid">${step.options
        .map((opt) => {
          const pressed = state[step.key] === opt.value;
          return `<button class="gw-chip" data-value="${encodeAttr(opt.value)}" aria-pressed="${pressed}">
              ${escapeHtml(opt.label)}
            </button>`;
        })
        .join("")}</div>`;

      content.querySelectorAll(".gw-chip").forEach((chip) => {
        chip.addEventListener("click", () => {
          const val = decodeAttr(chip.getAttribute("data-value"));
          state[step.key] = val === "null" ? null : val;
          render();
        });
      });
    }

    if (step.type.startsWith("multi")) {
      const selected = new Set(state[step.key] || []);
      content.innerHTML = `<div class="gw-grid">${step.options
        .map((opt) => {
          const pressed = selected.has(opt.value);
          return `<button class="gw-chip" data-value="${encodeAttr(opt.value)}" aria-pressed="${pressed}">
              ${escapeHtml(opt.label)}
            </button>`;
        })
        .join("")}</div>`;

      content.querySelectorAll(".gw-chip").forEach((chip) => {
        chip.addEventListener("click", () => {
          const val = decodeAttr(chip.getAttribute("data-value"));
          const cur = new Set(state[step.key] || []);
          if (cur.has(val)) cur.delete(val);
          else cur.add(val);
          state[step.key] = [...cur];
          render();
        });
      });
    }

    if (step.type.startsWith("text")) {
      content.innerHTML = `
        <input class="gw-input" id="gw-text" placeholder="${escapeHtml(step.placeholder || "")}" value="${escapeHtml(
          state[step.key] || ""
        )}">
      `;
      const input = document.getElementById("gw-text");
      input.addEventListener("input", () => {
        state[step.key] = input.value;
        // optional text doesn't need to re-render button state, but it's ok:
        render();
      });
    }
  }

  async function submitQuiz() {
    body.innerHTML = `
      <div class="gw-card">
        <div class="gw-step-title">Finding matches…</div>
        <div class="gw-loading">One sec — pulling best picks from the store.</div>
      </div>
      <div class="gw-actions">
        <button class="gw-btn secondary" id="gw-restart">Restart</button>
        <button class="gw-btn primary" id="gw-close2">Close</button>
      </div>
    `;

    document.getElementById("gw-restart").onclick = () => {
      reset();
      render();
    };
    document.getElementById("gw-close2").onclick = closePanel;

    try {
      const url = API_BASE ? `${API_BASE}/api/recommend` : `/api/recommend`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(state),
      });

      if (!res.ok) throw new Error(`API error ${res.status}`);
      const data = await res.json();

      lastRecommendations = data.recommendations || [];
      renderResults(data);
    } catch (err) {
      body.innerHTML = `
        <div class="gw-card">
          <div class="gw-step-title">Couldn’t load picks</div>
          <div class="gw-loading">Make sure /api/recommend is working. (${escapeHtml(String(err))})</div>
        </div>
        <div class="gw-actions">
          <button class="gw-btn secondary" id="gw-restart">Restart</button>
          <button class="gw-btn primary" id="gw-try">Try again</button>
        </div>
      `;
      document.getElementById("gw-restart").onclick = () => {
        reset();
        render();
      };
      document.getElementById("gw-try").onclick = submitQuiz;
    }
  }

  function renderResults(data) {
    const recs = data.recommendations || [];
    if (!recs.length) {
      body.innerHTML = `
        <div class="gw-card">
          <div class="gw-step-title">No matches found</div>
          <div class="gw-loading">Try changing gift type or budget.</div>
        </div>
        <div class="gw-actions">
          <button class="gw-btn secondary" id="gw-restart">Restart</button>
          <button class="gw-btn primary" id="gw-back">Back</button>
        </div>
      `;
      document.getElementById("gw-restart").onclick = () => {
        reset();
        render();
      };
      document.getElementById("gw-back").onclick = () => {
        stepIndex = Math.max(0, STEPS.length - 2);
        render();
      };
      return;
    }

    body.innerHTML = `
      <div class="gw-card">
        <div class="gw-step-title">Top picks for you</div>
        <div id="gw-results"></div>
      </div>
      <div class="gw-actions">
        <button class="gw-btn secondary" id="gw-restart">Restart</button>
        <button class="gw-btn primary" id="gw-close3">Close</button>
      </div>
    `;

    document.getElementById("gw-restart").onclick = () => {
      reset();
      render();
    };
    document.getElementById("gw-close3").onclick = closePanel;

    const resultsEl = document.getElementById("gw-results");
    resultsEl.innerHTML = recs.map(renderResultCard).join("");

    resultsEl.querySelectorAll("[data-action='open']").forEach((b) => {
      b.addEventListener("click", () => {
        const url = b.getAttribute("data-url");
        if (url) window.open(url, "_blank", "noopener,noreferrer");
      });
    });

    resultsEl.querySelectorAll("[data-action='add']").forEach((b) => {
      b.addEventListener("click", async () => {
        const variantId = b.getAttribute("data-variant");
        const productUrl = b.getAttribute("data-url");
        if (!variantId) return;

        // Shopify AJAX add-to-cart (works on Shopify storefronts)
        try {
          const r = await fetch("/cart/add.js", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ items: [{ id: Number(variantId), quantity: 1 }] }),
          });

          if (!r.ok) throw new Error("Not Shopify or cart add failed");
          b.textContent = "Added ✓";
          b.disabled = true;
        } catch {
          // fallback: open product page
          if (productUrl) window.open(productUrl, "_blank", "noopener,noreferrer");
        }
      });
    });
  }

  function renderResultCard(p) {
    const title = escapeHtml(p.title || "Product");
    const price = p.price != null ? `$${p.price}` : "";
    const reason = escapeHtml(p.reason || "");
    const img = escapeHtml(p.image || "");
    const url = escapeHtml(p.productUrl || p.url || "");
    const variantId = escapeHtml(String(p.variantId || ""));

    return `
      <div class="gw-result">
        <img src="${img}" alt="${title}" />
        <div>
          <div class="gw-result-title">${title}</div>
          <div class="gw-result-meta">${escapeHtml(price)}</div>
          <div class="gw-result-reason">${reason}</div>
          <div class="gw-mini-actions">
            <button class="gw-mini" data-action="open" data-url="${url}">View</button>
            <button class="gw-mini" data-action="add" data-variant="${variantId}" data-url="${url}">Add to cart</button>
          </div>
        </div>
      </div>
    `;
  }

  function reset() {
    state.recipient = null;
    state.giftType = null;
    state.budget = null;
    state.brand = null;
    state.interests = [];
    state.extra = "";
    stepIndex = 0;
    lastRecommendations = [];
  }

  // ---- Helpers ----
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }
  function encodeAttr(val) {
    if (val === null) return "null";
    return String(val).replace(/"/g, "&quot;");
  }
  function decodeAttr(val) {
    return (val || "").replace(/&quot;/g, '"');
  }

  // Start closed; render when opened
})();
