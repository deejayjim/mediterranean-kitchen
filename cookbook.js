
function readChecked(key) {
  try { return localStorage.getItem(key) === "1"; } catch { return false; }
}
function updateMarket(market) {
  const rows = Array.from(market.querySelectorAll("input[type=checkbox]"));
  const checked = rows.filter(row => row.checked).length;
  market.querySelector("[data-status]").textContent = checked + " of " + rows.length + " checked";
}
for (const market of document.querySelectorAll("[data-market]")) {
  const rows = market.querySelectorAll("input[type=checkbox]");
  for (const row of rows) {
    row.checked = readChecked(row.dataset.key);
    row.addEventListener("change", () => {
      try { localStorage.setItem(row.dataset.key, row.checked ? "1" : "0"); } catch {}
      updateMarket(market);
    });
  }
  market.querySelector("[data-reset]").addEventListener("click", () => {
    for (const row of rows) {
      row.checked = false;
      try { localStorage.removeItem(row.dataset.key); } catch {}
    }
    updateMarket(market);
  });
  updateMarket(market);
}
for (const form of document.querySelectorAll("[data-week-picker]")) {
  const select = form.querySelector("select");
  const link = form.querySelector("a");
  select.addEventListener("change", () => {
    link.href = "week" + select.value + ".html" + form.dataset.weekPicker;
    link.textContent = "Open Week " + select.value + (form.dataset.weekPicker ? " grocery list" : "");
  });
}
const search = document.querySelector("#search");
if (search) {
  const cards = Array.from(document.querySelectorAll("[data-recipe]"));
  search.addEventListener("input", () => {
    const query = search.value.trim().toLowerCase();
    for (const card of cards) card.hidden = !card.dataset.recipe.toLowerCase().includes(query);
    document.querySelector("#empty").hidden = cards.some(card => !card.hidden);
  });
}

const plan = window.cookbookShopping;
const market = document.querySelector("[data-market]");
if (plan && market) {
  const week = Number(market.dataset.week);
  const load = key => {
    try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; }
  };
  const save = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  };
  const shakes = load("cookbook-extra-shakes");
  const inventory = load("cookbook-opening-inventory");
  const money = value => "$" + value.toFixed(2);
  const qty = value => Number(value.toFixed(1));
  const product = plan.shake;
  const controls = document.createElement("details");
  controls.innerHTML = '<summary>Set opening pantry inventory</summary><p>Enter what you already have at the start of Week 1. Quantities are saved on this browser and applied across all 12 weeks.</p>';
  for (const [name, item] of Object.entries(plan.catalog).filter(([, item]) => item.pantry)) {
    const label = document.createElement("label");
    const field = document.createElement("input");
    field.type = "number";
    field.min = "0";
    field.step = name === product ? "1" : "0.1";
    field.value = inventory[name] || 0;
    label.append(name + (name === product ? " (bottles) " : " (" + (item.unit || "g") + ") "), field);
    label.style.display = "block";
    field.addEventListener("change", () => {
      const entered = Math.max(0, Number(field.value) || 0);
      inventory[name] = name === product ? Math.floor(entered) : qty(entered);
      field.value = inventory[name];
      save("cookbook-opening-inventory", inventory);
      render();
    });
    controls.append(label);
  }
  market.querySelector(".controls").before(controls);
  for (const toggle of document.querySelectorAll("[data-extra-shake]")) {
    const date = toggle.dataset.extraShake;
    toggle.checked = !!shakes[date];
    toggle.addEventListener("change", () => {
      shakes[date] = toggle.checked;
      save("cookbook-extra-shakes", shakes);
      render();
    });
  }
  function render() {
    const stock = {...inventory};
    let cumulative = 0;
    let weekly = 0;
    let current;
    for (let i = 0; i < week; i++) {
      current = new Map();
      weekly = 0;
      const extras = plan.days[i].filter(date => shakes[date]).length;
      for (const row of plan.markets[i]) {
        const item = plan.catalog[row.n];
        const need = row.need + (row.n === product ? extras : 0);
        const own = item.pantry ? Number(stock[row.n]) || 0 : 0;
        const buy = item.cap ? Math.max(0, Math.ceil((need - own - 1e-7) / item.cap)) : need;
        const left = item.pantry ? Math.max(0, own + buy * item.cap - need) : 0;
        const cost = item.price === null ? 0 : buy * item.price;
        weekly += cost;
        if (item.pantry) stock[row.n] = left;
        current.set(row.n, {need, own, buy, left, cost, item});
      }
      cumulative += weekly;
    }
    for (const row of market.querySelectorAll("[data-product]")) {
      const name = row.dataset.product;
      const {need, own, buy, left, cost, item} = current.get(name);
      const unit = name === product ? " bottles" : " " + (item.unit || "g");
      row.querySelector("[data-need]").textContent = qty(need) + unit + " needed";
      row.querySelector("[data-purchase]").textContent =
        (item.url ? (buy ? buy + " × " + item.size + " · " + money(item.price) + " each · " + money(cost) : "Use pantry stock") : "Buy separately") +
        (item.est ? " · estimated yield/weight" : "") +
        (item.pantry ? " · " + qty(own) + unit + " on hand · " + qty(left) + unit + " carried forward" : "");
    }
    market.querySelector("[data-cost]").textContent = "Estimated week " + money(weekly) + " · through Week " + week + " " + money(cumulative);
    for (const total of document.querySelectorAll("[data-nutrition]")) {
      const base = JSON.parse(total.dataset.nutrition);
      const extra = shakes[base[0]] ? [160,30,3,3,1,230,0.5] : [0,0,0,0,0,0,0];
      total.textContent = base.slice(1).map((value,i) => (i === 0 || i === 5 ? Math.round(value + extra[i]).toLocaleString("en-US") : qty(value + extra[i])) + [" kcal"," g protein"," g carbs"," g fat"," g fiber"," mg sodium"," g saturated fat"][i]).join(" · ");
    }
  }
  render();
}

const today = document.querySelector("[data-today]");
if (today) {
  const dateParts = new Intl.DateTimeFormat("en-US", {timeZone:"America/Chicago",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
  const parts = Object.fromEntries(dateParts.map(part => [part.type,part.value]));
  const date = [parts.year,parts.month,parts.day].join("-");
  const days = JSON.parse(today.dataset.today);
  const index = days.indexOf(date);
  if (index >= 0) {
    today.href = "week" + (1 + Math.floor(index / 7)) + ".html#day-" + (1 + index % 7);
    today.textContent = "Open today’s menu";
  }
}
function openDay() {
  if (!/^#day-\d$/.test(location.hash)) return;
  const day = document.getElementById(location.hash.slice(1));
  if (day) day.open = true;
}
openDay();
addEventListener("hashchange", openDay);
for (const link of document.querySelectorAll("[data-back]")) {
  link.addEventListener("click", event => {
    if (!document.referrer || history.length < 2) return;
    const from = new URL(document.referrer);
    if (from.origin === location.origin && from.pathname.startsWith(new URL(".", location.href).pathname.replace(/portions\/$/, ""))) {
      event.preventDefault();
      history.back();
    }
  });
}
