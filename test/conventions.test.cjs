const test=require('node:test');
const assert=require('node:assert/strict');
const A=global.Algebra=require('../algebra');
const D=require('../diagrams');
const C=require('../groups');

function* examples(){
  for(const n of [3,4,5,6])yield A.dihedral(n);
  for(const n of [4,6])yield A.dicyclic(n);
  for(const {key} of C.entries)yield C.create(key);
  for(const k of [1,2,3,4])yield C.action20(k);
}

test('both actions agree with every representative, edge and coset partition',()=>{
  for(const group of examples())for(const side of ['right','left']){
    const a=group.withAction(side),d=D.forGroup(a),left=side==='left';
    const step=(x,g)=>left?a.mul(g,x):a.mul(x,g);
    const state={mode:'quotient',notation:a.custom?Object.keys(a.notation)[0]:a.dic?'rs':'rf',gens:a.gens,layout:'auto'};
    for(const h of a.subgroups){
      const {sets,of,permutations}=a.action(h);
      assert.deepEqual(sets,a.cosets(h.members,side));
      assert.deepEqual(d.appearance(state,h).sets,sets);
      for(const x of a.elements)for(const g of a.elements){
        assert.equal(permutations[g][of[x]],of[step(x,g)],a.key);
      }
      assert.equal(a.orbitCount(h,a.gens),1);
      assert.equal(a.orbitCount(h,[]),h.index);
      if(!h.normal){
        const {g,y,end}=a.obstruction(h,a.gens),bad=a.partition(h,left?'right':'left');
        assert.equal(bad.of[0],bad.of[y]);
        assert.equal(end,step(y,g));
        assert.notEqual(bad.of[g],bad.of[end]);
      }
      if(h.id==='e')continue;
      const svg=d.collapsed(state,h);
      assert.doesNotMatch(svg,/undefined|NaN|Infinity/,a.key);
      for(const [,x,y,g] of svg.matchAll(/data-from="(\d+)" data-to="(\d+)" data-gen="(\d+)"/g)){
        assert.equal(permutations[g][x],+y,a.key);
      }
    }
    for(const gens of [a.gens,a.alternate].filter(Boolean)){
      const s={...state,mode:'elements',gens:a.size===1?[]:gens};
      const svg=d.cayley(s);
      assert.doesNotMatch(svg,/undefined|NaN|Infinity/,a.key);
      assert.equal(new Set(d.layout(s).pts.map(p=>p.join())).size,a.size);
      for(const [,x,y,g] of svg.matchAll(/data-from="(\d+)" data-to="(\d+)" data-gen="(\d+)"/g)){
        assert.equal(+y,step(+x,+g),a.key);
      }
    }
  }
});

// Evaluate the visible permutation labels directly, including two-digit
// corners and the independent central factor c in A₄ × C₂.
function apply(label,i){
  for(const [,cycle] of label.matchAll(/\(([\d ]+)\)/g)){
    const orbit=cycle.split(cycle.includes(' ')?' ':'').map(Number);
    const j=orbit.indexOf(i);
    if(j!==-1)return orbit[(j+1)%orbit.length];
  }
  return i;
}
test('products of displayed permutations compose in the selected direction',()=>{
  for(const base of examples()){
    if(base.dic||!base.shape&&!base.notation?.perm)continue;
    for(const side of ['right','left']){
      const a=base.withAction(side),d=D.forGroup(a),label=x=>d.word(x,'perm');
      const points=Array.from({length:a.shape?a.n:4},(_,i)=>i+1);
      const images=a.elements.map(x=>points.map(i=>apply(label(x),i)));
      if(a.key==='D3'){
        assert.equal(label(1),'(123)');
        assert.equal(label(3),'(23)');
        assert.equal(label(a.mul(1,3)),side==='right'?'(13)':'(12)');
      }
      for(const x of a.elements){
        if(a.key==='D4')assert.deepEqual(images[x],a.square(a.inverse(x)));
        for(const y of a.elements){
          const z=a.mul(x,y),[first,last]=side==='right'?[x,y]:[y,x];
          assert.deepEqual(images[z],images[first].map(v=>images[last][v-1]),a.key);
          assert.equal(label(z).endsWith('c'),label(x).endsWith('c')!==label(y).endsWith('c'));
        }
      }
    }
  }
});

test('affine maps compose in the reading order and keep the matrix product',()=>{
  const group=C.create('AGL15');
  for(const side of ['right','left']){
    const a=group.withAction(side),d=D.forGroup(a);
    const maps=a.elements.map(x=>{
      const [,m,b]=d.word(x,'maps').match(/^(\d?)x(?:\+(\d))?$/);
      return v=>((+m||1)*v+(+b||0))%5;
    });
    for(const x of a.elements)for(const y of a.elements)for(let v=0;v<5;v++){
      const [f,g]=side==='right'?[maps[x],maps[y]]:[maps[y],maps[x]];
      assert.equal(maps[a.mul(x,y)](v),g(f(v)));
    }
  }
});
