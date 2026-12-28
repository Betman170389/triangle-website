(() => {
  const LOT_SIZES = {
    NIFTY: 75,
    BANKNIFTY: 30,
    FINNIFTY: 65,
    MIDCPNIFTY: 120,
    NIFTYNXT50: 25,
  };

  const INDEX_ALIASES = {
    NIFTY: "^NSEI",
    NIFTY50: "^NSEI",
    "NIFTY 50": "^NSEI",
    BANKNIFTY: "^NSEBANK",
    "NIFTY BANK": "^NSEBANK",
    FINNIFTY: "NIFTY_FIN_SERVICE.NS",
    SENSEX: "^BSESN",
    INDIAVIX: "^INDIAVIX",
  };

  const QUICK_CHIPS = [
    "RELIANCE",
    "TCS",
    "HDFCBANK",
    "INFY",
    "ICICIBANK",
    "SBIN",
    "M&M",
    "NIFTY 50",
    "BANKNIFTY",
    "SENSEX",
  ];

  function formatINR(amount, decimals = 2) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(amount);
  }

  function normalizeIndianSymbol(raw, exchange) {
    const s = raw.trim().toUpperCase();
    if (!s) return "—";
    if (INDEX_ALIASES[s]) return INDEX_ALIASES[s];
    if (s.startsWith("^") || s.endsWith(".NS") || s.endsWith(".BO")) return s;
    return `${s}${exchange === "BSE" ? ".BO" : ".NS"}`;
  }

  /* Mobile Nav Toggle */
  const menuToggle = document.getElementById("menu-toggle");
  const mainNav = document.getElementById("main-nav");
  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
      const open = mainNav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(open));
    });
    mainNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* Live IST Market Clock */
  const istClockEl = document.getElementById("ist-clock");
  const istDotEl = document.getElementById("ist-dot");
  function updateISTClock() {
    if (!istClockEl || !istDotEl) return;
    const now = new Date();
    const timeStr = new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(now);
    const [hh, mm] = timeStr.split(":").map(Number);
    const mins = hh * 60 + mm;
    const weekday = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kolkata",
      weekday: "short",
    }).format(now);
    const weekend = weekday === "Sat" || weekday === "Sun";
    const open = !weekend && mins >= 555 && mins <= 930;
    const preOpen = !weekend && mins >= 540 && mins < 555;

    istDotEl.className = `status-dot ${open ? "open" : preOpen ? "pre" : "closed"}`;
    istClockEl.textContent = `${timeStr} IST · ${open ? "Open" : preOpen ? "Pre-Open" : "Closed"}`;
  }
  updateISTClock();
  setInterval(updateISTClock, 1000);

  /* Use Case Filtering */
  const filterButtons = document.querySelectorAll(".filter-btn");
  const useCaseCards = document.querySelectorAll(".use-case-card");
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterButtons.forEach((b) => b.classList.toggle("active", b === btn));
      useCaseCards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("hidden", !match);
      });
    });
  });

  /* Copy Prompt Buttons */
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.dataset.copy || "";
      try {
        await navigator.clipboard.writeText(text);
        const orig = btn.textContent;
        btn.textContent = "Copied!";
        setTimeout(() => {
          btn.textContent = orig;
        }, 1400);
      } catch {
        btn.textContent = "Copy manually";
      }
    });
  });

  /* NFO F&O Charges & Margin Calculator */
  const calcIds = ["calc-underlying", "calc-instrument", "calc-side", "calc-lots", "calc-price", "calc-spot"];
  function updateCalculator() {
    const underlying = document.getElementById("calc-underlying").value;
    const instrument = document.getElementById("calc-instrument").value;
    const side = document.getElementById("calc-side").value;
    const lots = Math.max(Number(document.getElementById("calc-lots").value) || 0, 0);
    const price = Math.max(Number(document.getElementById("calc-price").value) || 0, 0);
    const spot = Math.max(Number(document.getElementById("calc-spot").value) || 0, 0);
    const qty = lots * (LOT_SIZES[underlying] || 75);

    document.getElementById("calc-qty-label").textContent = `Lots (${qty.toLocaleString("en-IN")} qty)`;
    const turnover = price * qty;
    const isFut = instrument === "FUT";
    const brokerage = turnover > 0 ? 20 : 0;
    const stt = turnover * (side === "SELL" ? (isFut ? 0.0002 : 0.001) : 0);
    const txn = turnover * (isFut ? 0.0000173 : 0.0003503);
    const sebi = turnover * 0.000001;
    const stamp = turnover * (side === "BUY" ? (isFut ? 0.00002 : 0.00003) : 0);
    const gst = (brokerage + txn + sebi) * 0.18;
    const total = brokerage + stt + txn + sebi + stamp + gst;
    const margin = !isFut && side === "BUY" ? price * qty : spot * qty * 0.15;

    document.getElementById("res-brokerage").textContent = formatINR(brokerage);
    document.getElementById("res-stt").textContent = formatINR(stt);
    document.getElementById("res-txn").textContent = formatINR(txn);
    document.getElementById("res-stamp").textContent = formatINR(stamp);
    document.getElementById("res-sebi").textContent = formatINR(sebi, 4);
    document.getElementById("res-gst").textContent = formatINR(gst);
    document.getElementById("res-total").textContent = formatINR(total);
    document.getElementById("res-margin").textContent = formatINR(margin, 0);
  }
  calcIds.forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("input", updateCalculator);
      el.addEventListener("change", updateCalculator);
    }
  });
  updateCalculator();

  /* Symbol Resolver */
  const symInput = document.getElementById("sym-input");
  const symExchange = document.getElementById("sym-exchange");
  const symOutput = document.getElementById("sym-output");
  const symChips = document.getElementById("sym-chips");

  function renderSymbol() {
    if (!symInput || !symExchange || !symOutput) return;
    symOutput.textContent = normalizeIndianSymbol(symInput.value, symExchange.value);
  }
  if (symInput && symExchange) {
    symInput.addEventListener("input", renderSymbol);
    symExchange.addEventListener("change", renderSymbol);
    renderSymbol();
  }
  if (symChips) {
    QUICK_CHIPS.forEach((chip) => {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "chip";
      el.textContent = chip;
      el.addEventListener("click", () => {
        symInput.value = chip;
        renderSymbol();
      });
      symChips.appendChild(el);
    });
  }
})();
