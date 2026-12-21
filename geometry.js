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
    if(s.layout==='circle'||geometry==='circle')return {pts:elements.map(i=>polar(i,size,Math.max(114,size*12)))};
    if(key==='V4')return {pts:elements.map(x=>polar([0,1,3,2][x]+.5,4,170))};
    if(key==='AGL15'){
      // One pentagon for each coset of the translations. The step by r
      // doubles from one pentagon to the next. The s edges join equal i.
      return {pts:elements.map(x=>polar(x%5+.25,5,329-82*(x/5|0)))};
    }
    if(key==='Dic10'){
      if(s.gens.includes(2)&&!s.gens.includes(1)){
        for(let i=0;i<5;i++)ring(i*2,10).forEach((x,j)=>pts[x]=polar(i+.25,5,329-82*j));
        return {pts};
      }
      return {pts:elements.map(x=>polar(x%10+(x<10?0:2.5),10,x<10?249:129))};
    }
    if(geometry==='tetra')return {pts:tetra()};
    if(key==='C3xC3')return {pts:elements.map(x=>[124+146*(x%3),50+146*(x/3|0)])};
    if(geometry==='grid')return {pts:elements.map(x=>[132+92*(x%4),58+92*(x>>2)])};
    if(geometry==='cube'){
      return {pts:elements.map(x=>polar([0,1,3,2][x%4]+.5,4,x<4?195:91))};
    }
    if(geometry==='hypercube'||geometry==='double'){
      // Project the four coordinate directions at 45° intervals. A cyclic
      // factor of order four traverses one square in Gray-code order.
      for(const x of elements){
        const v=key==='C2x4'?x:(x&12)|[0,1,3,2][x%4];
        const d=bit=>(v&bit?1:-1)*107;
        pts[x]=[270+d(1)+(d(4)-d(8))/Math.SQRT2,196+d(2)+(d(4)+d(8))/Math.SQRT2];
      }
      return {pts};
    }
    if(geometry==='swap'){
      // Each c-cycle is a square. Horizontal pairs differ by a on even
      // levels and by b on odd levels.
      for(const x of elements){
        const i=x%4,j=x>>2;
        pts[x]=[270+((i&1)?1:-1)*(j===0?52:j===2?162:107),
          196+((i&2)?1:-1)*(j===1?52:j===3?162:107)];
      }
      return {pts};
    }
    if(geometry==='binary'){
      if(!s.gens.includes(A.alternate[1])){
        // Left multiplication by a preserves every right Cayley edge.
        // Place each orbit on a regular hexagon so both colors repeat
        // after a sixth of a turn. The outside cycle is ⟨a⟩.
        for(const [seed,radius,offset] of [[0,333,0],[1,87,-1],[4,169,3],[5,251,8]]){
          let v=seed;
          for(let j=0;j<6;j++){
            pts[v]=polar(offset+4*j,24,radius);
            v=mul(gens[0],v);
          }
        }
        return {pts};
      }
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
    if(geometry==='circle')return {paths,pts:elements.map(x=>polar(x,size,Math.max(114,size*12)))};
    if(key==='V4'){
      pts[0]=[270,196];
      for(let i=1;i<4;i++)pts[i]=polar(i+.75,3,146);
    }else if(key==='C6xC2'){
      // The three 6-cycles share the same three even powers of r.
      [0,2,4].forEach((v,i)=>pts[v]=polar(i+.75,3,232));
      paths.forEach((cycle,j)=>cycle.forEach((v,i)=>{
        if(i%2){
          const midpoint=(cycle[i-1]+cycle[(i+1)%6])/2;
          pts[v]=polar((midpoint===2?5:midpoint)+1.5,6,72+74*j);
        }
      }));
    }else if(key==='AGL15'){
      pts[0]=[270,196];
      paths.forEach((p,i)=>p.slice(1).forEach((x,j)=>{
        const t=Math.PI/2+i*Math.PI/3+(2*j+2-p.length)*(p.length===5 ? .098 : .145);
        pts[x]=point(t,p.length===5?(j===0||j===3?154:329):j===1?251:148);
      }));
    }else if(key==='C2x4'){
      pts[0]=[270,196];
      paths.forEach(([_,v],i)=>pts[v]=polar(i,15,213));
    }else if(key==='C4xC4'||geometry==='swap'){
      pts[0]=[270,196];
      // The order-four cycles come in pairs sharing an involution.
      const hubs=[...new Set(paths.filter(p=>p.length===4).map(p=>p[2]))];
      hubs.forEach((hub,i)=>{
        const t=2*Math.PI*i/3+Math.PI/2;
        pts[hub]=point(t,283);
        const middle=point(t,144);
        const ends=paths.filter(p=>p[2]===hub).flatMap(p=>[p[1],p[3]]);
        ends.forEach((x,j)=>pts[x]=point(t+Math.PI/2,(j-1.5)*76,...middle));
      });
      paths.filter(p=>p.length===2).forEach((p,i)=>pts[p[1]]=point((i-2)*.46-.55,222));
    }else if(geometry==='cube'||geometry==='tetra'||key==='C3xC3'){
      pts[0]=[270,196];
      paths.forEach((p,i)=>p.slice(1).forEach((x,j)=>pts[x]=polar(i+(p.length===3?(j?1:-1)*.29:0),paths.length,165)));
    }else if(key==='D8'){
      ring(0,1).forEach((x,i)=>pts[x]=point(Math.PI/2+i*Math.PI/4,131,270,297));
      elements.slice(8).forEach(x=>pts[x]=[270+(x-11.5)*68,46]);
    }else if(key==='SA8'||key==='C8xC2'){
      // Two octagons share every other vertex. Draw each shared segment as a lens.
      [0,2,4,6].forEach((x,i)=>pts[x]=polar(i,4,186));
      for(const g of [1,9])ring(0,g).forEach((x,i,p)=>{
        if(i%2)pts[x]=polar(p[i-1]+(g===1||key==='C8xC2'?1:-1),8,g===1?177:87);
      });
      pts[10]=[270,157];pts[14]=[270,235];pts[8]=[501,135];pts[12]=[501,257];
    }else if(key==='C4rtC4'){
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
      const height=geometry==='binary'||key==='Dic10'?520:360;
      pts[0]=[270,196-height/2];pts[long[0][long[0].length/2]]=[270,196+height/2];
      chains.forEach((chain,i)=>{
        const dx=(i%2?1:-1)*(40+Math.floor(i/2)*79);
        chain.forEach((x,j)=>pts[x]=[270+dx,196+height*((j+1)/(chain.length+1)-.5)]);
      });
      short.forEach((p,i)=>{
        if(short.length>6){pts[p[1]]=point(.22+i*(Math.PI-.44)/(short.length-1),273,...pts[0]);return}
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
    // Use actual subgroup identities for the book layouts, independent
    // of the current label mode. Each row runs left to right as in the TikZ.
    const book={
      Dic10:[['G'],['rot'],['h2'],['h3','h4','h5','h6','h7'],['center'],['e']],
      AGL15:[['G'],['h1'],['rot'],['h3','h4','h5','h6','h7'],['h8','h11','h9','h12','h10'],['e']],
      C6xC2:[['G'],['rot','h3','h2'],['h4'],['h5'],['h6','h7','h8'],['e']],
      D8:[['G'],['h2','rot','h3'],['h5','h7','h4','h8','h6'],
        ['h10','h14','h12','h16','center','h17','h13','h15','h11'],['e']],
      SD8:[['G'],['h2','rot','h3'],['h7','h8','h4','h5','h6'],
        ['h10','h12','h11','h13','center'],['e']],
      SA8:[['G'],['h3','h2','rot'],['h6','h5','center'],['h8','h9','h7'],['e']],
      C4rtC4:[['G'],['h2','h3','h1'],['h5','h7','h6','h8','center','rot','h9'],['h12','h13','h11'],['e']],
      DQ8:[['G'],['h3','h2','h5','h4','h6','h7','h1'],['h12','h13','h14','center','h8','h9','h10'],
        ['rot','h18','h19','h17','h20','h21','h15'],['e']],
      SL23:[['G'],['h1'],['rot','h5','h4','h2'],['h7','h6','h8'],['h9','h12','h11','h10'],['center'],['e']],
      C4xC4:[['G'],['h1','h3','h2'],['rot','h9','h6','h8','h10','h5','h7'],['h11','h13','h12'],['e']]
    };
    book.C8xC2=book.SA8.map(row=>row.map(id=>id==='center'?'h4':id));
    const symmetric=[[0],[-1.7,0,1.7],[-3.4,-1.7,0,1.7,3.4]];
    const columns={
      Dic10:[[0],[-2.85],[-3.15],[-.75,.4,1.55,2.7,3.85],[0],[0]],
      AGL15:[[0],[0],[-3.6],[-1.6,1.6,2.8,4,5.2],[-1.4,1.6,2.8,4,5.2],[-1.15]],
      C6xC2:[[1],[-1.4,0,1.4],[3.35],[-3.35],[-1.4,0,1.4],[-1]],
      C6:[[0],[-1],[1],[0]],C4xC2:[[0],[-1.5,-.5,1],[-.5,.5,1.5],[0]],
      A4:[[0],[-1.7],[.3,1.3,2.3,3.3],[-2.7,-1.7,-.7],[0]],
      D8:[...symmetric,[-4,-3,-2,-1,0,1,2,3,4],[0]],
      SD8:[...symmetric,[-4,-3,-2,-1,0],[0]],
      SA8:[[1],[0,1,2],[-1,0,1],[-2,-1,0],[-1]],
      Q16:[[0],[0,-1.5,1.5],[0,-2,-1,1,2],[0],[0]],
      C4rtC4:[[0],[-2,0,2],[-4.1,-3.1,-2,-1,0,2,4.1],[-2,0,2],[0]],
      DQ8:[[0],[-3,-2,-1,0,1,2,3],[-3,-2,-1,0,1,2,3],
        [-3.25,-2.75,-2.25,-1.75,-1.25,-.75,1],[0]],
      SL23:[[0],[-2.5],[.4,1.5,2.6,3.8],[-3.75,-2.5,-1.25],[.85,1.95,3.05,4.25],[-2.5],[0]],
      C4xC4:[[0],[-2,0,2],[-3,-2,-1,1,0,2,3],[-2,0,2],[0]]
    };
    columns.C8xC2=columns.SA8;
    // For cyclic groups the lattice is the divisibility order. Use
    // separate columns for the prime-power chains in a product.
    if(geometry==='circle'){
      const primes=[2,3,5,7,11,13].filter(p=>size%p===0);
      if(size===30)columns[key]=[[0],[2],[0],[-2],[2],[0],[-2],[0]];
      else if(primes.length===2){
        const q=primes.find(p=>size%(p*p)!==0);
        columns[key]=[...rows.keys()].map(m=>[m===1||m===size?0:m%q===0?1:-1]);
      }
    }
    const axis=A.center.id==='G'?columns[key]:diagram&&['AGL15','Dic10'].includes(key)?
      [[0],[-1.15],[-1.55],[1.1],[key==='AGL15'?1.1:0],[0]]:diagram&&key==='A4'?[[0],[-1],[1],[-1],[0]]:
      diagram&&key==='SL23'?[[0],[-1],[1],[-1],[1],[-1],[0]]:!diagram?columns[key]:null;
    const step=key==='A4'?146:key==='DQ8'?174:108;
    let min=-1.6,max=1.6;
    [...rows.values()].forEach((row,i)=>row.forEach((h,j)=>{
      if((!diagram||A.center.id==='G')&&book[key])j=book[key][i].indexOf(h.id);
      const col=axis?.[i]?.[j]??(j-(row.length-1)/2);
      xs[h.id]=col;min=Math.min(min,col);max=Math.max(max,col);
    }));
    const margin=key==='SL23'?140:116;
    const width=(max-min)*step+2*margin;
    for(const id in xs)xs[id]=margin+(xs[id]-min)*step;
    const levels=key==='SL23'?[0,1.65,2.65,3.65,4.65,5.65,7.3]:
      key==='AGL15'?[0,1.65,1.94,2.2,4.7,6.1]:key==='Dic10'?[0,1.15,2,2.3,3.5,4.7]:[...rows.keys()].map((_,i)=>i);
    const gap=({AGL15:132,Dic10:132,D8:151,SD8:145,DQ8:184,C4rtC4:150,SA8:113,SL23:99,C4xV4:145,D4xC2:152,V4rtC4:160})[key]||110;
    return {xs,width,margin,ys:levels.map(i=>57+i*gap),height:112+levels.at(-1)*gap};
  }
  return {cayley,cycles,bounds,bend,lattice,tetra};
}
if(typeof module!=='undefined')module.exports=groupGeometry;
