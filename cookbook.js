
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
    link.href = "week" + select.value + form.dataset.weekPicker;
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
const today = document.querySelector("[data-today]");
if (today) {
  const date = new Intl.DateTimeFormat("en-CA", {year:"numeric", month:"2-digit", day:"2-digit"}).format(new Date());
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
