// Coordinates are shared by the main views, previews, and quotient transitions.
function groupGeometry(A,polar){
  const {key,geometry,gens,mul,elements,size}=A;
  const ring=(start,g)=>{
    const points=[start];
    for(let x=mul(start,g);x!==start;x=mul(x,g))points.push(x);
    return points;
  };
  const rings=g=>{
    const result=[];
    for(const x of elements)if(!result.flat().includes(x))result.push(ring(x,g));
    return result;
  };
  const point=(angle,r,cx=270,cy=196)=>[cx+r*Math.cos(angle),cy-r*Math.sin(angle)];
  function tetra(multiply=mul,a=4,x=1,identity=0){
    // Four triangular faces of a truncated tetrahedron. The edge labeled x
    // from a central vertex leads to the inward vertex of the opposite face.
    const pts=[],face=[identity,multiply(identity,a),multiply(multiply(identity,a),a)];
    face.forEach((v,i)=>{
      const t=Math.PI/2+2*i*Math.PI/3;
      pts[v]=point(t,57);
      const w=multiply(v,x),c=point(t,183);
      pts[w]=point(t+Math.PI,53,...c);
      for(const u of [multiply(w,a),multiply(multiply(w,a),a)]){
        const side=face.findIndex(f=>{
          const z=multiply(f,x);
          return [z,multiply(z,a),multiply(multiply(z,a),a)].includes(multiply(u,x));
        });
        pts[u]=point(t+((side-i+3)%3===1?1:-1)*Math.PI/3,53,...c);
      }
    });
    return pts;
  }
  function cayley(s){
    const pts=[];
    if(s.layout==='circle'||geometry==='circle')return {pts:elements.map(i=>polar(i,size,Math.max(157,size*12)))};
    if(geometry==='tetra')return {pts:tetra()};
    if(geometry==='grid')return {pts:elements.map(x=>[132+92*(x%4),58+92*(x>>2)])};
    if(geometry==='cube'){
      return {pts:elements.map(x=>polar([0,1,3,2][x%4]+.5,4,x<4?195:91))};
    }
    if(geometry==='binary'){
      // Chapter 2 places R,S on four hexagons. Each code records the
      // radius (tens) and angle in sixths of a turn (units), starting at I.
      const codes=[10,25,15,20,43,32,33,42,14,30,13,40,23,41,24,31,12,45,11,35,34,21,44,22];
      return {pts:codes.map(c=>polar(c%10,6,79*Math.floor(c/10)))};
    }
    if(geometry==='pauli'){
      // Alternate X and Y on the rim, then follow Z radially inward.
      let v=0;
      for(let i=0;i<8;i++){
        pts[v]=polar(i,8,197);
        pts[mul(v,12)]=polar(i,8,105);
        v=mul(v,i%2?11:8);
      }
      return {pts};
    }
    if(s.layout==='auto'&&key==='D8'&&s.gens.length===2&&s.gens.every(x=>x>=8)&&A.generated(s.gens).id==='G'){
      let x=0;
      for(let j=0;j<16;j++){pts[x]=polar(j,16,200);x=mul(x,s.gens[j%2])}
      return {pts};
    }
    if(key==='Q16'&&s.layout==='inner'){
      rings(8).forEach((row,i)=>row.forEach((x,j)=>pts[x]=polar(j,4,300-i*76)));
      return {pts};
    }
    const n=size/2;
    return {pts:elements.map(x=>polar(x%n,n,n===4?(x<n?160:75):(x<n?194:101)))};
  }
  function cycles(){
    const paths=A.maximalCycles.map(h=>ring(0,h.gens[0]));
    const pts=[];
    if(geometry==='circle')return {paths,pts:elements.map(x=>polar(x,size,158))};
    if(geometry==='cube'||geometry==='tetra'){
      pts[0]=[270,196];
      paths.forEach((p,i)=>p.slice(1).forEach((x,j)=>pts[x]=polar(i+(p.length===3?(j?1:-1)*.29:0),paths.length,165)));
    }else if(key==='D8'){
      ring(0,1).forEach((x,i)=>pts[x]=point(Math.PI/2+i*Math.PI/4,131,270,297));
      elements.slice(8).forEach(x=>pts[x]=[270+(x-11.5)*68,46]);
    }else if(key==='SA8'){
      // Two octagons share every other vertex. Draw each shared segment as a lens.
      [0,2,4,6].forEach((x,i)=>pts[x]=polar(i,4,186));
      for(const g of [1,9])ring(0,g).forEach((x,i,p)=>{
        if(i%2)pts[x]=polar(p[i-1]+(g===1?1:-1),8,g===1?177:87);
      });
      pts[10]=[270,157];pts[14]=[270,235];pts[8]=[501,135];pts[12]=[501,257];
    }else if(geometry==='grid'){
      pts[0]=[270,196];pts[2]=[270,4];pts[8]=[270,388];pts[10]=[464,192];
      for(const top of [true,false]){
        const row=paths.filter(p=>p.length===4&&p[2]===(top?2:8)).flatMap(p=>[p[1],p[3]]);
        row.forEach((x,i)=>pts[x]=[270+(i-(row.length-1)/2)*69,top?100:292]);
      }
    }else{
      // All the long cycles here have a common antipode.
      const long=paths.filter(p=>p.length>2), short=paths.filter(p=>p.length===2);
      const chains=long.flatMap(p=>[p.slice(1,p.length/2),p.slice(1+p.length/2).reverse()]);
      chains.sort((a,b)=>b.length-a.length);
      const height=geometry==='binary'?520:360;
      pts[0]=[270,196-height/2];pts[long[0][long[0].length/2]]=[270,196+height/2];
      chains.forEach((chain,i)=>{
        const dx=(i%2?1:-1)*(36+Math.floor(i/2)*72);
        chain.forEach((x,j)=>pts[x]=[270+dx,196+height*((j+1)/(chain.length+1)-.5)]);
      });
      short.forEach((p,i)=>{
        const side=i%2?1:-1;
        pts[p[1]]=[270+side*(Math.floor(i/2)+.5)*98,pts[0][1]-83];
      });
    }
    return {paths,pts};
  }
  function bounds(pts,pad=39){
    const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
    const x=Math.min(...xs)-pad,y=Math.min(...ys)-pad;
    return [x,y,Math.max(...xs)+pad-x,Math.max(...ys)+pad-y];
  }
  // Route long chords around unrelated vertices, including the wrap-around
  // arrows on the grid. Penalties are measured in the same units as the SVG.
  function bend(pts,i,j,radius,initial=0){
    const [x,y]=pts[i],dx=pts[j][0]-x,dy=pts[j][1]-y,len=Math.hypot(dx,dy);
    let best=Infinity,result=initial;
    const near=pts.filter((_,k)=>k!==i&&k!==j).map(([a,b])=>
      [((a-x)*dx+(b-y)*dy)/len,((b-y)*dx-(a-x)*dy)/len]).filter(([d])=>d>0&&d<len);
    for(const b of [initial,43,-43,76,-76,108,-108,154,-154,210,-210]){
      let score=Math.abs(b-initial)*.06;
      for(const [d,h] of near){
        const t=d/len,offset=h-2*b*t*(1-t);
        const gap=Math.abs(offset)/Math.hypot(1,2*b*(1-2*t)/len);
        score+=Math.max(0,radius+7-gap)**2;
      }
      if(score<best){result=b;best=score}
      if(!score)break;
    }
    return result;
  }
  function lattice(diagram){
    const rows=new Map(),xs={};
    for(const h of A.subgroups){
      if(diagram&&h.rep!==h.id)continue;
      if(!rows.has(h.members.length))rows.set(h.members.length,[]);
      rows.get(h.members.length).push(h);
    }
    // Columns within a level. Keep conjugates adjacent and the main
    // containment chains vertical, with a separate branch for coprime orders.
    const columns={
      C6:[[0],[-1],[1],[0]],C4xC2:[[0],[-1.5,-.5,1],[-.5,.5,1.5],[0]],
      A4:[[0],[-1.7],[.3,1.3,2.3,3.3],[-2.7,-1.7,-.7],[0]],
      D8:[[0],[-3,-1,2.5],[-4,-3,-2,1,2],[-4,-3,-2,-1,0,1,2,3,4],[0]],
      SD8:[[0],[0,1.65,-1.65],[0,-2,-1,1,2],[0,.98,1.98,2.98,3.98],[0]],
      Q16:[[0],[0,-1.5,1.5],[0,-2,-1,1,2],[0],[0]],
      SA8:[[0],[-1.4,-.4,1.25],[-.8,.25,1.35],[-.8,.8,1.9],[0]],
      SL23:[[0],[-2],[0,1,2,3],[-3,-2,-1],[2,1,3,4],[-2],[0]]
    };
    const axis=diagram&&key==='A4'?[[0],[-1],[1],[-1],[0]]:
      diagram&&key==='SL23'?[[0],[-1],[1],[-1],[1],[-1],[0]]:!diagram?columns[key]:null;
    const step=key==='A4'?146:108;
    let min=-1.6,max=1.6;
    [...rows.values()].forEach((row,i)=>row.forEach((h,j)=>{
      const col=axis?.[i]?.[j]??(j-(row.length-1)/2);
      xs[h.id]=col;min=Math.min(min,col);max=Math.max(max,col);
    }));
    const width=(max-min)*step+196;
    for(const id in xs)xs[id]=98+(xs[id]-min)*step;
    return {xs,width,height:98+(rows.size-1)*110};
  }
  return {cayley,cycles,bounds,bend,lattice,tetra};
}
if(typeof module!=='undefined')module.exports=groupGeometry;
