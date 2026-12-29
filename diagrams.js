// Render math with the same two local fonts in HTML and native SVG.
function diagramsFor(A) {
  const {n,size,elements,byId,mul}=A;
  const exp=i=>!i?'':i===1?'r':'r^'+i;
  // Shortest alternating words in s=f and t=fr.
  const stWords=['1'];
  if(!A.custom||A.shape)for(const start of [n,size-1]){
    let x=0,w='';
    for(let i=0;i<n;i++){
      const g=i%2?3*n-1-start:start;
      x=mul(x,g); w+=g===n?'s':'t';
      if(!stWords[x])stWords[x]=w;
    }
  }
  // The exam uses a = s, b = r², with b of odd order. The stored
  // form r^i s^j determines the parity of the power of a.
  const radial=['Dic6','Dic10','Dic14'].includes(A.key);
  function word(x,notation){
    if(radial&&notation==='exam'){
      const i=x%n,j=+(x>=n),m=n/2;
      const power=(letter,k)=>!k?'':k===1?letter:letter+'^'+k;
      const a=power('a',j+2*(i%2)),b=power('b',((i+m*(i%2))/2*(A.side==='right'&&j?-1:1)+2*m)%m);
      return (A.side==='right'?a+b:b+a)||'1';
    }
    if(A.custom){
      if(notation==='st')return stWords[x];
      if(A.cycles&&notation==='perm')return A.cycles(x);
      return A.word(x,notation);
    }
    if(notation==='sr')return x<n?exp(x)||'1':'s'+exp((size-x)%n);
    if(notation==='rs'||(A.dic&&notation!=='quat'))return (exp(x%n)+(x<n?'':'s'))||'1';
    if(A.dic){
      if(A.quaternion)return ['1','i','−1','−i','j','k','−j','−k'][x];
      const unit=['','ζ','ζ^2'][x%3]+(x<n?'':'j');
      return (x%n>=3?'−':'')+(unit||'1');
    }
    if(notation==='perm')return A.cycles(x);
    if(notation==='st')return stWords[x];
    if(!x)return '1';
    if(x<n)return exp(x);
    return notation==='fr'?'f'+exp((size-x)%n):exp(x-n)+'f';
  }
  const additive=t=>['add','coords','binary'].includes(t);
  const typeLabel=(type,s)=>['S4','A5','S5'].includes(A.key)&&type==='D_3'?'S_3':additive(s.notation)?type.replaceAll('V_4','ℤ_2^2').replaceAll('C_','ℤ_'):type;
  function name(h,s) {
    if(h.id==='G')return !A.custom&&n===3 && s.notation==='perm'?'S_3':typeLabel(A.type,s);
    if(A.custom){
      const t=s.notation==='perm'&&A.shape?A.defaultNotation:s.notation==='perm'&&['truncated','octahedral'].includes(A.geometry)?'words':s.notation;
      return '⟨'+(h.gens.map(x=>word(x,t)).join(', ')||word(0,t))+'⟩';
    }
    const pairs=n===4?{sides:[4,6],corners:[7,5]}:
      n===6?{sides:[6,10],corners:[11,7],v0:[6,9],v1:[7,10],v2:[11,8]}:{};
    const gens=s.notation==='st'&&pairs[h.id]||h.gens;
    return '⟨'+(gens.map(x => word(x,n>3&&s.notation==='perm'?A.defaultNotation:s.notation)).join(', ') || '1')+'⟩';
  }
  const set = (xs,s) => '{'+xs.map(x => word(x,s.notation)).join(', ')+'}';
  function typeset(str, svg=false) {
    // Match the upright operators declared in visualalgebra.sty before letters.
    return str.replace(/_\d+\^\d+|Heis|He|UT|AGL|Fr|Dic|SD|SA|DQ|SL|GL|2[TOI]|([_^])(\d+|[a-zA-Z])|([A-Za-z])/g, (token, pos, script, letter) => {
      if(token.startsWith('_')&&token.includes('^')){
        const [sub,sup]=token.slice(1).split('^');
        if(!svg)return `<span class="scripts"><sub>${sub}</sub><sup>${sup}</sup></span>`;
        return `<tspan font-size="71%" dy=".24em">${sub}</tspan><tspan font-size="71%" dx="-${sub.length*.5}em" dy="-.86em">${sup}</tspan><tspan dy=".4402em">​</tspan>`;
      }
      if(!pos&&!letter)return token;
      const italic = /[A-Za-z]/.test(letter || script);
      if (!svg) {
        const tag = pos === '_' ? 'sub' : 'sup';
        const body = italic ? '<i>'+(letter || script)+'</i>' : script;
        return pos ? `<${tag}>${body}</${tag}>` : body;
      }
      const y = pos === '_' ? 0.22 : -0.56;
      const font = italic ? ' class="mi"' : '';
      return pos ? `<tspan${font} font-size="71%" dy="${y}em">${script}</tspan><tspan dy="${-y*.71}em">​</tspan>` :
        `<tspan${font}>${letter}</tspan>`;
    });
  }
  const math = str => `<span class="math">${typeset(str)}</span>`;
  const plain = str => str.replace(/([_^])(\d+)/g,(_,op,num)=>[...num].map(x=>
    (op==='_'?'₀₁₂₃₄₅₆₇₈₉':'⁰¹²³⁴⁵⁶⁷⁸⁹')[x]).join(''));
  const label = (x,y,str,size=23,stretch=1) => `<text${stretch<1?` transform="scale(${stretch} 1)"`:''} x="${x}" y="${y+size*.28}" text-anchor="middle" class="math" font-size="${size}">${typeset(str,true)}</text>`;
  // Edge colors from visualalgebra.sty, independent of class and coset fills.
  const [red,blue,green,purple,orange]=['#ff0000','#0000ff','#3cac13','#D287FF','#ff8000'];
  const cycleInk=[red,blue,green,purple,orange,'#00b9ce','#ff419f'];
  const colors=elements.map(x=>x<n?['#888',red,'#b74283',purple,'#796234','#c66529'][x]:
    x===size-1?'#3cac13':[blue,orange,'#008e99','#ac4795','#805e21'][x-n]);
  const fills=['#bde8d8','#ffd3b1','#c6dbff','#e2cef8','#fff1ab','#ffcada','#b8e5ef','#e0e2be','#e5c9df','#c9dcde','#fadece','#e1e4e8'];
  const symColors=elements.map(x=>x<n?x===0?'#acb1b5':2*x===n?'#e4b7ff':Math.min(x,n-x)===1?'#ff9696':'#ffd291':
    n%2?'#cdb4ec':x%2?'#bbd7b6':'#99bfff');
  if(A.custom){
    const extra=['#00b9ce',purple,orange,'#8ab81b','#fb4388','#368fff','#00bd8a','#ad4dff'];
    fills.push('#e8e1ff','#c6ebf3','#fae7b9','#ffddee','#e0f3cf','#ffccbc','#d4d6ff','#def1ae','#ffe0a4','#d1efeb','#f1d5f1','#c3dae8');
    while(fills.length<size)fills.push(`hsl(${fills.length*137%360} 74% 82%)`);
    elements.forEach(x=>colors[x]=[red,blue,'#3cac13'][A.gens.indexOf(x)]||extra[x%8]);
    if(A.shape||['SD8','SA8','SD16','SA16'].includes(A.key))colors[size-1]='#3cac13';
    if(A.gens.length>=4)colors[A.gens[3]]='#D287FF';
    if(A.gens.length===5)colors[A.gens[4]]=orange;
    if(A.key==='Q8rtC9'||A.key==='V4rtC9'||A.key==='V4rtC27'||A.key==='Q8rtC27'||A.key==='AGL18'||A.geometry==='metacyclic'&&size>=40)Object.assign(colors,{[A.gens[1]]:red,1:blue});
    if(A.key==='C7rtC6')colors[A.graphGens[1]]=blue;
    if(A.key==='WV')Object.assign(colors,{2:green,16:blue});
    if(A.key==='DQ16')Object.assign(colors,{23:red,16:blue,24:green,8:purple});
    if(A.key==='DQ8')Object.assign(colors,{11:red,8:blue,12:'#3cac13',1:'#b74283',4:'#008e99'});
    A.elementClasses.forEach((c,i)=>c.forEach(x=>symColors[x]=!x?'#acb1b5':A.center.members.includes(x)&&A.center.id!=='G'&&A.center.members.length===2?'#e4b7ff':
      ['','#ff9696','#99bfff','#bbd7b6','#ffd291','#d6b7ed','#eaaebc','#92d6d6'][i]||fills[i]));
  }
  const actions=elements.map(x=>A.dic||A.custom?'Order '+A.order(x):x===0?'Identity':x<n?360*Math.min(x,n-x)/n+'° '+(x*2>n?'clockwise ':x*2<n?'counterclockwise ':'')+'rotation':
    x===n?'Vertical axis':x===1.5*n?'Horizontal axis':'Reflection');
  // Generator colors follow the element even if its word or position changes.
  const solids=typeof module==='undefined'?Polyhedra:require('./polyhedra');
  const palette = gens => {
    if(gens&&(A.key==='A5'||solids.entries.some(e=>e.group===A.key&&e.layout.startsWith('polyhedral')&&
        e.gens.length===gens.length&&e.gens.every((g,i)=>g===gens[i])))){
      const c=colors.slice();
      gens.forEach((x,i)=>c[x]=cycleInk[i]);
      return c;
    }
    if(A.center.id==='G'&&gens?.length>1&&!A.same(gens,A.gens)){
      const c=[...colors];
      gens.forEach((x,i)=>{if(i<4)c[x]=[red,blue,'#3cac13','#D287FF'][i]});
      return c;
    }
    if(A.key==='S4xC2'&&gens&&A.same(gens,A.alternate)){
      return colors.map((c,x)=>({4:red,13:blue,24:green})[x]||c);
    }
    if((A.key==='S4'&&gens?.length>1&&!A.same(gens,A.gens))||(radial&&gens?.[0]===n&&gens[1]===2)){
      const c=colors.slice();
      gens.forEach((x,i)=>{if(i<3)c[x]=[red,blue,green][i]});
      return c;
    }
    if(A.key==='SL23'&&gens?.includes(1)&&!gens.includes(13))return colors.map((c,x)=>x===1?blue:c);
    if(A.key==='Dic10'&&gens?.includes(2)&&!gens.includes(1))return colors.map((c,x)=>x===2?red:c);
    return colors;
  };
  const polar = (i,n,r) => [270+r*Math.cos(i*2*Math.PI/n),196-r*Math.sin(i*2*Math.PI/n)];
  const geometry=(typeof module==='undefined'?groupGeometry:require('./geometry'))(A,polar);
  const geo=A.custom?geometry:null;
  function layout(s) {
    if(A.geometry==='cyclicPair'&&(!s.layout||s.layout==='auto')&&!s.factors){
      s={...s,layout:size===64||A.center.id==='G'?'layers':A.cyclicFactors(s.gens)?'alignB':'rows'};
    }
    if(s.factors?.[1].normal&&s.layout==='auto'){
      const [a,b,c]=s.gens,m=A.order(a);
      // D_(2m) = D_m × C₂. Each copy of D_m occupies two adjacent
      // rings. Keep all the central involution steps on the same spokes.
      // The same four rings display C_m × V₄ with both involutions
      // joining adjacent copies of the cyclic factor.
      const klein=s.factors.find(h=>h.type==='V_4');
      const cyclic=s.factors.find(h=>h.gens.length===1&&h.members.length>2);
      if(['D6','D10','D14'].includes(A.key)||klein&&cyclic){
        const [step,u,v]=klein?[cyclic.gens[0],...klein.gens]:[a,b,c];
        const count=A.order(step);
        const pts=[];
        for(let i=0,x=0;i<count;i++,x=A.step(x,step)){
          const y=A.step(x,u);
          [x,y,A.step(y,v),A.step(x,v)].forEach((z,j)=>pts[z]=polar(i,count,90+j*84));
        }
        return {pts,layers:true,width:count,rimGenerator:step};
      }
      // Use concentric cycles alongside the rectangular product view.
      if(s.gens.length===2&&m>2&&A.order(b)>2&&A.center.id==='G'){
        const pts=[];
        for(let j=0,y=0;j<A.order(b);j++,y=A.step(y,b)){
          for(let i=0,x=y;i<m;i++,x=A.step(x,a))pts[x]=polar(i,m,Math.max(82,m*13)+86*(A.order(b)-1-j));
        }
        return {pts,layers:true,width:m};
      }
    }
    // Relabel the standard drawing when the chosen factors give an
    // equivalent generating tuple, keeping squares and rings intact.
    if(s.factors&&s.layout==='auto'&&s.gens.some((g,i)=>g!==A.gens[i])){
      const images=A.generatorImages(s.gens);
      if(images){
        const plan=layout({...s,factors:null,gens:A.gens}),pts=[];
        images.forEach((x,i)=>pts[x]=plan.pts[i]);
        return {...plan,pts};
      }
    }
    if(A.key==='A5'&&(['pentagons','triangles','decagons'].includes(s.layout)||
      ((!s.layout||s.layout==='auto')&&!A.same(s.gens||A.graphGens,A.gens))))return geometry.cayley({...s,layout:!s.layout||s.layout==='auto'?'standard':s.layout});
    if(s.layout?.startsWith('polyhedral'))return solids.flat(A,s.layout);
    if(A.key==='S4'&&['nauru','permutahedron','rhombi'].includes(s.layout))return geometry.cayley(s);
    if(s.layout==='spokes'){
      const pts=[];
      for(let j=0,y=0;j<n/2;j++,y=A.step(y,2)){
        for(let i=0,x=y;i<4;i++,x=A.step(x,n))pts[x]=polar(i,4,82*(n/2-j));
      }
      return {pts,spokes:true};
    }
    if(s.layout==='alignA'||s.layout==='alignB'){
      const [a,b]=A.cyclicFactors(s.gens);
      const cols=A.order(a),rows=A.order(b),pts=[];
      // In a right graph, aⁱbʲ aligns b and bʲaⁱ aligns a. Building the
      // words with step() reverses those products in a left graph.
      const columns=s.layout==='alignB';
      for(let j=0,y=0;j<rows;j++,y=A.step(y,b)){
        for(let i=0,x=0;i<cols;i++,x=A.step(x,a)){
          const v=columns?A.step(x,y):A.step(y,x);
          pts[v]=[270+104*(i-(cols-1)/2),196+geometry.rowGap(cols,rows)*(j-(rows-1)/2)];
        }
      }
      return {pts,grid:true,split:true,width:cols,height:rows};
    }
    if(s.layout==='polygon'){
      const pts=[];
      let x=0;
      for(let i=0;i<size;i++){
        pts[x]=polar(i,size,Math.max(166,size*13));
        x=A.step(x,s.gens[i%2]);
      }
      return {pts,polygon:true};
    }
    const automatic=!s.layout||s.layout==='auto';
    if(A.side==='right'||A.center.id==='G'||(A.geometry==='diquaternion'&&automatic))return bookLayout(s);
    // Transfer the book's layout through word reversal. This keeps the
    // triangles, radial edges and alternating walks intact on the left.
    let sites=A.sites;
    if((automatic||s.layout==='fourFirst')&&['metacyclic','affine','action20'].includes(A.geometry)){
      // Order each layer by bʲaⁱ so multiplication by b stays radial.
      const n=A.kernel||5;
      sites=elements.map(x=>{
        const b=x-x%n;
        return b+mul(A.inverse(b),x);
      });
      if(s.relabel)return bookLayout({...s,relabel:false});
    }
    const plan=bookLayout({...s,gens:s.gens?.map(x=>sites[x])});
    return {...plan,pts:sites.map(x=>plan.pts[x]),...(plan.depth?{depth:sites.map(x=>plan.depth[x])}:{}),...(plan.sites?{sites:plan.sites.map(x=>sites[x])}:{})};
  }
  function bookLayout(s) {
    if(A.dic||['Q16','Q32','Q64','Dic10','Dic12','Dic14'].includes(A.key)){
      if(s.layout==='octagon'){
        // Chapter 2 places the four elements of each coset of ⟨s⟩
        // on one circle, with the red arrows running along the axes.
        return {quarters:true,pts:elements.map(x=>polar((x%n>=n/2?2:0)+(x>=n?1:0),4,82*(n/2-x%(n/2))))};
      }
      if(['auto','rings','offset',undefined].includes(s.layout)){
        const r=Math.max(80,13*n),offset=s.layout==='offset';
        const inner=r,outer=r+(offset?Math.max(90,11*n):90);
        return {dicRings:true,pts:elements.map(x=>polar(x%n+(x>=n&&offset?n/4:0),n,x<n?outer:inner))};
      }
    }
    if(geo)return geo.cayley(s);
    const twoFlips = !A.dic && s.gens.length === 2 && s.gens.every(x => x >= n) && A.generated(s.gens).id==='G';
    const rings = A.dic || s.layout === 'rings' || (s.layout === 'auto' && !twoFlips);
    if (rings) return {rings, pts:elements.map(x => polar(x%n,n,x<n ? 159 : 79.5))};
    const pts = [];
    let v = 0;
    const step = twoFlips ? s.gens : [n,n+1];
    for (let i=0; i<size; i++) {
      pts[v] = polar(i+(n===3?1.5:0),size,166);
      v = mul(v,step[i%2]);
    }
    return {rings, pts};
  }
  const frame = (body, description, cls='',viewBox='65 0 410 392') => `<svg class="figure ${cls}" viewBox="${viewBox}" role="group" aria-label="${description}">${body}</svg>`;
  const path = (d,color,width=3.1) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
  // Quadratic curves, trimmed at the target circle. Draw the tip in the tangent direction.
  // Use the same silhouette and tangent for arcs, chords and curved edges.
  function head(point,angle,color,length,tip){
    const offset=tip?-1:-.5;
    return `<path transform="translate(${point}) rotate(${angle*180/Math.PI}) scale(${length}) translate(${offset},0)" fill="${color}" d="M1 0 0 -.36 .25 0 0 .36Z"/>`;
  }
  function edge(a,b,color,bend=0,arrow=false,radius=24,along=.5,length=18,tip=Diagrams.atTip,offset=0) {
    const dx=b[0]-a[0], dy=b[1]-a[1], len=Math.hypot(dx,dy);
    if(!len)return '';
    const c=[a[0]+along*dx-dy*bend/len,a[1]+along*dy+dx*bend/len];
    const full=path(`M${a} Q${c} ${b}`,color);
    if(!arrow)return full;
    const at=t=>a.map((v,i)=>(1-t)**2*v+2*t*(1-t)*c[i]+t*t*b[i]);
    // Locate the visible endpoints at the vertex outlines.
    function boundary(point,start){
      let lo=0,hi=1;
      for(let i=0;i<15;i++){
        const t=(lo+hi)/2,p=at(t);
        if((Math.hypot(point[0]-p[0],point[1]-p[1])<radius+1.5)===start)lo=t;
        else hi=t;
      }
      return (lo+hi)/2;
    }
    const end=boundary(b,false),start=along===.5?1-end:boundary(a,true);
    let t=tip?end:.5+offset;
    // Asymmetric bends move the halfway point along the visible curve.
    if(!tip&&along!==.5){
      const samples=Array.from({length:17},(_,i)=>at(start+(end-start)*i/16));
      const distances=[0];
      samples.slice(1).forEach(([x,y],i)=>distances.push(distances[i]+Math.hypot(x-samples[i][0],y-samples[i][1])));
      const half=distances[16]/2,i=distances.findIndex(d=>d>=half);
      if(i>0)t=start+(end-start)*(i-1+(half-distances[i-1])/(distances[i]-distances[i-1]))/16;
    }
    const point=at(t),q=a.map((v,i)=>v+t*(c[i]-v));
    const angle=Math.atan2(point[1]-q[1],point[0]-q[0]);
    const available=(end-start)*Math.hypot(dx,dy,bend);
    return (tip?path(`M${a} Q${q} ${point}`,color):full)+head(point,angle,color,Math.min(length,Math.max(7,available*.85)),tip);
  }
  function arc(a,b,color,radius=23,length=18,tip=Diagrams.atTip) {
    const R=Math.hypot(a[0]-270,a[1]-196);
    const angle=p=>Math.atan2(p[1]-196,p[0]-270);
    const sign=Math.sign(Math.sin(angle(b)-angle(a)));
    if(!length)return path(`M${a} A${R} ${R} 0 0 ${+(sign>0)} ${b}`,color);
    const delta=2*Math.asin(Math.min(1,Math.hypot(b[0]-a[0],b[1]-a[1])/(2*R)));
    const t=tip?angle(b)-sign*2*Math.asin(Math.min(1,(radius+1.5)/(2*R))):angle(a)+sign*delta/2;
    const point=[270+R*Math.cos(t),196+R*Math.sin(t)];
    return path(`M${a} A${R} ${R} 0 0 ${+(sign>0)} ${tip?point:b}`,color)+
      head(point,t+sign*Math.PI/2,color,Math.min(length,Math.max(7,(R*delta-2*radius-3)*.85)),tip);
  }
  function appearance(s,h) {
    const chosen = h?.members;
    const colors = [], focus = [], dim = [], secondary = [];
    let sets;
    if (h && ['left','right','quotient'].includes(s.mode)) {
      sets = A.cosets(chosen,s.mode==='quotient'?A.side:s.mode);
      sets.forEach((coset,i) => coset.forEach(v => colors[v]=fills[i]));
    } else if (h && ['normalizer','compare'].includes(s.mode)) {
      elements.forEach(v => colors[v]=byId[h.normalizer].members.includes(v)?'#bfbfff':'#ffbfbf');
    } else if (h && s.mode==='conjugates') {
      h.conjugates.forEach((id,i)=>byId[id].members.forEach(v=>colors[v] = colors[v]?'#fff1ab':fills[i]));
    } else if (s.mode==='product' && h) {
      h.members.forEach(v=>colors[v]=fills[0]);
      byId[s.complement].members.forEach(v=>colors[v]=v ? fills[1] : '#ffef99');
    } else if (h && s.mode==='failure') {
      const {g,y,end}=A.obstruction(h,s.gens);
      [0,y].forEach(v=>colors[v]=fills[0]);
      colors[g]=fills[1]; colors[end]=fills[2];
    } else if (h) {
      chosen.forEach(v=>colors[v]=fills[0]);
      elements.filter(v=>!chosen.includes(v)).forEach(v=>dim[v]=true);
    }
    if(h) chosen.forEach(v=>focus[v]=true);
    if(s.mode==='conjugates' && h) h.conjugates.forEach(id => secondary.push(id));
    if(s.mode==='product') secondary.push(s.complement);
    if(s.mode==='normalizer' && h) secondary.push(h.normalizer);
    return {colors, focus, dim, sets, secondary};
  }
  function square(x,highlight) {
    const fill=['','#ff8989','#fffca7','#99bfff','#9befa4'];
    const coords=[[-19,-19],[0,-19],[0,0],[-19,0]];
    return `<rect class="halo" x="-27" y="-27" width="54" height="54" rx="6"/>
      <rect class="disc" x="-23" y="-23" width="46" height="46" rx="4" fill="${highlight||'white'}"/>
      <g class="tiles">${A.square(x).map((n,i)=>{
        const [a,b]=coords[i];
        return `<rect x="${a}" y="${b}" width="19" height="19" fill="${highlight || fill[n]}"/>
          <text x="${a+9.5}" y="${b+14}" text-anchor="middle" font-size="13" font-weight="600">${n}</text>`;
      }).join('')}</g>`;
  }
  function elementLabel(x,y,w,font,radius=23){
    if(!w.startsWith('(')||w.length<=5)return label(x,y,w,font);
    if(w.includes(','))return label(x,y,w,13);
    const parts=w.match(/\([\d ]+\)c?/g);
    if(!parts)return label(x,y,w,font);
    if(parts.length===1&&w.includes(' ')){
      const digits=w.slice(1,-1).split(' '),mid=Math.ceil(digits.length/2);
      return label(x,y-6,'('+digits.slice(0,mid).join(' '),10)+
        label(x,y+6,digits.slice(mid).join(' ')+')',10);
    }
    if(parts.length===1)return label(x,y,w,Math.min(font,(3.4*radius)/w.length));
    const step=parts.length>=3?39/parts.length:radius*.66;
    return parts.map((part,i)=>label(x,y+(i-(parts.length-1)/2)*step,part,
      Math.min(step,3.55*radius/part.length))).join('');
  }
  function matrixLabel(x,s){
    const entries=A.matrix(x,s.signed),d=Math.sqrt(entries.length);
    const half=(d-1)/2, dx=d===2?18:13, dy=d===2?16:12;
    const w=d===5?33:d===4?26:d===3?21:20, h=d===5?30:d===4?24:d===3?19:16;
    return `<g class="matrix-label" aria-label="Matrix ${entries.map(plain).join(', ')}">
      <path d="M${4-w} -${h}h-4v${2*h}h4 M${w-4} -${h}h4v${2*h}h-4" fill="none" stroke="currentColor" stroke-width="1.2"/>
      ${entries.map((v,i)=>label((i%d-half)*dx,((i/d|0)-half)*dy,v,d===2?14:10.5)).join('')}</g>`;
  }
  const disc=s=>s.matrices?({4:28,9:31,16:38,25:46})[A.matrix(0).length]:s.radius||23;
  // Estimate the label in em, counting scripts at their printed size.
  const em=str=>Array.from(str.replace(/[_^](\d+)/g,(_,v)=>':'.repeat(v.length))).reduce((w,c)=>
      w+('  '.includes(c)?0.17:c===','?0.29:c===':'?0.36:'⟨⟩'.includes(c)?0.39:'GACDQ'.includes(c)?0.78:0.54),0);
  function vertexFont(w,s){
    if(s.radius&&s.notation==='perm')return Math.min(22,s.radius*1.7/(.5*w.length-.2));
    if(s.radius)return Math.min(s.radius*1.02,1.68*s.radius/em(w));
    if(s.notation==='maps'&&w.length>=3)return 14;
    if(A.key==='S4xC2'||A.key==='2O'||A.key==='2I'||A.key==='GL23')return Math.min(23,38/em(w));
    if(s.notation==='perm')return 16;
    if(/^[a-zA-Z]+(?:\^\d+[a-zA-Z]*)+$/.test(w))return Math.min(23,Math.floor(37/(em(w)-0.08*(w.match(/[rs]/g)?.length||0))));
    if(A.geometry==='action20'&&w.length>3)return 18;
    return w.length>=6?13:w.length>4?15:w.length>3?20:23;
  }
  function vertex(x,p,s,look,cycle=false) {
    const w=word(x,s.notation);
    const showOrder=s.showOrder&&!cycle;
    const target=s.compare?'data-do="trace-'+(s.traceIds?.[x]??x)+'"':'data-v="'+x+'"';
    const description=s.byOrder?'Compare elements of this order.':s.compare?'Choose this starting vertex.':'Centralizer '+plain(name(A.centralizers[x],s))+'. Select its cyclic subgroup.';
    const active=look.focus[x], byClass=s.colorClasses && s.mode==='elements';
    const bg=byClass ? symColors[x] : look.colors[x] || (cycle && s.cycleColor?symColors[x]:'#dfe1e3');
    return `<g transform="translate(${p})" ${target} ${s.byOrder&&A.center.members.includes(x)?'data-central':''} tabindex="0" role="button" class="vertex ${look.dim[x]?'dim':''} ${active?'active':''}"
      aria-label="${plain(w)}, ${showOrder?'Order '+A.order(x):actions[x]}. ${description}">
      ${s.squares?square(x,byClass?bg:s.mode==='elements'?null:look.colors[x]):`<circle class="halo" r="${disc(s)+5}"/><circle r="${disc(s)}" class="disc"${byClass||cycle&&s.cycleColor&&!look.colors[x]?' data-class-fill="true"':''} fill="${bg}"/>
      ${s.matrices?matrixLabel(x,s):s.bare?'':showOrder?label(0,0,String(A.order(x))):elementLabel(0,0,w,vertexFont(w,s),disc(s))}`}
    </g>`;
  }
  // In the coordinates x·y (y·x for left multiplication), a step in
  // the complement fixes the column. Normality keeps a step in N in its
  // row, where the action may change the step from one row to the next.
  function productGrid([normal,complement]){
    function ordered(h){
      // Walk a generator cycle at a time, reversing alternate passes
      // through involution pairs so a Klein factor outlines a rectangle.
      const g=h.gens[0], row=[];
      if(h.gens.length===2&&2*A.order(g)===h.members.length&&A.order(h.gens[1])===2){
        // Match reflection pairs with nested, noncrossing arcs.
        for(let x=0;row.length<A.order(g);x=A.step(x,g))row.push(x);
        return row.concat(row.map(x=>A.step(x,h.gens[1])).reverse());
      }
      for(const start of h.members){
        if(row.includes(start))continue;
        const cycle=[start];
        for(let x=A.step(start,g);x!==start;x=A.step(x,g))cycle.push(x);
        if(cycle.length===2&&row.length%4===2)cycle.reverse();
        row.push(...cycle);
      }
      return row;
    }
    const xs=ordered(normal),ys=ordered(complement),pts=[];
    const dx=xs.length>ys.length?94:Math.min(210,110*ys.length/xs.length);
    const dy=ys.length>xs.length?100:Math.min(300,Math.max(124,74*xs.length/ys.length));
    ys.forEach((y,j)=>xs.forEach((x,i)=>{
      pts[A.step(x,y)]=[270+(i-(xs.length-1)/2)*dx,196+(j-(ys.length-1)/2)*dy];
    }));
    return {pts,grid:true,width:xs.length,height:ys.length};
  }
  function cayley(s,h) {
    // Override only this drawing. Keep the selected notation for hover and linked views.
    if(A.key==='A4'&&(s.thumbnail||s.previewHeadSize||s.compare)){
      const tiny=!!s.previewHeadSize;
      s={...s,radius:tiny?16:19,previewHeadSize:tiny?49:27};
    }
    if(s.showOrder)s={...s,matrices:false,squares:false,bare:false};
    if(['spokes','octagon','rhombi'].includes(s.layout))s={...s,radius:28};
    if(['nauru','permutahedron'].includes(s.layout))s={...s,radius:32};
    const {pts,polyhedral,rim,rimGenerator,octagons,rings,quarters,dicRings,grid,split,polygon,spokes,layers,width,height,depth,triangles,modularRings,affineRings,quaternionRings}=s.layout==='product'?productGrid(s.factors):layout(s);
    if(rim)s={...s,radius:31};
    const look=appearance(s,h),cs=palette(s.gens).slice();
    if(s.factors){
      const ink=[[blue,'#168aff','#784dff','#00adc4'],[red,'#ff3981','#ff7438']];
      s.factors.forEach((factor,i)=>factor.gens.forEach((g,j)=>cs[g]=ink[i][j]));
    }
    const failure = h && s.mode==='failure' ? A.obstruction(h,s.gens) : null;
    const gens = failure ? [...new Set([...s.gens, failure.g])] : s.gens;
    const bounds=s.factors&&!grid?pts.slice():null;
    let lines='',gridPad=disc(s)+12,sidePad=gridPad,outerRadius=0;
    const span=Math.max(...[0,1].map(i=>{
      const axis=pts.map(p=>p[i]);
      return Math.max(...axis)-Math.min(...axis);
    }));
    // Match the order-18 plane diagrams, with a lower cap for dense graphs.
    const base=s.previewHeadSize||Math.max(16,Math.min(size>=24?19:24,(span+2*disc(s))*.04));
    const headSize=(rim?33:base)*Diagrams.headSizes[s.headSize||Diagrams.headSize];
    const atTip=s.atTip??Diagrams.atTip;
    const standard=octagons&&A.same(gens,A.gens);
    for (const g of standard?[...gens].reverse():gens) for (const x of elements) {
      const y=A.step(x,g), arrow=A.order(g)>2;
      if (x===y||(!arrow && x>y)) continue;
      const a=pts[x], b=pts[y], reverse=gens.includes(A.inverse(g)) && arrow;
      let bend=reverse?34:0,along=.5;
      // Bends belong to the displayed sites. On a left Cayley graph the
      // second ring is relabeled by s r^i = r^(-i) s.
      const u=A.sites[x],v=A.sites[y];
      if(spokes&&g===2){
        if(Math.hypot(a[0]-b[0],a[1]-b[1])>90)bend=52+7*n;
      }else if(dicRings&&s.layout==='offset'&&g===n){
        // A quarter-turn ends on a spoke for n divisible by four,
        // and between two spokes otherwise. Clear the nearer neighbor
        // with the same curvature on all blue edges in each case.
        bend=n<10?({4:72,6:98,8:108})[n]:n*(n%4?12:18);
      }else if(dicRings&&g>=n&&u>=n)bend=Math.max(74,6*n+32);
      else if(quarters){
        const opposite=(u<n)===(v<n) && (u%n<n/2)!==(v%n<n/2);
        if(opposite)bend=46+10*n;
        else if(Math.abs(u%3-v%3)===2 && n===6)bend=72;
      }else if(A.dic && g>=n){
        if(u%n!==v%n)bend=82;
      }else if(rings){
        if(2*g===n && x<n)bend=248;
        else if(g===1.5*n)bend=108;
        else if(arrow)bend=x<n?42:-26;
      }
      const onEdge = failure && failure.g===g && ([0,failure.y].includes(x)||(!arrow&&[0,failure.y].includes(y)));
      const faded = failure ? !onEdge : look.dim[x] || look.dim[y];
      const angle=p=>Math.atan2(p[1]-196,p[0]-270);
      // A multi-step arc on a single circle passes through intervening
      // vertices and shares their arrowheads. Only neighbors use the rim.
      const single=s.layout==='circle'||(A.geometry==='circle'&&(!s.layout||s.layout==='auto'));
      const jump=single&&Math.acos(Math.cos(angle(a)-angle(b)))>2*Math.PI/size+.001;
      const circle=!polyhedral&&geo&&A.key!=='A5'&&!(A.key==='GL23'&&octagons&&g===2)&&!grid&&!jump&&!quarters&&!dicRings&&!['extraspecial','wreath','binary','grid','tetra','tetraProduct','double','hypercube','swap','affine','truncated','plane','action20'].includes(A.geometry)&&arrow&&Math.abs(Math.hypot(a[0]-270,a[1]-196)-Math.hypot(b[0]-270,b[1]-196))<.1&&
        (A.key==='C3'&&single||Math.acos(Math.cos(angle(a)-angle(b)))<=Math.PI/2+.01) && (A.geometry!=='rings'||g===1||g===n-1);
      if(!polyhedral&&(geo||s.factors)&&!split&&!spokes&&!depth&&s.layout!=='prism'&&s.layout!=='product'){
        if(jump&&!reverse&&Math.acos(Math.cos(angle(a)-angle(b)))<1.2){
          bend=Math.sign(Math.sin(angle(b)-angle(a)))*65;
        }
        if(s.factors)[bend,along]=geometry.productBend(pts,x,y,disc(s),bend);
        else if(standard){
          const radius=p=>Math.round(Math.hypot(p[0]-270,p[1]-196));
          bend=g===A.gens[1]&&radius(a)+radius(b)===252?28:0;
        }else bend=geometry.bend(pts,x,y,disc(s),bend,grid);
        if(!grid&&!single&&A.geometry==='action20'){
          const dx=b[0]-a[0],dy=b[1]-a[1];
          if(!dy&&Math.abs(dx)>90)bend=Math.sign(dx)*(Math.abs(dx)===180?74:-91);
          if(!dx&&dy<0)bend=(a[0]<=270?-1:1)*90;
        }
        if(!grid&&!single&&!layers&&A.geometry==='grid'&&Math.hypot(a[0]-b[0],a[1]-b[1])>270){
          const side=A.key==='C3xC3'?3:A.key==='C5xC5'?5:4;
          if(g===1)bend=(u<size/2?1:-1)*Math.sign(a[0]-b[0])*98;
          if(g===(s.factors?s.gens[1]:side))bend=(u%side<side/2?-1:1)*98;
        }
      }
      const primary=g===(rimGenerator??s.gens[0]);
      if(layers&&s.factors&&!primary){
        const delta=Math.hypot(...b.map((v,i)=>v-a[i]));
        bend=delta>120?Math.sign(Math.hypot(a[0]-270,a[1]-196)-Math.hypot(b[0]-270,b[1]-196))*86:0;
        along=.5;
      }
      if(s.layout==='product'){
        // Arcs of opposite orientation stay on opposite sides of a
        // line. Keep the longest return on the outside of the grid.
        const dx=b[0]-a[0],dy=b[1]-a[1],horizontal=!dy;
        const span=Math.abs(dx||dy);
        const step=horizontal?Math.abs(pts[s.factors[0].gens[0]][0]-pts[0][0]):
          Math.abs(pts[s.factors[1].gens[0]][1]-pts[0][1]);
        const distance=Math.round(span/step);
        const factor=s.factors[horizontal?0:1];
        const outer=horizontal?(a[1]<196?-1:1):(a[0]<270?1:-1);
        const lane=factor.gens.indexOf(g);
        const sign=outer*Math.sign(dx||dy)*(lane%2?-1:1);
        bend=distance<=1?0:sign*Math.max(86+lane*10,span*(lane?.29:.21));
        if(horizontal)gridPad=Math.max(gridPad,Math.abs(bend)/2+10);
        else sidePad=Math.max(sidePad,Math.abs(bend)/2+10);
      }else if(grid){
        const dx=b[0]-a[0],dy=b[1]-a[1];
        // On two rows put each return arrow on the outside. Leave
        // the entire strip between them for the connecting edges.
        const two=height===2;
        if(two&&dy===0&&Math.abs(dx)>105){
          const wrap=Math.abs(dx)===(width-1)*(split?104:94);
          const side=(a[1]<196?-1:1)*Math.sign(dx);
          bend=side*(wrap?Math.max(96,Math.abs(dx)*.27):Math.sign(dx)*100);
        }else if(split){
          const preferred=!dy&&Math.abs(dx)>105?96:
            !two&&!dx&&Math.abs(dy)>117?86*Math.sign(dy)*(a[0]<270?1:-1):0;
          bend=geometry.bend(pts,x,y,disc(s),preferred,true);
        }else if(!dy&&Math.abs(dx)>100)bend=geometry.bend(pts,x,y,disc(s),-Math.sign(dx)*84);
        // Between two rows, the blue steps show the action directly.
        if(two&&dy)bend=0;
        const normal=Math.abs(bend)/(2*Math.hypot(dx,dy));
        gridPad=Math.max(gridPad,Math.abs(dx)*normal+12);
        sidePad=Math.max(sidePad,Math.abs(dy)*normal+12);
      }
      if(layers&&primary&&width===2){
        // Nested involutions would otherwise cover one another.
        const r=Math.abs(a[0]-270),level=Math.round((r-82)/86);
        bend=(level%2?1:-1)*Math.sign(a[0]-b[0])*r*1.25;
      }
      const around = circle&&!depth&&s.layout!=='prism' || layers&&primary&&width>2 || spokes&&g===n ||
        (quarters ? g===n||g===1.5*n : (rings||dicRings) && (g===1||g===n-1));
      const radius=disc(s);
      // Keep each local c-cycle triangular even when two of its corners
      // happen to be equidistant from the center of the entire drawing.
      const triangle=triangles&&x%9===y%9;
      if(triangle&&!reverse)bend=0;
      // Use a chord if the shorter rim arc passes through another vertex.
      const distance=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
      const ring=p=>Math.hypot(p[0]-270,p[1]-196);
      const chord=distance(a,b);
      // The alternating involutions on the Pauli rim are undirected arcs.
      const pauliRim=A.geometry==='pauliCover'&&Math.abs(ring(a)-420)<.1&&Math.abs(ring(b)-420)<.1&&chord<150||A.geometry==='pauli'&&!grid&&!single&&Math.abs(ring(a)-197)<.1&&
        Math.abs(ring(b)-197)<.1&&chord<ring(a);
      const outside=rim&&ring(a)>rim-2&&ring(b)>rim-2;
      if(s.layout==='decagons'&&Math.abs(a[0]-b[0])>870)bend=(b[1]-a[1])*(b[0]-a[0])<0?44:-44;
      const onRim=(outside||pauliRim||around||quaternionRings&&Math.abs(ring(a)-ring(b))<.1)&&!reverse&&!triangle&&!pts.some(p=>p!==a&&p!==b&&
        Math.abs(ring(p)-ring(a))<.1&&distance(p,a)<chord-.1&&distance(p,b)<chord-.1);
      let offset=0;
      if(modularRings&&!reverse){
        const step=Math.round(Math.acos(Math.cos(angle(b)-angle(a)))*9/(2*Math.PI));
        if(Math.abs(ring(a)-ring(b))<.1){
          if(step===2||step===4)bend=0;
          // Keep midpoint heads clear of radial crossings and the star center.
          if(step===2)offset=Math.min(.13,headSize*1.15/chord);
          if(step===4)offset=.17;
        }else if(step===0&&chord<100){
          // The two short blue steps bow away from the long return arc.
          bend=20;
        }
      }
      if(affineRings&&!reverse&&!s.factors){
        // Word reversal here is inversion, so the same paths run backwards.
        const sign=A.side==='left'?-1:1;
        if(g===1){along=.5;bend=sign*affineRings[u]}
        if(g===35||g===7){along=.5;bend=chord>400?sign*(g===35?174:-174):0}
      }
      if(A.key==='C8dotC4'&&s.layout==='auto'&&!s.factors&&g===8&&!reverse){
        // Keep the spiral halfway between the two rims at mid-step.
        const turn=Math.atan2(Math.sin(angle(b)-angle(a)),Math.cos(angle(b)-angle(a)));
        bend=Math.abs(turn)<.01?0:(Math.abs(turn)<1?39:ring(a)>300?116:48);
      }
      if(quaternionRings&&chord>100){
        // In the four-ring quotient, bow the longer involution edges
        // past the arrowheads on the intervening red rings.
        if((A.key==='V4rtC9'||A.key==='V4rtC27')&&g<4)bend=.57*chord;
        else if(g===1)bend=Math.min(A.key==='Q8rtC27'?76:155,chord*.38);
      }
      const line=onRim?arc(a,b,cs[g],radius,arrow?headSize:0,atTip):
        edge(a,b,cs[g],bend,arrow,radius,along,headSize,atTip,offset);
      if(bounds&&onRim)outerRadius=Math.max(outerRadius,ring(a));
      if(bounds&&!onRim&&bend){
        // Include the coordinate extrema of re-routed edges in the SVG.
        const dx=b[0]-a[0],dy=b[1]-a[1],scale=bend/Math.hypot(dx,dy);
        const c=[a[0]+along*dx-dy*scale,a[1]+along*dy+dx*scale];
        for(const i of [0,1]){
          const t=(a[i]-c[i])/(a[i]-2*c[i]+b[i]);
          if(t>0&&t<1)bounds.push(a.map((v,j)=>(1-t)**2*v+2*t*(1-t)*c[j]+t*t*b[j]));
        }
      }
      const far=depth&&depth[x]+depth[y]<0;
      lines += `<g data-from="${x}" data-to="${y}" data-gen="${g}" class="link ${rim?'outer-face ':''}${far?'rear ':''}${faded?'dim':''}">${line}</g>`;
    }
    if(depth){
      const nodes=[...elements].sort((x,y)=>depth[x]-depth[y]).map(x=>
        `<g class="${depth[x]<0?'rear':''}">${vertex(x,pts[x],s,look)}</g>`).join('');
      return frame(lines+nodes,'Truncated cuboctahedron · Drag to rotate','cube-solid','-235 -309 1010 1010');
    }
    // A polygon's vertices can leave part of its circumscribed circle
    // outside their bounding box, especially for triangles.
    if(outerRadius)bounds.push([270-outerRadius,196-outerRadius],[270+outerRadius,196+outerRadius]);
    if(bounds)return frame(lines+elements.map(x=>vertex(x,pts[x],s,look)).join(''),'Cayley graph of '+plain(A.type),'',geometry.bounds(bounds,39).join(' '));
    if(quarters||dicRings||spokes||layers||affineRings){
      const r=Math.max(...pts.map(([x,y])=>Math.hypot(x-270,y-196)))+41;
      const halfHeight=layers&&width===2?r*.68:r;
      return frame(lines+elements.map(x=>vertex(x,pts[x],s,look)).join(''),'Cayley graph of '+plain(A.type),'',[270-r,196-halfHeight,2*r,2*halfHeight].join(' '));
    }
    if(grid){
      const box=geometry.bounds(pts,disc(s)+12);
      const extra=gridPad-disc(s)-12;
      box[1]-=extra;box[3]+=2*extra;
      const horizontal=sidePad-disc(s)-12;
      box[0]-=horizontal;box[2]+=2*horizontal;
      return frame(lines+elements.map(x=>vertex(x,pts[x],s,look)).join(''),'Cayley graph of '+plain(A.type),'',box.join(' '));
    }
    if(polyhedral||polygon)return frame(lines+elements.map(x=>vertex(x,pts[x],s,look)).join(''),'Cayley graph of '+plain(A.type),'',geometry.bounds(rim?[[270-rim,196-rim],[270+rim,196+rim]]:pts,45).join(' '));
    if(A.key==='C3'&&(!s.layout||['auto','circle'].includes(s.layout))){
      const r=Math.hypot(pts[0][0]-270,pts[0][1]-196)+disc(s)+10;
      return frame(lines+elements.map(x=>vertex(x,pts[x],s,look)).join(''),'Cayley graph of '+plain(A.type),'',[270-r,196-r,2*r,2*r].join(' '));
    }
    if(geo)return frame(lines+elements.map(x=>vertex(x,pts[x],s,look)).join(''),'Cayley graph of '+plain(A.type),'',geo.bounds(pts,A.key==='A4xC3'?85:size===1?175:A.geometry==='triples'?115:A.geometry==='action20'?55:A.geometry==='grid'?86:A.geometry==='cube'?69:A.geometry==='circle'?57:Math.max(40,disc(s)+6)).join(' '));
    return frame(lines+elements.map(x=>vertex(x,pts[x],s,look)).join(''),'Cayley graph of '+plain(A.type), '');
  }
  function cyclePoints(radius,span,cx,cy,top){
    const refs=elements.slice(n).sort((a,b)=>n%2?a-b:(a%2-b%2)||a-b);
    return elements.map(x=>x<n?[cx-radius*Math.sin(x*2*Math.PI/n),cy-radius*Math.cos(x*2*Math.PI/n)]:
      [cx-span+2*span*refs.indexOf(x)/(n-1),top]);
  }
  function quaternionCycles(){
    const pts=[];
    pts[0]=[270,37];pts[2]=[270,355];
    [7,6,3,1,4,5].forEach((x,i)=>pts[x]=[270+(i-2.5)*69,196]);
    const paths=[1,4,5].map((g,i)=>path('M'+[pts[0],pts[g],pts[2],pts[A.inverse(g)]].join(' L')+' Z',cycleInk[i],2.4)).join('');
    return {pts,paths};
  }
  function customCycle(s,h,mini=false){
    const {pts,paths,nested,rim}=geometry.cycles(),look=appearance(s,h);
    if(nested)s={...s,radius:n>=10?32:30};
    if(A.shape&&n>=11)s={...s,radius:29};
    const framePoints=rim&&A.geometry==='circle'&&size>2?
      [...pts,[270-rim[2],196-rim[2]],[270+rim[2],196+rim[2]]]:pts;
    const [x,y,w,height]=geometry.bounds(framePoints,size===1?175:Math.max(39,disc(s)+6));
    const lines=paths.map((cycle,i)=>cycle.map((v,j)=>{
      if(rim&&i===0&&cycle.length>2){
        return j?'':`<circle cx="${rim[0]}" cy="${rim[1]}" r="${rim[2]}" stroke="${red}" stroke-width="3.1" fill="none"/>`;
      }
      if(cycle.length===1||cycle.length===2&&j)return '';
      const u=cycle[(j+1)%cycle.length];
      const color=cycle.length===2?'#283d47':cycleInk[i%cycleInk.length];
      if(A.key==='GL23'&&cycle.length>2){
        if(j!==0&&j!==cycle.length/2)return '';
        const dx=(j===0?1:-1)*(60+94*i);
        return path('M'+pts[0]+' Q'+(270+2*dx)+' 102.5 '+pts[cycle[cycle.length/2]],color);
      }
      if(A.key==='2O'||A.key==='2I'||A.key==='A5xC2'&&cycle.length>2){
        if(j!==0&&j!==cycle.length/2)return '';
        const dx=(j===0?1:-1)*(48+92*i);
        return path('M'+pts[0]+' Q'+(270+2*dx)+' 196 '+pts[cycle[cycle.length/2]],color);
      }
      if(A.key==='SL23'&&cycle.length===4){
        // Nested outer arcs keep each quaternion cycle clear of the six-cycles.
        const side=Math.sign((pts[v][0]+pts[u][0])/2-270),x=side>0?Math.max(pts[v][0],pts[u][0]):Math.min(pts[v][0],pts[u][0]);
        const y=pts[v][1]+pts[u][1]>392?455:-63;
        return path(`M${pts[v]} Q${x} ${y} ${pts[u]}`,color);
      }
      if(nested&&i>0){
        // Use a common vertical parameter for every arc. At each
        // height the horizontal offsets increase strictly from the
        // innermost four-cycle out, so adjacent colors never cross.
        const [pole,tip]=j%2?[pts[u],pts[v]]:[pts[v],pts[u]];
        const count=paths.length-1;
        const bend=(count>=7?80:(count-2)*26)*(count-i)/(count-1);
        const cx=(pole[0]+tip[0])/2+Math.sign(tip[0]-270)*bend;
        return path(`M${pole} Q${cx} ${(pole[1]+tip[1])/2} ${tip}`,color);
      }
      if(A.key==='SD8'&&cycle.length===4){
        const [pole,tip]=j%2?[pts[u],pts[v]]:[pts[v],pts[u]];
        const delta=tip[0]-270;
        return path(`M${pole} Q${270+delta*.66} ${(pole[1]+196)/2} ${tip}`,color);
      }
      if(A.key==='Q8rtC9'||A.key==='V4rtC9'||A.key==='V4rtC27'||A.key==='Q8rtC27'||A.geometry==='pauliCover'||A.geometry==='metacyclic'&&size>=40)return path('M'+pts[v]+' L'+pts[u],color);
      return edge(pts[v],pts[u],color,geometry.bend(pts,v,u,disc(s)));
    }).join('')).join('');
    if(mini){
      const scale=Math.min(76/w,61/height);
      return `<g transform="translate(0 -8) scale(${scale}) translate(${-x-w/2} ${-y-height/2})">
        ${lines}${pts.map(([a,b],i)=>`<circle cx="${a}" cy="${b}" r="24" fill="${h.members.includes(i)?symColors[i]:'white'}"/>`).join('')}</g>`;
    }
    return frame(lines+elements.map(v=>vertex(v,pts[v],s,look,true)).join(''),'Cycle graph of '+plain(A.type),'',[x,y,w,height].join(' '));
  }
  function cycle(s,h) {
    if(geo||A.key==='Dic6')return customCycle(s,h);
    if(A.quaternion){
      const {pts,paths}=quaternionCycles(), look=appearance(s,h);
      return frame(paths+elements.map(x=>vertex(x,pts[x],s,look,true)).join(''),'Cycle graph of '+plain(A.type));
    }
    const pts=cyclePoints(107,169,270,249,36);
    const look=appearance(s,h);
    if(s.mode==='elements' && s.cycleColor)look.colors=[];
    const circles=`<circle cx="270" cy="249" r="107" stroke="${red}" stroke-width="2.6" fill="none"/>`;
    return frame(circles+elements.slice(n).map(x=>path(`M${pts[0]} L${pts[x]}`,'#202326',2.2)).join('')+
      elements.map(x=>vertex(x,pts[x],s,look,true)).join(''),'Cycle graph of '+plain(A.type));
  }

  // Reversing composition interchanges the axes for rf and fr.
  function axes(s,h) {
    const look=appearance(s,h);
    const axis=(i,d)=>polar(n/2-i,2*n,d);
    const lines=n!==4?elements.slice(n).map((x,i)=>[x,...axis(i,143),...axis(i,-145),...axis(i,i>n/2?-170:170)]):[
      [4,270,54,270,361,270,26],
      [6,126,196,414,196,446,196],
      [5,139,327,401,65,425,43],
      [7,139,65,401,327,114,43]
    ];
    function choice(x,body,a,b,color){
      const w=word(x,s.notation);
      const pad=x===1&&n===4?21:27;
      return `<g role="button" tabindex="0" class="axis-choice ${look.focus[x]?'active':''} ${look.dim[x]?'dim':''}"
        data-v="${x}" style="--axis-color:${color}" aria-label="${plain(w)}, ${actions[x]}. Select its cyclic subgroup.">
        ${body}<rect x="${a-pad}" y="${b-17}" width="${2*pad}" height="34" rx="13" fill="${look.colors[x]||'white'}"/>
        ${elementLabel(a,b,w,w.length>=5?17:w.length>=4?20:26)}</g>`;
    }
    const drawn=lines.map(([site,x1,y1,x2,y2,a,b])=>{
      const x=A.sites[site];
      const d=`M${x1} ${y1}L${x2} ${y2}`;
      return choice(x,`<path d="${d}" stroke="transparent" stroke-width="18"/>
        <path d="${d}" class="axis-mark" stroke-dasharray="8 6"/>`,a,b,n===3?[colors[3],purple,colors[5]][x-n]:n===5?purple:x%2?green:blue);
    });
    if(n!==4){
      const corners=elements.slice(0,n).map(i=>polar(i+(n%2?n/4:0),n,126));
      const mid=(p,q)=>p.map((x,i)=>(x+q[i])/2);
      const triangle=n===3?corners.map((p,i)=>`<polygon points="${[p,mid(p,corners[(i+1)%3]),[270,196],mid(p,corners[(i+2)%3])].join(' ')}" fill="${['#cbe5ff','#e7d5fb','#d1f1ca'][i]}"/>
        ${label(...polar(i+.75,3,69),String(i+1),24)}`).join(''):'';
      const numbers=n!==3 && s.notation==='perm'?corners.map((_,i)=>label(...polar(i+(n%2?n/4:0),n,103),String(i+1),18)).join(''):'';
      const turn=choice(1,`<path d="M326 338 Q401 337 428 276" class="axis-mark"/>
        <path fill="currentColor" d="M431 268l-13 12 9-2 4 5Z"/>`,420,348,colors[1]);
      return frame(`${drawn.join('')}<polygon points="${corners.join(' ')}" fill="none" stroke="#172630" stroke-width="2.4" pointer-events="none"/>
        <g class="corner-numbers" pointer-events="none">${triangle}${numbers}</g>${turn}`,A.shape+' reflections and rotation','square-axes');
    }
    const rotation=choice(1,`<path d="M330 196A60 60 0 0 0 270 136" stroke="transparent" stroke-width="20" fill="none"/>
      <path class="axis-mark" d="M330 196A60 60 0 0 0 282 137"/><path fill="currentColor" d="M269 136l17-5-4 7 2 6Z"/>`,
      352,145,colors[1]);
    const squareNumbers=s.notation==='perm'?[[183,109],[357,109],[357,283],[183,283]].map(([x,y],i)=>label(x,y,String(i+1),17)).join(''):'';
    return frame(`<rect x="164" y="90" width="212" height="212" stroke="#172630" stroke-width="2.6" fill="#fbfcfc"/>
      ${drawn.join('')}${rotation}<g class="corner-numbers">${squareNumbers}</g><circle cx="270" cy="196" r="4" fill="#172630" pointer-events="none"/>`,'Four axes of reflection and a quarter-turn of the square','square-axes');
  }

  function miniature(k,s,multi) {
    if(geo||A.key==='Dic6')return `<g class="miniature dic-mini" pointer-events="none">${customCycle(s,k,true)}
      ${label(0,31,(multi?'_'+k.conjugates.length:'')+name(k,s),Math.min(15,118/name(k,s).length))}</g>`;
    if(A.quaternion){
      const {pts,paths}=quaternionCycles();
      return `<g class="miniature dic-mini" pointer-events="none">
        <g transform="translate(0 -9) scale(.165) translate(-270 -196)">${paths}
        ${pts.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="24" fill="${k.members.includes(i)?symColors[i]:'white'}"/>`).join('')}</g>
        ${label(0,31,(multi?'_'+k.conjugates.length:'')+name(k,s),15)}</g>`;
    }
    const points=cyclePoints(22,31,0,9,-31);
    return `<g class="miniature" pointer-events="none">
      <circle cx="0" cy="9" r="22" stroke="${red}" fill="none"/>
      <path d="${points.slice(n).map(p=>`M0 -13 L${p}`).join('')}" fill="none"/>
      ${points.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="5.6" fill="${k.members.includes(i)?symColors[i]:'white'}"/>`).join('')}
      ${label(0,9,name(k,s),Math.min(14,76/name(k,s).length))}
      ${multi?label(-32,32,String(k.conjugates.length),15):''}
    </g>`;
  }
  // The Chapter 5 Sylow figure separates the order-three and order-four
  // branches. Entries within a row follow the subgroup enumeration.
  function comparisonLayout(chart,groups,rows,column,types){
    const chapter5={
      C12:[[0],[-.33],[1],[-1],[.33],[0]],
      C6xC2:[[0],[-1.75,-1,-.25],[1],[-1],[.25,1.75,1],[0]],
      D6:[[0],[-1.75,-.25,-1],[2.4,3,3.6],[-1.25],[0,.6,1.2,1.8,2.4,3,3.6],[0]],
      Dic6:[[0],[-1],[.25,1,1.75],[-1.25],[0],[0]],
      A4:[[0],[1],[-2.05,-1.45,-.85,-.25],[.25,1,1.75],[0]]
    }[A.key];
    const xs={},space={},levels=chart.levels;
    const ranks=rows.map((m,i)=>{
      const row=groups.filter(k=>k.members.length===m);
      row.forEach((k,j)=>xs[k.id]=chapter5?chapter5[i][j]:column(k));
      // Compact comparison charts use a single capsule for each class.
      if(A.key==='C16rt5C4'&&m===8){
        [xs.h12,xs.h15]=[xs.h15,xs.h12];
      }
      return row.sort((a,b)=>xs[a.id]-xs[b.id]);
    });
    const min=Math.min(...Object.values(xs)),max=Math.max(...Object.values(xs));
    // Preserve the main lattice's columns wherever possible. Give a
    // crowded row the whole card before shrinking its labels.
    const longest=Math.max(...ranks.map(row=>row.length));
    const pad=types?23:26;
    const width=longest>20?Math.max(chart.width,longest*(types?28:36)+2*pad):chart.width;
    const scale=max>min?(width-2*pad)/(max-min):1;
    for(const row of ranks){
      const desired=row.map(k=>width/2+(xs[k.id]-(min+max)/2)*scale);
      const room=width/row.length;
      const gap=Math.min(room,types?30:38);
      if(!chapter5){
        // A forward pass separates neighbors. The reverse pass keeps
        // the final column inside the right margin.
        let next=gap/2;
        for(let i=0;i<row.length;i++){
          desired[i]=Math.max(next,desired[i]);
          next=desired[i]+gap;
        }
        next=width-gap/2;
        for(let i=row.length-1;i>=0;i--){
          desired[i]=Math.min(next,desired[i]);
          next=desired[i]-gap;
        }
      }
      row.forEach((k,i)=>{
        const x=desired[i],prev=desired[i-1]??-Infinity,next=desired[i+1]??Infinity;
        xs[k.id]=x;
        space[k.id]=Math.min(x-prev,next-x,2*x,2*(width-x),115)-4;
      });
    }
    const y=m=>levels.length===1?chart.height/2:31+levels.indexOf(m)*(chart.height-62)/(levels.length-1);
    return {xs,space,width,y,height:chart.height};
  }
  // Opposite sides are parallel when the diagonals G–1 and N–K
  // have the same midpoint. Equal-order subgroups share a level, so
  // only the horizontal offset varies within a decomposition.
  function productPairs(){
    const orbits=A.decompositionOrbits();
    if(!orbits.some(row=>row.length>1))return A.decompositions();
    const x=lattice({gens:A.gens,mode:'elements',types:true},null,true);
    const error=([n,k])=>Math.abs(x[n.id]+x[k.id]-x.G-x.e);
    const width=([n,k])=>Math.abs(x[n.id]-x[k.id]);
    return orbits.map(row=>row.reduce((best,pair)=>{
      const delta=error(pair)-error(best);
      if(Math.abs(delta)>.01)return delta<0?pair:best;
      const span=width(pair)-width(best);
      if(Math.abs(span)>.01)return span>0?pair:best;
      return x[pair[1].id]>x[best[1].id]?pair:best;
    }));
  }
  function lattice(s,h,columnsOnly=false) {
    const diagram=s.diagram, look=appearance(s,h), q=s.mode==='quotient' && h && A.quotient(h);
    const pts={}, radii={}, heights={}, nodes=[], links=[], rings=[];
    // Color only genuine covers. The quotient interval [N,G] and
    // the copy [1,K] have matching red edges. For a direct product
    // the second normal factor gives a matching blue interval too.
    const [normal,complement]=s.factors||[];
    function interval(low,high=low){
      if(low===high&&low.id==='G')return 'red';
      if(A.contains(normal.members,high.members))return 'blue';
      if(A.contains(complement.members,high.members)||A.contains(low.members,normal.members))return 'red';
      if(complement.normal&&A.contains(low.members,complement.members))return 'blue';
      return 'other';
    }
    const square=A.key==='D4';
    const key=id=>diagram?byId[id].rep:id;
    const active = k => !q || A.contains(k.members,h.members);
    let groups=A.subgroups;
    if(s.focus&&h){
      groups=groups.filter(k=>A.contains(k.members,h.members)||A.contains(h.members,k.members));
      if(diagram){
        const visible=new Set(groups.map(k=>k.rep));
        groups=A.subgroups.filter(k=>visible.has(k.rep));
      }
    }
    const rows=[...new Set(groups.map(k=>k.members.length))];
    // Hand-placed columns follow Chapter 3, with vertical levels by order.
    const overview=A.key==='C2x4'&&!s.zoom&&!s.chart;
    const vertical=overview&&s.portrait;
    const custom=(geo||A.key==='D3'||A.key==='D5'||A.key==='Dic6'||A.key==='D6')?geometry.lattice(diagram,overview,groups,s.latticeLayout,s.zoom):null;
    const hexagon=custom?.hexagon&&!s.chart;
    if(custom&&s.expandedLattice&&A.key==='C3rtDQ8'&&!diagram&&groups===A.subgroups){
      // Spread the ten ranks without stretching labels or subgroup nodes.
      const extra=40;
      custom.ys=custom.ys.map((y,i)=>y+i*extra);
      custom.height+=(custom.ys.length-1)*extra;
    }
    const compact=custom?.compact||A.geometry==='truncated';
    // Keep the gallery's matched positions in product previews, even
    // when the chosen factors are not opposite under a half-turn.
    const gallerySites=s.thumbnail&&['C4xC4','C8xC4','C8rt5C4'].includes(A.key);
    if(custom&&complement?.normal&&!gallerySites)geometry.productSymmetry(custom,normal,complement);
    // The same SVG can appear in a catalog tile or a full-size panel.
    // Keep the scales proportional to it, with a cap for close order levels.
    const scales=custom&&!s.chart;
    const spacing=scales?Math.min(...custom.ys.slice(1).map((y,i)=>y-custom.ys[i])):Infinity;
    const wideOverview=scales&&!s.zoom&&groups===A.subgroups&&(A.key==='C2x5'||A.key==='C4xC2x3'||A.key==='S4xC2'&&!diagram);
    // Long diagonal covers pass very close to the middle ranks here.
    // Fit text to its own slot and mask the edges behind it, as in the overview.
    const fixedDetail=scales&&s.zoom&&!s.mini&&['extraspecial','wreath'].includes(A.geometry)&&!s.chart;
    const denseLabels=scales&&!s.zoom&&!diagram&&!s.mini&&groups===A.subgroups&&
      ['S4xC2','WV','Eplus','Eminus','C4xC2x3','S5','A5xC2','2I','A5'].includes(A.key);
    const overviewDots=wideOverview&&A.key==='C2x5'&&!s.mini;
    const order32Pair=['C8xC4','C8rt5C4'].includes(A.key);
    const largerScales=order32Pair||A.geometry==='metacyclic'&&size>=40||A.key==='V4rtC27'||A.key==='Q8rtC27'||A.key==='AGL18'||['D11','D13','D12','S4','A4xC2','C3rtD4','Dic6xC2','D15','C6xV4','D3xV4','C7rtC6','Q8rtC9','V4rtC9','2O','C3rtD3'].includes(A.key);
    const numberSize=denseLabels&&wideOverview?133:denseLabels&&['WV','Eplus','Eminus'].includes(A.key)?105:A.key==='A5'&&!diagram?68:overview?96:wideOverview?Math.round(Math.min(spacing*.85,custom.width*.026)):
      scales?Math.round(Math.min(largerScales?69:48,spacing*.8,order32Pair?69:Math.max(28,custom.width*.041))):0;
    const titleSize=wideOverview||custom?.roomyScales?numberSize:overview?72:size>=120?31:A.key==='A5'&&!diagram?54:Math.min(scales?Math.floor(custom.ys[0]/1.71):0,numberSize);
    const inset=Math.ceil(1.55*titleSize);
    // On narrow portrait screens the 35 order-four subgroups run down
    // the page. Keep their labels horizontal and transpose both scales.
    const level=m=>180+rows.indexOf(m)*438;
    const fontSize=(str,width,limit)=>Math.min(limit,(width-(s.chart?2:6))/em(str));
    function column(k){
      // In the paired view put the Klein four group under the same
      // branch as its preimage Q8, including the bottom of the interval.
      if(s.matchDoubleCover){
        const x=1-custom.xs[k.id]/custom.width;
        if(k.members.length===3)return custom.width*(.86+(x-.86)*.78);
        if(k.members.length===2)return custom.width*Math.max(.16,x-.02);
        return custom.width*(k.id==='G'?.5:.29);
      }
      if(custom)return custom.xs[k.id];
      if(A.quaternion){
        const xs=[270,135,270,405,270,270];
        return xs[groups.filter(t=>key(t.id)===t.id).indexOf(k)];
      }
      if(n===4)return 270+(Number(!!s.index)-Number(!!s.order))*22+
        (diagram&&k.conjugates.length>1?1.5*Math.sign(k.col):k.col)*103.125;
      if(k.id==='rot')return n===5?83:103;
      if(k.members.length!==2)return n===5?(k.id==='G'?236:166):242;
      const i=diagram?(n-1)/2:k.gens[0]-n;
      return n===5?176+87*i:211+114*i;
    }
    if(columnsOnly)return Object.fromEntries(groups.map(k=>[k.id,column(k)]));
    // Set a target size relative to the rendered width. The widest
    // rows still have to fit between their neighbors and the scales.
    const pairedProduct=A.geometry==='cyclicPair'||A.key==='C8xC4';
    const largeLabels=scales&&!s.mini&&(A.geometry==="wreath"||A.geometry==="extraspecial"||pairedProduct||diagram&&['D7','D14','C7rtC3','S4xC2','Q32','Q64','D4xC2','DQ16'].includes(A.key)||[
      'A4xC3','C3rtC16','C3rtC32','C5rtC8','C5rtC16','V4rtC27','Q8rtC27','AGL18','C7rtC9','C8dotC4','V4rtC4','C4xC4','C3rtC8','Q8xC3','D12','Dic6xC2','C3rtD4','S4','A4xC2','C6xV4','D3xV4',
      'D15','C7rtC6','Q8rtC9','V4rtC9','2O','C3rtD3','A4','C4rtC4','D8','SD8','D9','DQ8','D3xC3','C6xC3','Dic10','Dic12','Dic14',
      'C10xC2','D10','D11','D13','D3xC4','C24','C12xC2','D4xC3','C14xC2','D5xC3','D3','D5','Dic6',
      'D3xC5','C30','C16xC2','SA16','C9xC3','C9rtC3','D16','SD16'
    ].includes(A.key));
    const fitRow=largeLabels||scales&&!s.mini&&(A.geometry==='circle'||['S5','A5xC2','2I','GL23','A5','AGL15',
      'C4xC2','C6xC2','C8xC2','SA8','C2x3','C3xC3','C5xC5','Q16','Q32','Q64','D7','D14','C7rtC3','SL23'].includes(A.key));
    const rowLimit=order32Pair?53:A.key==='C5rtC8'?68:A.key==='C7rtC9'?65:pairedProduct?48:largeLabels&&A.key==='D3'?42:largeLabels?Math.min(60,Math.round(custom.width*.046)):A.geometry==='circle'?(rows.length>=6?42:34):({
      S5:diagram?54:64,A5xC2:diagram?54:64,'2I':diagram?43:54,GL23:48,Q8rtC9:46,V4rtC9:46,C7rtC6:46,A5:diagram?41:57,A4:40,S4:41,Dic12:44,Dic14:42,Dic10:37,Dic6:35,AGL15:38,C2x3:34,Q64:50,Q32:38,
      SL23:42,C3rtC8:41,Q8xC3:43,C12xC2:36,C4rtC4:37,C4xC4:37,D7:37,D11:40,D13:40,C7rtC3:37,D8:36,SD8:36
    })[A.key]||33;
    const slots={};
    if(fitRow||denseLabels){
      for(const n of rows){
        const left=inset+numberSize*(largeLabels&&size/n<10?.36:.66);
        const right=inset+numberSize*(largeLabels&&n<10?.36:.66);
        const row=groups.filter(k=>k.members.length===n&&key(k.id)===k.id).sort((a,b)=>column(a)-column(b));
        row.forEach((k,i)=>{
          const x=column(k);
          slots[k.id]=Math.min(i?x-column(row[i-1]):2*(x-left),
            i+1<row.length?column(row[i+1])-x:2*(custom.width-x-right))-6;
        });
      }
    }
    // The central Klein four group has a short neighbor on its left
    // and a much wider gap on its right. Share space by label width.
    const kleinId=A.key==='C4xC4'?'h10':A.key==='C4rtC4'?'center':null;
    if(largeLabels&&kleinId&&!diagram&&'h8' in slots&&kleinId in slots){
      slots.h8=76;
      slots[kleinId]=2*(column(byId[kleinId])-column(byId.h8))-slots.h8-10;
    }
    const chart=s.chart&&comparisonLayout(s.chart,groups,rows,column,s.types);
    const y = n => chart?chart.y(n):custom?custom.ys[rows.indexOf(n)]:48+rows.indexOf(n)*99;
    // In dense lattices a diagonal cover can pass closer to a label
    // than its row neighbors do. Measure distance in units of the label
    // ellipse, then shrink just that label and its outline to clear it.
    const covers=largeLabels?groups.flatMap(k=>k.over.filter(id=>groups.includes(byId[id])).map(id=>[byId[key(k.id)],byId[key(id)]])):[];
    function clearance(node,rx,ry){
      let scale=1;
      for(const [a,b] of covers){
        if(node===a||node===b)continue;
        const x=(column(node)-column(a))/rx,t=(y(node.members.length)-y(a.members.length))/ry;
        const dx=(column(b)-column(a))/rx,dy=(y(b.members.length)-y(a.members.length))/ry;
        const f=Math.max(0,Math.min(1,(x*dx+t*dy)/(dx*dx+dy*dy)));
        scale=Math.min(scale,Math.hypot(x-f*dx,t-f*dy)*.95);
      }
      return scale;
    }
    for(const k of groups) {
      if(key(k.id)!==k.id) continue;
      const multi=diagram && k.conjugates.length>1;
      const picked=h && key(h.id)===k.id;
      const id= picked ? h.id : k.id;
      const x=chart?chart.xs[k.id]:column(k);
      const p = vertical?[level(k.members.length),x]:[x,y(k.members.length)];
      let str=(multi?'_'+k.conjugates.length:'')+(s.types ? typeLabel(k.type,s) : name(byId[id],s));
      if(s.lift&&picked&&!s.types)str='⟨−1⟩';
      if (q && active(k) && s.collapsed && h.id!=='e') {
        if (k.id==='G') str=typeLabel(q.type,s);
        else if (s.types) str=typeLabel(q.imageType(k),s);
        else if (k===h) str='⟨N⟩';
        else{
          const reps=k.gens.filter(x=>!h.members.includes(x));
          str='⟨'+reps.map(x=>word(x,s.notation==='perm'&&n>3?(A.shape?A.defaultNotation:'words'):s.notation)+(['add','coords','binary'].includes(s.notation)?'+N':'N')).join(', ')+'⟩';
        }
      }
      const longer=multi||str.includes('N')||str.length>4;
      let width=str.includes('⟨') && longer ? 79 : 60;
      if(n===6 && !A.dic && !diagram)width=str.length>3?74:60;
      if(str.includes(','))width=n===6 && diagram?99:94;
      if(custom)width=A.key==='SL23'&&k.id==='h1'?147:A.key==='A4'&&str.length>15?190:A.key==='A4'&&str.length>7?126:str.length>=5?94:74;
      if(A.key==='AGL15'&&['G','h1'].includes(k.id)||A.key==='Heis3'&&k.id==='G')width=160;
      if(A.key==='DQ8'&&!diagram)width=k.members.length===2?74:Math.max(width,115);
      if(A.key==='Dic12'&&diagram)width=k.gens.length>1?120:82;
      if(hexagon)width=k.gens.length>1?(k.members.length===size/2?134:96):k.members.length===size/6?80:106;
      if(overview)width=vertical?(k.members.length===4||k.members.length===8?363:265):k.members.length===4?100:204;
      if(compact)width=k.id==='G'?190:custom.compact?
        (A.key==='C4xV4'&&k.members.length!==4||A.key==='D4xC2'&&k.members.length===8?126:
        A.key==='Heis3'&&k.members.length===9?154:84):92;
      if(groups.length>=98)width=k.gens.length>1?146:94;
      const heis=A.key==='Heis3'&&!s.mini&&!chart;
      const openHeisRow=heis&&k.members.length!==3;
      if(heis&&!openHeisRow)width=diagram?100:k===A.center?62:
        Math.min(122,Math.max(62,em(str)*42+6));
      if(openHeisRow)width=k.id==='G'?320:k.id==='e'?120:220;
      if(s.mini)width=80;
      const maxFont=largeLabels&&custom.inversionTower?Math.round(custom.width*.038):largeLabels&&A.key==='C7rtC6'?(diagram||k.conjugates.length===1?88:65):!diagram&&A.key==='D14'&&k.members.length<=4&&k.members.length>1?23:rowLimit;
      // The Pauli generators and minus sign are wider than lowercase letters.
      const units=em(str)+(largeLabels?(str.match(/[XYZ−×]/g)||[]).length*.27:0)
        -(largeLabels&&A.key==='A4'?(str.match(/[()]/g)||[]).length*.15:0);
      if(fitRow)width=Math.min(slots[k.id],Math.max(64,units*maxFont+9));
      if(chart)width=Math.min(chart.space[k.id],Math.max(29,em(str)*21+10));
      const pair=str.startsWith('⟨')&&str.includes(', ');
      const stacked=pair&&!fitRow&&(hexagon?(width===96&&str.includes('N'))||em(str)*24>width:chart?em(str)*15>width-4:groups.length>=98&&em(str)>5||overview&&!vertical&&k.members.length===4||compact&&em(str)>width/(A.key==='S4'?34:27));
      const words=stacked?str.split(', '):[];
      const breakAt=Math.ceil(words.length/2);
      const lines=stacked?[words.slice(0,breakAt).join(', '),words.slice(breakAt).join(', ')]:null;
      const leading=hexagon?16:chart?8:A.key==='S4'?17:overview?20:A.key==='C4xV4'?19:custom?.compact?16:14;
      const limit=openHeisRow?58:heis?44:fitRow?maxFont:hexagon?38:A.key==='S4'?41:vertical?68:overview?46:A.key==='C4xV4'?41:compact?35:28;
      let font=chart?Math.min(20,(width-2)/em(str)):custom?fontSize(str,width,limit):str.includes(',')?(n===6?(s.notation==='st'?16:22):23):s.notation==='perm'&&n===3?18:str.length>=7?17:str.length>=6&&s.notation==='st'?20:24;
      let halfHeight=openHeisRow?40:heis?31:fitRow?Math.ceil(maxFont*.72):hexagon?(stacked?39:29):chart?(stacked?19:13):groups.length>=98&&stacked?36:overview?46:compact&&stacked?leading+24:custom?.compact?29:compact?23:20;
      let stretch=1;
      if(largeLabels&&!denseLabels&&!fixedDetail){
        const natural=(width-6)/units;
        // Keep the order-eight row at the same height in both label modes.
        // Longer quotient names still need the usual fitting rule.
        const uniform=A.key==='C8dotC4'&&!diagram&&!s.collapsed&&k.id!=='G'&&k.id!=='e';
        font=uniform?50:Math.min(maxFont,natural*1.16);
        stretch=Math.min(1,natural/font);
        halfHeight=Math.ceil(font*.68);
        const scale=clearance(k,width/2,halfHeight);
        width*=scale;
        halfHeight*=scale;
        font*=scale;
      }
      const special=look.secondary.map(key).includes(k.id);
      const factorClass=k===complement?'complement':k===normal?'kernel':'';
      const cls=[picked?'picked':'',special?'secondary':'',!active(k)?(s.lift?'dim outside-lift':'dim'):'',s.normal && k.normal?'normal':s.subClasses&&!diagram&&k.normal?'singleton':''].join(' ')+(factorClass?' '+factorClass:'');
      const marked=active(k) && q && !picked;
      // Condense only labels that have run out of horizontal space.
      const fitted=label(0,0,str,font,stretch);
      let denseText;
      if(denseLabels||fixedDetail){
        const room=Math.max(24,slots[k.id]-6);
        const target=fixedDetail?36:A.key==='S4xC2'?99:Math.min(96,custom.width*.014,spacing*.36);

        const parts=pair&&em(str)*target>room?str.split(', '):[str];
        const split=Math.ceil(parts.length/2);
        const text=parts.length===1?parts:[parts.slice(0,split).join(', ')+',',parts.slice(split).join(', ')];
        const longest=Math.max(...text.map(em));
        const size=Math.min(target,Math.max(target*.83,room/longest),room/(longest*.52));
        width=Math.min(room,longest*size)+6;
        halfHeight=size*(text.length===1?.68:1.18);
        denseText=text.map((line,i)=>label(0,(i-(text.length-1)/2)*size,line,size,
          Math.min(1,room/(size*em(line))))).join('');
      }
      const contents = s.mini ?
        `<rect x="-40" y="-42" width="80" height="84" rx="12" class="outline ${marked?'interval':''}"/>${miniature(byId[id],s,multi)}` :
        `${marked?`<ellipse rx="${width/2}" ry="${halfHeight}" class="interval"/>`:''}
        <ellipse rx="${width/2}" ry="${halfHeight}" class="outline"/>
        ${denseText??(stacked?label(0,-leading,lines[0]+',',fontSize(lines[0]+',',width,leading*1.95))+label(0,leading,lines[1],fontSize(lines[1],width,leading*1.95)):fitted)}`;
      pts[k.id]=p;
      radii[k.id]=width/2;
      heights[k.id]=halfHeight;
      const traceOrder=s.lift?k.members.length/h.members.length:k.members.length;
      const target=s.lift&&!active(k)?'aria-disabled="true"':`role="button" tabindex="0" ${s.compare?'data-do="trace-'+traceOrder+'"':'data-sub="'+id+'"'}`;
      nodes.push(`<g ${target} class="subnode ${cls}"${normal?' data-interval="'+interval(k)+'"':''} transform="translate(${p})" data-group-id="${id}"${s.compare&&k.normal?' data-normal-id="'+id+'"':''}
        aria-label="${multi?'Conjugacy class of size '+k.conjugates.length+', ':''}${plain(name(byId[id],s))}, ${plain(typeLabel(k.type,s))}, order ${k.members.length}" aria-pressed="${!!picked}">
        <rect x="${-width/2}" y="-${halfHeight+2}" width="${width}" height="${2*halfHeight+4}" rx="11" class="target"/>
        ${overviewDots?'<circle class="sub-dot" r="48"/>':s.dots?'<circle class="sub-dot" r="11"/>':contents}
        ${s.classNormalizers?`<path class="norm-mark" d="M${-Math.min(27,width*.3)} ${heights[k.id]+7}h${Math.min(54,width*.6)}"/>`:''}
      </g>`);
    }
    if(normal){
      for(const factor of s.factors){
        // Some large lattices interleave classes. Never enclose a
        // bystander just because its center is between two conjugates.
        const row=groups.filter(k=>k.index===factor.index).sort((a,b)=>pts[a.id][0]-pts[b.id][0]);
        let run=[];
        for(const k of [...row,null]){
          if(k&&factor.conjugates.includes(k.id)){run.push(k.id);continue}
          if(!run.length)continue;
          const l=run[0],r=run.at(-1);
          const left=pts[l][0]-radii[l]-2,right=pts[r][0]+radii[r]+2;
          const ry=Math.max(...run.map(id=>heights[id]))+4;
          rings.push(`<rect data-members="${run.join(' ')}" class="factor-ring ${factor===normal?'kernel':'complement'}"
            x="${left}" y="${pts[l][1]-ry}" width="${right-left}" height="${2*ry}" rx="${ry}"/>`);
          run=[];
        }
      }
    }
    if(s.subClasses && !diagram) {
      const seen=new Set();
      for (const k of groups) {
        if(k.conjugates.length===1||seen.has(k.id))continue;
        const xs=k.conjugates.map(id=>pts[id][0]);
        k.conjugates.forEach(id=>seen.add(id));
        const pad=s.mini?42:Math.max(...k.conjugates.map(id=>radii[id]))+(chart?1:n===6?1:4);
        const ry=s.mini?45:Math.max(...k.conjugates.map(id=>heights[id]))+5;
        const left=chart||fitRow?Math.min(...k.conjugates.map(id=>pts[id][0]-radii[id]-1)):Math.min(...xs)-pad;
        const right=chart||fitRow?Math.max(...k.conjugates.map(id=>pts[id][0]+radii[id]+1)):Math.max(...xs)+pad;
        // The central diamond of the 64-element product has two
        // conjugate cyclic groups flanking a normal group. Connect their
        // outlines above the middle label, without enclosing that label.
        if(A.key==='C16rt5C4'&&!chart&&k.rep==='h12'){
          const [l,r]=xs.slice().sort((a,b)=>a-b),y=pts[k.id][1];
          const bridge=y-Math.max(ry,heights.h15)-25;
          const outlines=k.conjugates.map(id=>
            `<ellipse cx="${pts[id][0]}" cy="${y}" rx="${radii[id]+4}" ry="${ry}"/>`).join('');
          rings.push(`<g data-members="${k.conjugates.join(' ')}" class="class-ring ${active(k)?'':'dim'}">
            ${outlines}<path d="M${l} ${y-ry} Q${l} ${bridge} ${l+25} ${bridge} H${r-25} Q${r} ${bridge} ${r} ${y-ry}"/></g>`);
          continue;
        }
        rings.push(`<rect data-members="${k.conjugates.join(' ')}" class="class-ring ${active(k)?'':'dim'}"
          x="${left}" y="${pts[k.id][1]-ry}" width="${right-left}" height="${2*ry}" rx="${s.mini?14:ry}"/>`);
      }
    }
    // Terminate the edges just outside each typeset label.
    const seen=new Set();
    for (const k of groups) for (const par of k.over) {
      const id=key(k.id), target=key(par);
      if (!pts[target]||seen.has(id+'-'+target)) continue;
      seen.add(id+'-'+target);
      const p=pts[id], b=pts[target], diff=b[0]-p[0];
      const trim=(v,other,node)=>{
        if(s.dots||overviewDots)return v;
        const radius=radii[node];
        const dy=Math.abs(other[1]-v[1]), dx=Math.abs(diff);
        const gap=fitRow||hexagon||chart||compact||groups.length>=98?heights[node]+1:overview?47:s.normal||s.subClasses&&!diagram||q||h?23:18;
        const fraction=s.mini?Math.min(43/dy,42/dx):
          1/Math.hypot(dx/(radius+2),dy/gap);
        return v.map((z,i)=>z+(other[i]-z)*fraction);
      };
      const from=trim(p,b,id);
      const to=trim(b,p,target);
      links.push(`<line x1="${from[0]}" y1="${from[1]}" x2="${to[0]}" y2="${to[1]}"
        ${custom?.roomyScales&&!chart?'style="stroke-width:2.6"':''} ${normal?'data-interval="'+interval(k,byId[target])+'"':''}
        class="cover ${q?(active(k)?'strong':'dim'):''}" data-bottom="${id}" data-top="${target}"/>`);
    }
    const divisor=q && s.collapsed ? h.members.length : 1;
    const sizes=scales?` style="--numbers:${numberSize}px;--heading:${titleSize}px"`:'';
    const scale=(title,x,value)=>`<g class="axis${scales?' scaled':''}"${sizes}><text x="${x}" y="${scales?titleSize+1:custom?26:A.key==='D6'?22:19}">${title}</text>${rows.filter(n=>n%divisor===0).map(n=>
      `<text x="${x}" y="${y(n)+(scales?numberSize*.35:custom?8:5)}">${value(n)}</text>`).join('')}</g>`;
    let orderX=n===5?598:514, viewBox=n===5?'0 0 628 392':'0 0 540 392';
    // Slide 11 uses 1.25 units per column and 1.2 per level.
    if(square){orderX=540;viewBox='-30 0 600 392'}
    if(custom){orderX=custom.width-inset;viewBox='0 0 '+custom.width+' '+custom.height}
    if(chart)viewBox='0 0 '+chart.width+' '+chart.height;
    if(vertical){
      const rail=(title,y,value)=>`<g class="axis"><text x="180" y="${y}">${title}</text>${rows.map(m=>
        `<text x="${level(m)}" y="${y+78}">${value(m)}</text>`).join('')}</g>`;
      const axis=(s.index?rail('Index',-22,m=>size/m):'')+(s.order?rail('Order',custom.width-30,m=>m):'');
      return frame(links.join('')+nodes.join('')+axis,'Subgroup lattice of '+plain(A.type),'lattice portrait',`0 -90 2112 ${custom.width+165}`);
    }
    const axis=(s.index?scale('Index',custom?inset:square?0:n===6?20:26,n=>size/n):'')+(s.order?scale('Order',orderX,n=>n/divisor):'');
    return frame(`<g class="${s.mini?'decorated':''}">`+links.join('')+rings.join('')+nodes.join('')+axis+'</g>',
      diagram?'Subgroup diagram by conjugacy class':'Subgroup lattice of '+plain(A.type),hexagon?'lattice hex-lattice':denseLabels?'lattice dense-lattice'+(wideOverview?' wide-overview':''):wideOverview?'lattice wide-overview'+(A.key==='C2x5'?' elementary-five':''):'lattice',viewBox);
  }
  function quotientPositions(h) {
    if(geo){
      if(h.id==='e')return layout({gens:A.gens,layout:'auto'}).pts;
      if(h.index===1)return [[270,196]];
      if(A.key==='S4xC2'&&h.id==='h23')return geo.cubeFaces(h);
      if(A.key==='S4xC2'&&h.index===24)return elements.slice(0,24).map(i=>polar(i,24,266));
      const q=A.quotient(h),points=[];
      if(q?.type==='A_4'){
        // u and i descend to the generators of the tetrahedral group.
        return geo.tetra((x,y)=>A.side==='left'?q.table[y][x]:q.table[x][y],q.of[8],q.of[1],0);
      }
      if(q?.type==='D_4'||q?.type==='Q_8'||q?.type==='C_4 × C_2'){
        const a=A.elements.find(x=>A.generated([...h.gens,x]).index===2);
        const b=A.elements.find(x=>!A.generated([...h.gens,a]).members.includes(x));
        for(let i=0,x=0;i<4;i++,x=mul(x,a)){
          points[q.of[x]]=polar(i,4,158);
          points[q.of[A.step(x,b)]]=polar(i,4,74);
        }
        return points;
      }
      if(q?.type==='D_5'){
        const r=A.elements.find(x=>A.generated([...h.gens,x]).index===2);
        const f=A.elements.find(x=>!A.generated([...h.gens,r]).members.includes(x));
        for(let i=0,x=0;i<5;i++,x=mul(x,r)){
          points[q.of[x]]=polar(i,5,168);
          points[q.of[A.step(x,f)]]=polar(i,5,84);
        }
        return points;
      }
      if(q&&/^C_\d+$/.test(q.type)){
        const a=A.elements.find(x=>A.generated([...h.gens,x]).id==='G');
        for(let i=0,x=0;i<h.index;i++,x=mul(x,a))points[q.of[x]]=polar(i,h.index,Math.max(125,h.index*14));
        return points;
      }
      return elements.slice(0,h.index).map(i=>polar(i,h.index,h.normal?145:121));
    }
    if(!h.normal)return elements.slice(0,h.index).map(i=>polar(i,h.index,121));
    if(A.dic && !A.quaternion && h.index===4)return [0,2,1,3].map(i=>polar(i,4,125));
    if(h.index===6)return [0,1,2,3,4,5].map(i=>polar(A.side==='left'&&i>=3?-i:i,3,i<3?157:76));
    return h.index===4 ? [[158,91],[382,91],[158,301],[382,301]]:
      h.index===2 ? [[145,196],[395,196]]:[[270,196]];
  }
  function collapsed(s,h) {
    if(h.id==='e')return cayley(s,h);
    if(s.notation==='perm'&&n>3)s={...s,notation:A.shape?A.defaultNotation:'words'};
    const initial=quotientPositions(h),pts=s.cosetPoints||initial;
    const {sets,permutations}=A.action(h),lines=[],cs=palette(s.gens);
    const radius=(h.index>=10?19:h.index>=7?22:h.index>=5?24:28)*(s.cosetScale||1);
    const members=!geo&&h.normal&&h.index<=4&&A.quotient(h).type!=='C_4';
    // A stable viewBox keeps the graph from rescaling during a drag.
    const bound=(axis,c,min)=>Math.max(min,...initial.map(p=>Math.abs(p[axis]-c)+(h.normal?48:75)));
    const w=bound(0,270,205),height=bound(1,196,196);
    for(const g of s.gens)permutations[g].forEach((j,i)=>{
      const a=pts[i],b=pts[j],color=cs[g],pair=permutations[g][j]===i;
      if(pair&&i>j)return;
      let body;
      if(i===j){
        if(s.hideLoops||h.normal)return;
        const loops=s.gens.filter(k=>permutations[k][i]===i);
        const angle=Math.atan2(a[1]-196,a[0]-270)*180/Math.PI+95*(loops.indexOf(g)-(loops.length-1)/2);
        body=`<g transform="translate(${a}) rotate(${angle}) scale(${radius/31})">
          ${path('M28 -15 C82 -53 82 53 28 15',color)}
          <path transform="translate(28 15) rotate(215)" fill="${color}" d="M1 0 -14 -5 -10 0 -14 5Z"/></g>`;
      }else{
        const parallel=s.gens.filter(k=>permutations[k][i]===j&&((permutations[k][j]===i)===pair));
        const reverse=!pair&&s.gens.some(k=>k!==g&&permutations[k][j]===i);
        const bend=(parallel.indexOf(g)-(parallel.length-1)/2)*36+(reverse?36:0);
        const around=!s.cosetPoints&&!geo&&!pair&&!bend&&
          (h.normal||Math.abs(i-j)===1||Math.abs(i-j)===h.index-1);
        body=around?arc(a,b,color,radius):edge(a,b,color,geo?geo.bend(pts,i,j,radius,bend):bend,!pair,radius);
      }
      lines.push(`<g class="action-edge" data-from="${i}" data-to="${j}" data-gen="${g}">${body}</g>`);
    });
    const nodes=sets.map((c,i)=>{
      const v=word(c[0],s.notation),sub=h.normal?'N':'H',op=additive(s.notation)?'+':'';
      const txt=!i?sub:A.side==='left'?v+op+sub:sub+op+v;
      const font=radius*Math.min(.76,2.75/txt.replace(/[_^]/g,'').length);
      const list=set(c,s);
      return `<g transform="translate(${pts[i]})" data-coset="${i}" class="quotient-node" role="button" tabindex="0"
        aria-label="${A.side==='left'?'Left':'Right'} coset ${plain(list)}. Drag or use arrow keys to move.">
        <circle r="${radius}" fill="${fills[i]}" stroke="#213441" stroke-width="1.6"/>
        ${label(0,0,txt,font)}
        ${members?label(0,(pts[i][1]<196?-1:1)*(radius+21),list,Math.min(16,170/list.length)*Math.min(1,s.cosetScale||1)):''}</g>`;
    });
    const title=h.normal?'Quotient graph of '+plain(typeLabel(A.quotient(h).type,s)):'Action graph on the '+A.side+' cosets of '+plain(name(h,s));
    return frame(lines.join('')+nodes.join(''),title,'coset-graph',[270-w,196-height,w*2,height*2].join(' '));
  }
  // Calculate box spans from element positions, independent of how words are printed.
  const elementHTML=(x,notation)=>notation==='perm'&&n>3?
    '<span class="perm-word">'+math(word(x,notation)).replaceAll(')(',')<br>(')+'</span>':math(word(x,notation));
  function boxes(grid,groups,notation,style,describe,individual=false) {
    const colsCount=grid[0].length;
    return `<div class="boxes" style="--cols:${colsCount};--rows:${grid.length}">${groups.map((members,i)=>{
      const cells=members.map(x=>grid.flat().indexOf(x));
      const rows=cells.map(j=>Math.floor(j/colsCount)), cols=cells.map(j=>j%colsCount);
      const row=Math.min(...rows), col=Math.min(...cols);
      const height=Math.max(...rows)-row+1, width=Math.max(...cols)-col+1;
      const coords=`grid-area:${row+1}/${col+1}/span ${height}/span ${width};grid-template-columns:repeat(${width},1fr)`;
      const title=describe(members,i);
      const caption=!geo && title && (notation!=='perm'||n===3) && members.length>1 && groups.length<5 && !(width===3 && groups.length===4)?`<span class="box-label ${width>1?'aside':''}">${math(title)}</span>`:'';
      const elements=grid.flat().filter(x=>members.includes(x));
      if(!title&&individual){
        const labels=elements.map(x=>`<button class="class-element" data-member="${x}" aria-pressed="false"
          aria-label="${plain(word(x,notation))}, highlight cyclic subgroup and centralizer">${elementHTML(x,notation)}</button>`).join('');
        return `<div role="group" class="box ${style(members)}" style="${coords}" data-box="${members.join(',')}"
          aria-label="Conjugacy class ${plain(set(members,{notation}))}">${labels}</div>`;
      }
      const labels=elements.map(x=>title?elementHTML(x,notation):`<span data-member="${x}">${elementHTML(x,notation)}</span>`).join('');
      return `<button class="box ${style(members)}" style="${coords}" data-box="${members.join(',')}" aria-pressed="false"
        title="${plain(title||set(members,{notation}))}" aria-label="${plain((title?title+' = ':'')+set(members,{notation}))}">${caption}${labels}</button>`;
    }).join('')}</div>`;
  }
  // Each letter is one class, occupying a rectangle with one cell per
  // element. Groups with the same class sizes can share the same tiling.
  function partitionPlan(){
    if(A.key==='Q64'){
      const grid=Array.from({length:16},(_,k)=>[k,k?32-k:16,32+2*k,33+2*k]);
      return {grid,classes:A.elementClasses};
    }
    // Each coset of the translation subgroup is a union of whole
    // classes. Keep these rows together even when the action repeats.
    if(A.geometry==='cyclicPair'||A.geometry==='metacyclic'&&size>=40||A.key==='AGL18'||['Q8rtC27','V4rtC27'].includes(A.key)){
      const width=A.kernel||(A.key==='V4rtC27'?4:8);
      const grid=Array.from({length:size/width},()=>[]);
      if(width===16){
        // Each class has size 1, 2 or 4. Pack whole classes into two
        // rows per coset so that even two-digit powers fit on phones.
        const classes=A.elementClasses.slice().sort((a,b)=>b.length-a.length);
        for(const c of classes)grid[Math.floor(c[0]/width)].push(...c);
        return {grid:grid.flatMap(r=>[r.slice(0,8),r.slice(8)]),classes};
      }
      for(const c of A.elementClasses)grid[Math.floor(c[0]/width)].push(...c);
      // Limit the number of columns so two-digit exponents stay readable.
      const cols=width===4?3:width<=5?2:1;
      return {grid:Array.from({length:grid.length/cols},(_,i)=>grid.slice(i*cols,(i+1)*cols).flat()),classes:A.elementClasses};
    }
    const remaining=A.elementClasses.slice(),tiles=new Map();
    const blocks={
      // Extraspecial groups of order 32. Stack each x over −x, with
      // separate cells for the two central elements at the upper left.
      '1,1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2':['acdefghi','bcdefghi','jklmnopq','jklmnopq'],
      '1,1,2,2,2,2,2,3,3,4,4,4,6,6,6':['abccdd','eeffgg','hhhiii','jjkkll','jjkkll','mmmmmm','nnnnnn','oooooo'],
      '1,1,1,3,3,3,4,4,4,4,4,4':['abbb','cccc','dddd','efff','gggg','hhhh','ijjj','kkkk','llll'],
      '1,10,15,20,20,24,30':[...Array(5).fill('gggffffeeeed'),'gggffffcbbbd',...Array(4).fill('gggaaaaabbbd')],
      '1,1,12,12,12,12,15,15,20,20':['eeeedddddd','eeeedddddd','eeeecbbbbb','aaaaabbbbb','aaaaabbbbb','aaaaabbbbb',
        'ffffgggggg','ffffgggggg','ffffhiiiii','jjjjjiiiii','jjjjjiiiii','jjjjjiiiii'],
      '1,1,12,12,12,12,20,20,30':['iiiiihhhhggg','iiiiihhhhggg','iiiiihhhhggg','iiiiihhhhggg',
        'iiiiihhhhfff','iiiiieeeefff','dddddeeeefff','dddddeeeefff','dddddccccccb','dddddcccccca'],
      '1,6,7,7,7,7,7':['abbbbbb','ccccccc','ddddddd','eeeeeee','fffffff','ggggggg'],
      '1,1,1,1,1,1,4,4,4,4,4,4,4,4,4,4,4,4,6,6,6':[
        'abcccccc','ddddeeee','ffffgggg','hijjjjjj','kkkkllll','mmmmnnnn','opqqqqqq','rrrrssss','ttttuuuu'],
      '1,12,12,15,20':['eeeedddddd','eeeedddddd','eeeecbbbbb','aaaaabbbbb','aaaaabbbbb','aaaaabbbbb'],
      '1,1,6,6,6,8,8,12':['abcccccc','ddeeffff','ddeeffff','ddeeffff','gggggggg','hhhhhhhh'],
      '1,1,2,2,2,2,2,2,2,8,8':['acdefghi','bcdefghi','jjjjjjjj','kkkkkkkk'],
      '1,1,1,1,1,1,1,1,2,2,2,2,2,2,2,2,2,2,2,2':['abcdefgh','iijjkkll','mmnnoopp','qqrrsstt'],
      '1,1,1,1,2,2,2,2,2,2,4,4,4,4':['abcdeeff','gghhiijj','kkllmmnn','kkllmmnn'],
      '1,2,2,2,2,2,2,13':['abbccddeeffgg','hhhhhhhhhhhhh'],
      '1,1,2,2,2,2,2,2,7,7':['acdefgh','bcdefgh','iiiiiii','jjjjjjj'],
      '1,2,2,2,2,2,2,2,15':['abbcc','ddeef','gghhf','iiiii','iiiii','iiiii'],
      '1,1,1,1,1,2,2,2,2,2,3,3,3,3,3':['affkkk','bgglll','chhmmm','diinnn','ejjooo'],
      '1,1,1,2,2,2,2,2,2,5,5,5':['addee','bffgg','chhii','jjjjj','kkkkk','lllll'],
      '1,2,2,2,2,2,11':['abbccddeeff','ggggggggggg'],
      '1,3,3,7,7':['abbbccc','ddddddd','eeeeeee'],
      '1,1,1,3,3,3,3,3,3,3,3':['adefghijk','bdefghijk','cdefghijk'],
      '1,1,1,1,2,2,2,2,3,3,3,3':['abeeff','cdgghh','iiijjj','kkklll'],
      '1,1,1,1,1,1,2,2,2,2,2,2,2,2,2':['abcdef','gghhii','jjkkll','mmnnoo'],
      '1,3,4,4':['abbb','cccc','dddd'],
      '1,2,2,2,7':['abbccdd','eeeeeee'],
      '1,1,2,2,2,4,4':['acde','bcde','ffgg','ffgg'],
      '1,1,1,1,2,2,2,2,2,2':['abcc','deff','gghh','iijj'],
      '1,1,1,2,2,2,3,3,3':['addggg','beehhh','cffiii'],
      '1,2,2,2,2,9':['abbfff','cddfff','ceefff'],
      '1,1,2,2,2,2,5,5':['acdef','bcdef','ggggg','hhhhh'],
      '1,4,5,5,5':['abbbb','ccccc','ddddd','eeeee'],
      '1,1,2,2,2,2,2,6,6':['acdefg','bcdefg','hhhhhh','iiiiii'],
      '1,1,3,3,6,6,6,6,8,8':['accddd','bccddd','bcceee','bcceee','fhhiii','ghhiii','ghhjjj','ghhjjj'],
      '1,3,6,6,8':['accddd','bccddd','bcceee','bcceee'],
      '1,1,3,3,4,4,4,4':['abeeff','cdeeff','cdgghh','cdgghh'],
      '1,1,4,4,4,4,6':['abccdd','ggccdd','ggeeff','ggeeff']
    };
    const signature=remaining.map(c=>c.length).sort((a,b)=>a-b).join(',');
    const template=blocks[signature];
    if(!template){
      // Never use raw element order for an unfamiliar nonabelian group.
      // A box spanning nonadjacent members would cover intervening classes.
      if(remaining.length!==size){
        remaining.sort((a,b)=>a.length-b.length);
        const cols=remaining.reduce((n,c)=>Math.max(n,c.length),Math.ceil(Math.sqrt(size)));
        const grid=[[]];
        for(const c of remaining){
          if(grid.at(-1).length+c.length>cols){
            while(grid.at(-1).length<cols)grid.at(-1).push(null);
            grid.push([]);
          }
          grid.at(-1).push(...c);
        }
        return {grid,classes:remaining};
      }
      const cols=size===32?8:[5,6,4,7,8,9,3].find(n=>size%n===0)||Math.min(size,6);
      return {grid:Array.from({length:Math.ceil(size/cols)},(_,i)=>elements.slice(i*cols,(i+1)*cols)),classes:remaining};
    }
    if(A.key==='C4rtC4'){
      const order=[0,2,1,8,10,9,4,5,12,13],rank=c=>order.findIndex(x=>c.includes(x));
      remaining.sort((a,b)=>rank(a)-rank(b));
    }
    const all=template.join('');
    const grid=template.map(row=>Array.from(row,id=>{
      if(!tiles.has(id)){
        const area=all.split(id).length-1,index=remaining.findIndex(c=>c.length===area);
        if(index<0)throw Error('Invalid partition for '+A.key);
        tiles.set(id,{members:remaining.splice(index,1)[0],next:0});
      }
      const tile=tiles.get(id);
      return tile.members[tile.next++];
    }));
    return {grid,classes:Array.from(tiles.values(),t=>t.members)};
  }
  function classPartition(s) {
    if(geo){
      const {grid,classes}=partitionPlan();
      return '<div class="class-blocks">'+boxes(grid,classes,s.notation,
        c=>c.length===1?'central':'noncentral',()=> '',s.individual)+'</div>';
    }
    const grid=n%2?[A.elementClasses.slice(0,-1).flat(),elements.slice(n)]:
      [[0,...elements.slice(1,n/2),...elements.slice(n).filter(x=>x%2===0)],
       [n/2,...elements.slice(n/2+1,n).reverse(),...elements.slice(n).filter(x=>x%2)]];
    return boxes(grid,A.elementClasses,s.notation,
      group=>group.length===1?'central':'noncentral',()=>'',s.individual);
  }
  function shoebox(h,side,s={}) {
    const plan=A.shoeboxes(h), left=side==='left';
    // Put the representative first on the left and last on the right.
    const notation=geo||A.dic||['st','perm','rs','sr'].includes(s.notation)?s.notation:(h.id==='rot'?!left:left)?'rf':'fr';
    return boxes(plan.grid,plan[side].sets,notation,
      c=>'coset '+(byId[h.normalizer].members.includes(c[0])?'common':'different'),
      (c,i)=>!i?'H':left?word(c[0],notation)+'H':'H'+word(c[0],notation));
  }
  function table(s,h) {
    const add=['add','coords','binary'].includes(s.notation);
    const sorted=s.sort && h;
    const part=sorted ? A.partition(h,s.sort) : null;
    const order=sorted?part.sets.flat():elements;
    const look=appearance(s,h);
    const cut=i=>sorted && i % h.members.length===0;
    const head=(x,i,col)=>`<th scope="${col?'col':'row'}" class="${cut(i)?col?'vcut':'hcut':''}" data-${col?'col':'row'}="${x}">
      <button data-v="${x}" title="Select the subgroup generated by ${plain(word(x,s.notation))}">${elementHTML(x,s.notation)}</button></th>`;
    const body=order.map((x,i)=>`<tr class="${cut(i)?'break':''}">${head(x,i,false)}${order.map((y,j)=>{
      const z=mul(x,y), color=part?fills[part.of[z]]:s.colorClasses && s.mode==='elements'?
        symColors[z]:look.colors[z] || '#fafbfc';
      return `<td class="${cut(j)?'vcut':''} ${!part&&look.dim[z]?'muted':''}" style="--cell:${color}" data-product="${z}"><button data-cell="${x},${y}"
        aria-label="${plain(word(x,s.notation))} ${add?'plus':'times'} ${plain(word(y,s.notation))} equals ${plain(word(z,s.notation))}">${elementHTML(z,s.notation)}</button></td>`;
    }).join('')}</tr>`).join('');
    return `<div class="table-wrap"><table aria-label="Cayley table, row ${add?'plus':'times'} column"><thead><tr><th>${add?'+':'·'}</th>${order.map((x,i)=>head(x,i,true)).join('')}</tr></thead><tbody>${body}</tbody></table></div>`;
  }
  return {productPairs,head,edgeColors:[red,blue,green],math,plain,typeLabel,name,word,set,actions,fills,palette,cayley,cycle,axes,collapsed,lattice,table,layout,appearance,quotientPositions,shoebox,classPartition};
}
const Diagrams=diagramsFor(Algebra);
Diagrams.forGroup=diagramsFor;
Diagrams.headSizes={Small:.75,Medium:1,Large:1.25};
Diagrams.atTip=true;
Diagrams.headSize='Medium';
Diagrams.setArrowheads=value=>{
  Diagrams.atTip=value!=='midpoint';
  try{window.localStorage.setItem('small-groups.arrowheads',value)}catch{}
};
Diagrams.setHeadSize=value=>{
  if(!Object.hasOwn(Diagrams.headSizes,value))return;
  Diagrams.headSize=value;
  try{window.localStorage.setItem('small-groups.headSize',value)}catch{}
};
try{
  Diagrams.atTip=window.localStorage.getItem('small-groups.arrowheads')!=='midpoint';
  const saved=window.localStorage.getItem('small-groups.headSize');
  if(Object.hasOwn(Diagrams.headSizes,saved))Diagrams.headSize=saved;
}catch{}
if (typeof module !== 'undefined') module.exports = Diagrams;
