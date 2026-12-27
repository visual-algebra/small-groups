// Each vertex is a symmetry. A colored step composes it on the right
// with a fixed symmetry. Store matrices by columns.
const Polyhedra=(()=>{
  const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
  const apply=(M,v)=>v.map((_,i)=>dot(M.map(col=>col[i]),v));
  const compose=(M,N)=>N.map(v=>apply(M,v));
  const I=[[1,0,0],[0,1,0],[0,0,1]];
  const key=M=>M.flat().map(x=>Math.round(x*1e7)).join();
  function orbit(seed,steps){
    const matrices=[I],ids=new Map([[key(I),0]]),moves=[];
    for(const M of matrices){
      moves.push(steps.map(S=>{
        const next=compose(M,S),id=key(next);
        if(!ids.has(id)){ids.set(id,matrices.length);matrices.push(next)}
        return ids.get(id);
      }));
    }
    const vertices=matrices.map(M=>apply(M,seed));
    const edges=[],orders=steps.map((_,i)=>{
      let v=0,n=0;
      do{v=moves[v][i];n++}while(v);
      return n;
    });
    moves.forEach((row,i)=>row.forEach((j,c)=>{
      if(orders[c]>2||i<j)edges.push({i,j,c,directed:orders[c]>2});
    }));
    return {vertices,edges,orders};
  }
  function solid(p,kind){
    // Fundamental triangle of [p,3]. Mirror distances determine the
    // orbit of a vertex. A snub requires three equal rotation chords.
    const a=Math.cos(Math.PI/p),b=Math.sin(Math.PI/p),d=-.5/b,f=Math.sqrt(1-d*d);
    const mirrors=[[1,0,0],[-a,b,0],[0,d,f]].map(n=>I.map(v=>v.map((x,i)=>x-2*dot(n,v)*n[i])));
    let distances=[1,1,1],steps=mirrors;
    const pair=(i,j)=>compose(mirrors[i],mirrors[j]);
    if(kind==='snub'){
      let lo=0,hi=1;
      for(let i=0;i<55;i++){
        const x=(lo+hi)/2,z=Math.sqrt(1-x*x),y=Math.sqrt(1-b*b*x*x)-a*x;
        distances=[x,y,z];
        if(y*y+z*z+y*z>1)lo=x;else hi=x;
      }
      steps=[pair(0,1),pair(1,2),pair(2,0)];
    }else if(kind==='rectified'){
      distances=[1,0,1];steps=[pair(0,1),pair(1,2)];
    }else if(typeof kind==='number'){
      distances[kind]=0;
      steps=[0,1,2].filter(i=>i!==kind).map(i=>pair(i,kind));
    }
    const x=distances[0],y=(distances[1]+a*x)/b,z=(distances[2]-d*y)/f;
    return orbit([x,y,z],steps);
  }
  function prism(n,anti=false){
    const angle=2*Math.PI/n,c=Math.cos(angle),s=Math.sin(angle);
    const steps=[[[c,s,0],[-s,c,0],[0,0,1]],[[1,0,0],[0,-1,0],[0,0,-1]]];
    const t=anti?angle/4:0;
    if(anti)steps.push(compose(...steps));
    return orbit([Math.cos(t),Math.sin(t),Math.sqrt(Math.sin(angle/2)**2-Math.sin(t)**2)],steps);
  }
  const flip=i=>I.map((v,j)=>v.map(x=>i===j?-x:x));
  const entries=[
    ['Tetrahedron','V4',()=>orbit([1,1,1],[0,1,2].map(i=>compose(flip(i),flip((i+1)%3))))],
    ['Octahedron','D3',()=>prism(3,true)],
    ['Cube','C2x3',()=>orbit([1,1,1],[0,1,2].map(flip))],
    ['Cube','D4',()=>prism(4)],
    ['Icosahedron','A4',3,'snub'],
    ['Truncated tetrahedron','A4',3,0],
    ['Cuboctahedron','A4',3,'rectified'],
    ['Truncated octahedron','S4',4,0],
    ['Truncated octahedron · Permutahedron','S4',3,'full'],
    ['Truncated cube','S4',4,2],
    ['Rhombicuboctahedron','S4',4,1],
    ['Snub cube','S4',4,'snub'],
    ['Truncated cuboctahedron','S4xC2',4,'full'],
    ['Truncated icosahedron','A5',5,0],
    ['Truncated dodecahedron','A5',5,2],
    ['Rhombicosidodecahedron','A5',5,1],
    ['Snub dodecahedron','A5',5,'snub'],
    ['Great rhombicosidodecahedron','A5xC2',5,'full'],
    ['Heptagonal prism','D7',()=>prism(7)],
    ['Heptagonal antiprism','D7',()=>prism(7,true)]
  ].map(([name,group,p,k])=>({name,group,build:typeof p==='function'?p:()=>solid(p,k)}));
  const colors=['#d31f36','#175cdb','#13803b'];
  function mount(root,math,link,entriesByKey){
    root.innerHTML='<p class="family-intro">Drag a solid or use the arrow keys to rotate it. Each color represents one generator. The numbers give their orders. Compare the two cubes and the two truncated octahedra.</p><div class="solid-grid">'+
      entries.map(({name,group})=>'<article class="sheet"><h3>'+name+'</h3><svg tabindex="0" role="img" aria-label="Rotate '+name+'" viewBox="-160 -160 320 320"></svg><div><a href="'+link(group)+'">'+math(entriesByKey.find(e=>e.key===group).type)+'</a><span></span></div></article>').join('')+
      '</div><p class="family-intro">The dodecahedron, its pyritohedral realization and the icosidodecahedron have no Cayley graph on their vertices using exactly their edges. Try the <a href="https://visual-algebra.github.io/presentations/#regular/pyritohedron">Pyritohedron test</a> in Group Presentations. <a href="https://weddslist.com/groups/cayley-plat/index.html">N. S. Wedd’s list of solids</a> inspired this gallery.</p>';
    root.querySelectorAll('article').forEach((card,i)=>{
      const svg=card.querySelector('svg'),{vertices,edges,orders}=entries[i].build();
      card.querySelector('div>span').innerHTML=orders.map((n,j)=>'<b style="color:'+colors[j]+'">● '+n+'</b>').join(' ');
      let yaw=.36,pitch=-.35,drag;
      const scale=145/Math.hypot(...vertices[0]),r=vertices.length>50?3:5;
      function draw(){
        const c=Math.cos(yaw),s=Math.sin(yaw),u=Math.cos(pitch),v=Math.sin(pitch);
        const pts=vertices.map(([x,y,z])=>[c*x+s*z,u*y-v*(c*z-s*x),v*y+u*(c*z-s*x)].map(t=>t*scale));
        const items=pts.map(([x,y,z])=>[z+4,'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="white" stroke="#183338" stroke-width="1.5"/>']);
        for(const {i,j,c,directed} of edges){
          const [x,y,z]=pts[i],[X,Y,Z]=pts[j],len=Math.hypot(Y-y,X-x);
          const tip=Math.min(len*.35,r*2.3),end=len*.58;
          items.push([(z+Z)/2,'<g transform="translate('+x+' '+y+') rotate('+Math.atan2(Y-y,X-x)*180/Math.PI+')" fill="'+colors[c]+'"><path d="M0 0H'+len+'" stroke="'+colors[c]+'" stroke-width="'+(r===3?2:2.8)+'"/>'+
            (directed?'<path d="M'+end+' 0l-'+tip+' '+tip*.48+'v-'+tip*.96+'Z"/>':'')+'</g>']);
        }
        svg.innerHTML=items.sort((a,b)=>a[0]-b[0]).map(([z,html])=>'<g opacity="'+(z<0?.32+.34*(1+z/145):1)+'">'+html+'</g>').join('');
      }
      svg.onpointerdown=e=>{svg.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch]};
      svg.onpointermove=e=>{if(drag){yaw=drag[2]+(e.clientX-drag[0])/90;pitch=drag[3]-(e.clientY-drag[1])/90;draw()}};
      svg.onlostpointercapture=()=>drag=null;
      svg.onkeydown=e=>{
        if(!e.key.startsWith('Arrow'))return;
        e.preventDefault();yaw+=.15*((e.key==='ArrowRight')-(e.key==='ArrowLeft'));pitch+=.15*((e.key==='ArrowUp')-(e.key==='ArrowDown'));draw();
      };
      draw();
    });
  }
  return {entries,mount};
})();
if(typeof module!=='undefined')module.exports=Polyhedra;
