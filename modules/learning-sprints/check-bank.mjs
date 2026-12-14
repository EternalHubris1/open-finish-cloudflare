import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
const bank=JSON.parse(readFileSync(process.argv[2]??new URL("./ds-bank.json",import.meta.url),"utf8"));
const nonempty=s=>typeof s==="string"&&s.trim().length>0;
assert.equal(bank.schemaVersion,1);
assert.ok(Array.isArray(bank.sources)&&Array.isArray(bank.tasks)&&bank.tasks.length);
const sources=new Set(),ids=new Set();
for(const s of bank.sources){
 assert.ok(nonempty(s.id)&&nonempty(s.title)&&!sources.has(s.id),s.id);
 assert.equal(new URL(s.url).protocol,"https:");
 assert.match(s.reviewedAt,/^\d{4}-\d{2}-\d{2}$/);
 sources.add(s.id);
}
for(const t of bank.tasks){
 assert.match(t.id,/^dojo-ds-[a-z0-9-]+$/);
 assert.ok(!ids.has(t.id)&&Number.isInteger(t.revision)&&t.revision>=1,t.id);
 assert.ok(["original","adaptation"].includes(t.kind));
 assert.ok(t.sourceId===null?t.kind==="original":sources.has(t.sourceId),t.id);
 assert.ok(Array.isArray(t.requires)&&t.requires.every(id=>ids.has(id)),"Unknown or forward prerequisite "+t.id);
 assert.equal(t.track,"data");
 assert.ok(["NumPy","Data analysis","pandas","ML / scikit-learn"].includes(t.topic));
 assert.ok(["Easy","Medium","Hard"].includes(t.difficulty));
 assert.ok([t.title,t.concept,t.statement,t.starter].every(nonempty));
 assert.match(t.starter,/^def solve\(/m);
 assert.ok(Array.isArray(t.packages)&&t.packages.every(p=>["numpy","pandas"].includes(p)));
 assert.ok(Array.isArray(t.hints)&&t.hints.length&&t.hints.every(nonempty));
 assert.ok(Array.isArray(t.tests)&&t.tests.length>=3&&t.tests.every(x=>Array.isArray(x.args)&&Object.hasOwn(x,"expected")));
 ids.add(t.id);
}
console.log("Valid DS bank",ids.size,"tasks",sources.size,"references");
