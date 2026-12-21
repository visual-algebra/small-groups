const test=require('node:test');
const assert=require('node:assert/strict');
global.Algebra=require('../algebra');
const D=require('../diagrams');
const C=require('../groups');
const counts={
  C6:[4,4,6,2],C8:[4,4,8,4],C4xC2:[8,8,8,8],C2x3:[16,16,8,168],
  A4:[10,3,4,24],D8:[19,7,7,32],SD8:[15,7,7,16],SA8:[11,9,10,16],
  DQ8:[23,17,10,48],Q16:[11,7,7,32],C4rtC4:[15,11,10,32],SL23:[15,4,7,24]
};
// Rows are monomial except in SL₂(ℤ₃). Parse the displayed entries
// independently as phases in eighths or sixths of a turn.
function multiply(a,b,g){
  const d=Math.sqrt(a.length),n=g.root||4;
  const phase=v=>({'1':0,'−1':n/2,i:n/4,'−i':3*n/4,'ζ':1}[v]??Number(v.split('^')[1]));
  return a.map((_,i)=>{
    const row=Math.floor(i/d)*d,col=i%d;
    if(g.key==='SL23')return String((a[row]*b[col]+a[row+1]*b[col+2])%3);
    for(let j=0;j<d;j++){
      const v=a[row+j],w=b[d*j+col];
      if(v==='0'||w==='0')continue;
      const t=(phase(v)+phase(w))%n;
      assert.ok(Number.isInteger(t));
      if(!t)return '1';
      if(t===n/2)return '−1';
      if(t===n/4)return 'i';
      if(t===3*n/4)return '−i';
      return t===1?'ζ':'ζ^'+t;
    }
    return '0';
  });
}
for(const {key} of C.entries)test(key+' group law, matrices, structure, actions and labels',()=>{
  const a=C.create(key),d=D.forGroup(a),E=a.elements;
  assert.deepEqual([a.subgroups.length,a.subgroups.filter(h=>h.normal).length,a.elementClasses.length,a.automorphisms.length],counts[key]);
  for(const gs of [a.gens,a.alternate])assert.equal(a.generated(gs).id,'G');
  assert.equal(new Set(E.map(x=>String(a.matrix(x)))).size,a.size);
  for(const x of E){
    assert.equal(a.mul(x,a.inverse(x)),0);
    for(const y of E){
      assert.deepEqual(multiply(a.matrix(x),a.matrix(y),a),a.matrix(a.mul(x,y)),key+' '+x+' × '+y);
      for(const z of E)assert.equal(a.mul(x,a.mul(y,z)),a.mul(a.mul(x,y),z));
      for(const {images:f} of a.automorphisms)assert.equal(f[a.mul(x,y)],a.mul(f[x],f[y]));
    }
  }
  assert.equal(new Set(a.automorphisms.map(t=>t.images.join())).size,a.automorphisms.length);
  assert.equal(a.automorphisms.filter(t=>t.inner).length,a.center.index);
  for(const h of a.subgroups){
    for(const x of E)assert.ok(a.generated([...h.gens,x]));
    const {grid,left,right}=a.shoeboxes(h),cells=grid.flat(),w=grid[0].length;
    assert.deepEqual(cells.slice().sort((a,b)=>a-b),E);
    for(const c of [...left.sets,...right.sets]){
      const idx=c.map(x=>cells.indexOf(x)),span=v=>Math.max(...v)-Math.min(...v)+1;
      assert.equal(span(idx.map(i=>i%w))*span(idx.map(i=>Math.floor(i/w))),c.length);
    }
    const action=a.action(h),q=a.quotient(h);
    for(const x of E)for(const y of E){
      assert.equal(action.permutations[y][action.of[x]],action.of[a.mul(x,y)]);
      if(q)assert.equal(q.table[q.of[x]][q.of[y]],q.of[a.mul(x,y)]);
    }
    const s={notation:Object.keys(a.notation)[0],gens:a.gens,mode:'quotient',collapsed:true,types:true};
    for(const svg of [d.collapsed(s,h),d.lattice(s,h)])assert.doesNotMatch(svg,/NaN|undefined|Infinity/);
  }
  for(const notation of Object.keys(a.notation)){
    assert.equal(new Set(E.map(x=>d.word(x,notation))).size,a.size,notation);
    const s={notation,gens:a.gens,layout:'auto',mode:'elements',index:true,order:true};
    for(const render of [d.cayley,d.cycle,d.table,d.lattice,d.classPartition])assert.doesNotMatch(render(s),/NaN|undefined|Infinity/);
    for(const layout of ['auto','circle']){
      const pts=d.layout({...s,layout}).pts;
      assert.equal(new Set(pts.map(String)).size,a.size);
    }
  }
});
test('book conventions and upright operators',()=>{
  for(const name of ['Dic_6','SD_8','SA_8','DQ_8','SL_2(ℤ_3)','2T'])assert.doesNotMatch(D.math(name),/<i>/);
  assert.equal(D.plain('Q_16'),'Q₁₆');
  assert.match(D.math('Q_16'),/<i>Q<\/i><sub>16<\/sub>/);
  const a=C.create('A4'),b=C.create('SL23'),p=C.create('DQ8');
  assert.equal(a.word(4,'perm'),'(123)');
  assert.equal(a.word(1,'perm'),'(12)(34)');
  assert.equal(b.quotient(b.center).type,'A_4');
  assert.equal(b.derived.type,'Q_8');
  assert.equal(b.quotient(b.derived).type,'C_3');
  assert.equal(p.word(p.mul(8,11),'quat'),'i');
  assert.equal(p.word(p.mul(12,8),'quat'),'j');
  assert.equal(p.word(p.mul(11,12),'quat'),'k');
});
