const test=require('node:test');
const assert=require('node:assert/strict');
global.Algebra=require('../algebra');
const D=require('../diagrams');
const C=require('../groups');
const geometry=require('../geometry');
const counts={
  V4:[5,5,4,6],C3xC3:[6,6,9,48],C6xC2:[10,10,12,12],Dic10:[10,5,8,40],AGL15:[14,4,5,20],
  C16:[5,5,16,8],C8xC2:[11,11,16,16],C4xC4:[15,15,16,96],C4xV4:[27,27,16,192],
  C2x4:[67,67,16,20160],D4xC2:[35,19,10,64],Q8xC2:[19,19,10,192],V4rtC4:[23,11,10,32],
  C6:[4,4,6,2],C8:[4,4,8,4],C4xC2:[8,8,8,8],C2x3:[16,16,8,168],
  A4:[10,3,4,24],D8:[19,7,7,32],SD8:[15,7,7,16],SA8:[11,9,10,16],
  DQ8:[23,17,10,48],Q16:[11,7,7,32],C4rtC4:[15,11,10,32],SL23:[15,4,7,24]
};
for(let n=1;n<=30;n++){
  const divisors=Array.from({length:n},(_,i)=>i+1).filter(x=>n%x===0);
  const phi=Array.from({length:n},(_,i)=>i+1).filter(x=>divisors.every(d=>d===1||x%d!==0)).length;
  counts['C'+n]=[divisors.length,divisors.length,n,phi];
}
// Parse monomial entries as phases. The two groups over finite fields
// instead use ordinary matrix multiplication modulo the field order.
function multiply(a,b,g){
  const d=Math.sqrt(a.length),n=g.root||4;
  const phase=v=>({'1':0,'−1':n/2,i:n/4,'−i':3*n/4,'ζ':1}[v]??Number(v.split('^')[1]));
  return a.map((_,i)=>{
    const row=Math.floor(i/d)*d,col=i%d;
    if(g.key==='SL23'||g.key==='AGL15')return String((a[row]*b[col]+a[row+1]*b[col+2])%(g.key==='SL23'?3:5));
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
  for(const diagram of [false,true]){
    const {xs,width}=geometry(a).lattice(diagram);
    const groups=a.subgroups.filter(h=>!diagram||h.rep===h.id);
    assert.equal(new Set(groups.map(h=>[h.members.length,xs[h.id]].join())).size,groups.length);
    for(const h of groups)assert.ok(xs[h.id]>50&&xs[h.id]<width-50);
  }
  for(const h of a.subgroups){
    assert.equal(a.generated(h.gens),h);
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
  for(const name of ['Dic_6','SD_8','SA_8','DQ_8','SL_2(ℤ_3)','AGL_1(ℤ_5)','Fr_20','2T'])assert.doesNotMatch(D.math(name),/<i>/);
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

test('the catalogue covers every order-16 ID once',()=>{
  assert.deepEqual(C.entries.filter(e=>e.size===16).map(e=>e.gap).sort((a,b)=>a-b),
    Array.from({length:14},(_,i)=>i+1));
});
test('Chapter 2 comparison uses common vertices and the four different inner steps',()=>{
  let reference;
  for(const [key,k] of Object.entries({C8xC2:1,D8:7,SD8:3,SA8:5})){
    const g=C.create(key),d=D.forGroup(g);
    const state={gens:g.gens,notation:'rs',layout:'auto',mode:'elements'};
    const pts=d.layout(state).pts;
    reference??=pts;
    assert.deepEqual(pts,reference);
    for(let i=0;i<8;i++){
      assert.equal(g.mul(i,1),(i+1)%8);
      assert.equal(g.mul(i+8,1),8+(i+k)%8);
      assert.equal(g.mul(i,8),i+8);
      assert.equal(g.mul(i+8,8),i);
    }
  }
});
test('Section 4.3.2 has three distinct quotients by the central involutions',()=>{
  const g=C.create('C4rtC4'),[a,b]=g.gens;
  assert.equal(g.mul(a,b),g.mul(b,g.inverse(a)));
  const a2=g.mul(a,a),b2=g.mul(b,b);
  const quotients=[b2,g.mul(a2,b2),a2].map(x=>g.quotient(g.generated([x])).type);
  assert.deepEqual(quotients,['D_4','Q_8','C_4 × C_2']);
  const d=D.forGroup(g);
  assert.deepEqual(g.gens.map(x=>d.word(x,'ab')),['a','b']);
  assert.deepEqual([...d.classPartition({notation:'ab'}).matchAll(/data-box="([\d,]+)"/g)].map(t=>t[1]),
    ['0','2','1,3','8','10','9,11','4,6','5,7','12,14','13,15']);
});
test('Section 4.5 subgroup words and both matrix conventions describe the same elements',()=>{
  const g=C.create('SL23'),d=D.forGroup(g);
  assert.deepEqual(g.gens.map(x=>g.matrix(x).join('')),['2102','2022']);
  for(const x of g.elements){
    assert.deepEqual(g.matrix(x,true),g.matrix(x).map(v=>v==='2'?'−1':v));
  }
  const state={notation:'words'};
  assert.equal(d.name(g.derived,state),'⟨a^2b, ab^2⟩');
  assert.equal(d.name(g.center,state),'⟨a^3⟩');
  assert.deepEqual(g.subgroups.filter(h=>h.members.length===6).map(h=>d.name(h,state)).sort(),
    ['⟨a⟩','⟨b⟩','⟨ab⟩','⟨ba⟩'].sort());
});

test('Chapter 2 order-20 presentations, matrices and quotients',()=>{
  const affine=C.create('AGL15'),dic=C.create('Dic10');
  assert.deepEqual(affine.gens.map(x=>affine.matrix(x).join('')),['1101','2101']);
  for(const [g,[a,b],j] of [[affine,affine.gens,3],[dic,dic.alternate,4]]){
    const power=Array(j).fill(a).reduce(g.mul,0);
    assert.equal(g.mul(a,b),g.mul(b,power));
    assert.equal(g.order(a),5);assert.equal(g.order(b),4);
    assert.equal(g.quotient(g.generated([a])).type,'C_4');
    assert.equal(g.word(a,'ab'),'a');assert.equal(g.word(b,'ab'),'b');
  }
  assert.equal(dic.quotient(dic.center).type,'D_5');
  assert.equal(affine.center.members.length,1);
});
test('all groups through order 12 have distinct SmallGroup IDs',()=>{
  const core=[3,4,5,6].map(n=>Algebra.dihedral(n)).concat(Algebra.dicyclic(4),Algebra.dicyclic(6));
  const catalogue=[...core,...C.entries];
  [1,1,1,2,1,2,1,5,2,2,1,5].forEach((count,i)=>{
    const ids=catalogue.filter(a=>a.size===i+1).map(a=>a.gap).sort((x,y)=>x-y);
    assert.deepEqual(ids,Array.from({length:count},(_,j)=>j+1));
  });
});
test('every cyclic group in the Chapter 2 table is available',()=>{
  for(let n=1;n<=30;n++){
    const g=C.create('C'+n);
    assert.equal(g.size,n);assert.equal(g.order(g.gens[0]),n);
    assert.equal(g.center.id,'G');
  }
});
