const test=require('node:test');
const assert=require('node:assert/strict');
const A=require('../algebra');
global.Algebra=A;
const D=require('../diagrams');
const {elements:E,subgroups:S,mul}=A;
const subsets=Array.from({length:256},(_,i)=>E.filter(x=>i & (1<<x)));

test('square action, group axioms, notation and the book convention',()=>{
  assert.equal(mul(1,4),5);
  assert.equal(mul(4,1),7);
  assert.equal(mul(mul(1,4),1),4);
  assert.deepEqual(A.square(0),[1,2,3,4]);
  assert.deepEqual(A.square(1),[2,3,4,1]);
  assert.deepEqual(A.square(4),[2,1,4,3]);
  const act=(g,v)=>((g>=4?-1:1)*(v+(g%4))+8)%4;
  for (const a of E) {
    assert.equal(mul(a,0),a);
    assert.equal(mul(a,A.inverse(a)),0);
    for (const b of E) {
      assert.deepEqual(A.square(mul(a,b)),A.square(b).map(i=>A.square(a)[i-1]));
      for(let v=0;v<4;v++)assert.equal(act(mul(a,b),v),act(b,act(a,v)));
      for (const c of E)assert.equal(mul(mul(a,b),c),mul(a,mul(b,c)));
    }
    for(const form of ['rf','fr']){
      const w=D.word(a,form);
      assert.equal([...w.replace(/r\^(\d)/g,(_,n)=>'r'.repeat(+n))].reduce((x,y)=>mul(x,({r:1,f:4,1:0})[y]),0),a);
    }
  }
});

test('exhaustive subgroup inventory and all covers',()=>{
  const groups=subsets.filter(xs=>xs.includes(0)&&xs.every(a=>xs.every(b=>xs.includes(mul(a,b)))));
  assert.equal(groups.length,10);
  assert.equal(S.length,groups.length);
  for(const xs of groups)assert.ok(A.find(xs));
  for(const h of S) {
    const covers=S.filter(k=>k!==h && A.contains(k.members,h.members) &&
      !S.some(j=>j!==h && j!==k && A.contains(k.members,j.members) && A.contains(j.members,h.members)));
    assert.deepEqual(h.over,covers.map(k=>k.id));
  }
  assert.equal(S.flatMap(k=>k.over).length,15);
  assert.equal(S.filter(h=>h.normal).length,6);
  assert.equal(new Set(S.map(h=>[...h.conjugates].sort().join())).size,8);
  assert.equal(A.center.id,'center');
  assert.equal(A.derived.id,'center');
  assert.equal(A.complements.length,8);
  for(const [n,k] of A.complements){
    assert.equal(new Set(n.members.flatMap(a=>k.members.map(b=>mul(a,b)))).size,8);
  }
});

test('all subgroup and side combinations produce complete table partitions',()=>{
  for(const h of S) {
    const L=A.partition(h,'left'),R=A.partition(h,'right');
    const normalizer=E.filter(x=>A.same(L.sets[L.of[x]],R.sets[R.of[x]]));
    assert.deepEqual(A.byId[h.normalizer].members,normalizer);
    assert.equal(h.conjugates.length,8/normalizer.length);
    for (const side of ['left','right']) {
      const {of,sets}=A.partition(h,side);
      assert.deepEqual(sets.flat().sort(),E);
      let allSolid=true;
      for (const rows of sets)for(const cols of sets){
        const colors=new Set(rows.flatMap(a=>cols.map(b=>of[mul(a,b)])));
        if(colors.size!==1) allSolid=false;
      }
      assert.equal(allSolid,h.normal,h.id+' '+side);
      for(const notation of ['rf','fr']){
        const html=D.table({notation,mode:side,sort:side},h);
        const cells=[...html.matchAll(/data-product="(\d)"/g)].map(m=>Number(m[1]));
        assert.deepEqual(cells,sets.flat().flatMap(a=>sets.flat().map(b=>mul(a,b))));
      }
    }
    const q=A.quotient(h);
    if(h.normal){
      for(const a of E)for(const b of E)assert.equal(q.table[q.of[a]][q.of[b]],q.of[mul(a,b)]);
    } else{
      assert.equal(q,null);
      for(const gens of subsets){
        const {g,y,end}=A.obstruction(h,gens);
        assert.ok(h.members.includes(y));
        assert.equal(end,mul(y,g));
        assert.notEqual(L.of[g],L.of[end]);
      }
    }
  }
  assert.equal(A.quotient(A.center).type,'V_4');
});

test('every generator subset and all three layouts, including disconnected graphs',()=>{
  for(const gens of subsets.filter(set=>!set.includes(0))) {
    const h=A.generated(gens);
    const partition=A.partition(h,'left');
    for(const layout of ['auto','rings','octagon']){
      const s={gens,layout,mode:'elements',notation:'fr'};
      const svg=D.cayley(s,null);
      assert.doesNotMatch(svg,/undefined|NaN|Infinity/);
      assert.equal(new Set(D.layout(s).pts.map(p=>p.join())).size,8);
      const adj=E.map(()=>[]);
      for(const [,from,to,g] of svg.matchAll(/data-from="(\d)" data-to="(\d)" data-gen="(\d)"/g)){
        assert.equal(mul(+from,+g),+to);
        adj[+from].push(+to);
        if(A.order(+g)===2)adj[+to].push(+from);
      }
      for(const a of E) {
        assert.equal(adj[a].length,gens.length);
        const reached=new Set([a]);
        for(const b of reached) for(const c of adj[b])reached.add(c);
        assert.ok(A.same([...reached],partition.sets[partition.of[a]]));
      }
    }
  }
});


test('element conjugacy classes, generator colors and simultaneous conjugation of factor pairs',()=>{
  assert.deepEqual(A.elementClasses,[[0],[1,3],[2],[4,6],[5,7]]);
  assert.equal(D.palette()[mul(A.inverse(1),4)],'#3cac13');
  assert.notEqual(D.palette()[2],D.palette()[7]);
  assert.deepEqual(A.productClasses.map(c=>c.length),[2,2,2,2]);
  const key=([a,b])=>a.id+':'+b.id;
  assert.deepEqual(A.productClasses.flat().map(key).sort(),A.complements.map(key).sort());
  for(const pairs of A.productClasses){
    const orbit=E.map(g=>pairs[0].map(k=>A.find(k.members.map(x=>A.conjugate(g,x)))));
    assert.deepEqual(new Set(orbit.map(key)),new Set(pairs.map(key)));
  }
});

test('both shoeboxes have rectangular cosets with the same element positions',()=>{
  for (const h of S){
    const {grid,left,right}=A.shoeboxes(h);
    assert.deepEqual(grid.flat().sort(),E);
    for (const side of [left,right]){
      for (const c of side.sets){
        const ix=c.map(x=>grid.flat().indexOf(x));
        const span=xs=>Math.max(...xs)-Math.min(...xs)+1;
        assert.equal(span(ix.map(i=>i%4))*span(ix.map(i=>i>>2)),c.length,h.id);
        const common=left.sets.some(a=>A.same(a,c))&&right.sets.some(b=>A.same(b,c));
        assert.equal(common,c.every(x=>A.byId[h.normalizer].members.includes(x)));
      }
    }
  }
});

test('right coset action for all H is well defined and composes from left to right',()=>{
  for (const h of S){
    const {sets,permutations:p,of}=A.action(h);
    for(const g of E){
      assert.equal(new Set(p[g]).size,h.index);
      for(const x of E) assert.equal(p[g][of[x]],of[mul(x,g)]);
      for(const k of E) assert.deepEqual(p[mul(g,k)],p[g].map(i=>p[k][i]));
    }
    assert.equal(A.orbitCount(h,[1,4]),1);
    assert.equal(A.orbitCount(h,[]),h.index);
    if(h.normal)continue;
    for(const gens of subsets.filter(set=>!set.includes(0))){
      const graph=D.collapsed({gens,notation:'rf'},h);
      assert.doesNotMatch(graph,/undefined|NaN|Infinity/);
      const edges=Array.from(sets,()=>({}));
      for(const [,from,to,g] of graph.matchAll(/data-from="(\d)" data-to="(\d)" data-gen="(\d)"/g)){
        edges[from][g]=+to;
        if(A.order(+g)===2)edges[to][g]=+from;
      }
      for(const g of gens)assert.deepEqual(edges.map(e=>e[g]),p[g]);
    }
  }
  const {permutations:p}=A.action(A.byId.f);
  assert.deepEqual(p[1],[1,2,3,0]);
  assert.deepEqual(p[4],[0,3,2,1]);
  assert.equal(A.orbitCount(A.byId.f,[5]),2);
});

test('the two adjacent reflections label the same square action and centralizers',()=>{
  assert.equal(mul(4,7),1);
  for(const x of E) {
    const recovered=[...D.word(x,'st')].reduce((y,w)=>mul(y,{s:4,t:7,1:0}[w]),0);
    assert.equal(recovered,x);
    const c=A.centralizers[x];
    assert.deepEqual(c.members,E.filter(y=>A.conjugate(y,x)===x));
    assert.equal(c.index,A.elementClasses.find(xs=>xs.includes(x)).length);
  }
  assert.deepEqual(A.centralizers.map(h=>h.id),['G','rot','G','rot','sides','corners','sides','corners']);
  const graph=D.collapsed({gens:[4,7],notation:'st',hideLoops:true},A.byId.f);
  assert.doesNotMatch(graph,/data-from="(\d)" data-to="\1"/);
  assert.equal((graph.match(/action-edge/g)||[]).length,3);
});

test('Aut(D4) is dihedral of order eight and Inn(D4) is its Klein four subgroup',()=>{
  const autos=A.automorphisms, inner=autos.filter(a=>a.inner);
  assert.equal(autos.length,8);
  assert.equal(inner.length,4);
  assert.equal(new Set(autos.map(a=>a.images.join())).size,8);
  for (const {images:f} of autos){
    assert.deepEqual([...f].sort(),E);
    for (const a of E)for (const b of E)assert.equal(f[mul(a,b)],mul(f[a],f[b]));
  }
  const compose=(f,g)=>g.map(x=>f[x]);
  for(const {images:f} of inner)assert.deepEqual(compose(f,f),E);
  // Map r to the automorphism fixing r and sending f to rf, and f to inversion on rotations.
  const R=autos.find(a=>a.images[1]===1&&a.images[4]===5).images;
  const F=autos.find(a=>a.images[1]===3&&a.images[4]===4).images;
  const iso=E.map(x=>[...D.word(x,'rf').replace(/r\^(\d)/g,(_,n)=>'r'.repeat(+n))]
    .reduce((f,letter)=>compose(f,{r:R,f:F,1:E}[letter]),E));
  assert.equal(new Set(iso.map(f=>f.join())).size,8);
  for(const a of E)for(const b of E)assert.deepEqual(iso[mul(a,b)],compose(iso[a],iso[b]));
});
