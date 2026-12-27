const test=require('node:test'),assert=require('node:assert/strict');
const {entries}=require('../polyhedra'),catalog=require('../groups');
const counts=[6,12,12,12,30,18,24,36,36,36,36,48,60,72,90,90,120,150,180,21,28];
entries.forEach(({name,group,build},i)=>test(name+' on '+group,()=>{
  const {vertices:v,edges,orders}=build();
  assert.equal(v.length,({D3:6,D4:8})[group]||catalog.entries.find(e=>e.key===group).size);
  assert.equal(edges.length,counts[i]);
  const links=new Set(edges.map(({i,j})=>[Math.min(i,j),Math.max(i,j)].join()));
  assert.equal(links.size,edges.length);
  const lengths=new Set(),edge=Math.hypot(...v[edges[0].i].map((x,i)=>x-v[edges[0].j][i]));
  for(const [i,x] of v.entries())for(const [j,y] of v.entries())if(i<j){
    const d=Math.hypot(...x.map((t,k)=>t-y[k]));
    if(links.has([i,j].join()))lengths.add(d.toFixed(6));
    else assert.ok(d>edge+1e-6,name);
  }
  assert.deepEqual([...lengths],[edge.toFixed(6)]);
  for(const [c,n] of orders.entries()){
    const next=[];
    for(const e of edges)if(e.c===c){next[e.i]=e.j;if(!e.directed)next[e.j]=e.i}
    for(let i=0;i<v.length;i++){
      let j=i;
      for(let k=1;k<=n;k++){j=next[j];assert.equal(j===i,k===n)}
    }
  }
}));

global.Algebra=require('../algebra');
const Diagrams=require('../diagrams'),{labelVertices}=require('../polyhedra');
test('flat drawings realize each colored solid for both multiplication conventions',()=>{
  const groups=new Map();
  const sideOf=([a,b],[c,d],[x,y])=>(c-a)*(y-b)-(d-b)*(x-a);
  for(const item of entries){
    const {group,layout,gens,name}=item;
    if(!groups.has(group))groups.set(group,['D3','D4'].includes(group)?Algebra.dihedral(+group[1]):catalog.create(group));
    const {edges,orders}=item.build();
    for(const side of ['right','left']){
      const a=groups.get(group).withAction(side),d=Diagrams.forGroup(a);
      const labels=labelVertices(a,item),colors=d.palette(gens);
      assert.equal(new Set(labels).size,a.size,name);
      assert.deepEqual(gens.map(a.order),orders,name);
      assert.deepEqual(gens.map(g=>colors[g]),Diagrams.edgeColors.slice(0,gens.length),name);
      const {pts}=d.layout({layout,gens});
      const segments=edges.map(({i,j,c})=>{
        const [u,v]=side==='left'?[labels[j],labels[i]]:[labels[i],labels[j]];
        assert.equal(a.step(u,gens[c]),v,name);
        return [pts[u],pts[v]];
      });
      for(const [p,q] of segments)for(const [r,s] of segments){
        assert.ok(sideOf(p,q,r)*sideOf(p,q,s)>=0||sideOf(r,s,p)*sideOf(r,s,q)>=0,name+' on '+group+' '+side);
      }
    }
  }
});
