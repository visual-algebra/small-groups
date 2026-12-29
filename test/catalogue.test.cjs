const test=require('node:test');
const assert=require('node:assert/strict');
global.Algebra=require('../algebra');
const D=require('../diagrams');
const C=require('../groups');
const geometry=require('../geometry');
const counts={A4xC3:[30,8,12,144],C3rtDQ8:[80,23,15,288],Eplus:[110,68,17,1152],Eminus:[78,68,17,1920],W4:[34,12,14,32],WV:[106,26,14,384],
  C8rt5C4:[22,18,20,128],C16xC4:[29,29,64,256],C16rt5C4:[29,19,22,128],
  C16rt9C4:[29,25,40,256],C9xC9:[23,23,81,3888],C9rt4C9:[23,14,33,486],
  C3rtC16:[12,9,24,48],C3rtC32:[14,11,48,96],C5rtC8:[16,6,10,40],C5rtC16:[18,8,20,80],
  C7rtC9:[12,5,15,126],AGL18:[25,3,8,168],V4rtC27:[20,7,36,216],Q8rtC27:[27,10,63,216],
  C8dotC4:[18,12,14,64],
  GL23:[55,5,8,48],C7rtC6:[26,5,7,42],Q8rtC9:[21,7,21,72],V4rtC9:[15,5,12,72],
  A5:[59,2,5,120],
  S5:[156,3,7,120],A5xC2:[164,4,10,120],
  '2I':[76,3,9,120],
  '2O':[35,5,8,48],
  S4xC2:[98,9,10,48],
  C16xC2:[14,14,32,32],C8xC4:[22,22,32,128],C8xV4:[38,38,32,384],
  C4xC4xC2:[54,54,32,1536],C4xC2x3:[118,118,32,21504],C2x5:[374,374,32,9999360],
  D16:[36,8,11,128],SD16:[28,8,11,64],SA16:[14,12,20,32],DQ16:[46,20,14,64],Q64:[37,9,19,512],Q32:[20,8,11,128],
  C5xC5:[8,8,25,480],D13:[16,3,8,156],C9xC3:[10,10,27,108],C3x3:[28,28,27,11232],
  Heis3:[19,7,11,432],C14xC2:[10,10,28,36],D14:[28,7,10,84],Dic14:[12,5,10,84],
  D3xC5:[12,6,15,24],D5xC3:[16,6,12,40],D15:[28,5,9,120],
  D11:[14,3,7,110],C7rtC3:[10,3,5,42],C9rtC3:[10,7,11,54],C12xC2:[16,16,24,16],
  C6xV4:[32,32,24,336],D12:[34,9,9,48],C3rtC8:[10,7,12,24],C3rtD4:[30,9,9,24],
  Dic6xC2:[22,13,12,48],D4xC3:[20,12,15,16],Q8xC3:[12,12,15,48],D3xC4:[26,11,12,24],D3xV4:[54,21,12,144],
  C6xC3:[12,12,18,48],C10xC2:[10,10,20,24],D7:[10,3,5,42],D9:[16,4,6,54],D10:[22,7,8,40],
  D3xC3:[14,6,9,12],C3rtD3:[28,7,6,432],Dic12:[18,9,9,48],S4:[30,4,5,24],A4xC2:[26,6,8,24],
  V4:[5,5,4,6],C3xC3:[6,6,9,48],C6xC2:[10,10,12,12],Dic10:[10,5,8,40],AGL15:[14,4,5,20],
  C16:[5,5,16,8],C8xC2:[11,11,16,16],C4xC4:[15,15,16,96],C4xV4:[27,27,16,192],
  C2x4:[67,67,16,20160],D4xC2:[35,19,10,64],Q8xC2:[19,19,10,192],V4rtC4:[23,11,10,32],
  C6:[4,4,6,2],C8:[4,4,8,4],C4xC2:[8,8,8,8],C2x3:[16,16,8,168],
  A4:[10,3,4,24],D8:[19,7,7,32],SD8:[15,7,7,16],SA8:[11,9,10,16],
  DQ8:[23,17,10,48],Q16:[11,7,7,32],C4rtC4:[15,11,10,32],SL23:[15,4,7,24]
};
for(let n=1;n<=32;n++){
  const divisors=Array.from({length:n},(_,i)=>i+1).filter(x=>n%x===0);
  const phi=Array.from({length:n},(_,i)=>i+1).filter(x=>divisors.every(d=>d===1||x%d!==0)).length;
  counts['C'+n]=[divisors.length,divisors.length,n,phi];
}
// Multiply over the indicated residue ring, or parse complex monomial entries as phases.
function multiply(a,b,g){
  const d=Math.sqrt(a.length),n=g.root||4;
  const phase=v=>({'1':0,'−1':n/2,i:n/4,'−i':3*n/4,'ζ':1}[v]??Number(v.split('^')[1]));
  return a.map((_,i)=>{
    const row=Math.floor(i/d)*d,col=i%d;
    const modulus=g.modulus||({SL23:3,AGL15:5})[g.key];
    if(modulus){
      let sum=0;
      for(let j=0;j<d;j++)sum+=a[row+j]*b[col+j*d];
      return String(sum%modulus);
    }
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
  const list=a.automorphisms,autos=Array.isArray(list)?list:
    [0,Math.floor(list.length/2),list.length-200].flatMap(i=>list.slice(i,i+200));
  for(const {images} of autos)assert.equal(new Set(images).size,a.size);
  assert.equal(new Set(E.map(x=>String(a.matrix(x)))).size,a.size);
  for(const x of E){
    assert.equal(a.mul(x,a.inverse(x)),0);
    for(const y of E){
      assert.deepEqual(multiply(a.matrix(x),a.matrix(y),a),a.matrix(a.mul(x,y)),key+' '+x+' × '+y);
      for(const z of E)assert.equal(a.mul(x,a.mul(y,z)),a.mul(a.mul(x,y),z));
      for(const {images:f} of autos)assert.equal(f[a.mul(x,y)],a.mul(f[x],f[y]));
    }
  }
  assert.equal(new Set(autos.map(t=>t.images.join())).size,autos.length);
  assert.equal(autos.filter(t=>t.inner).length,a.center.index);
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
test('every cyclic group through order 32 is available',()=>{
  for(let n=1;n<=32;n++){
    const g=C.create('C'+n);
    assert.equal(g.size,n);assert.equal(g.order(g.gens[0]),n);
    assert.equal(g.center.id,'G');
  }
});

test('every group through order 31 is represented exactly once',()=>{
  const counts=[1,1,1,2,1,2,1,5,2,2,1,5,1,2,1,14,1,5,1,5,2,2,1,15,2,2,5,4,1,4,1];
  const core=[3,4,5,6].map(Algebra.dihedral).concat(Algebra.dicyclic(4),Algebra.dicyclic(6));
  for(const [index,count] of counts.entries()){
    const ids=[...core,...C.entries].filter(g=>g.size===index+1).map(g=>g.gap).sort((a,b)=>a-b);
    assert.deepEqual(ids,Array.from({length:count},(_,i)=>i+1));
  }
});

test('all four C₅ actions give the indicated group, generators and edge steps',()=>{
  for(const [k,key,a,b] of [[1,'C20',4,5],[2,'AGL15',1,5],[3,'AGL15',1,15],[4,'Dic10',2,10]]){
    const g=C.action20(k),target=C.create(key),d=D.forGroup(g);
    assert.equal(g.target,key);
    const image=g.elements.map(x=>{
      let z=0;
      for(let i=0;i<x%5;i++)z=target.mul(z,a);
      for(let j=0;j<(x/5|0);j++)z=target.mul(z,b);
      return z;
    });
    assert.equal(new Set(image).size,20);
    for(const x of g.elements)for(const y of g.elements){
      assert.equal(image[g.mul(x,y)],target.mul(image[x],image[y]));
    }
    for(const relabel of [true,false]){
      const pts=d.layout({relabel}).pts;
      for(const x of g.elements){
        const [col,row]=pts[x];
        const right=pts[g.mul(x,1)],down=pts[g.mul(x,5)];
        assert.equal(row,right[1]);
        assert.equal((right[0]-col+450)%450,90*(relabel?1:k**(x/5|0)%5));
        assert.equal((down[1]-row+360)%360,90);
        if(!relabel)assert.equal(col,down[0]);
      }
    }
  }
});

test('the two flattened cubes share their blue edges and reverse four triangles',()=>{
  const groups=['S4','A4xC2'].map(C.create);
  const layouts=groups.map(g=>D.forGroup(g).layout({}));
  const actions=groups.map((g,i)=>{
    const sites=layouts[i].sites;
    assert.equal(new Set(sites).size,24);
    assert.equal(g.order(g.mul(...g.gens)),i?6:4);
    return g.gens.map(gen=>sites.map(x=>sites.indexOf(g.mul(x,gen))));
  });
  assert.deepEqual(actions[0][1],actions[1][1]);
  assert.equal(actions[0][0].filter((x,i)=>x!==actions[1][0][i]).length,12);
  assert.deepEqual(...layouts.map(l=>l.sites.map(x=>l.pts[x])));
});

test('all class blocks tile their rectangles and all subgroup classes are outlined once',()=>{
  for(const {key} of C.entries){
    const g=C.create(key),d=D.forGroup(g),state={notation:Object.keys(g.notation)[0],mode:'elements',gens:g.gens};
    const blocks=[...d.classPartition(state).matchAll(/grid-area:(\d+)\/(\d+)\/span (\d+)\/span (\d+).*?data-box="([\d,]+)"/g)];
    const cells=new Set();
    assert.equal(blocks.length,g.elementClasses.length);
    for(const [,row,col,h,w,box] of blocks){
      assert.ok(g.elementClasses.some(c=>c.join()===box));
      assert.equal(h*w,box.split(',').length);
      for(let i=0;i<+h;i++)for(let j=0;j<+w;j++)cells.add([+row+i,+col+j].join());
    }
    assert.equal(cells.size,g.size);
    const n=g.subgroups.filter(h=>h.normal).length;
    for(const normal of [false,true])for(const subClasses of [false,true]){
      const svg=d.lattice({...state,normal,subClasses});
      assert.equal((svg.match(/class="subnode [^"]*normal"/g)||[]).length,normal?n:0,key);
      assert.equal((svg.match(/class="subnode [^"]*singleton"/g)||[]).length,subClasses&&!normal?n:0,key);
      assert.equal((svg.match(/class="class-ring /g)||[]).length,subClasses?g.subgroups.filter(h=>!h.normal&&h.id===h.rep).length:0,key);
    }
  }
});

test('each maximal cycle visits every member of its subgroup',()=>{
  for(const {key} of C.entries){
    const g=C.create(key);
    const {pts,paths}=geometry(g,(i,n,r)=>[270+r*Math.cos(2*i*Math.PI/n),196-r*Math.sin(2*i*Math.PI/n)]).cycles();
    assert.equal(paths.length,g.maximalCycles.length,key);
    for(const [i,p] of paths.entries()){
      assert.ok(g.same(p,g.maximalCycles[i].members),key+' cycle '+i);
      assert.equal(new Set(p).size,p.length,key);
    }
    assert.equal(new Set(paths.flat()).size,g.size,key);
    assert.equal(new Set(pts.map(String)).size,g.size,key);
  }
});

test('additive lattice labels and the rectangle convention for the Klein four-group',()=>{
  const klein=C.create('V4'),d=D.forGroup(klein);
  assert.deepEqual(klein.elements.map(x=>klein.word(x,'letters')),['e','h','v','hv']);
  assert.equal(klein.presentation,'V_4 ≅ C_2^2 ≅ ℤ_2^2');
  assert.equal(d.name(klein.byId.G,{notation:'coords'}),'ℤ_2^2');
  for(const {key} of C.entries){
    const a=C.create(key),draw=D.forGroup(a);
    for(const notation of Object.keys(a.notation).filter(t=>['coords','add','binary'].includes(t))){
      for(const h of a.subgroups){
        const type=draw.typeLabel(h.type,{notation});
        assert.match(type,/ℤ_/,key);
        assert.doesNotMatch(type,/C_|V_4/,key);
        if(h.normal)assert.doesNotMatch(draw.typeLabel(a.quotient(h).type,{notation}),/C_|V_4/,key);
      }
    }
  }
});

test('each cyclic factor basis gives unique coordinates and a complete graph layout',()=>{
  assert.deepEqual(C.bases(C.create('C12xC2')).map(b=>b.orders),[[12,2],[6,4],[4,3,2]]);
  assert.equal(C.bases(C.create('C30')).length,5);
  for(const {key} of C.entries){
    const a=C.create(key),draw=D.forGroup(a);
    for(const {orders,gens} of C.bases(a)){
      assert.deepEqual(gens.map(a.order),orders,key);
      assert.equal(orders.reduce((x,y)=>x*y),a.size,key);
      assert.equal(a.generated(gens).id,'G',key);
      for(const layout of ['rows','layers','factor']){
        const {pts}=draw.layout({gens,layout});
        assert.equal(new Set(pts.map(String)).size,a.size,key);
        assert.ok(pts.flat().every(Number.isFinite),key);
      }
    }
  }
});

test('all eight dicyclic groups use aligned rings, offset rings and the Chapter 2 cycles of s',()=>{
  for(const a of [Algebra.dicyclic(4),Algebra.dicyclic(6),...['Q16','Dic10','Dic12','Dic14','Q32','Q64'].map(C.create)]){
    const draw=D.forGroup(a),points=layout=>draw.layout({gens:a.gens,layout}).pts;
    const aligned=points('auto'),offset=points('offset'),cycles=points('octagon');
    const angle=([x,y])=>Math.atan2(196-y,x-270);
    const radius=([x,y])=>Math.hypot(x-270,y-196);
    for(let i=0;i<a.n;i++){
      assert.ok(Math.abs(angle(aligned[i])-angle(aligned[i+a.n]))<1e-10);
      assert.ok(Math.abs(Math.sin(angle(offset[i+a.n])-angle(offset[i]))-1)<1e-10);
      assert.equal(radius(cycles[i]),radius(cycles[a.mul(i,a.n)]));
    }
    for(const pts of [aligned,offset,cycles])assert.equal(new Set(pts.map(String)).size,a.size);
  }
});

test('the four noncyclic order-20 lattices share the same order levels',()=>{
  for(const condensed of [false,true]){
    const axes=['Dic10','AGL15','D10','C10xC2'].map(key=>geometry(C.create(key)).lattice(condensed).ys);
    for(const ys of axes)assert.deepEqual(ys,axes[0]);
  }
});

test('the Pauli presentation has a common central square and sixteen normal forms',()=>{
  const a=C.create('DQ8'),[x,y,z]=a.gens;
  const square=v=>a.mul(v,v);
  assert.deepEqual(a.gens.map(square),[0,0,0]);
  const minus=square(a.mul(x,y));
  assert.equal(a.word(minus,'pauli'),'−I');
  assert.equal(square(minus),0);
  assert.ok(a.center.members.includes(minus));
  assert.equal(square(a.mul(y,z)),minus);
  assert.equal(square(a.mul(z,x)),minus);
  // The common square permits swapping adjacent generators at the cost of one sign.
  const forms=[minus,x,y,z].reduce((xs,g)=>xs.concat(xs.map(v=>a.mul(v,g))),[0]);
  assert.equal(new Set(forms).size,16);
});

test('other product families give priority to a direct decomposition',()=>{
  for(const {key,family} of C.entries.filter(e=>e.family.endsWith('products'))){
    const a=C.create(key);
    assert.ok(a.complements.length);
    assert.equal(a.complements.some(([h,k])=>h.normal&&k.normal),family==='Other direct products',key);
  }
});

test('Chapter 2 triples, signed matrices, and the cycle palette',()=>{
  const a=C.create('Heis3'),[x,y]=a.gens;
  assert.equal(a.mul(y,x),a.mul(a.mul(x,y),9));
  assert.deepEqual(a.center.members,[0,9,18]);
  for(const v of a.elements)assert.deepEqual(a.matrix(v,true),a.matrix(v).map(e=>e==='2'?'−1':e));
  const g=C.create('SL23');
  const svg=D.forGroup(g).cycle({notation:'words',gens:g.gens,mode:'elements'});
  for(const color of ['#ff0000','#0000ff','#3cac13','#D287FF','#ff8000'])assert.ok(svg.includes(color));
});

test('the order-32 selection uses the book names, actions and SmallGroup IDs',()=>{
  const ids={Eplus:49,Eminus:50,W4:11,WV:27,C32:1,C8rt5C4:4,C16xC2:16,C8xC4:3,C8xV4:36,C4xC4xC2:21,C4xC2x3:45,C2x5:51,
    D16:18,SD16:19,SA16:17,DQ16:42,Q32:20,C8dotC4:15};
  assert.deepEqual(Object.fromEntries(C.entries.filter(e=>e.size===32).map(e=>[e.key,e.gap])),ids);
  for(const [key,k] of Object.entries({C16xC2:1,D16:15,SD16:7,SA16:9})){
    const g=C.create(key),[r,s]=g.gens;
    assert.equal(g.mul(g.mul(s,r),s),k);
  }
  const g=C.create('DQ16'),[r,s,f]=g.gens,[y,x,z]=g.alternate;
  assert.equal(g.mul(x,y),r);
  assert.equal(g.mul(z,x),s);
  assert.equal(x,f);
  assert.deepEqual(g.alternate.map(g.order),[2,2,2]);
  assert.equal(g.generated([r,s]).type,'Q_16');
  assert.equal(g.generated([r,f]).type,'D_8');
  assert.equal(g.quotient(g.derived).type,'C_2^3');
  assert.equal(g.quotient(g.generated([4])).type,'D_4 × C_2');
  const q=C.create('Q32');
  assert.equal(q.quotient(q.center).type,'D_8');
});

test('order-32 cycle graphs have room for the matrix labels',()=>{
  for(const {key} of C.entries.filter(e=>e.size===32)){
    const a=C.create(key),polar=(i,n,r)=>[r*Math.cos(2*i*Math.PI/n),r*Math.sin(2*i*Math.PI/n)];
    const {pts}=geometry(a,polar).cycles();
    const diameter=({4:56,9:62,16:76,25:92})[a.matrix(0).length];
    for(const [i,[x,y]] of pts.entries())for(const [u,v] of pts.slice(0,i))
      assert.ok(Math.hypot(x-u,y-v)>diameter,key+' '+i);
  }
});

test('Chapter 3 places each S₃ directly above its C₃ and pairs the transpositions',()=>{
  const g=C.create('S4'),{xs,ys}=geometry(g).lattice(false);
  const ofType=t=>g.subgroups.filter(k=>k.type===t).sort((a,b)=>xs[a.id]-xs[b.id]);
  const pos=k=>xs[k.id],below=(h,k)=>h.over.includes(k.id);
  const left=ofType('D_4'),right=ofType('D_3');
  const v=ofType('V_4').filter(k=>!k.normal),involutions=ofType('C_2');
  assert.deepEqual(ofType('C_3').map(pos),right.map(pos));
  for(const h of ofType('C_3'))assert.equal(xs[h.normalizer],pos(h));
  for(const [i,h] of left.entries()){
    assert.ok(below(ofType('C_4')[i],h)&&below(v[i],h));
    assert.ok(below(involutions[i],v[i]));
    assert.ok(involutions.slice(3+i*2,5+i*2).every(k=>below(k,v[i])));
  }
  assert.equal(pos(g.byId.G),pos(g.byId.e));
  assert.ok(ys.every((y,i)=>!i||y>ys[i-1]));
});

test('a shared order scale preserves all subgroups and their conjugacy classes',()=>{
  const all=[...C.entries.map(e=>C.create(e.key)),...[3,4,5,6].map(Algebra.dihedral),Algebra.dicyclic(4),Algebra.dicyclic(6)];
  for(const a of all){
    const levels=Array.from({length:a.size},(_,i)=>a.size-i).filter(m=>a.size%m===0);
    const draw=D.forGroup(a),chart={width:286,height:360,levels};
    const svg=draw.lattice({gens:a.gens,notation:'words',mode:'elements',chart,types:true,compare:true,subClasses:true});
    assert.doesNotMatch(svg,/NaN|undefined|Infinity/,a.key);
    const nodes=[...svg.matchAll(/data-do="trace-(\d+)" class="subnode [^"]*" transform="translate\(([^,]+),([^)]+)\)"/g)];
    assert.equal(nodes.length,a.subgroups.length,a.key);
    const x={};
    for(const [i,[,order,col,y]] of nodes.entries()){
      x[a.subgroups[i].id]=+col;
      assert.equal(+y,levels.length===1?180:31+levels.indexOf(+order)*298/(levels.length-1),a.key);
    }
    for(const h of a.subgroups.filter(k=>k.rep===k.id&&!k.normal)){
      const cols=h.conjugates.map(id=>x[id]);
      const inside=a.subgroups.filter(k=>k.index===h.index&&x[k.id]>=Math.min(...cols)&&x[k.id]<=Math.max(...cols));
      assert.equal(inside.length,h.conjugates.length,a.key+' '+h.id);
    }
  }
});

test('Dic12 places the D6 quotient over its center with vertical rotation and reflection chains',()=>{
  const a=C.create('Dic12'),p=geometry(a).lattice(false);
  const x=(...gens)=>p.xs[a.generated(gens).id];
  assert.equal(a.quotient(a.center).type,'D_6');
  assert.equal(x(1),x(2));
  assert.equal(x(2),x(4));
  assert.equal(x(3),x(6));
  for(let i=0;i<3;i++)assert.equal(x(3,12+i),x([15,13,17][i]));
  assert.ok(p.width<1250);
  assert.ok(x(3,13)-x(3,12)>=140);
});

test('prime and prime-square cyclic lattices give each inclusion a longer vertical step',()=>{
  for(const n of [2,3,4,5,7,9,11,13,17,19,23,25,29,31]){
    const {xs,ys}=geometry(C.create('C'+n)).lattice(false);
    assert.equal(new Set(Object.values(xs)).size,1);
    assert.ok(ys.slice(1).every((y,i)=>y-ys[i]===165));
  }
  const g=geometry(C.create('C2x4'));
  assert.ok(g.lattice(false,true).height>2500);
});

test('Chapter 4 centers the three maximal subgroups and involutions around the Klein four group',()=>{
  const a=C.create('C4rtC4'),{xs,width}=geometry(a).lattice(false);
  const sites=n=>a.subgroups.filter(h=>h.members.length===n).map(h=>xs[h.id]).sort((x,y)=>x-y);
  const [left,middle,right]=sites(8);
  assert.equal(left+right,width);
  assert.deepEqual(sites(2),sites(8));
  for(const id of ['G','center','e'])assert.equal(xs[id],middle);
  const unit=(right-middle)/1.5;
  const expected=[-3,-2,-4/3,-2/3,0,1.5,3];
  sites(4).forEach((x,i)=>assert.ok(Math.abs(x-middle-unit*expected[i])<1e-6));
});

test('C₄² and C₄ ⋊ C₄ place corresponding generators at the same sites',()=>{
  const direct=latticeSites('C4xC4'),semi=latticeSites('C4rtC4');
  for(const h of direct.a.subgroups){
    const partner=semi.a.byId[h.id==='h10'?'center':h.id];
    assert.deepEqual(direct.site(h),semi.site(partner),h.id);
  }
  assert.equal(direct.a.byId.h13.over.length,3);
  assert.equal(semi.a.byId.h13.over.length,1);
});

test('Q₁₆ above its center is a scaled D₄ lattice with a vertical stem',()=>{
  const {a,displacement}=latticeSites('Q16'),d=Algebra.dihedral(4);
  const columns=D.forGroup(d).lattice({index:true,order:true},null,true);
  const step=displacement(a.byId.G,a.byId.rot)[1];
  for(const h of a.subgroups.filter(k=>k.id!=='e')){
    const image=d.generated(h.gens.map(x=>x%4+(x>=8?4:0)));
    const [dx,dy]=displacement(a.byId.G,h);
    assert.equal(dx/step,(columns[image.id]-columns.G)/99);
    assert.equal(dy/step,Math.log2(image.index));
  }
  assert.deepEqual(displacement(a.center,a.byId.e),[0,step]);
});

test('matching product lattices keep the end covers and reflection pairs vertical',()=>{
  for(const key of ['C6xC2','C10xC2','C12xC2','C14xC2']){
    const a=C.create(key),{xs}=geometry(a).lattice(false);
    assert.ok(a.subgroups.some(h=>h.index===2&&xs[h.id]===xs.G),key);
    assert.ok(a.subgroups.some(h=>h.members.length===2&&xs[h.id]===xs.e),key);
  }
  for(const key of ['D10','D14']){
    const a=C.create(key),{xs}=geometry(a).lattice(false);
    for(const v of a.subgroups.filter(h=>h.members.length===4)){
      assert.ok(a.subgroups.some(h=>h.members.length===2&&h.over.includes(v.id)&&xs[h.id]===xs[v.id]));
    }
  }
});

test('the order-32 lattices follow Exercise 3.66 and retain the aligned columns option',()=>{
  for(const key of ['C16xC2','SA16']){
    const a=C.create(key),draw=geometry(a);
    const {xs}=draw.lattice(false);
    const step=xs.rot-xs.G;
    assert.ok(step>0);
    const x=(...gens)=>(xs[a.generated(gens).id]-xs.G)/step;
    assert.deepEqual([x(2,16),x(17),x(1)],[-1,0,1]);
    assert.deepEqual([x(4,16),x(18),x(2)],[-2,-1,0]);
    assert.deepEqual([x(8,16),x(20),x(4)],[-3,-2,-1]);
    assert.deepEqual([x(16),x(24),x(8)],[-4,-3,-2]);
    assert.equal(x(0),-3);
    const cols=draw.lattice(false,false,a.subgroups,'columns').xs;
    assert.equal(cols.G,cols.e);
    for(const i of [2,4,8])assert.equal(cols.rot,cols[a.generated([i]).id]);
    assert.equal(new Set(Object.values(cols)).size,3);
  }
});

test('subgroup diagrams collapse conjugates in lattice order with the same vertical levels',()=>{
  const groups=[...[3,4,5,6].map(n=>Algebra.dihedral(n)),Algebra.dicyclic(4),Algebra.dicyclic(6)];
  for(const a of [...groups,...C.entries.map(e=>C.create(e.key))]){
    const d=D.forGroup(a);
    for(const latticeLayout of [undefined,...geometry.latticeLayouts(a.key).slice(1)]){
      function positions(diagram){
        const svg=d.lattice({gens:a.gens,mode:'elements',notation:a.defaultNotation,index:true,order:true,latticeLayout,diagram});
        return Object.fromEntries([...svg.matchAll(/data-sub="(\w+)"[^>]+translate\(([^,]+),([^)]+)\)/g)]
          .map(([,id,x,y])=>[id,[+x,+y]]));
      }
      const lattice=positions(false),diagram=positions(true);
      const classes=a.subgroups.filter(h=>h.id===h.rep);
      assert.equal(Object.keys(diagram).length,classes.length,a.key);
      const midpoint=h=>{
        const sites=h.conjugates.map(id=>lattice[id][0]);
        return (Math.min(...sites)+Math.max(...sites))/2;
      };
      const level=(map,id)=>a.size===1?0:(map[id][1]-map.G[1])/(map.e[1]-map.G[1]||1);
      for(const h of classes){
        const [x]=diagram[h.id];
        if(a.key==='A5'){
          const expected={60:0,12:2,10:2.75,6:3.5,5:4,4:4.6,3:5.1,2:5.7,1:7};
          assert.ok(Math.abs(level(diagram,h.id)*7-expected[h.members.length])<1e-6);
        }else assert.ok(Math.abs(level(lattice,h.id)-level(diagram,h.id))<1e-6,a.key);
        if(a.key==='A4xC3'){
          // The exam diagram compresses the three bands of four C3s.
          const exam={G:700,h1:546,h3:700,h4:854,h2:1035,h5:350,h9:1155,
            h12:700,rot:230,h18:350,h22:470,center:590,h26:875,e:700};
          assert.equal(x,exam[h.id]);
        }else if(a.key==='C16rt5C4'&&['h12','h15'].includes(h.id)){
          // The class and the normal subgroup have the same midpoint.
          assert.ok(diagram.h15[0]<midpoint(h)&&midpoint(h)<diagram.h12[0]);
          assert.ok(Math.abs((diagram.h15[0]+diagram.h12[0])/2-midpoint(h))<1e-6);
        }else if(!['S4xC2','D10','D14','A5','2I','S5','A5xC2'].includes(a.key))assert.ok(Math.abs(x-midpoint(h))<1e-6,a.key+' '+h.id);
        for(const k of classes)if(h.members.length===k.members.length&&midpoint(k)<midpoint(h)){
          assert.ok(diagram[k.id][0]<x,a.key+' '+k.id+' before '+h.id);
        }
      }
    }
  }
});

test('focusing the full cube diagram retains readable labels for every selected subgroup',()=>{
  const a=C.create('S4xC2'),d=D.forGroup(a);
  const state={gens:a.gens,mode:'elements',notation:a.defaultNotation,index:true,order:true,diagram:true,focus:true};
  for(const h of a.subgroups){
    const svg=d.lattice(state,h);
    assert.ok(svg.includes('data-sub="'+h.id+'"'),h.id);
    assert.doesNotMatch(svg,/NaN|Infinity/);
    for(const [,font] of svg.matchAll(/class="math" font-size="([^"]+)"/g))assert.ok(+font>10,h.id);
  }
});

test('the revised lattices leave labels clear of unrelated covers',()=>{
  for(const key of ['AGL18','2O','C5rtC8','C7rtC9','C8xC4','C8rt5C4','Dic6xC2','S4','A4','AGL15','C4xC2','C6xC2','C8xC2','C10xC2','C14xC2','SA8','Dic6','Dic10','Dic12','Dic14',
    'C12','C24','C30','C6xC3','C12xC2','C4rtC4','C4xV4','D4xC2','Q8xC2','C3rtC8','Q8xC3','SL23',
    'D7','D8','SD8','C7rtC3','D10','D11','D13','D14','D9','DQ8','D3xC3','D3xC4','D4xC3','D5xC3','D3xC5',
    'C9xC3','C9rtC3','SA16','C16xC2','D16','SD16']){
    const a=key==='Dic6'?Algebra.dicyclic(6):C.create(key),d=D.forGroup(a);
    for(const latticeLayout of [undefined,...geometry.latticeLayouts(key).slice(1)]){
      const svg=d.lattice({gens:a.gens,mode:'elements',notation:a.defaultNotation,index:true,order:true,latticeLayout});
      checkClearance(a,svg,key);
    }
  }
  function checkClearance(a,svg,key){
    const nodes=[...svg.matchAll(/data-sub="(\w+)"[^>]+translate\(([^,]+),([^)]+)\)[\s\S]*?<ellipse rx="([^"]+)" ry="([^"]+)"/g)];
    assert.equal(nodes.length,a.subgroups.length);
    const edges=[...svg.matchAll(/<line x1="([^"]+)" y1="([^"]+)" x2="([^"]+)" y2="([^"]+)"[^>]+data-bottom="(\w+)" data-top="(\w+)"/g)];
    assert.equal(edges.length,a.subgroups.reduce((sum,h)=>sum+h.over.length,0));
    for(const [,id,x,y,w,h] of nodes)for(const [,p,q,u,v,from,to] of edges){
      if(id===from||id===to)continue;
      // Normalize the label ellipse to the unit circle.
      const dx=(u-p)/w,dy=(v-q)/h,r=(x-p)/w,t=(y-q)/h;
      const f=Math.min(1,Math.max(0,(r*dx+t*dy)/(dx*dx+dy*dy)));
      assert.ok(Math.hypot(r-f*dx,t-f*dy)>.98,key+' '+id+' on '+from+'–'+to);
    }
  }
});

test('the three cube mirrors give the six faces and eight vertices',()=>{
  const g=C.create('S4xC2'),[s,t,u]=g.gens;
  assert.deepEqual(g.gens.map(x=>g.word(x,'axes')),['(−x,y,z)','(y,x,z)','(x,z,y)']);
  assert.equal(g.generated([s,t]).index,6);
  assert.equal(g.generated([t,u]).index,8);
  assert.equal(g.quotient(g.center).type,'S_4');
  assert.equal(g.subgroups.filter(h=>h.rep===h.id).length,33);
  assert.equal(g.generated([4,13]).type,'S_4');
  for(const view of [geometry(g).cayley({layout:'auto',gens:g.gens}),geometry(g).cycles()]){
    const {pts}=view;
    for(const [i,[x,y]] of pts.entries())for(const [a,b] of pts.slice(0,i))
      assert(Math.hypot(x-a,y-b)>56);
  }
});

test('cube mirror projections and the truncated cube prism',()=>{
  const cube=C.create('S4xC2');
  for(const side of ['left','right']){
    const a=cube.withAction(side),d=D.forGroup(a),gens=a.gens;
    const edges=a.elements.flatMap(x=>gens.map(g=>[x,a.step(x,g)]).filter(([x,y])=>x<y));
    assert.equal(edges.length,72);
    for(const layout of ['auto','hexFace','squareFace']){
      const {pts}=d.layout({layout,gens});
      const turn=(i,j,k)=>{
        const [x,y]=pts[i],[u,v]=pts[j],[p,q]=pts[k];
        return (u-x)*(q-y)-(v-y)*(p-x);
      };
      for(const [x,y] of edges)for(const [u,v] of edges)
        assert.ok(turn(x,y,u)*turn(x,y,v)>=0||turn(u,v,x)*turn(u,v,y)>=0,layout);
    }
    const {pts,depth}=d.layout({layout:'solid',gens});
    for(const [x,y] of edges){
      const distance=Math.hypot(pts[x][0]-pts[y][0],pts[x][1]-pts[y][1],96*(depth[x]-depth[y]));
      assert.ok(Math.abs(distance-192)<1e-7);
    }
    const prism=d.layout({layout:'prism',gens:a.alternate}).pts;
    assert.equal(new Set(prism.map(p=>p.join())).size,48);
    for(let x=0;x<24;x++){
      const y=a.step(x,24);
      assert.equal(y,x+24);
      assert.ok(Math.hypot(prism[y][0]-prism[x][0]-78,prism[y][1]-prism[x][1]-36)<1e-7);
    }
  }
});

test('binary octahedral cover and maximal cycles',()=>{
  const g=C.create('2O'),[a,b]=g.gens;
  const power=(x,n)=>Array(n).fill(x).reduce(g.mul,0);
  const z=power(a,4);
  assert.notEqual(z,0);
  assert.equal(power(b,3),z);
  assert.equal(power(g.mul(a,b),2),z);
  assert.deepEqual(g.center.members,[0,z]);
  assert.equal(g.quotient(g.center).type,'S_4');
  assert.equal(g.derived.type,'SL_2(ℤ_3)');
  assert.deepEqual(g.maximalCycles.map(h=>h.members.length),[8,8,8,6,6,6,6,4,4,4,4,4,4]);
  for(const h of g.maximalCycles)assert.ok(h.members.includes(z));
});

test('A5 has a planar soccer ball with 12 pentagons and 20 alternating hexagons',()=>{
  for(const side of ['left','right']){
    const a=C.create('A5').withAction(side),[r,b]=a.gens;
    const pts=D.forGroup(a).layout({layout:'auto',gens:a.gens}).pts;
    assert.equal(a.order(r),5);
    assert.equal(a.order(b),2);
    assert.equal(a.order(a.mul(r,b)),3);
    assert.equal(a.derived.id,'G');
    assert.equal(a.maximalCycles.length,31);
    assert.equal(a.subgroups.filter(h=>h.id===h.rep).length,9);
    const edges=a.elements.flatMap(x=>a.gens.filter(g=>g===r||x<a.step(x,g)).map(g=>[x,a.step(x,g)]));
    assert.equal(edges.length,90);
    const cross=([x,y],[u,v],[p,q])=>(u-x)*(q-y)-(v-y)*(p-x);
    for(const [i,j] of edges)for(const [k,l] of edges){
      if([i,j].includes(k)||[i,j].includes(l))continue;
      const [p,q,u,v]=[i,j,k,l].map(x=>pts[x]);
      assert.ok(cross(p,q,u)*cross(p,q,v)>=0||cross(u,v,p)*cross(u,v,q)>=0);
    }
  }
});

test('the three order-48 groups have central quotient S4 and distinct involution counts',()=>{
  for(const [key,count] of [['2O',1],['GL23',13],['S4xC2',19]]){
    const a=C.create(key);
    assert.equal(a.center.members.length,2);
    assert.equal(a.quotient(a.center).type,'S_4');
    assert.equal(a.elements.filter(x=>a.order(x)===2).length,count);
  }
  const g=C.create('GL23');
  assert.equal(g.derived.type,'SL_2(ℤ_3)');
  assert.deepEqual(g.derived.members,g.elements.filter(x=>{
    const [a,b,c,d]=g.matrix(x);
    return (a*d-b*c+6)%3===1;
  }));
});

test('the two new semidirect products realize their advertised actions and kernels',()=>{
  const g=C.create('C7rtC6'),[r,s]=g.gens;
  assert.equal(g.conjugate(s,r),g.mul(r,g.mul(r,r)));
  assert.equal(g.quotient(g.generated([r])).type,'C_6');
  const a=C.create('Q8rtC9'),[i,t]=a.gens,j=a.conjugate(t,i);
  assert.equal(a.conjugate(t,j),a.mul(i,j));
  assert.equal(a.generated([i,j]).type,'Q_8');
  assert.equal(a.center.type,'C_6');
  assert.equal(a.quotient(a.center).type,'A_4');
  assert.equal(a.quotient(a.generated([a.mul(t,a.mul(t,t))])).type,'SL_2(ℤ_3)');
  for(const group of [a,g,C.create('GL23')]){
    const polar=(i,n,r)=>[270+r*Math.cos(2*i*Math.PI/n),196-r*Math.sin(2*i*Math.PI/n)];
    const {paths,pts}=geometry(group,polar).cycles();
    assert.equal(new Set(pts.map(String)).size,group.size);
    for(const path of paths)for(const [k,x] of path.entries()){
      assert.equal(group.mul(x,path[1]),path[(k+1)%path.length]);
    }
  }
});

test('A4 thumbnails leave more space for arrows while the explorer retains full nodes',()=>{
  const a=C.create('A4'),d=D.forGroup(a);
  function dimensions(options){
    const svg=d.cayley({gens:a.gens,layout:'auto',notation:'perm',...options});
    return [+svg.match(/<circle r="([^"]+)" class="disc"/)[1],+svg.match(/rotate\([^)]+\) scale\(([^)]+)\) translate/)[1]];
  }
  const [radius,length]=dimensions({});
  for(const preview of [{thumbnail:true},{bare:true,previewHeadSize:29}]){
    const [r,l]=dimensions(preview);
    assert.ok(r<radius&&l>length);
  }
});

test('Chapter 6 composition factors and the central involution of 2I',()=>{
  const g=C.create('2I'),[a,b]=g.gens,z=g.center.gens[0];
  assert.deepEqual(g.center.members,[0,z]);
  for(const notation of ['words','reverse']){
    let x=0;
    for(let i=0;i<10;i++,x=g.mul(x,a)){
      assert.equal(g.word(x,notation),i===0?'1':i===1?'a':'a^'+i);
    }
    assert.equal(x,0);
  }
  assert.equal(g.mul(g.mul(a,b),g.mul(a,b)),z);
  assert.equal(g.mul(g.mul(b,b),b),z);
  assert.equal(Array(5).fill(a).reduce(g.mul),z);
  assert.equal(g.maximalCycles.length,31);
  assert.ok(g.maximalCycles.every(h=>h.members.includes(z)));
  assert.equal(g.subgroups.filter(h=>h.members.includes(z)).length,59);
  assert.equal(g.quotient(g.center).type,'A_5');
  for(const key of ['A5xC2','S5']){
    const a=C.create(key);
    assert.equal(a.derived.type,'A_5');
    assert.equal(a.quotient(a.derived).type,'C_2');
    if(key==='A5xC2')assert.equal(a.quotient(a.center).type,'A_5');
    else assert.equal(a.center.members.length,1);
  }
});

test('C7 ⋊ C6 uses the moderate curves and inward blue inverse generator',()=>{
  const base=C.create('C7rtC6'),[r,s]=base.gens;
  assert.deepEqual(base.graphGens,[r,base.inverse(s)]);
  for(const side of ['right','left']){
    const a=base.withAction(side),d=D.forGroup(a);
    const state={gens:a.graphGens,mode:'elements',layout:'auto',notation:a.defaultNotation};
    const {pts,affineRings}=d.layout(state);
    const svg=d.cayley(state);
    assert.deepEqual([0,35,28,21,14,7].map(x=>affineRings[x]),[0,-248,-284,0,60,50]);
    const links=[...svg.matchAll(/data-from="(\d+)" data-to="(\d+)" data-gen="(\d+)"[^>]*><path d="([^"]+)"[^>]*stroke="([^"]+)"/g)];
    assert.equal(links.length,84);
    let returns=0,circles=0;
    for(const [,x,y,g,path,color] of links){
      assert.equal(a.step(+x,+g),+y);
      const [u,v]=pts[x], [X,Y]=pts[y];
      if(+g===r){
        assert.equal(color,'#ff0000');
        if(path.includes('A'))circles++;
        const level=Math.round((526-Math.hypot(u-270,v-196))/84);
        const angle=Math.atan2(196-Y,X-270)-Math.atan2(196-v,u-270);
        assert.equal(Math.round(Math.atan2(Math.sin(angle),Math.cos(angle))*7/(2*Math.PI)),
          (side==='right'?1:-1)*[1,-2,-3,-1,2,3][level]);
      }else{
        assert.equal(color,'#0000ff');
        if(Math.hypot(X-u,Y-v)>400)returns++;
        else{
          const [p,q]=path.split(' Q')[1].split(' ')[0].split(',').map(Number);
          assert.ok(Math.abs((p-u)*(Y-v)-(q-v)*(X-u))<1e-7);
        }
      }
    }
    assert.equal(returns,7);
    assert.equal(circles,14);
  }
});

test('Projecting Q8 ⋊ C9 by ±1 preserves the surviving lattice sites in V4 ⋊ C9',()=>{
  const g=C.create('Q8rtC9'),q=C.create('V4rtC9');
  const project=x=>4*Math.floor(x/8)+[0,1,0,1,2,3,2,3][x%8];
  assert.deepEqual(g.elements.filter(x=>!project(x)),[0,2]);
  for(const x of g.elements)for(const y of g.elements)
    assert.equal(project(g.mul(x,y)),q.mul(project(x),project(y)));
  assert.equal(q.quotient(q.center).type,'A_4');
  const sites=a=>{
    const {xs,ys}=geometry(a).lattice(false);
    const sizes=[...new Set(a.subgroups.map(h=>h.members.length))];
    return h=>[xs[h.id]-xs.G,ys[sizes.indexOf(h.members.length)]-ys[0]];
  };
  const before=sites(g),after=sites(q);
  const surviving=g.subgroups.filter(h=>h.members.includes(2));
  assert.equal(surviving.length,q.subgroups.length);
  for(const h of surviving){
    const image=q.generated(h.gens.map(project));
    before(h).forEach((v,i)=>assert.ok(Math.abs(v-after(image)[i])<1e-6,h.id));
  }
});

test('Q8 ⋊ C9 follows the Isomorphism Theorems lattice and colors the nine-cycles red',()=>{
  const group=C.create('Q8rtC9'),{xs,ys}=geometry(group).lattice(false);
  const sites=[-1.75,-3.5,.7,1.4,2.1,2.8,-2.45,-1.75,-1.05,3.15,2.45,3.85,4.55,-5.25,0,-4.2,-3.5,-2.8,1.75,-1.75,0];
  const scale=(xs.h18-xs.center)/(1.75*1.1);
  group.subgroups.forEach((h,i)=>assert.ok(Math.abs(xs[h.id]-xs.center-sites[i]*1.1*scale)<1e-6,h.id));
  [8.8,6.5,5.8,5,4.3,4,3.5,2.5,2,1,-.5].forEach((y,i)=>assert.ok(Math.abs(ys[i]-ys[0]-(8.8-y)*scale)<1e-6));
  for(const side of ['left','right']){
    const a=group.withAction(side),d=D.forGroup(a);
    const svg=d.cayley({gens:a.gens,layout:'auto',mode:'elements',notation:'quat'});
    assert.equal((svg.match(/data-gen="8"[^>]*><path d="[^"]+ A[^"]+"[^>]*stroke="#ff0000"/g)||[]).length,72);
    assert.equal((svg.match(/data-gen="1"[^>]*><path [^>]*stroke="#0000ff"/g)||[]).length,72);
  }
});

test('C₃ follows the rim and the Chapter 2 binary tetrahedral picture defaults to R and S',()=>{
  for(const side of ['left','right']){
    const a=C.create('C3').withAction(side),b=C.create('SL23').withAction(side);
    const state={layout:'auto',mode:'elements',gens:a.gens,notation:a.defaultNotation};
    const svg=D.forGroup(a).cayley(state);
    assert.equal((svg.match(/ A[^"]+"[^>]*stroke="#ff0000"/g)||[]).length,3);
    const [R,S]=b.graphGens;
    assert.deepEqual([R,S,b.mul(R,S)].map(b.order),[6,4,3]);
    const d=D.forGroup(b),{pts}=d.layout({...state,gens:b.graphGens});
    const site=([x,y])=>10*Math.round(Math.hypot(x-270,y-196)/79)+
      (Math.round(3*Math.atan2(196-y,x-270)/Math.PI)+6)%6;
    const steps=g=>Object.fromEntries(b.elements.map(x=>[site(pts[x]),site(pts[b.step(x,g)])]));
    // Radius and angle in sixths of a turn, from Chapter 2.
    for(const [g,cycles] of [
      [R,[[10,13,12,15,14,11],[30,35,25,40,45,20],[32,31,21,42,41,22],[34,33,23,44,43,24]]],
      [S,[[20,10,25,15],[21,11,22,12],[23,13,24,14],[40,31,30,41],[42,33,32,43],[44,35,34,45]]]
    ]){
      const next=steps(g);
      for(const cycle of cycles)cycle.forEach((x,i)=>assert.equal(next[x],cycle[(i+1)%cycle.length]));
    }
  }
});

function latticeSites(key){
  const a=C.create(key),{xs,ys}=geometry(a).lattice(false);
  const orders=[...new Set(a.subgroups.map(h=>h.members.length))];
  assert.ok(ys.every((y,i)=>!i||y>ys[i-1]),key);
  const site=h=>[xs[h.id],ys[orders.indexOf(h.members.length)]];
  const displacement=(h,k)=>site(k).map((v,i)=>Math.round((v-site(h)[i])*1e6)/1e6);
  return {a,site,displacement};
}

test('cyclic staircases are congruent up to rotation, and C₃₀ has three parallel edge families',()=>{
  for(const n of [12,18,20,24,28,30]){
    const {a,displacement}=latticeSites('C'+n),vectors=new Map();
    for(const h of a.subgroups)for(const id of h.over){
      const k=a.byId[id],p=k.members.length/h.members.length,v=displacement(k,h);
      if(vectors.has(p))assert.deepEqual(v,vectors.get(p));
      vectors.set(p,v);
    }
    if(n===30){
      assert.equal(vectors.size,3);
      assert.equal(vectors.get(5)[0],0);
    }else{
      const p=n===18?3:2,q=n===24?3:n/(p*p);
      const v=vectors.get(p),w=vectors.get(q),unit=n===24?155:136;
      assert.ok(Math.abs(Math.hypot(...v)/unit-Math.hypot(7/6,1))<1e-6);
      assert.ok(Math.abs(Math.hypot(...w)/unit-Math.hypot(7/6,1.4))<1e-6);
      assert.ok(Math.abs((v[0]*w[0]+v[1]*w[1])/unit**2-(1.4-49/36))<1e-6);
    }
  }
});

test('matching product intervals differ by a single translation for every subgroup',()=>{
  for(const [key,p] of [['C12xC2',3],['Q8xC3',3],['C14xC2',7]]){
    const {a,displacement}=latticeSites(key);
    const kernel=a.subgroups.find(h=>h.members.length===p);
    const shift=displacement(a.byId.e,kernel);
    for(const h of a.subgroups.filter(h=>h.members.length%p!==0)){
      const lift=a.generated([...h.gens,...kernel.gens]);
      assert.deepEqual(displacement(h,lift),shift,key+' '+h.id);
    }
  }
});

test('the two bottom parallelograms in C₃ ⋊ C₈ match and the C₇ ⋊ C₆ complements follow slide 40',()=>{
  const {a,displacement}=latticeSites('C3rtC8');
  const order=n=>a.subgroups.find(h=>h.members.length===n);
  for(const [m,n] of [[6,3],[4,2],[2,1]])assert.deepEqual(displacement(order(m),order(n)),displacement(order(12),order(6)));
  const {a:b,site}=latticeSites('C7rtC6');
  const column=h=>site(h)[0];
  const ofOrder=n=>b.subgroups.filter(h=>h.members.length===n);
  assert.equal(column(b.byId.G),column(ofOrder(14)[0]));
  assert.equal(column(ofOrder(21)[0]),column(ofOrder(7)[0]));
  for(const h of ofOrder(6)){
    const child=n=>ofOrder(n).find(k=>k.over.includes(h.id));
    assert.equal(column(h),column(child(2)));
    assert.ok(column(child(3))<column(h));
  }
});

test('all p-group lattices and subgroup diagrams have equally spaced ranks',()=>{
  for(const {key,size} of C.entries){
    if(size<2)continue;
    let p=2;
    while(size%p)p++;
    let m=size;
    while(m%p===0)m/=p;
    if(m!==1)continue;
    const a=C.create(key),g=geometry(a);
    for(const diagram of [false,true])for(const zoom of [false,true]){
      const {ys}=g.lattice(diagram,false,a.subgroups,undefined,zoom);
      assert.equal(ys.length,Math.round(Math.log(size)/Math.log(p))+1,key);
      ys.slice(1).forEach((y,i)=>assert.ok(Math.abs(y-ys[i]-(ys[1]-ys[0]))<1e-6,key));
    }
  }
});

test('Chapter 6, SmallGroup(32,15): every lift of a generator of C₄ has order eight',()=>{
  const g=C.create('C8dotC4'),[b,a]=g.gens,k=g.generated([b]),q=g.quotient(k);
  assert.equal(q.type,'C_4');
  assert.equal(g.mul(a,b),g.mul(g.inverse(b),a));
  const fourth=x=>g.mul(g.mul(x,x),g.mul(x,x));
  for(const x of g.elements)if(q.of[x]===q.of[a]||q.of[x]===q.of[g.inverse(a)]){
    assert.equal(fourth(x),fourth(b));
    assert.equal(g.order(x),8);
  }
  assert.equal(g.quotient(g.generated([fourth(b)])).type,'C_4 ⋊ C_4');
  assert.equal(g.quotient(g.center).type,'D_4');
  assert.equal(g.decompositions().length,0);
});

test('cyclic products share lattice sites and covers for each order',()=>{
  for(const family of [['C8xC4','C8rt5C4'],['C16xC4','C16rt5C4','C16rt9C4'],['C9xC9','C9rt4C9']]){
    for(const layout of [undefined,...geometry.latticeLayouts(family[0]).slice(1)]){
      let reference;
      for(const key of family){
        const g=C.create(key),[a,b]=g.gens;
        const k=Number(key.match(/rt(\d+)C/)?.[1]||1);
        assert.equal(g.conjugate(b,a),k);
        const {xs,ys,width}=geometry(g).lattice(false,false,g.subgroups,layout);
        const dual=g.size===64||layout==='halfturn';
        const site=(h,flip=false)=>[flip&&dual?g.size/h.members.length:h.members.length,
          Math.round(100*(flip?width-xs[h.id]:xs[h.id]))].join('/');
        const reflected=g.subgroups.flatMap(h=>h.over.map(id=>{
          const pair=[site(h,true),site(g.byId[id],true)];
          return (dual?pair.reverse():pair).join('>');
        })).sort();
        if(g.size===81){
          const row=n=>g.subgroups.filter(h=>h.members.length===n).map(h=>xs[h.id]).sort((x,y)=>x-y);
          const nine=row(9),step=nine[1]-nine[0];
          assert.equal(nine.length,13);
          assert.deepEqual(nine,nine.map((_,i)=>nine[0]+step*i));
          for(const n of [3,27])assert.deepEqual(row(n),[1.5,4.5,7.5,10.5].map(i=>nine[0]+i*step));
        }
        const edges=g.subgroups.flatMap(h=>h.over.map(id=>site(h)+'>'+site(g.byId[id]))).sort();
        assert.deepEqual(reflected,edges,key);
        reference??={edges,ys};
        assert.deepEqual({edges,ys},reference,key);
        if(layout)continue;
        const {pts}=geometry(g).cycles();
        for(const x of g.elements)for(const y of g.elements.slice(0,x)){
          assert.ok(Math.hypot(pts[x][0]-pts[y][0],pts[x][1]-pts[y][1])>62,key);
        }
      }
    }
  }
});

test('the inversion family repeats the D3 quotient and translates the two chains together',()=>{
  for(const key of ['C3rtC8','C3rtC16','C3rtC32']){
    const {a,site,displacement}=latticeSites(key);
    const h=n=>a.subgroups.find(k=>k.members.length===n);
    const z=a.size/6;
    const unit=displacement(a.byId.G,h(3*z))[1]/1.5;
    const quotient=a.subgroups.filter(k=>a.contains(k.members,a.center.members));
    assert.equal(quotient.length,6);
    const coords=quotient.map(k=>site(k).map((v,i)=>Math.round(1e4*(v-site(a.byId.G)[i])/unit)/1e4));
    assert.deepEqual(coords.sort(),[[0,0],[-1.5,1.5],[.5,2.5714],[1.75,2.5714],[3,2.5714],[0,4.5]].sort());
    for(let n=z;n>=2;n/=2){
      assert.deepEqual(displacement(h(n),h(n/2)),displacement(h(z),h(z/2)));
      assert.deepEqual(displacement(h(3*n),h(3*n/2)),displacement(h(n),h(n/2)));
    }
  }
});

test('A5 presentation drawings use all 60 permutations under either action',()=>{
  for(const side of ['left','right']){
    const a=C.create('A5').withAction(side),d=D.forGroup(a);
    const [x,y]=a.graphGens;
    assert.deepEqual([x,y,a.mul(x,y)].map(g=>a.order(g)),[2,3,5]);
    for(const [layout,gens,count] of [['auto',a.graphGens,90],['soccer',a.gens,90],
        ['decagons',[2,21,53],90],['pentagons',[1,4],120],['triangles',[4,2],90]]){
      assert.equal(a.generated(gens).id,'G');
      const state={layout,gens,mode:'elements',notation:'perm'};
      const {pts}=d.layout(state);
      assert.equal(new Set(pts.map(String)).size,60);
      const svg=d.cayley(state);
      assert.doesNotMatch(svg,/undefined|NaN/);
      assert.equal((svg.match(/data-from="/g)||[]).length,count,layout);
    }
  }
});

test('the order-32 wreath products share all 48 undirected edges in either convention',()=>{
  for(const side of ['right','left']){
    const edges=key=>{
      const a=C.create(key).withAction(side);
      const {pts}=D.forGroup(a).layout({gens:a.gens,notation:a.defaultNotation,layout:'auto'});
      return [...new Set(a.elements.flatMap(x=>a.gens.map(g=>
        [pts[x],pts[a.step(x,g)]].map(String).sort().join(':'))))].sort();
    };
    assert.equal(edges('W4').length,48);
    assert.deepEqual(edges('W4'),edges('WV'));
  }
});

test('dense product lattices use readable labels and spread shorter wreath ranks',()=>{
  for(const key of ['S4xC2','WV','Eplus','Eminus','C4xC2x3']){
    const a=C.create(key),d=D.forGroup(a);
    for(const types of [false,true]){
      const svg=d.lattice({gens:a.gens,mode:'elements',notation:a.defaultNotation,types,compare:true});
      const width=+svg.match(/viewBox="0 0 ([^ ]+)/)[1];
      const sizes=[...svg.matchAll(/class="math" font-size="([^"]+)"/g)].map(m=>+m[1]);
      assert.ok(sizes.length>=a.subgroups.length);
      assert.ok(sizes.every(n=>n>0)&&sizes.sort((a,b)=>a-b)[sizes.length>>1]>=width*.009,key);
      if(key==='WV'){
        const row=[...svg.matchAll(/data-do="trace-16"[^>]+translate\(([^,]+),/g)].map(m=>+m[1]);
        assert.ok(Math.max(...row)-Math.min(...row)>width*.30);
      }
    }
  }
});
