// Regenerate published pages from approved meals and ingredient data with Node 18+.
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const source = require("./cookbook-source.json");
const {items, recipes:r, weeks, catalog} = source;
const macros=a=>Object.entries(a).reduce((v,[n,q])=>v.map((x,i)=>x+items[n].m[i]*q),[0,0,0]);
const total=meals=>meals.reduce((v,m)=>v.map((x,i)=>x+macros(m.a)[i]),[0,0,0]);
function portions(paths){
 const meals=paths.map(p=>({p,a:{...r[p].a}})), slots=[];
 const adjustment={
 "Chicken breast":[.68,1.8,95],"93% lean ground beef":[.72,1.5,75],"93% lean ground turkey":[.72,1.65,85],"Sirloin steak":[.72,1.5,80],
 "Liquid egg whites":[.7,2.1,95],"Plain nonfat Greek yogurt":[.75,2.4,90],"Whole grain bread":[.65,1.5,35],"Rolled oats":[.55,1.5,30],"Brown rice, dry":[.65,1.8,35],"Whole wheat pasta, dry":[.65,1.6,35],"Baby potatoes":[.65,1.6,100],"Whole wheat pita":[.48,1.5,35],"Apple":[.7,1.6,70],"Chickpeas, drained":[.65,1.6,70],
 "Extra virgin olive oil":[.35,3.5,12],"Smooth almond butter":[.5,2,15],"Butter":[.5,1.4,5],"Feta":[.6,1.55,15],"Parmesan":[.6,1.55,15],"Mozzarella":[.6,1.55,20],"Basil pesto":[.6,1.55,12],"Hummus":[.65,1.6,25]
 };
 for(const meal of meals)for(const [n,q] of Object.entries(meal.a)){if(adjustment[n]){const [l,h,s]=adjustment[n];slots.push({meal,n,q,l:q*l,h:q*h,penalty:2/s**2});}}
 slots.sort((a,b)=>a.meal.p.localeCompare(b.meal.p)||a.n.localeCompare(b.n));
 const v=total(meals), target=[215,228,70];
 for(let sweep=0;sweep<160;sweep++)for(const t of slots){
  const a=t.meal.a, prev=a[t.n], c=items[t.n].m;
  const delta=c.reduce((s,k,i)=>s+k*(target[i]-v[i]),0)-t.penalty*(prev-t.q);
  const next=Math.max(t.l,Math.min(t.h,prev+delta/(t.penalty+c.reduce((s,k)=>s+k*k,0))));
  a[t.n]=next;for(let i=0;i<3;i++)v[i]+=(next-prev)*c[i];
 }
 for(const t of slots)t.meal.a[t.n]=Math.round(t.meal.a[t.n]*10)/10;
 return meals;
}
for(const w of weeks)for(const d of w.days)d.meals=portions(d.paths);


const files={};
const esc=x=>String(x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=x=>new Intl.NumberFormat("en-US",{maximumFractionDigits:1}).format(x);
const kcal=(m,b=0)=>m[0]*4+m[1]*4+m[2]*9+b;
const line=(m,b=0)=>[Math.round(kcal(m,b)).toLocaleString("en-US")+" kcal",...m.map((v,i)=>fmt(v)+" g "+["protein","carbs","fat"][i])].join(" · ");
const amount=(n,q)=>fmt(q)+" "+(items[n].u==="bottle"?(q===1?"bottle":"bottles"):items[n].u)+" "+n;
const grams=(n,q)=>fmt(q)+" "+(items[n].u==="bottle"?(q===1?"bottle":"bottles"):items[n].u);
const list=a=>Object.entries(a).map(([n,q])=>amount(n,q));
const currency=x=>"$"+x.toFixed(2);
const origin="https://deejayjim.github.io/mediterranean-kitchen/";
const safety="https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures";
const imgs = source.images;
const oldCSS = source.css;
files["cookbook.css"]=oldCSS+`
:root{color-scheme:light}a{color:inherit}nav{display:flex;align-items:center;gap:.9rem;flex-wrap:wrap}nav a,header a,.button,button{min-height:44px;display:inline-flex;align-items:center}button{font:inherit;cursor:pointer;background:#304b37;color:white;border:0;border-radius:30px;padding:8px 16px}.grid{grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr))}img{display:block;max-width:100%}figure{margin:0 0 1.5rem}figure img{width:min(100%,650px);max-height:365px;object-fit:cover;border-radius:12px}figcaption{font-size:.85rem;margin-top:.3rem}li+li{margin-top:.3em}.steps li+li{margin-top:.8em}summary{min-height:44px}h1{overflow-wrap:anywhere}.market-row{border-top:1px solid #dedace;padding:12px 0}.market-row:first-of-type{border-top:0}.market-row label{display:flex;align-items:center;gap:.65rem;min-height:44px}.market-row input{width:20px;height:20px;flex:none;accent-color:#304b37}.market-row input:checked+span{text-decoration:line-through;color:#64705f}.market-meta{margin:0 0 0 2.1rem}.controls{display:flex;align-items:center;gap:12px;flex-wrap:wrap}time{white-space:nowrap}[hidden]{display:none!important}a:focus-visible,button:focus-visible,input:focus-visible,summary:focus-visible,select:focus-visible{outline:3px solid #a15827;outline-offset:3px} @media(max-width:480px){main,header{padding:16px}details,.card{padding:14px}h2{font-size:29px}ul,ol{padding-left:1.4em}}`;
files["cookbook.js"]=`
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
  if (!/^#day-\\d$/.test(location.hash)) return;
  const day = document.getElementById(location.hash.slice(1));
  if (day) day.open = true;
}
openDay();
addEventListener("hashchange", openDay);
for (const link of document.querySelectorAll("[data-back]")) {
  link.addEventListener("click", event => {
    if (!document.referrer || history.length < 2) return;
    const from = new URL(document.referrer);
    if (from.origin === location.origin && from.pathname.startsWith(new URL(".", location.href).pathname.replace(/portions\\/$/, ""))) {
      event.preventDefault();
      history.back();
    }
  });
}
`;
const photo=(p,rel="",hero=false)=>{
 const im=imgs[p];
 if(!im)return "";
 return '<figure><img src="'+esc(im.u)+'" alt="'+esc("Serving inspiration for "+r[p].n)+'" '+(hero?'':'loading="lazy" ')+'width="650" height="365"><figcaption>Serving inspiration · <a href="'+esc(im.s)+'">'+esc(im.credit)+'</a></figcaption></figure>';
};
function page(title,body,{schema=null,rel=""}={}){
 const json=schema?'<script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,"\\u003c")+'</script>':"";
 return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+esc(title)+' | Deonte’s Mediterranean Kitchen</title><link rel="stylesheet" href="'+rel+'cookbook.css">'+json+'</head>\n<body>'+body+'<footer>Deonte’s Mediterranean Kitchen</footer><script src="'+rel+'cookbook.js" defer></script></body></html>\n';
}
const nav=(rel="",back="recipe-library.html",rest="")=>'<nav aria-label="Navigation"><a data-back href="'+rel+back+'">← Back</a><a href="'+rel+'index.html">Home</a>'+rest+'</nav>';
const times={
 "w1-eggs":[5,8],"w1-wrap":[5,8],"w1-oats":[5,8],"w1-lemon":[10,40],"w1-souvlaki":[15,55],"w1-gyro":[10,15],"w1-burger":[12,35],"w1-snack":[5,0],"w1-hummus":[5,2],"w1-drinks":[5,0],
 "recipe-caprese":[10,20],"recipe-tuscan":[12,55],"recipe-shawarma":[12,55],"recipe-steak-bites":[12,55],"recipe-paprika":[12,55],"recipe-parmesan":[12,40],"recipe-moroccan":[12,20],"recipe-beef-skillet":[12,55],"recipe-kebab-wrap":[10,15],"recipe-skewers":[15,38],"recipe-pesto":[10,20],"recipe-pasta":[10,22],"recipe-dijon":[10,20],"recipe-provencal":[10,42],"recipe-hummus-bowl":[10,55],"recipe-steak-kebab":[12,45],"recipe-lemon-wrap":[10,20],"recipe-meatballs":[12,22],"recipe-herb-steak":[12,55],"recipe-roast-garlic":[12,42]
};
const rawHint='Weigh meat raw, eggs without shells, chickpeas drained, and grains and pasta dry. Weigh fruits and vegetables after trimming.';
function recipe(path,a,output=path,week=null){
 const {n,s}=r[path];const rel=output.includes("/")?"../":"";
 const m=macros(a), b=a["H-E-B 30g Protein Nutritional Shake, Vanilla"]||0;
 const [prep,cook]=times[path.replace(".html","")];
 const schema={"@context":"https://schema.org","@type":"Recipe",name:n,url:origin+output,description:n+", one measured serving from Deonte’s Mediterranean Kitchen.",author:{"@type":"Organization",name:"Deonte’s Mediterranean Kitchen"},recipeYield:"1 serving",recipeCuisine:"Mediterranean",prepTime:"PT"+prep+"M",cookTime:"PT"+cook+"M",totalTime:"PT"+(prep+cook)+"M",recipeIngredient:list(a),recipeInstructions:s.map((step,i)=>({"@type":"HowToStep",position:i+1,text:step})),nutrition:{"@type":"NutritionInformation",calories:Math.round(kcal(m,b))+" calories",proteinContent:fmt(m[0])+" g",carbohydrateContent:fmt(m[1])+" g",fatContent:fmt(m[2])+" g"}};
 if(imgs[path])schema.image=[imgs[path].u];
 const link=week?"week"+week+".html":"recipe-library.html";
 return page(n,'<main>'+nav(rel,link,'<a href="'+rel+'recipe-library.html">Recipe library</a>')+'<h1>'+esc(n)+'</h1><p>1 serving · '+(prep+cook)+' min · '+esc(line(m,b))+'</p>'+photo(path,rel,true)+'<section class="card"><h2>Ingredients</h2><p class="muted">'+rawHint+'</p><ul>'+list(a).map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul></section><section class="card"><h2>Cooking instructions</h2><ol class="steps">'+s.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ol></section>'+(b?'<p>Optional second bottle: +160 kcal · 30 g protein · 3 g carbs · 3 g fat.</p>':'<p class="muted">Use a food thermometer for meat and egg dishes. <a href="'+safety+'">Safe cooking temperatures</a>.</p>')+'</main>',{schema,rel});
}
for(const p of Object.keys(r))files[p]=recipe(p,r[p].a);
files["lemon-chicken.html"]=recipe("w1-lemon.html",r["w1-lemon.html"].a,"lemon-chicken.html");
const portionPaths=new Map();
const pantry={};
const marketByWeek=[];
const baseData=[];
function marketRows(ingredients,week){
 let subtotal=0;
 const rows=[];
 for(const [n,t] of Object.entries(ingredients).sort(([a],[b])=>a.localeCompare(b))){
   const need=Math.round(t*10)/10;
   const c=catalog[n]; if(!c)throw Error(n);
   const own=c.pantry?pantry[n]||0:0;
   const buy=c.cap?Math.max(0,Math.ceil((need-own-1e-7)/c.cap)):need;
   const left=c.cap?Math.max(0,own+buy*c.cap-need):0;
   if(c.pantry)pantry[n]=left;
   if(c.price!==null)subtotal+=buy*c.price;
   rows.push({n,need,own,buy,left,subtotal:c.price===null?null:buy*c.price});
 }
 marketByWeek.push(rows);
 return '<section class="card" id="market" data-market><h2>Weekly H-E-B grocery checklist</h2><p><strong>Estimated subtotal '+currency(subtotal)+'</strong> for priced items. Online H-E-B prices and package sizes checked December 15, 2026. The displayed store was generally Victoria H-E-B plus! Check your selected store for price and stock.</p><p>Pantry quantities assume you start Week 1 with an empty pantry and keep unused dry goods and shelf-stable staples. “On hand” is the planned amount at the start of each week. Unopened shelf-stable shakes carry forward. Fresh items are budgeted weekly. Approximate yields and variable-weight packs can affect quantities.</p><div class="controls"><span data-status aria-live="polite"></span><button type="button" data-reset>Reset Week '+week+' checklist</button></div>'+rows.map(({n,need,own,buy,left,subtotal})=>{
  const c=catalog[n];
  const buyText=c.url?(buy?buy+' × '+c.size+' · '+currency(c.price)+' each · '+currency(subtotal):'Use pantry stock'):'Buy '+grams(n,buy)+' separately · no matching H-E-B SKU verified';
  return '<div class="market-row"><label><input type="checkbox" data-key="'+esc("med-kitchen:"+week+":"+n)+'"><span><strong>'+esc(n)+'</strong> · '+esc(grams(n,need))+' needed</span></label><p class="market-meta">'+esc(buyText)+(c.est?' · estimated yield/weight':'')+(c.pantry?' · '+esc(grams(n,own))+' on hand · '+esc(grams(n,left))+' carried forward':'')+(c.url?' · <a href="'+esc(c.url)+'">H-E-B product</a>':'')+'</p></div>';
 }).join("")+'<p class="muted">Seven bottles cover the morning coffees. Optional shakes are extra. If you drink any from the same pack, subtract them from the planned carryover.</p></section>';
}
const options=weeks.map((_,i)=>'<option value="'+(i+1)+'">Week '+(i+1)+'</option>').join("");
const picker=anchor=>'<div class="controls" data-week-picker="'+anchor+'"><label>Choose week <select>'+options+'</select></label><a class="button" href="week1.html'+anchor+'">Open Week 1'+(anchor?' grocery list':'')+'</a></div>';
const dateFmt=new Intl.DateTimeFormat("en-US",{month:"short",day:"numeric",timeZone:"UTC"});
const dates=w=>dateFmt.format(new Date(w.days[0].date))+"–"+dateFmt.format(new Date(w.days[6].date));
for(const [wi,w] of weeks.entries()){
 const week=wi+1;
 const ingredients={};
 const menu=w.days.map((d,di)=>{
  const meals=d.meals.map((meal,mi)=>{
   const {p,a}=meal;
   for(const [n,v] of Object.entries(a))ingredients[n]=(ingredients[n]||0)+v;
   const key=JSON.stringify([p,a]);
   if(!portionPaths.has(key)){
    const path=p==="w1-drinks.html"?p:"portions/"+p.slice(0,-5)+"-"+(portionPaths.size+1)+".html";
    portionPaths.set(key,path);
    if(path!==p)files[path]=recipe(p,a,path,week);
   }
   const path=portionPaths.get(key);
   const type=["Morning coffee","Breakfast","Lunch","Dinner","Snack","Snack"][mi];
   return {type,p,path,a};
  });
  const m=total(d.meals);
  baseData.push({week,date:d.date,meals,macros:m});
  return '<details id="day-'+(di+1)+'"><summary>'+esc(d.label)+'<br><small>'+esc(line(m,1))+'</small></summary>'+meals.map(({type,p,path,a})=>'<article class="card"><h3>'+type+' · '+esc(r[p].n)+'</h3><p>'+esc(line(macros(a),a["H-E-B 30g Protein Nutritional Shake, Vanilla"]||0))+'</p><ul>'+list(a).map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul><a href="'+path+'">Open recipe and steps</a></article>').join("")+'<p><strong>Optional second H-E-B shake</strong> · adds 160 kcal, 30 g protein, 3 g carbs and 3 g fat.</p></details>';
 }).join("\n");
 files["week"+week+".html"]=page(w.name,'<main>'+nav("","index.html#calendar",'<a href="#market">Market</a>'+(week>1?'<a href="week'+(week-1)+'.html">Previous week</a>':'')+(week<12?'<a href="week'+(week+1)+'.html">Next week</a>':''))+'<h1>'+esc(w.name)+'</h1><p>'+esc(dates(w))+'</p><p>Daily targets: 2,400 kcal · 215 g protein · 228 g carbs · 70 g fat. The morning H-E-B vanilla shake is included. The second bottle is optional and shown separately.</p><p class="muted">Nutrition is estimated from the ingredient weights. Calories use 4/4/9 for foods and 160 kcal per H-E-B vanilla shake. Individual product labels and cooking losses can vary.</p>'+menu+marketRows(ingredients,week)+'</main>');
}
const recipeCards=Object.entries(r).map(([p,{n}])=>'<article class="card" data-recipe="'+esc(n)+'">'+photo(p)+'<h3>'+esc(n)+'</h3><a class="button" href="'+p+'">View recipe</a></article>').join("\n");
const searchbox='<label>Search recipes <input id="search" type="search" placeholder="Chicken, steak, breakfast…"></label>';
files["recipe-library.html"]=page("Recipe library",'<main>'+nav("","index.html#recipes")+'<h1>Recipe library</h1><p>Use your weekly menu to open a recipe with that day’s exact serving.</p>'+searchbox+'<div class="grid">'+recipeCards+'</div><p id="empty" hidden>No recipes match your search.</p></main>');
files["groceries.html"]=page("Weekly market",'<main>'+nav("","index.html#market")+'<h1>Your weekly groceries</h1><p>Open a weekly checklist for the measured ingredients, estimated package counts, pantry carryover and H-E-B product links.</p>'+picker("#market")+'</main>');
const calendar=weeks.map((w,i)=>'<details><summary>'+esc(w.name.replace(" kitchen",""))+' · '+esc(dates(w))+'</summary><div class="controls"><a class="button" href="week'+(i+1)+'.html">Open weekly menu</a><a href="week'+(i+1)+'.html#market">Grocery checklist</a></div></details>').join("\n");
files["index.html"]=page("Deonte’s Mediterranean Kitchen",'<header><strong>DEONTE\'S KITCHEN</strong><a href="#today">Today</a><a href="#calendar">Calendar</a><a href="#recipes">Recipes</a><a href="#market">Market</a></header><main><div class="hero"><small>THE 12-WEEK COLLECTION · DEC 21 — MAR 14</small><h1>Deonte\'s<br>Mediterranean Kitchen</h1><p>Good food. Bold flavors. Your own kitchen.</p></div><figure class="card"><img src="assets/mediterranean-table.jpg" width="1050" height="700" alt="Lemon chicken with potatoes, a souvlaki rice bowl and a caprese sandwich"><figcaption>Mediterranean table · generated serving inspiration</figcaption></figure><section id="today"><h2>Daily menu</h2><div class="card"><p>Daily targets: 2,400 calories · 215 g protein · 228 g carbs · 70 g fat.</p><a class="button" data-today="'+esc(JSON.stringify(baseData.map(d=>d.date)))+'" href="week1.html#day-1">Start with Week 1</a></div></section><section id="calendar"><h2>Explore your weeks</h2>'+calendar+'</section><section id="recipes"><h2>Recipe library</h2>'+searchbox+'<div class="grid">'+recipeCards+'</div><p id="empty" hidden>No recipes match your search.</p></section><section id="market"><h2>The weekly market</h2><div class="card">'+picker("#market")+'</div></section></main>');
files["meal-plan.json"]=JSON.stringify({targets:{calories:2400,protein:215,carbohydrate:228,fat:70},units:["g protein","g carbohydrates","g fat"],items,catalog,days:baseData,markets:marketByWeek},null,1)+"\n";

const check = process.argv.includes("--check");
let drift = false;
for (const [name, content] of Object.entries(files)) {
  const output = path.join(root, name);
  if (check) {
    if (!fs.existsSync(output) || fs.readFileSync(output, "utf8") !== content) {
      console.error("Out of date:", name);
      drift = true;
    }
  } else {
    fs.mkdirSync(path.dirname(output), {recursive: true});
    fs.writeFileSync(output, content);
  }
}
if (drift) process.exitCode = 1;
