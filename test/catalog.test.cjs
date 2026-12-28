const test=require('node:test');
const assert=require('node:assert/strict');
global.Algebra=require('../algebra');
const C=require('../groups'),D=require('../diagrams');

test('D6 splits four ways, distinguishing two actions on the same factor types',()=>{
  const a=Algebra.dihedral(6);
  const rows=a.decompositions();
  assert.deepEqual(rows.map(([n,h])=>n.type+(h.normal?' × ':' ⋊ ')+h.type).sort(),
    ['D_3 × C_2','D_3 ⋊ C_2','C_6 ⋊ C_2','C_3 ⋊ V_4'].sort());
  assert.equal(C.create('V4').decompositions().length,1);
  assert.equal(C.create('DQ16').decompositions().filter(([n,k])=>n.type==='Q_16'&&k.type==='C_2').length,2);
  assert.equal(Algebra.dicyclic(4).decompositions().length,0);
});

test('catalog rows partition all complements and render the correct factor classes and Cayley steps',()=>{
  const all=[...C.entries.map(e=>C.create(e.key)),...[3,4,5,6].map(Algebra.dihedral),Algebra.dicyclic(4),Algebra.dicyclic(6)];
  let direct=0,semi=0;
  for(const a of all){
    const remaining=new Set(a.complements.map(([n,k])=>n.id+':'+k.id));
    for(const factors of D.forGroup(a).productPairs()){
      const [n,k]=factors;
      const name=a.key+' '+n.id+':'+k.id;
      assert.ok(remaining.has(n.id+':'+k.id),name);
      assert.ok(n.normal);
      assert.equal(n.members.length*k.members.length,a.size);
      assert.equal(k.normal,k.members.every(x=>n.members.every(y=>a.mul(x,y)===a.mul(y,x))));
      if(k.normal){
        ++direct;
        const types=factors.map(h=>h.type).sort().join();
        for(const [u,v] of a.complements)if(v.normal&&[u.type,v.type].sort().join()===types)remaining.delete(u.id+':'+v.id);
      }else{
        ++semi;
        for(const {images} of a.automorphisms){
          const [u,v]=factors.map(h=>a.generated(h.gens.map(g=>images[g])));
          remaining.delete(u.id+':'+v.id);
        }
      }
      for(const side of ['left','right']){
        const g=a.withAction(side),d=D.forGroup(g);
        const state={mode:'elements',notation:g.defaultNotation,gens:factors.flatMap(h=>h.gens),factors,types:true};
        assert.equal(a.generated(state.gens).id,'G');
        const lattice=d.lattice(state);
        assert.doesNotMatch(lattice,/NaN|Infinity|undefined/,name);
        const pts=Object.fromEntries([...lattice.matchAll(/data-sub="([^"]+)" class="subnode [^>]*?transform="translate\(([^,]+),([^)]+)\)/g)]
          .map(([,id,x,y])=>[id,[+x,+y]]));
        assert.equal(new Set(Object.values(pts).map(String)).size,a.subgroups.length,name);
        const covers=[...lattice.matchAll(/data-interval="(\w+)"\s+class="cover [^>]*data-bottom="([^"]+)" data-top="([^"]+)"/g)]
          .map(([,color,u,v])=>[color,u,v]);
        assert.ok(covers.length>0,name);
        for(const [color,u,v] of covers){
          const lo=a.byId[u],hi=a.byId[v];
          assert.ok(lo.over.includes(v),name);
          if(a.contains(k.members,hi.members)||a.contains(lo.members,n.members))assert.equal(color,'red',name);
          else if(a.contains(n.members,hi.members)||k.normal&&a.contains(lo.members,k.members))assert.equal(color,'blue',name);
          else assert.equal(color,'other',name);
        }
        if(k.normal){
          const opposite=(u,v)=>pts[u].every((z,i)=>Math.abs(z+pts[v][i]-pts.G[i]-pts.e[i])<.01);
          assert.ok(opposite(n.id,k.id),name);
          if(a.center.id==='G'){
            const colored=covers.filter(([color])=>color!=='other');
            for(const [color,u,v] of colored){
              assert.ok(colored.some(([c,x,y])=>color===c&&opposite(u,y)&&opposite(v,x)),name+' '+u+'–'+v);
            }
          }
        }
        const dashed=[...lattice.matchAll(/data-members="([^"]+)" class="factor-ring/g)].flatMap(m=>m[1].split(' '));
        assert.deepEqual(dashed.sort(),[...n.conjugates,...k.conjugates].sort(),name);
        for(const layout of ['auto','product']){
          const svg=d.cayley({...state,layout});
          assert.doesNotMatch(svg,/NaN|Infinity|undefined/,name);
          const positions=[...svg.matchAll(/translate\(([^,]+),([^)]+)\)" data-v="(\d+)"/g)].map(m=>m.slice(1,3).map(Number));
          assert.equal(new Set(positions.map(String)).size,a.size,name);
          const links=[...svg.matchAll(/data-from="(\d+)" data-to="(\d+)" data-gen="(\d+)"/g)];
          assert.equal(links.length,state.gens.reduce((count,x)=>count+a.size/(a.order(x)===2?2:1),0),name);
          for(const [,x,y,gen] of links){
            assert.equal(g.step(+x,+gen),+y,name);
            if(layout==='product'){
              const axis=n.gens.includes(+gen)?1:0;
              assert.equal(positions[x][axis],positions[y][axis],name);
            }
          }
        }
      }
    }
    assert.equal(remaining.size,0,a.key);
  }
  assert.deepEqual({direct,semi},{direct:72,semi:145});
});

test('product thumbnails retain the gallery subgroup positions and mark the factors',()=>{
  for(const key of ['C4xC4','C8xC4','C8rt5C4']){
    const a=C.create(key),d=D.forGroup(a),[factors]=d.productPairs();
    const state={mode:'elements',gens:a.gens,notation:a.defaultNotation,thumbnail:true,types:true};
    const sites=svg=>[...svg.matchAll(/data-sub="(\w+)"[^>]*transform="translate\(([^)]+)\)/g)].map(m=>m.slice(1));
    const preview=d.lattice({...state,factors});
    assert.equal(sites(preview).length,a.subgroups.length);
    assert.deepEqual(sites(preview),sites(d.lattice(state)),key);
    assert.match(preview,/class="factor-ring/);
  }
});
