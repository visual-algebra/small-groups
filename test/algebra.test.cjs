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

for(const a of [A.dihedral(3),A.dihedral(5),A.dihedral(6),A.dicyclic(4),A.dicyclic(6)])
test(a.key+' multiplication, words, lattice, cosets, quotients and actions',()=>{
  const {n}=a, d=D.forGroup(a), E=a.elements, groups=a.subgroups;
  const all=[];
  for(let mask=1;mask<2**a.size;mask+=2){
    const xs=E.filter(x=>mask & (1<<x));
    if(xs.every(x=>xs.every(y=>xs.includes(a.mul(x,y)))))all.push(xs);
  }
  assert.equal(groups.length,all.length);
  for(const xs of all)assert.ok(a.find(xs));
  for(const x of E){
    assert.equal(a.mul(x,a.inverse(x)),0);
    for(const y of E)for(const z of E)assert.equal(a.mul(x,a.mul(y,z)),a.mul(a.mul(x,y),z));
    const w=d.word(x,a.dic?'rs':'st').replace(/r\^(\d)/g,(_,i)=>'r'.repeat(+i));
    assert.equal([...w].reduce((i,c)=>a.mul(i,{r:1,s:n,t:2*n-1,1:0}[c]),0),x);
    if(n===3) {
      const act=(v,w)=>w!=='1'&&w.includes(v)?w[1+w.indexOf(v)%(w.length-2)]:v;
      for(const v of '123')for(const y of E){
        assert.equal(act(act(v,d.word(x,'perm')),d.word(y,'perm')),act(v,d.word(a.mul(x,y),'perm')));
      }
    }
    assert.deepEqual(a.centralizers[x].members,E.filter(y=>a.mul(x,y)===a.mul(y,x)));
  }
  assert.equal(a.automorphisms.length,({3:6,4:24,5:20,6:12})[n]);
  for(const {images:f} of a.automorphisms){
    assert.equal(new Set(f).size,a.size);
    for(const x of E)for(const y of E)assert.equal(f[a.mul(x,y)],a.mul(f[x],f[y]));
  }
  for(const h of groups){
    const supers=all.filter(c=>c.length>h.members.length&&a.contains(c,h.members));
    assert.deepEqual(h.over.slice().sort(),supers.filter(c=>!supers.some(b=>b!==c&&a.contains(c,b))).map(xs=>a.find(xs).id).sort());
    const {grid,left,right}=a.shoeboxes(h), cells=grid.flat(), width=grid[0].length;
    assert.deepEqual(cells.slice().sort((a,b)=>a-b),E);
    for(const c of [...left.sets,...right.sets]){
      const indices=c.map(x=>cells.indexOf(x));
      const span=xs=>Math.max(...xs)-Math.min(...xs)+1;
      assert.equal(span(indices.map(j=>j%width))*span(indices.map(j=>Math.floor(j/width))),c.length);
    }
    const q=a.quotient(h), act=a.action(h);
    for(const x of E)for(const y of E){
      assert.equal(act.permutations[y][act.of[x]],act.of[a.mul(x,y)]);
      if(q)assert.equal(q.table[q.of[x]][q.of[y]],q.of[a.mul(x,y)]);
    }
    for(const notation of a.dic?['quat','rs']:['rf','fr','st','perm']){
      const state={notation,gens:[1,n],mode:'quotient',collapsed:true,order:true,index:true};
      for(const render of [d.cayley,d.cycle,d.table,d.lattice,d.collapsed,...(a.dic?[]:[d.axes])]){
        assert.doesNotMatch(render(state,h),/undefined|NaN|Infinity/);
      }
    }
  }
  if(n===6)assert.equal(a.quotient(a.center).type,'D_3');
  for(let mask=0;mask<2**(a.size-1);mask++){
    const gens=E.filter(x=>mask*2&(1<<x));
    assert.equal(new Set(d.layout({gens,layout:'auto'}).pts.map(p=>p.join())).size,a.size);
  }
});

test('vertex cycles act left to right on all four polygons',()=>{
  for(const n of [3,4,5,6]){
    const a=A.dihedral(n);
    const apply=(x,v)=>{
      const cycles=a.cycles(x).match(/\(\d+\)/g)||[];
      const c=cycles.find(c=>c.includes(String(v)));
      return c?Number(c[1+c.indexOf(String(v))%(c.length-2)]):v;
    };
    for(const x of a.elements){
      if(n===4)assert.deepEqual(a.permutation(x),a.square(a.inverse(x)));
      for(const y of a.elements)for(let i=1;i<=n;i++){
        assert.equal(apply(a.mul(x,y),i),apply(y,apply(x,i)));
      }
    }
  }
});

test('dicyclic groups use the Chapter 2 conventions',()=>{
  const q=A.dicyclic(4), b=A.dicyclic(6);
  assert.deepEqual(q.elements.map(x=>D.forGroup(q).word(x,'quat')),['1','i','−1','−i','j','k','−j','−k']);
  assert.equal(q.mul(1,4),5);
  assert.equal(q.mul(4,1),7);
  assert.equal(q.quotient(q.center).type,'V_4');
  assert.ok(q.subgroups.every(h=>h.normal));
  assert.equal(q.complements.length,0);
  assert.equal(b.derived.id,'thirds');
  const quotient=b.quotient(b.derived);
  assert.equal(quotient.type,'C_4');
  assert.equal(new Set(b.closure([6]).map(x=>quotient.of[x])).size,4);
  assert.deepEqual(b.productClasses.map(c=>c.length),[3]);
  for(const a of [q,b]){
    assert.equal(a.mul(a.n,a.n),a.n/2);
    assert.equal(a.mul(a.mul(1,a.n),1),a.n);
    for(const x of a.elements.slice(a.n))assert.equal(a.order(x),4);
    for(const layout of ['rings','octagon']){
      const d=D.forGroup(a),state={layout,notation:'quat',gens:[1,a.n],matrices:true};
      assert.equal(new Set(d.layout(state).pts.map(String)).size,a.size);
      assert.equal((d.cayley(state).match(/class="link /g)||[]).length,a.size*2);
    }
  }
});

test('the displayed complex matrices give faithful representations of all six groups',()=>{
  for(const a of [...[3,4,5,6].map(A.dihedral),A.dicyclic(4),A.dicyclic(6)]){
    // Each row has one nonzero entry. Read its phase in turns of π/n.
    const phase=v=>({'1':0,'−1':a.n,'i':2,'−i':6,'ζ':2}[v]??2*Number(v.split('^')[1]));
    const matrices=a.elements.map(x=>a.matrix(x));
    assert.equal(new Set(matrices.map(String)).size,a.size);
    for(const x of a.elements)for(const y of a.elements){
      const left=matrices[x],right=matrices[y],product=matrices[a.mul(x,y)];
      for(const row of [0,1])for(const col of [0,1]){
        const k=left[2*row]==='0'?1:0;
        const u=left[2*row+k],v=right[2*k+col],w=product[2*row+col];
        if(v==='0')assert.equal(w,'0');
        else assert.equal((phase(u)+phase(v))%(2*a.n),phase(w),a.key+' '+x+' × '+y);
      }
    }
  }
});
