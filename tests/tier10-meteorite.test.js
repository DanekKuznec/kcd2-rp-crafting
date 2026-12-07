const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const context={window:{}};
vm.runInNewContext(fs.readFileSync("data.js","utf8"),context,{timeout:15000});
const items=context.window.FORGE_DATA.items;
function byName(name){const x=items.filter(i=>i.n===name);assert.equal(x.length,1,name);return x[0];}
test("Панские латные поножи: полный рецепт 10 уровня по wiki KCDRP",()=>{
 const i=byName("Панские латные поножи");
 assert.equal(i.l,10); assert.equal(i.b,2521);
 assert.deepEqual(JSON.parse(JSON.stringify(i.r)),{steel:42,pad:42,hd:23,ag:7,nug:2,au:4,met:1});
});
test("Меч Святого Георгия: полный рецепт по wiki KCDRP",()=>{
 const i=byName("Меч Святого Георгия");
 assert.equal(i.l,10);assert.equal(i.b,92);
 assert.deepEqual(JSON.parse(JSON.stringify(i.r)),{
 cgold:2,stres:1,enam:2,exw:1,gstr:1,porn:1,tol:2,ag:1,steel:26,
 leather:11,co:19,nug:2,met:1
 });
});
test("Все рецепты оружия и брони 10 уровня учитывают метеоритное железо",()=>{
 const top=items.filter(i=>["a","w"].includes(i.s)&&i.l===10);
 assert.ok(top.length>=35);
 for(const i of top)assert.ok(i.r?.met>=1,i.id+" missing meteoric iron");
});
