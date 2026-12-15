const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const code=html.match(/<script id="calc">([\s\S]*?)<\/script>/)[1];
const {power,compare}=vm.runInNewContext(code+'\n;({power,compare})');
for (const x of require('./examples.json')) test(x.input+x.unit+' PF '+x.pf,()=>{
 const out=power(x.input,x.unit,x.pf);
 assert.equal(out.kW,x.kW);assert.equal(out.kVA,x.kVA);
});
test('comma, fractions and unit power factor',()=>{
 assert.equal(power('125','kVA','0,8').kW,100);
 assert.equal(power('12.5','kW',1).kVA,12.5);
});
test('unknowns and invalid entries are not silently replaced',()=>{
 for(const bad of ['',0,-1,'1e4','1 kW','Infinity',null,'1..3',1000001]){
  assert.throws(()=>power(bad,'kW',1));assert.throws(()=>power(10,'kW',bad));
 }
 assert.throws(()=>power(50,'kW','1,1'));assert.throws(()=>power(125,'kWh',0.8));
});
test('one known rating, two missing modes and mismatched modes cannot be compared',()=>{
 const a={mode:'prime',kW:100},b={mode:'standby',kW:95};
 assert.equal(compare(a,null),'missing');assert.equal(compare({},{}),'mode');assert.equal(compare(a,b),'mode');
 b.mode='prime';assert.equal(compare(a,b),'a');assert.equal(compare(b,a),'b');assert.equal(compare(a,a),'same');
});
