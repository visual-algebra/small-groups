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
  // Generator IDs refer to the explorer's concrete multiplication tables.
  // Reuse book layouts where the same colored graph already has one.
  function entry(name,group,layout,gens,build,channels=gens.map((_,i)=>i),reverse=[]){
    let model;
    return {name,group,layout,gens,build(){
      if(model)return model;
      const {vertices,edges,orders}=build();
      const mapped=edges.map(({i,j,c,directed})=>{
        if(reverse.includes(c))[i,j]=[j,i];
        return {i,j,c:channels[c],directed};
      });
      model={vertices,edges:mapped,orders:gens.map((_,i)=>orders[channels.indexOf(i)])};
      return model;
    }};
  }
  function otherCube(){
    // The two colorings differ by reversing every other triangle.
    // A blue step exchanges the two parts of the cube's bipartition.
    const model=solid(4,2),parity=[0],q=[0];
    for(const v of q)for(const {i,j,c} of model.edges){
      if(v!==i&&v!==j)continue;
      const w=v===i?j:i;
      if(parity[w]===undefined){parity[w]=parity[v]^(c===0);q.push(w)}
    }
    for(const e of model.edges)if(e.directed&&parity[e.i])[e.i,e.j]=[e.j,e.i];
    return model;
  }
  const entries=[
    entry('Tetrahedron','V4','polyhedralTetra',[1,2,3],()=>orbit([1,1,1],[0,1,2].map(i=>compose(flip(i),flip((i+1)%3))))),
    entry('Octahedron','D3','polyhedralOcta',[1,3,4],()=>prism(3,true)),
    entry('Cube','C2x3','auto',[1,2,4],()=>orbit([1,1,1],[0,1,2].map(flip))),
    entry('Cube','D4','auto',[1,4],()=>prism(4)),
    entry('Icosahedron','A4','polyhedralIcosa',[4,9,2],()=>solid(3,'snub')),
    entry('Truncated tetrahedron','A4','auto',[4,1],()=>solid(3,0)),
    entry('Cuboctahedron','A4','polyhedralCubocta',[4,9],()=>solid(3,'rectified')),
    entry('Heptagonal prism','D7','auto',[1,7],()=>prism(7)),
    entry('Heptagonal antiprism','D7','polyhedralAntiprism',[1,7,8],()=>prism(7,true)),
    entry('Truncated octahedron','S4','polyhedralTruncOcta',[14,16],()=>solid(4,0)),
    entry('Truncated octahedron · Permutahedron','S4','permutahedron',[12,16,13],()=>solid(3,'full')),
    entry('Truncated cube','S4','auto',[4,13],()=>solid(4,2),[1,0]),
    entry('Truncated cube','A4xC2','auto',[4,13],otherCube,[1,0]),
    entry('Rhombicuboctahedron','S4','rhombi',[4,23],()=>solid(4,1),[1,0],[1]),
    entry('Snub cube','S4','polyhedralSnubCube',[14,4,22],()=>solid(4,'snub')),
    entry('Truncated cuboctahedron','S4xC2','auto',[25,40,36],()=>solid(4,'full')),
    entry('Truncated icosahedron','A5','soccer',[1,2],()=>solid(5,0)),
    entry('Truncated dodecahedron','A5','polyhedralTruncDodeca',[4,2],()=>solid(5,2),[1,0]),
    entry('Rhombicosidodecahedron','A5','polyhedralRhombi',[1,4],()=>solid(5,1)),
    entry('Snub dodecahedron','A5','polyhedralSnubDodeca',[1,15,21],()=>solid(5,'snub')),
    entry('Great rhombicosidodecahedron','A5xC2','polyhedralGreat',[62,81,119],()=>solid(5,'full'))
  ];
  // Label the solid by following its colored steps from the identity.
  function labelVertices(a,entry){
    const {edges,vertices}=entry.build(),out=vertices.map(()=>[]);
    for(const {i,j,c,directed} of edges){
      out[i].push([j,entry.gens[c]]);
      if(!directed)out[j].push([i,entry.gens[c]]);
    }
    const labels=[0],queue=[0];
    for(const i of queue)for(const [j,g] of out[i]){
      const x=a.mul(labels[i],g);
      if(labels[j]===undefined){labels[j]=x;queue.push(j)}
      else if(labels[j]!==x)throw Error('Inconsistent generator for '+entry.name);
    }
    // Inversion carries right edges to left edges with their directions reversed.
    return a.side==='left'?labels.map(a.inverse):labels;
  }
  const unit=v=>v.map(x=>x/Math.hypot(...v));
  const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
  const delta=(x,y)=>x.map((v,i)=>v-y[i]);
  // The widest face through the identity becomes the outside polygon.
  // Each pair of incident edges spans a candidate supporting plane.
  function project({vertices,edges}){
    const [origin]=vertices,neighbors=edges.filter(e=>!e.i||!e.j).map(e=>vertices[e.i||e.j]);
    let pole,face=[];
    for(const [i,p] of neighbors.entries())for(const q of neighbors.slice(i+1)){
      let n=unit(cross(delta(p,origin),delta(q,origin)));
      if(dot(n,origin)<0)n=n.map(x=>-x);
      const distances=vertices.map(v=>dot(n,delta(v,origin)));
      if(Math.max(...distances)>1e-6)continue;
      const ids=distances.flatMap((d,i)=>Math.abs(d)<1e-6?[i]:[]);
      if(ids.length>face.length){pole=n;face=ids}
    }
    const y=unit(cross(pole,origin)),x=cross(y,pole);
    const angle=Math.PI/2+Math.PI/face.length;
    const circles=vertices.map(p=>{
      const u=dot(p,x),v=dot(p,y);
      return [Math.atan2(v,u)+angle,Math.atan2(Math.hypot(u,v),-dot(p,pole))];
    });
    // A regular antiprism needs extra room on the small inner polygon.
    if(vertices.length===14)return circles.map(([theta],i)=>{
      const r=face.includes(i)?258:148;
      return [270+r*Math.cos(theta),196+r*Math.sin(theta)];
    });
    const pitch=2*Math.asin(1/Math.hypot(...origin));
    const inner=Math.max(...circles.map(([,r],i)=>face.includes(i)?0:r));
    const outer=(inner+.8*pitch)/Math.cos(Math.PI/face.length);
    return circles.map(([theta,r],i)=>{
      const radius=(face.includes(i)?outer:r)*98/pitch;
      return [270+radius*Math.cos(theta),196-radius*Math.sin(theta)];
    });
  }
  function flat(a,layout){
    const item=entries.find(e=>e.group===a.key&&e.layout===layout);
    const model=item.build(),points=model.flat??=project(model),pts=[];
    labelVertices(a,item).forEach((x,i)=>pts[x]=points[i]);
    return {pts,polyhedral:true};
  }
  function href(item,link,from='solids'){
    const p=new URLSearchParams({view:'graph',layout:item.layout,gens:item.gens.join(','),from:'polyhedra',tab:from});
    return link(item.group)+'?'+p;
  }
  function counts(item,math){
    const {vertices,edges}=item.build(),v=vertices.length,e=edges.length;
    return math('V = '+v+', E = '+e+', F = '+(2+e-v));
  }
  function mount(root,math,link,groups){
    root.innerHTML='<p class="solid-intro">Drag to rotate, or use the arrow keys. Select a solid to open its flat Cayley graph. The colored dots give the orders of the generators.</p><div class="solid-grid">'+
      entries.map(item=>{
        const a=groups.find(a=>a.key===item.group);
        const orders=item.build().orders.map((n,j)=>'<span><i style="background:'+Diagrams.edgeColors[j]+'"></i>'+n+'</span>').join('');
        return `<article class="sheet"><a class="solid-link" href="${href(item,link)}" draggable="false">
          <div class="example-title"><h3>${math(a.type)}</h3><span>${item.name}</span></div>
          <svg role="img" aria-label="Rotate ${item.name}" viewBox="-160 -160 320 320"></svg>
          <div class="solid-stats">${counts(item,math)}<span class="solid-order">Order: ${orders}</span></div></a></article>`;
      }).join('')+
      '</div><div class="solid-notes"><p>The edge graphs of the dodecahedron, pyritohedron and icosidodecahedron are not Cayley graphs. Try the <a href="https://visual-algebra.github.io/presentations/#regular/pyritohedron">Pyritohedron test</a> in Group Presentations.</p><p>Inspired by <a href="https://weddslist.com/groups/cayley-plat/index.html">N. S. Wedd’s list of solids</a>.</p></div>';
    root.querySelectorAll('article').forEach((card,i)=>{
      const svg=card.querySelector('svg'),link=card.querySelector('a'),{vertices,edges}=entries[i].build();
      // Look through the triangular faces so the octahedron's two cycles separate.
      const octahedron=vertices.length===6;
      let yaw=octahedron?0:.36,pitch=octahedron?-1.32:-.35,drag,moved=false;
      const scale=145/Math.hypot(...vertices[0]),r=vertices.length>50?3:vertices.length>12?5:7;
      function draw(){
        const c=Math.cos(yaw),s=Math.sin(yaw),u=Math.cos(pitch),v=Math.sin(pitch);
        const pts=vertices.map(([x,y,z])=>[c*x+s*z,u*y-v*(c*z-s*x),v*y+u*(c*z-s*x)].map(t=>t*scale));
        const items=pts.map(([x,y,z])=>[z+4,'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#dfe1e3" stroke="#152028" stroke-width="1.25"/>']);
        for(const {i,j,c,directed} of edges){
          const [x,y,z]=pts[i],[X,Y,Z]=pts[j],len=Math.hypot(Y-y,X-x);
          const ink=Diagrams.edgeColors[c],angle=Math.atan2(Y-y,X-x);
          const tip=Math.min(Math.max(0,len-2*r-1),r*2.25*Diagrams.headSizes[Diagrams.headSize]);
          const pad=Math.min(r,len/2),dx=pad*Math.cos(angle),dy=pad*Math.sin(angle);
          items.push([(z+Z)/2,`<path d="M${x+dx} ${y+dy} L${X-dx} ${Y-dy}" stroke="${ink}" stroke-width="${r===3?1.8:2.4}"/>`+
            (directed&&tip>1?Diagrams.head([(x+X)/2,(y+Y)/2],angle,ink,tip,false):'')]);
        }
        svg.innerHTML=items.sort((a,b)=>a[0]-b[0]).map(([z,html])=>'<g opacity="'+(z<0?.34+.38*(1+z/145):1)+'">'+html+'</g>').join('');
      }
      link.onpointerdown=()=>moved=false;
      link.onclick=e=>{if(moved&&e.detail)e.preventDefault()};
      svg.onpointerdown=e=>{
        if(e.button!==0)return;
        svg.setPointerCapture(e.pointerId);
        drag=[e.clientX,e.clientY,yaw,pitch];
      };
      svg.onpointermove=e=>{
        if(!drag)return;
        const dx=e.clientX-drag[0],dy=e.clientY-drag[1];
        if(!moved&&Math.hypot(dx,dy)<5)return;
        moved=true;yaw=drag[2]+dx/90;pitch=drag[3]-dy/90;draw();
      };
      svg.onlostpointercapture=()=>drag=null;
      link.onkeydown=e=>{
        if(!e.key.startsWith('Arrow'))return;
        e.preventDefault();yaw+=.15*((e.key==='ArrowRight')-(e.key==='ArrowLeft'));pitch+=.15*((e.key==='ArrowUp')-(e.key==='ArrowDown'));draw();
      };
      draw();
    });
  }
  return {entries,flat,labelVertices,href,counts,mount};
})();
if(typeof module!=='undefined')module.exports=Polyhedra;
