const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const plan = require("../meal-plan.json");
const source = require("./cookbook-source.json");
const read = file => fs.readFileSync(path.resolve(__dirname,"..",file),"utf8");
const close = (a,b) => assert(Math.abs(a-b) < 0.00001, a+" differs from "+b);
assert.equal(plan.days.length,84);
assert.equal(new Set(plan.days.map(d=>d.date)).size,84);
assert.equal(Object.keys(plan.items).length,48);
const totals = Array.from({length:12},()=>({}));
const used = new Set();
for (const [index,day] of plan.days.entries()) {
  assert.equal(day.week,Math.floor(index/7)+1);
  const expected = source.weeks[day.week-1].days[index%7];
  assert.deepEqual(day.meals.map(m=>m.p),expected.paths);
  const sums = Array(7).fill(0);
  for (const meal of day.meals) {
    used.add(meal.p);
    const page = read(meal.path);
    const schema = JSON.parse(page.split('application/ld+json">')[1].split("</script>")[0]);
    assert.equal(schema["@type"],"Recipe");
    assert(schema.image.length && schema.recipeInstructions.length);
    assert.equal(schema.recipeIngredient.length,Object.keys(meal.a).length);
    const values = Array(7).fill(0);
    for (const [name,quantity] of Object.entries(meal.a)) {
      const item=plan.items[name];
      assert(item.source.startsWith("https://") && quantity>0);
      assert(schema.recipeIngredient.some(line=>line.endsWith(" "+name) && parseFloat(line)===quantity));
      item.values.forEach((v,i)=>{
        assert(Number.isFinite(v));
        values[i]+=quantity*v/item.basis;
      });
      const week = totals[day.week-1];
      week[name]=(week[name]||0)+quantity;
    }
    values.forEach((v,i)=>sums[i]+=v);
    assert.equal(parseInt(schema.nutrition.calories),Math.round(values[3]));
  }
  assert(sums[5]+plan.items["H-E-B 30g Protein Nutritional Shake, Vanilla"].values[5]<2300);
  assert(sums[3]>=2350 && sums[3]<=2450);
  sums.forEach((v,i)=>close(v,[...day.macros,...day.extra][i]));
}
assert.equal(used.size,30);
const stock={};
let cost=0;
for (const [index,rows] of plan.markets.entries()) {
  assert.equal(rows.length,Object.keys(totals[index]).length);
  assert.equal(new Set(rows.map(r=>r.n)).size,rows.length);
  for (const row of rows) {
    const item=plan.catalog[row.n];
    close(row.need,totals[index][row.n]);
    close(row.own,stock[row.n]||0);
    const packages=Math.max(0,Math.ceil((row.need-row.own-1e-7)/item.cap));
    assert.equal(packages,row.buy);
    close(row.subtotal,packages*item.price);
    close(row.left,row.own+packages*item.cap-row.need);
    if(item.pantry)stock[row.n]=row.left;
    cost+=row.subtotal;
  }
}
console.log("Validated 84 days, 30 recipes, 48 ingredients and 12 weekly markets. Total $"+cost.toFixed(2));
