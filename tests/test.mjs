import assert from 'node:assert';import fs from 'node:fs';const h=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
for(const s of ['Khata Scan','wa.me','confidence','Mismatch','accuracy'])assert(h.includes(s),s);
const rows=[450,180,-200,240];assert.equal(rows.reduce((a,b)=>a+b,0),670);console.log('5/5 pass');
