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
    const state={mode:'quotient',notation:a.defaultNotation,gens:a.gens,layout:'auto'};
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

test('both word orders multiply back to the same vertex',()=>{
  for(const a of examples()){
    const d=D.forGroup(a),left=a.withAction('left');
    const forms=a.custom?Object.keys(a.notation):a.dic?['rs','sr']:['rf','fr','rs','sr'];
    for(const id of forms){
      const forward=a.notationFor(id),backward=left.notationFor(id);
      if(forward===backward)continue;
      const names=a.elements.map(x=>d.word(x,id));
      assert.equal(new Set(names).size,a.size);
      for(const [x,w] of names.entries()){
        let value=w.startsWith('−')?a.center.gens[0]:0;
        for(const [,letter,power] of w.matchAll(/([a-z])(?:\^(\d+))?/g)){
          const g=names.indexOf(letter);
          assert.ok(g>0,a.key+' '+w);
          for(let i=0;i<Number(power||1);i++)value=a.mul(value,g);
        }
        assert.equal(value,x,a.key+' '+w);
      }
    }
    if(a.shape&&!a.dic||a.productLetters==='rs'||a.key==='Dic6'){
      const [r,g]=a.gens,letter=a.shape&&!a.dic?'f':'s';
      const draw=D.forGroup(left),pts=draw.layout({layout:'auto',gens:a.gens}).pts;
      for(let x=0;x<a.order(r);x++){
        const y=a.mul(g,x);
        assert.equal(draw.word(y,left.defaultNotation),letter+(x===0?'':x===r?'r':'r^'+x),a.key);
        if(a.key!=='AGL15'&&a.geometry!=='metacyclic'){
          const angle=([u,v])=>Math.atan2(196-v,u-270);
          assert.ok(Math.cos(angle(pts[x])-angle(pts[y]))>1-1e-10,a.key);
        }
      }
    }
  }
});

test('dicyclic and grid layouts preserve arrow paths under word reversal',()=>{
  const groups=[A.dicyclic(4),A.dicyclic(6),...['Q16','Dic10','Dic12','Dic14','Q32','Q64','C4rtC4'].map(C.create)];
  for(const group of groups)for(const layout of group.geometry==='grid'?['auto']:['auto','offset','octagon']){
    function paths(a){
      const d=D.forGroup(a),s={mode:'elements',gens:a.gens,notation:a.defaultNotation,layout};
      const svg=d.cayley(s);
      return [...svg.matchAll(/class="link ">(.*?)<\/g>/g)].map(m=>m[1]).sort();
    }
    const original=paths(group);
    assert.equal(original.length,2*group.size);
    assert.deepEqual(paths(group.withAction('left')),original,group.key+' '+layout);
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
      const points=Array.from({length:a.shape?a.n:['A5','S5','A5xC2'].includes(a.key)?5:4},(_,i)=>i+1);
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
          if(a.key==='A5xC2')assert.equal(label(z).startsWith('−'),label(x).startsWith('−')!==label(y).startsWith('−'));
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

test('C9 ⋊ C3 ring order gives the advertised signed r-steps in both conventions',()=>{
  for(const side of ['right','left'])for(const layout of ['auto','fourFirst']){
    const a=C.create('C9rtC3').withAction(side);
    const {pts}=D.forGroup(a).layout({layout,gens:a.gens});
    const radius=([x,y])=>Math.round(Math.hypot(x-270,y-196));
    const slot=([x,y])=>Math.round(Math.atan2(196-y,x-270)*9/(2*Math.PI));
    const radii=[...new Set(pts.map(radius))].sort((x,y)=>y-x);
    assert.equal(radii.length,3);
    const steps=layout==='auto'?[1,-2,4]:[1,4,-2];
    for(const x of a.elements){
      const p=pts[x],q=pts[a.step(x,1)];
      assert.equal(radius(q),radius(p));
      assert.equal((slot(q)-slot(p)+13)%9-4,steps[radii.indexOf(radius(p))]);
      assert.equal(slot(pts[a.step(x,9)]),slot(p));
    }
  }
});

test('both cyclic-factor grids align the named generator and preserve every edge',()=>{
  const keys=[];
  for(const group of examples()){
    if(!group.split)continue;
    keys.push(group.key);
    for(const side of ['right','left']){
      const a=group.withAction(side),d=D.forGroup(a),[x,y]=a.split;
      assert.deepEqual(a.cyclicFactors([y,x]),[x,y]);
      assert.equal(a.generated(a.split).id,'G');
      assert.equal(a.order(x)*a.order(y),a.size);
      const positions=[];
      for(const layout of ['alignA','alignB']){
        const s={layout,gens:a.split,mode:'elements',notation:a.defaultNotation};
        const {pts}=d.layout(s),html=d.cayley(s);
        positions.push(pts);
        assert.equal(new Set(pts.map(p=>p.join())).size,a.size);
        assert.doesNotMatch(html,/NaN|undefined|Infinity/);
        for(const v of a.elements){
          const [i,j]=pts[v];
          if(layout==='alignA'){
            const q=pts[a.step(v,x)];
            assert.equal(q[1],j);
            assert.ok(q[0]-i===104||q[0]-i===104*(1-a.order(x)));
          }else{
            const q=pts[a.step(v,y)];
            assert.equal(q[0],i);
            const gap=pts[y][1]-pts[0][1];
            assert.ok(gap>=116);
            assert.ok(q[1]-j===gap||q[1]-j===gap*(1-a.order(y)));
          }
          for(const g of a.split){
            const w=a.step(v,g);
            if(a.order(g)>2||v<w)assert.ok(html.includes(`data-from="${v}" data-to="${w}" data-gen="${g}"`));
          }
        }
      }
      assert.notDeepEqual(...positions);
    }
  }
  for(const k of ['D6','C4rtC4','Dic6','C7rtC3','C9rtC3','AGL15','SA16'])assert.ok(keys.includes(k),k);
});

test('single circle uses chords for jumps and an individual arrow for a⁶b² → a³b²',()=>{
  const a=C.create('C7rtC3'),d=D.forGroup(a);
  const html=d.cayley({layout:'circle',gens:a.gens,mode:'elements',notation:a.defaultNotation});
  assert.equal(a.step(20,1),17);
  assert.match(html,/data-from="20" data-to="17" data-gen="1"[^>]*><path d="M[^"]+ Q[^"]+"[^>]*stroke="#ff0000"[^>]*\/><path transform=/);
  assert.equal((html.match(/data-gen="1"/g)||[]).length,21);
});

test('four-spoke words and steps reproduce the exam construction on either side',()=>{
  for(const group of [A.dicyclic(6),C.create('Dic10'),C.create('Dic14')]){
    for(const side of ['left','right']){
      const a=group.withAction(side),d=D.forGroup(a),m=a.n/2;
      const state={layout:'spokes',gens:[a.n,2],notation:'exam',mode:'elements'};
      const pts=d.layout(state).pts;
      const r=x=>Math.hypot(pts[x][0]-270,pts[x][1]-196);
      assert.equal(a.generated(state.gens).id,'G');
      assert.equal(a.order(a.n),4);
      assert.equal(a.order(2),m);
      assert.equal(a.conjugate(a.n,2),a.inverse(2));
      assert.equal(new Set(pts.map(String)).size,a.size);
      for(const x of a.elements){
        const w=d.word(x,'exam');
        assert.match(w,/^(?:1|[ab](?:\^\d+)?(?:[ab](?:\^\d+)?)?)?$/);
        let value=0;
        for(const [,letter,power] of w.matchAll(/([ab])(?:\^(\d+))?/g)){
          for(let j=0;j<Number(power||1);j++)value=a.mul(value,letter==='a'?a.n:2);
        }
        assert.equal(value,x,w);
        assert.equal(r(x),r(a.step(x,a.n)));
        assert.notEqual(r(x),r(a.step(x,2)));
      }
      const svg=d.cayley(state);
      assert.equal((svg.match(/ A[\d.]+ /g)||[]).length,a.size);
      assert.equal((svg.match(/stroke="#ff0000"/g)||[]).length,a.size);
    }
  }
});

test('S4 projections realize the intended edges for both reading conventions',()=>{
  for(const side of ['right','left']){
    const a=C.create('S4').withAction(side),d=D.forGroup(a);
    for(const [layout,gens,edgeCount] of [['nauru',[19,22,13],36],['permutahedron',[12,16,13],36],['rhombi',[4,23],48]]){
      const state={layout,gens,mode:'elements',notation:'perm'},pts=d.layout(state).pts;
      assert.equal(a.generated(gens).id,'G');
      assert.equal(new Set(pts.map(String)).size,24);
      const edges=[...d.cayley(state).matchAll(/data-from="(\d+)" data-to="(\d+)" data-gen="(\d+)"/g)];
      assert.equal(edges.length,edgeCount);
      const spans=[];
      for(const [,i,j,g] of edges){
        assert.equal(a.step(+i,+g),+j);
        const [x,y]=pts[i],[u,v]=pts[j];
        const length=Math.hypot(x-u,y-v);
        for(const k of a.elements){
          if(k===+i||k===+j)continue;
          const [p,q]=pts[k],t=Math.max(0,Math.min(1,((p-x)*(u-x)+(q-y)*(v-y))/length**2));
          assert.ok(Math.hypot(p-x-t*(u-x),q-y-t*(v-y))>33,layout+' edge '+[i,j]+' near '+k);
        }
        if(layout==='nauru'){
          const angle=(a,b)=>Math.atan2(b-196,a-270);
          spans.push(Math.round(Math.acos(Math.cos(angle(x,y)-angle(u,v)))*6/Math.PI));
        }
      }
      if(layout==='nauru')for(const step of [0,1,5])assert.equal(spans.filter(x=>x===step).length,12);
    }
  }
});

test('concentric triangles use arcs on every ring in one direction',()=>{
  const a=C.create('C3xC3'),d=D.forGroup(a);
  const svg=d.cayley({layout:'layers',notation:a.defaultNotation,gens:a.gens,mode:'elements'});
  const arcs=[...svg.matchAll(/ A([\d.]+) [\d.]+ 0 0 (\d)/g)];
  assert.equal(arcs.length,9);
  assert.equal(new Set(arcs.map(m=>Math.round(+m[1]))).size,3);
  assert.equal(new Set(arcs.map(m=>m[2])).size,1);
});

test('C₉ ⋊ C₃ arrows clear the skipped vertices in both ring orders',()=>{
  for(const side of ['left','right'])for(const layout of ['auto','fourFirst'])for(const atTip of [false,true]){
    const a=C.create('C9rtC3').withAction(side),d=D.forGroup(a);
    const state={layout,gens:a.gens,notation:a.defaultNotation,thumbnail:true,atTip};
    const {pts}=d.layout(state);
    const svg=d.cayley(state);
    const heads=[...svg.matchAll(/data-gen="1"[^>]*><path d="M([^"]+)"[^>]*\/><path transform="translate\(([^,]+),([^)]+)\)/g)];
    assert.equal(heads.length,27);
    assert.equal(heads.filter(([,path])=>path.includes(' A')).length,9);
    for(const [,,x,y] of heads)for(const [u,v] of pts)assert.ok(Math.hypot(x-u,y-v)>23);
  }
});

test('C₃³ has nine straight green triangles in both arrowhead modes',()=>{
  const a=C.create('C3x3'),d=D.forGroup(a);
  for(const atTip of [false,true]){
    const svg=d.cayley({gens:a.gens,layout:'auto',atTip,notation:a.defaultNotation});
    const sides=[...svg.matchAll(/data-gen="9"[^>]*><path d="M([^,]+),([^ ]+) Q([^,]+),([^ ]+) ([^,]+),([^"]+)"/g)];
    assert.equal(sides.length,27);
    for(const [,x,y,u,v,r,s] of sides)assert.ok(Math.abs((u-x)*(s-y)-(v-y)*(r-x))<1e-6);
  }
});

test('DQ₈ alternates eight undirected arcs around the outer ring',()=>{
  for(const side of ['left','right']){
    const a=C.create('DQ8').withAction(side);
    const svg=D.forGroup(a).cayley({gens:a.gens,layout:'auto',notation:a.defaultNotation});
    assert.equal((svg.match(/ A197(?:\.0+)? 197(?:\.0+)? 0 0 /g)||[]).length,8);
    assert.doesNotMatch(svg,/rotate\([^)]+\) scale\([^)]+\) translate/);
  }
});

test('C₉ ⋊ C₃ has straight star edges and gently bowed blue steps',()=>{
  const a=C.create('C9rtC3'),d=D.forGroup(a);
  const svg=d.cayley({gens:a.gens,layout:'auto',notation:a.defaultNotation,atTip:false});
  let star=0,blue=0;
  for(const [,g,x,y,u,v,r,s] of svg.matchAll(/data-gen="(1|9)"[^>]*><path d="M([^,]+),([^ ]+) Q([^,]+),([^ ]+) ([^,]+),([^"]+)"/g)){
    const length=Math.hypot(r-x,s-y),bend=Math.abs((u-x)*(s-y)-(v-y)*(r-x))/length;
    if(g==='1'&&Math.hypot(x-270,y-196)<150){assert.ok(bend<1e-6);star++}
    if(g==='9'&&length<100){assert.ok(bend>0&&bend<25);blue++}
  }
  assert.equal(star,9);
  assert.equal(blue,18);
});

test('arrowhead sizes scale independently of placement',()=>{
  const a=C.create('C3rtD3'),d=D.forGroup(a);
  for(const atTip of [false,true]){
    const sizes=['Small','Medium','Large'].map(headSize=>{
      const svg=d.cayley({gens:a.gens,layout:'auto',notation:a.defaultNotation,atTip,headSize});
      return Number(svg.match(/rotate\([^)]+\) scale\(([^)]+)\) translate/)[1]);
    });
    assert.deepEqual(sizes,[12,16,20]);
  }
});

test('D3 has the same lattice sites as the subgroups above the center of Dic6',()=>{
  function sites(group,ids){
    const lattice=require('../geometry')(group).lattice(false);
    const orders=[...new Set(group.subgroups.map(h=>h.members.length))];
    return ids.map(id=>[lattice.xs[id]-lattice.xs.G,
      lattice.ys[orders.indexOf(group.byId[id].members.length)]-lattice.ys[0]]);
  }
  const d=sites(A.dihedral(3),['G','rot','f','rf','r2f','e']);
  const dic=sites(A.dicyclic(6),['G','rot','s','rs','r2s','center']);
  d.forEach(([x,y],i)=>assert.ok(Math.hypot(x-dic[i][0],y-dic[i][1])<.001));
});
