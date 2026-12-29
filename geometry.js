// Sites from Group Presentations, indexed by the right-action permutations
// of A5. Standard and pentagons use graph.js's spherical embedding.
// The last two use Francisco Lara-Dammer's drawings from portraits.js.
const a5Sites={
  standard:[
    [963,313],[626,455],[963,-313],[528,93],[723,525],[0,-1012],[560,-341],[560,341],[0,1012],[-963,-313],
    [595,-819],[723,-525],[528,-93],[252,473],[-239,736],[595,819],[-595,819],[-595,-819],[626,-455],[298,0],
    [92,283],[497,427],[74,531],[-276,849],[-963,313],[-239,-736],[252,-473],[91,-154],[417,0],[174,38],
    [129,396],[-151,637],[-774,0],[-372,-386],[-276,-849],[-151,-637],[497,-427],[129,-396],[174,-39],[91,154],
    [-372,386],[-482,235],[-893,0],[-653,-53],[-253,-604],[74,-531],[92,-283],[-118,134],[-241,175],[-253,604],
    [-653,53],[-482,-235],[-118,-134],[-164,-71],[17,178],[-337,245],[-241,-175],[-337,-245],[17,-178],[-164,71]
  ],
  pentagons:[
    [523,380],[523,-380],[-69,566],[-200,-615],[517,240],[-81,488],[-647,0],[388,-418],[439,228],[106,326],
    [-277,499],[-200,615],[-277,-499],[353,-347],[342,0],[388,418],[353,347],[-129,398],[-560,110],[-221,-442],
    [106,-326],[517,-240],[439,-228],[338,246],[128,233],[-182,194],[-489,73],[-277,-201],[-69,-566],[-81,-488],
    [338,-246],[262,-50],[100,162],[-123,145],[-221,442],[-277,201],[-560,-110],[-489,-73],[-129,-398],[34,-264],
    [185,-45],[185,45],[34,264],[14,190],[-241,113],[-418,0],[-241,-113],[14,-190],[100,-162],[262,50],
    [35,109],[-92,67],[-176,-72],[-123,-145],[128,-233],[114,0],[-92,-67],[-176,72],[-182,-194],[35,-109]
  ],
  decagons:[
    [-101,73],[261,-125],[-39,118],[-486,-51],[285,-51],[39,-286],[-101,-332],[-510,-125],[-363,328],[200,447],
    [-39,-286],[-277,447],[-125,-405],[-101,-73],[114,328],[-339,401],[347,-6],[277,447],[-200,447],[347,-243],
    [200,210],[-125,0],[-486,-198],[138,401],[424,-6],[101,73],[-347,-6],[339,255],[285,-198],[-101,-478],
    [138,255],[-424,-243],[125,-405],[-261,-125],[39,118],[339,401],[-424,-6],[-138,401],[277,210],[-39,-523],
    [-277,210],[-347,-243],[101,-332],[486,-51],[-285,-51],[363,328],[-114,328],[39,-118],[39,-523],[-339,255],
    [-285,-198],[510,-125],[486,-198],[-138,255],[-39,-118],[101,-478],[101,-73],[125,0],[424,-243],[-200,210]
  ],
  triangles:[
    [1007,1215],[866,1076],[1010,1302],[728,1164],[961,1136],[1146,1391],[812,1312],[774,1076],[1135,1076],[1227,1243],
    [1056,1381],[964,1381],[774,1243],[864,918],[1133,918],[1053,1136],[1227,1076],[1192,1312],[858,1391],[577,1243],
    [859,758],[820,997],[956,918],[1181,997],[1272,1164],[1287,1476],[718,1476],[356,1476],[682,1243],[531,1164],
    [910,840],[1041,918],[1415,1243],[1597,1555],[1238,1391],[1241,1555],[766,1391],[672,1555],[485,1243],[767,758],
    [1133,758],[1225,758],[1318,1243],[1507,1243],[1333,1555],[764,1555],[402,1555],[954,436],[1046,436],[1087,840],
    [1461,1164],[1643,1476],[71,1691],[1000,79],[813,679],[1179,679],[1938,1691],[1689,1555],[310,1555],[1000,357]
  ],
};
// Coordinates are shared by the main views, previews, and quotient transitions.
function groupGeometry(A,polar){
  const {key,geometry,gens,mul,elements,size}=A;
  const ring=(start,g)=>{
    const points=[start];
    for(let x=mul(start,g);x!==start;x=mul(x,g))points.push(x);
    return points;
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
  // Flatten the cube into two squares of four triangles. Walk the red
  // and blue edges to label each site from the group's own multiplication.
  function truncatedCube(pair=gens){
    const pts=[],sites=[0];
    for(let i=0;i<24;i++){
      const face=i/3|0,j=i%3,outer=face>=4;
      let [x,y]=(outer?[[-2.25,-2.25],[-3.25,-2.25],[-2.25,-3.25]]:
        [[-1.5,-1.5],[-.5,-1.5],[-1.5,-.5]])[j];
      for(let t=0;t<face%4;t++)[x,y]=[-y,x];
      pts[i]=[270+x*84,196+y*84];
    }
    const queue=[0];
    for(const i of queue){
      const face=i/3|0,j=i%3,outer=face>=4;
      const flip=key==='A4xC2'&&[1,3,4,6].includes(face);
      const red=3*face+(j+(flip?1:2))%3;
      const next=j===(outer?2:1)?1:-1;
      const blue=j===0?3*(face^4):3*((face+next+4)%4+(outer?4:0))+3-j;
      for(const [dest,g] of [[red,pair[0]],[blue,pair[1]]]){
        const x=mul(sites[i],g);
        if(sites[dest]===undefined){sites[dest]=x;queue.push(dest)}
        else if(sites[dest]!==x)throw Error('Inconsistent cube layout for '+key);
      }
    }
    return {pts:elements.slice(0,24).map(x=>pts[sites.indexOf(x)]),sites};
  }
  // Chapter 2 uses swaps of adjacent values on the permutahedron and
  // swaps of positions with the first position on the Nauru graph.
  function permutationGraph(nauru){
    const words=['1234'],queue=[0];
    const swaps=nauru?[[13,0,1],[22,0,2],[19,0,3]]:[[13,0,1],[16,1,2],[12,2,3]];
    for(const x of queue)for(const [g,i,j] of swaps){
      const y=A.step(x,g);
      if(words[y])continue;
      const digits=[...words[x]];
      const a=nauru?i:digits.indexOf(String(i+1)),b=nauru?j:digits.indexOf(String(j+1));
      [digits[a],digits[b]]=[digits[b],digits[a]];
      words[y]=digits.join('');
      queue.push(y);
    }
    if(nauru){
      const sites=['4321','3142','2314','1432','4213','3421','2143','1324','4132','3214','2431','1243',
        '2341','1342','4312','3412','2413','1423','4123','3124','2134','1234','4231','3241'];
      return words.map(w=>polar(sites.indexOf(w)%12,12,sites.indexOf(w)<12?164:308));
    }
    // Look down a square face of the truncated octahedron. Opposite
    // differences set the angle, the first pair's sum sets the ring.
    return words.map(w=>{
      const [a,b,c,d]=Array.from(w,Number);
      return point(Math.atan2(a-b,c-d),[78,155,238,313,442][a+b-3]);
    });
  }
  function rhombicuboctahedron(){
    // The four inner vertices form a blue square. Complete each pair
    // of adjacent triangles with a red 3-cycle and two blue steps.
    const pts=[],step=A.step;
    for(let i=0,x=0;i<4;i++,x=step(x,23)){
      const t=Math.PI*(.75+i/2),delta=Math.PI/8;
      const r=step(x,4),l=step(r,4),left=step(l,23),right=step(r,A.inverse(23));
      pts[x]=point(t,75);
      pts[l]=point(t+delta,158);pts[r]=point(t-delta,158);
      pts[left]=point(t+delta,246);pts[right]=point(t-delta,246);
      pts[step(right,4)]=point(t,382);
    }
    return pts;
  }
  const rowGap=(width,height)=>height===2?Math.min(370,Math.max(130,width*34)):116;
  function cayley(s){
    if(key==='A4xC3'){
      // Replace each tetrahedral vertex by the triangle of its central coset.
      const base=tetra();
      return {pts:elements.map(x=>{
        const [u,v]=base[x%12];
        return point(Math.PI/3+2*Math.PI*Math.floor(x/12)/3,49,270+2.55*(u-270),196+2.55*(v-196));
      })};
    }
    if(geometry==='wreath'){
      // Four small diamonds and four concentric squares. One swap
      // edge joins each diamond to each square.
      const site=i=>key==='WV'?[0,1,3,2][i]:i;
      return {pts:elements.map(x=>{
        const i=site(x&3),j=site(x>>2&3);
        const r=[95,180,475,390][i];
        const [u,v]=x&16?[r,r]:[[205,285],[285,205],[365,285],[285,365]][i];
        return [270+(j===0||j===3?u:-u),196+(j<2?-v:v)];
      })};
    }
    if(geometry==='extraspecial'){
      // Four cosets of the first D4. Alternating a and b traces each octagon.
      const ring=[0,1,3,18,16,17,19,2];
      return {pts:elements.map(x=>{
        const [u,v]=polar(ring.indexOf(x&19)+.5,8,151);
        return [u+(x&4?218:-218),v+(x&8?218:-218)];
      })};
    }
    if(key==='A5'){
      const sites=a5Sites[s.layout];
      if(sites){
        const pts=elements.map(x=>{
          const [u,v]=sites[A.side==='left'?A.inverse(x):x];
          return [270+u,196+v];
        });
        const rim=['standard','pentagons'].includes(s.layout)?Math.max(...pts.map(([x,y])=>Math.hypot(x-270,y-196))):0;
        return {pts,polyhedral:true,rim};
      }
    }
    if(key==='S4'){
      if(s.layout==='rhombi')return {pts:rhombicuboctahedron()};
      if(['nauru','permutahedron'].includes(s.layout))return {pts:permutationGraph(s.layout==='nauru')};
    }
    const pts=[];
    if(s.layout==='rows'||s.layout==='layers'||s.layout==='factor'){
      const g=s.gens.find(x=>x)||gens[0];
      // Order the cosets by the other generators. A product basis gives
      // one row for each tuple of the complementary coordinates.
      const reps=[0],covered=new Set(ring(0,g));
      for(const v of [...s.gens,...elements]){
        if(covered.has(v))continue;
        const starts=reps.slice();
        for(const z of ring(0,v).slice(1))for(const u of starts){
          const w=mul(u,z);
          if(!covered.has(w)){reps.push(w);ring(w,g).forEach(x=>covered.add(x))}
        }
      }
      const width=A.order(g),height=reps.length;
      const layers=s.layout==='layers'||(s.layout==='factor'&&width>=5);
      const gap=rowGap(width,height);
      reps.forEach((u,j)=>ring(u,g).forEach((x,i)=>{
        pts[x]=layers?polar(i,width,Math.max(82,width*13)+86*(height-j-1)):
          [270+94*(i-(width-1)/2),196+gap*(j-(height-1)/2)];
      }));
      return {pts,grid:!layers,layers,width,height};
    }
    if(s.layout==='circle'||geometry==='circle')return {pts:elements.map(i=>polar(i,size,Math.max(114,size*12)))};
    if(key==='A5'){
      // Schlegel diagram of a truncated icosahedron. Cross a blue edge
      // to reach the next pentagon, then walk around it with a.
      const [a,b]=gens;
      ring(0,a).forEach((v,i)=>{
        const place=(x,deg,r)=>pts[x]=point((90+i*72+deg)*Math.PI/180,r);
        place(v,0,90);
        const near=ring(mul(v,b),a);
        near.forEach((x,j)=>place(x,[0,-20,-11,11,20][j],[188,253,349,349,253][j]));
        const far=ring(mul(near[2],b),a);
        far.forEach((x,j)=>place(x,[-22,-50,-56,-36,-16][j],[445,445,554,650,554][j]));
        place(mul(far[3],b),-36,850);
      });
      return {pts};
    }
    if(key==='V4')return {pts:elements.map(x=>polar([0,1,3,2][x]+.5,4,170))};
    if(geometry==='truncated')return truncatedCube();
    if(geometry==='octahedral'&&s.layout==='prism'){
      // The two S₄ cosets are the ends of a prism over a truncated cube.
      const layer=truncatedCube(A.alternate).pts;
      return {pts:elements.map(x=>{
        const [u,v]=layer[x%24];
        // A short oblique translation pairs each rotation with its image
        // under central inversion, transverse to the triangle edges.
        const sign=x<24?-1:1;
        return [270+1.8*(u-270)+sign*39,196+1.8*(v-196)+sign*18];
      })};
    }
    if(geometry==='octahedral'&&['squareFace','hexFace','solid'].includes(s.layout)){
      // The signed permutations of (1, 1+√2, 1+2√2) have equal mirror steps.
      const orbit=elements.map(x=>{
        const m=A.matrix(x).map(v=>Number(v.replace('−','-')));
        return [0,3,6].map(i=>m[i]+(1+Math.SQRT2)*m[i+1]+(1+2*Math.SQRT2)*m[i+2]);
      });
      if(s.layout==='solid'){
        const yaw=(s.yaw??22)*Math.PI/180,pitch=(s.pitch??16)*Math.PI/180;
        const depth=[];
        const pts=orbit.map(([x,y,z],i)=>{
          const u=x*Math.cos(yaw)-y*Math.sin(yaw),v=x*Math.sin(yaw)+y*Math.cos(yaw);
          depth[i]=v*Math.cos(pitch)+z*Math.sin(pitch);
          return [270+96*u,196-96*(z*Math.cos(pitch)-v*Math.sin(pitch))];
        });
        return {pts,depth};
      }
      // Azimuthal projections about a cube edge midpoint or a body diagonal.
      return {pts:orbit.map(([x,y,z])=>{
        const u=(x-y)/Math.SQRT2;
        const [v,w]=s.layout==='squareFace'?[z,(x+y)/Math.SQRT2]:
          [(x+y-2*z)/Math.sqrt(6),(x+y+z)/Math.sqrt(3)];
        const r=204*Math.atan2(Math.hypot(u,v),w);
        // Enlarge the outside face so its straight sides clear the next ring.
        const outer=s.layout==='squareFace'?776:610;
        return point(Math.atan2(v,u),r>540?outer:r);
      })};
    }
    if(geometry==='octahedral'){
      // Project the orbit of (1,2,3) onto six concentric levels. The three
      // mirror steps change the sign of 1 or exchange adjacent magnitudes.
      return {pts:elements.map(x=>{
        const m=A.matrix(x).map(v=>Number(v.replace('−','-')));
        const [u,v,w]=[0,3,6].map(i=>m[i]+2*m[i+1]+3*m[i+2]);
        const radius=[535,450,360,276,190,91][[-3,-2,-1,1,2,3].indexOf(w)];
        return point(Math.atan2(v,u),radius);
      })};
    }
    if(geometry==='metacyclic'){
      const n=A.kernel;
      if(size>=40){
        // One b-cycle per kernel element. Adjacent levels are a step
        // of the action apart, with an open central disk for long edges.
        const m=size/n;
        return {pts:elements.map(x=>polar(Math.floor(x/n),m,Math.max(185,14*m)+92*(x%n))),quaternionRings:true};
      }
      // Four right b-cycles. Stagger the middle rings so that the
      // fourth a-step returns radially to the antipode, a⁴ = b⁴.
      if(key==='C8dotC4')return {pts:elements.map(x=>{
        const j=x>>3;
        return polar(x%8+[0,1.5,2.5,4][j],8,388-94*j);
      })};
      // sr = r⁴s gives right r-steps 1,4,7 and left r-steps 1,7,4
      // in the corresponding word orders. Put step 7 (−2) in the middle.
      const swap=key==='C9rtC3' && (A.side==='right')!==(s.layout==='fourFirst');
      const layer=j=>swap?(3-j)%3:j;
      return {modularRings:key==='C9rtC3',pts:elements.map(x=>n===3?polar(x/3|0,8,277-(x%3)*86):
        polar(x%n,n,Math.max(98,n*13)+86*(2-layer(x/n|0))))};
    }
    if(geometry==='diquaternion'){
      // Two concentric 16-cycles, alternating X = F and Y₈ = r⁻¹F.
      let x=0;
      for(let i=0;i<16;i++){
        pts[x]=polar(i,16,345);
        pts[A.step(x,24)]=polar(i,16,215);
        x=A.step(x,i%2?23:16);
      }
      return {pts};
    }
    if(geometry==='product32'){
      if(A.factors[0]===8){
        // Project the four cosets as octagons in a square.
        return {pts:elements.map(x=>{
          const j=key==='C8xC4'?[0,1,3,2][x>>3]:x>>3;
          return point(Math.PI/2+Math.PI*(x%8)/4,135,270+(j&1?190:-190),196+(j&2?190:-190));
        })};
      }
      // Project the five coordinate directions at 36° intervals. The
      // different lengths separate the two coincident central vertices.
      return {pts:elements.map(x=>{
        const code=(v,i)=>A.factors[i]===4?[0,1,3,2][v]:v;
        const bits=code(x%4,0)+4*code((x>>2)%4,1)+(x&16);
        return [100,82,106,106,82].reduce(([u,v],r,i)=>
          point(i*Math.PI/5,1.52*r*((bits>>i)&1?1:-1),u,v),[270,196]);
      })};
    }
    if(geometry==='squareAction'){
      return {pts:elements.map(x=>polar((x/3|0)%4+.5,4,90+94*((x%3)+(x>=12?3:0))))};
    }
    if(geometry==='hexPrism')return {pts:elements.map(x=>polar(x%6,6,90+86*[0,1,3,2][x/6|0]))};
    if(geometry==='triples'){
      // The three entries at each site differ by powers of c.
      return {triangles:true,pts:elements.map(x=>point(Math.PI/2+2*Math.PI*(x/9|0)/3,54,
        270+(x%3-1)*208,196+((x/3|0)%3-1)*208))};
    }
    if(geometry==='direct'&&size===30&&s.gens.includes(gens[0])){
      // The cyclic subgroup ⟨rc⟩ and its coset have the same sites as D₁₅.
      ring(0,gens[0]).forEach((x,i)=>{
        pts[x]=polar(i,15,318);pts[mul(x,gens[1])]=polar(i,15,194);
      });
      return {pts};
    }
    if(geometry==='direct'){
      const n=A.baseSize/2;
      return {pts:elements.map(x=>{
        const j=x/A.baseSize|0,flip=x%A.baseSize>=n;
        const angle=2*Math.PI*(x%n+.25*n)/n;
        const [cx,cy]=point(Math.PI/2+2*Math.PI*j/(size/A.baseSize),n===3?(size===30?280:205):n===4?242:192);
        return point(angle,flip?66:139,cx,cy);
      })};
    }
    if(geometry==='action20'){
      return {pts:elements.map(x=>{
        const row=x/5|0, col=s.relabel?x%5*A.k**(4-row)%5:x%5;
        return [90+90*col,61+90*row];
      })};
    }
    if(geometry==='plane'){
      if(key==='C6xC3'&&s.gens.includes(10))return {pts:elements.map(x=>
        polar((4*(x%3)+3*(x/9|0))%6,6,84+((x/3|0)%3)*95))};
      return {pts:elements.map(x=>{
        const shift=x>=9?33:-33;
        return [270+(x%3-1)*132+shift,196+((x/3|0)%3-1)*132+shift];
      })};
    }

    if(key==='AGL15'){
      // One pentagon for each coset of the translations. The step by r
      // doubles from one pentagon to the next. The s edges join equal i.
      return {pts:elements.map(x=>polar(x%5+.25,5,329-82*(x/5|0)))};
    }
    if(key==='Dic10'&&s.layout==='pentagons'){
      for(let i=0;i<5;i++)ring(i*2,10).forEach((x,j)=>pts[x]=polar(i+.25,5,329-82*j));
      return {pts};
    }
    if(geometry==='tetra')return {pts:tetra()};
    if(key==='C5xC5')return {pts:elements.map(x=>[82+94*(x%5),8+94*(x/5|0)])};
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
    if(key==='C7rtC6'){
      // Moving inward by s⁻¹ multiplies the red step by 5 modulo 7.
      // The signs of the bends follow the steps +1, −2, −3, −1, +2, +3.
      const levels=elements.map(x=>(6-Math.floor(x/7))%6);
      const bends=[0,-248,-284,0,60,50];
      return {pts:elements.map(x=>polar(x%7,7,526-84*levels[x])),
        affineRings:levels.map(i=>bends[i])};
    }
    if(key==='V4rtC9'||key==='V4rtC27'){
      // One red nine-cycle per Klein element, in the order 1,a,b,c.
      return {pts:elements.map(x=>polar(Math.floor(x/4),size/4,(size===108?390:128)+96*(x%4))),quaternionRings:true};
    }
    if(key==='AGL18'){
      const order=[0,1,3,2,6,7,5,4];
      return {pts:elements.map(x=>polar(x>>3,7,164+96*order.indexOf(x%8))),quaternionRings:true};
    }
    if(key==='Q8rtC27'||key==='Q8rtC9'){
      // Columns are copies of Q₈. The successive blue steps are i,j,k.
      const order=[0,1,2,3,4,7,6,5];
      return {pts:elements.map(x=>polar(Math.floor(x/8),size/8,(size===216?392:108)+82*order.indexOf(x%8))),quaternionRings:true};
    }
    if(key==='S5'||key==='A5xC2'){
      // Place the 24 cosets of the selected five-cycle as two
      // staggered rings. Its involution interchanges the two layers.
      const [a,b]=gens,queue=[0],layers=[0,0];
      for(const v of queue)if(!pts[v]){
        const layer=A.derived.members.includes(v)?0:1;
        const t=layers[layer]+++.5*layer;
        const [cx,cy]=polar(t,12,layer?1260:768);
        ring(v,a).forEach((x,j)=>{
          const angle=2*Math.PI*(j/5-t/12);
          pts[x]=[cx+142*Math.cos(angle),cy+142*Math.sin(angle)];
          queue.push(mul(x,b));
        });
      }
      return {pts};
    }
    if(key==='2I'){
      // The left action of a gives twelve decagonal orbits. Each
      // successive pair of b-triangles lifts to a single hexagon.
      const reps=[],powers=ring(0,gens[0]);
      const phases=[0,.35,-.35,-.5,-1.2,-1.6,-1,-2,-1.9,-2,-1.4,-1.8];
      for(const v of elements)if(!pts[v]){
        const i=reps.length;
        reps.push(v);
        powers.forEach((x,j)=>pts[mul(x,v)]=polar(j+phases[i],10,1080-86*i));
      }
      return {pts};
    }
    if(key==='2O'||key==='GL23'){
      const [a,b]=gens,B=A.inverse(b),ba=mul(b,A.inverse(a));
      // Left translates of the six representatives, as in Group Presentations.
      const sites=key==='GL23'?
        [[0,585,0],[b,466,-.32],[B,466,.32],[ba,283,.78],[mul(B,a),283,-.78],[mul(ba,b),138,0]]:
        [[0,540,0],[b,448,.171],[B,356,5.283],[ba,264,5.994],[mul(B,a),172,6.259],[mul(ba,b),80,5.903]];
      for(const [v,r,phase] of sites){
        ring(0,a).forEach((x,j)=>pts[mul(x,v)]=point((phase+j)*Math.PI/4-(r===80?.15:0),r));
      }
      return {pts,octagons:true};
    }
    if(geometry==='binary'){
      if(s.layout==='quaternion'){
        // Each block of eight is a coset of the normal quaternion subgroup.
        const q=A.derived.members;
        const a=gens[0],seeds=[0,a,mul(a,a)];
        for(let j=0;j<3;j++){
          const c=point(Math.PI/2+j*2*Math.PI/3,222);
          q.forEach((x,i)=>pts[mul(x,seeds[j])]=point((i+.5)*Math.PI/4,119,...c));
        }
        return {pts};
      }
      if(s.layout==='hexagons'||(s.layout!=='matrix'&&!s.gens.includes(A.graphGens[1]))){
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
    if(geometry==='pauliCover'){
      let x=0;
      for(let i=0;i<24;i++){
        pts[x]=polar(i,24,420);
        pts[mul(x,gens[2])]=polar(i,24,305);
        x=mul(x,gens[i%2?0:1]);
      }
      return {pts};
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
    if(s.layout==='auto'&&A.shape&&s.gens.length===2&&s.gens.every(x=>x>=size/2)&&A.generated(s.gens).id==='G'){
      let x=0;
      for(let j=0;j<size;j++){pts[x]=polar(j,size,size*13);x=mul(x,s.gens[j%2])}
      return {pts};
    }
    const n=size/2;
    return {pts:elements.map(x=>polar(x%n,n,n===4?(x<n?160:75):n>=9?(x<n?Math.max(255,n*13+110):Math.max(n*13,132)):(x<n?194:101)))};
  }
  function cubeFaces(h){
    // Walk from +z to −z along the three mirror generators and back out
    // in reverse order. The resulting six positions work on either side.
    const {permutations:p}=A.action(h),[s,t,u]=gens,pts=[];
    let j=0;
    [u,t,s,t,u,null].forEach((g,i)=>{
      pts[j]=polar(i+.5,6,148);
      if(g!==null)j=p[g][j];
    });
    return pts;
  }
  function cycles(){
    const paths=A.maximalCycles.map(h=>{
      // Orient the three long cycles so that their common step is r².
      if(size===32&&h.members.length===16&&key==='SA16'&&h.gens[0]!==1)return ring(0,21);
      if(key==='C8xC4'&&h.gens[0]===11)return ring(0,A.inverse(11));
      const g=['C10xC2','C14xC2'].includes(key)?h.members.find(x=>mul(x,x)===2&&A.order(x)===size/2):h.gens[0];
      return ring(0,g);
    });
    const pts=[];
    if(key==='A4xC3'){
      // Three hexagons share their even powers. The other twelve
      // maximal cycles are triangles meeting only at the identity.
      pts[0]=[270,196];pts[24]=[90,496];pts[12]=[450,496];
      paths.slice(0,3).forEach((p,i)=>{
        for(const j of [1,3,5]){
          const [a,b]=pts[p[j-1]],[c,d]=pts[p[(j+1)%6]];
          pts[p[j]]=[(a+c)/2+(i-1)*(d-b)*.22,(b+d)/2-(i-1)*(c-a)*.22];
        }
      });
      paths.slice(3).forEach((p,i)=>{
        for(const j of [1,2])pts[p[j]]=point(-.67+.4*i+.17*(j-1),470);
      });
      return {paths,pts};
    }
    if(geometry==='pauliCover'){
      // Three cyclic groups of order twelve share their even powers.
      paths.slice(0,3).forEach((p,k)=>{
        if(p[2]!==paths[0][2])p.splice(1,11,...p.slice(1).reverse());
        p.forEach((x,i)=>pts[x]=i===11?[235+k*110,475]:[i%2?(k-1)*100:0,95*i]);
      });
      paths.slice(3,6).forEach((p,k)=>{
        pts[p[1]]=[-220-95*k,285];
        pts[p[3]]=[-505-95*k,285];
      });
      paths.slice(6).forEach((p,k)=>{
        const t=Math.PI*(k+.5)/18;
        pts[p[1]]=[540*Math.cos(t),-540*Math.sin(t)];
      });
      return {paths,pts};
    }
    if(geometry==='wreath'){
      pts[0]=[270,196];
      const singles=paths.filter(p=>p.length===2);
      const four=paths.filter(p=>p.length===4);
      if(key==='WV'){
        singles.forEach((p,i)=>pts[p[1]]=polar(i+.5,singles.length,248));
        [5,10,15].forEach((z,i)=>{
          pts[z]=polar(i,3,474);
          four.filter(p=>p[2]===z).forEach((p,j)=>{
            const a=i*12;
            pts[p[1]]=polar(a-1-2*j,36,352);
            pts[p[3]]=polar(a+1+2*j,36,352);
          });
        });
      }else{
        pts[10]=[270,-260];pts[5]=[25,-32];pts[15]=[515,-32];
        for(const [j,p] of paths.filter(p=>p.length===8).entries()){
          for(const i of [1,3,5,7]){
            const u=pts[p[i-1]],v=pts[p[(i+1)%8]];
            const d=(j?1:-1)*.18;
            pts[p[i]]=[(u[0]+v[0])/2+d*(v[1]-u[1]),(u[1]+v[1])/2-d*(v[0]-u[0])];
          }
        }
        four.filter(p=>p[2]===10).forEach((p,j)=>{
          pts[p[1]]=[220-75*j,-32];pts[p[3]]=[320+75*j,-32];
        });
        for(const z of [2,8]){
          const sign=z===2?-1:1;
          pts[z]=[270+sign*335,408];
          four.filter(p=>p[2]===z).forEach((p,j)=>{
            pts[p[1]]=[270+sign*(140+100*j),400-35*j];
            pts[p[3]]=[270+sign*(300+65*j),260-55*j];
          });
        }
        singles.forEach((p,i)=>pts[p[1]]=[270+(i-1.5)*94,546]);
      }
      return {pts,paths};
    }
    if(geometry==='cyclicPair'&&size===81){
      // Four order-three lines meet at 1. Each lifts to three 9-cycles
      // that share two vertices. Route their three arcs in parallel.
      pts[0]=[270,196];
      const lines=[3,27,30,33];
      lines.forEach((z,i)=>{
        const turn=(x,y)=>[[x,y],[-y,x],[-x,-y],[y,-x]][i];
        const place=(v,x,y)=>{const [u,w]=turn(x,y);pts[v]=[270+u,196+w]};
        place(z,640,-300);place(mul(z,z),640,300);
        let lane=-1;
        for(const p of paths.filter(c=>c.includes(z))){
          if(p[3]!==z)p.splice(1,8,...p.slice(1).reverse());
          const offset=lane++*90;
          place(p[1],285,-145+offset);place(p[2],455,-235+offset);
          place(p[4],640-offset,-100);place(p[5],640-offset,100);
          place(p[7],455,235-offset);place(p[8],285,145-offset);
        }
      });
      return {pts,paths};
    }
    if(geometry==='cyclicPair'&&size===64){
      // Give each shared 8-cycle two parallel lifts, meeting halfway
      // at the common involution. Keep the shorter branches outside.
      pts[0]=[270,-280];pts[8]=[270,680];
      const power=(g,i)=>i?mul(g,power(g,i-1)):0;
      const lanes=[];
      paths.forEach((p,i)=>{
        if(p.length===4)return;
        if(p.length===16){
          const g=p.find(x=>power(x,4)===4&&[2,34].includes(mul(x,x)));
          paths[i]=ring(0,g);
        }
        const q=paths[i],half=q.length/2;
        lanes.push(q.slice(1,half),q.slice(half+1).reverse());
      });
      lanes.sort((a,b)=>a.length-b.length||a[3]-b[3]||a[1]-b[1]);
      const tracks=new Map();
      lanes.forEach((lane,i)=>lane.forEach((x,j)=>{
        const pos=tracks.get(x)||[];
        pos.push(i);tracks.set(x,pos);
        pts[x]=[270+96*((pos[0]+i)/2-5.5),-280+960*(j+1)/(lane.length+1)];
      }));
      [32,40].forEach((h,i)=>{
        const sign=i?1:-1;
        pts[h]=[270+sign*570,-650];
        paths.filter(p=>p[2]===h).flatMap(p=>[p[1],p[3]]).forEach((x,j)=>
          pts[x]=[270+sign*(168+80*j),-640+100*j]);
      });
      return {pts,paths};
    }
    if(key==='S5'){
      // The maximal cycles only meet at 1. Give each one a sector.
      pts[0]=[270,196];
      let cursor=0;
      for(const cycle of paths){
        cycle.slice(1).forEach((x,j)=>{
          const t=(j+1)/cycle.length;
          pts[x]=polar(cursor+j,119,1160+480*Math.sin(Math.PI*t));
        });
        cursor+=cycle.length-1;
      }
      return {pts,paths};
    }
    if(key==='A5'){
      // The 31 maximal cyclic subgroups meet only at the identity.
      pts[0]=[270,196];
      // Center the six pentagons above and the involutions below.
      const ofOrder=n=>paths.filter(c=>c.length===n);
      const triangles=ofOrder(3);
      let sector=53/4-9;
      for(const cycle of [...ofOrder(5),...triangles.slice(0,5),...ofOrder(2),...triangles.slice(5)]){
        const width=cycle.length===5?3:cycle.length===3?2:1;
        const mid=sector+width/2;
        cycle.slice(1).forEach((x,i)=>{
          const offsets=width===3?[-1,-.52,.52,1]:width===2?[-.51,.51]:[0];
          pts[x]=polar(mid+offsets[i],53,width===3&&(i===1||i===2)?670:520);
        });
        sector+=width;
      }
      return {pts,paths};
    }
    if(key==='AGL18'){
      pts[0]=[270,196];
      paths.filter(p=>p.length===7).forEach((p,i)=>p.slice(1).forEach((x,j)=>{
        const t=(j+1)/7;
        pts[x]=polar(i+(t-.5)*.91,8,202+410*Math.sin(Math.PI*t));
      }));
      paths.filter(p=>p.length===2).forEach((p,i)=>pts[p[1]]=polar(i+.5,8,300));
      return {pts,paths};
    }
    if(key==='Q8rtC27'||key==='V4rtC27'||geometry==='metacyclic'&&size>=40){
      // All maximal cycles intersect in Z. Choose a generator on each
      // track taking the same step around Z, even when |Z| > 6.
      const z=A.center, count=z.members.length,hubs=ring(0,z.gens[0]);
      const radius=Math.max(count===3?590:460,78*count);
      hubs.forEach((x,j)=>pts[x]=polar(j,count,radius));
      const tracks=[...paths].sort((a,b)=>a.length-b.length);
      paths.forEach((p,i)=>{
        const track=tracks.indexOf(p);
        const stride=p.length/count;
        const g=p.find(x=>A.order(x)===p.length&&ring(0,x)[stride]===hubs[1]);
        paths[i]=ring(0,g);
        paths[i].forEach((x,j)=>{
          if(j%stride===0)return;
          const t=j/stride;
          pts[x]=polar(t,count,radius+102*(track-(paths.length-1)/2));
        });
      });
      return {pts,paths};
    }
    if(key==='C7rtC6'){
      // Seven point stabilizers and the translation group meet only at 1.
      pts[0]=[270,196];
      paths.forEach((p,i)=>p.slice(1).forEach((x,j)=>{
        const t=(j+1)/p.length;
        pts[x]=point(Math.PI/2+i*Math.PI/4+(t-.5)*.93,200+220*Math.sin(Math.PI*t));
      }));
      return {pts,paths};
    }
    if(key==='Q8rtC9'||key==='V4rtC9'){
      // All seven maximal cycles share the center (C₆ or C₃).
      const hubs=ring(0,key==='Q8rtC9'?26:12),n=hubs.length;
      // The inner triangle has room for one intervening vertex per
      // side. Keep the longer nine-cycles on the four outer tracks.
      const tracks=paths.map((_,i)=>i);
      if(n===3)tracks.sort((i,j)=>paths[i].length-paths[j].length);
      const radius=n===6?460:660,scale=2*radius*Math.cos(Math.PI/n);
      hubs.forEach((x,i)=>pts[x]=polar(i,n,radius));
      paths.forEach((path,i)=>{
        const step=path.length/n;
        if(path[step]!==hubs[1])path=paths[i]=[0,...path.slice(1).reverse()];
        path.forEach((x,j)=>{
          if(j%step===0)return;
          const side=Math.floor(j/step),t=(j%step)/step;
          const a=pts[hubs[side]],b=pts[hubs[(side+1)%n]];
          const offset=(tracks.indexOf(i)-3)*83;
          pts[x]=[a[0]*(1-t)+b[0]*t+offset*(a[0]+b[0]-540)/scale,
            a[1]*(1-t)+b[1]*t+offset*(a[1]+b[1]-392)/scale];
        });
      });
      return {pts,paths};
    }
    if(key==='GL23'){
      // Seven even cycles share ±I. Twelve additional involutions are
      // leaves of the identity on the opposite side.
      const z=A.center.members.find(Boolean);
      pts[0]=[270,430];pts[z]=[270,-225];
      paths.forEach((p,i)=>{
        if(p.length===2){pts[p[1]]=point(-Math.PI/2+(i-12.5)*.25,345);return}
        p.forEach((x,j)=>{
          if(!j||x===z)return;
          const t=Math.min(j,p.length-j)*2/p.length;
          const dx=(j*2<p.length?1:-1)*(60+94*i);
          pts[x]=[270+dx*4*t*(1-t),430-655*t];
        });
      });
      return {pts,paths};
    }
    if(key==='C8dotC4'){
      // Fan the two-step paths between the shared fourth roots of 1.
      pts[0]=[270,-106];pts[4]=[270,498];
      pts[18]=[162,-182];pts[22]=[378,-182];
      for(const [x,c] of [[16,-82],[2,172],[6,368],[20,622]]){
        pts[x]=[c,196];
        const through=paths.filter(p=>p.includes(x));
        through.forEach((p,i)=>{
          const j=p.indexOf(x),u=c+80*(i-(through.length-1)/2);
          pts[p[j===2?1:7]]=[u,32];
          pts[p[j===2?3:5]]=[u,360];
        });
      }
      return {pts,paths};
    }
    if(key==='2O'||key==='2I'||key==='A5xC2'){
      const height=key==='2I'?3280:key==='A5xC2'?2010:1320;
      // Every maximal cycle runs from 1 to −1 and back. Put each half
      // on a parabola with a common vertical parameter, nested by order.
      paths.forEach((cycle,i)=>cycle.forEach((x,j)=>{
        if(cycle.length===2){
          if(j)pts[x]=[270+1320*Math.sin((i-30.5)*.095),196-height/2-850*Math.cos((i-30.5)*.095)];
          return;
        }
        const t=2*Math.min(j,cycle.length-j)/cycle.length;
        const dx=(j*2<cycle.length?1:-1)*(48+92*i);
        pts[x]=[270+4*dx*t*(1-t),196+height*(t-.5)];
      }));
      return {pts,paths};
    }
    // Common poles of the long cycle and the nested four-cycles.
    // Keep the two red chains inside the first pair of blue arcs.
    if(['Dic6','Q16','Dic10','Dic12','Dic14','Q32','Q64'].includes(key)){
      const m=size/4,height=110*m+84,spacing=78;
      paths[0].forEach((x,i)=>{
        pts[x]=[270+(i===0||i===m?0:i<m?38:-38),196+height*(.5-Math.abs(i-m)/m)];
      });
      paths.slice(1).forEach((p,i)=>{
        const d=spacing*(i+1.5)+(m>=7?70:0);
        pts[p[1]]=[270+d,196];pts[p[3]]=[270-d,196];
      });
      return {paths,pts,nested:true};
    }
    if(geometry==='circle'){
      const radius=Math.max(114,size*12);
      return {paths,pts:elements.map(x=>polar(x,size,radius)),rim:[270,196,radius]};
    }
    if(geometry==='octahedral'){
      // Four six-cycles meet at inversion. The four-cycles share their
      // half-turns in pairs. Leave the remaining involutions on the top fan.
      pts[0]=[270,196];pts[24]=[270,620];
      const six=paths.filter(p=>p.length===6),four=paths.filter(p=>p.length===4);
      six.forEach((p,i)=>[1,2,4,5].forEach(j=>{
        pts[p[j]]=[270+(i-1.5)*154+(j<3?-38:38),196+[0,170,300,0,300,170][j]];
      }));
      const hubs=[...new Set(four.map(p=>p[2]))];
      hubs.forEach((h,i)=>{
        const theta=i*Math.PI/2;
        pts[h]=point(theta,438);
        four.filter(p=>p[2]===h).forEach((p,j)=>[1,3].forEach(k=>{
          pts[p[k]]=point(theta+(2*j-1+(k-2)*.5)*.30,270);
        }));
      });
      const singles=paths.filter(p=>p.length===2);
      singles.forEach((p,i)=>pts[p[1]]=point(i<8?.29+i*.14:Math.PI-.30-(i-8)*.15,515));
    }else if(key==='C2x5'){
      pts[0]=[270,196];
      paths.forEach((p,i)=>pts[p[1]]=polar(i,31,472));
    }else if(key==='C16xC2'||key==='SA16'){
      // Two order-16 cycles share a regular octagon. Every second
      // or fourth vertex is also on a shorter cycle.
      paths.forEach((p,j)=>p.forEach((x,i)=>{
        if(pts[x]||p.length===2)return;
        pts[x]=polar(i+p.length/4,p.length,[386,251,167,85][j]);
      }));
      pts[16]=[176,-265];pts[24]=[364,-265];
      return {paths,pts,rim:[270,196,386]};
    }else if(geometry==='product32'||geometry==='cyclicPair'||geometry==='diquaternion'){
      // Each order-eight cycle has the same antipode. Align shared
      // quarter turns, then spread the intermediate generators.
      const oct=paths.filter(p=>p.length===8),short=paths.filter(p=>p.length===2);
      const hubs=[...new Set(paths.filter(p=>p.length===4).map(p=>p[2]))];
      if(oct.length){
        pts[0]=[270,-55];pts[4]=[270,447];
        const lanes=oct.flatMap(p=>[p.slice(1,4),p.slice(5).reverse()]);
        lanes.sort((a,b)=>a[1]-b[1]);
        lanes.forEach(([x,y,z],i)=>{
          const col=270+(i-(lanes.length-1)/2)*92;
          pts[x]=[col,71];pts[z]=[col,321];
          const positions=lanes.map((l,j)=>l[1]===y?j:-1).filter(j=>j>=0);
          pts[y]=[270+((positions[0]+positions.at(-1))/2-(lanes.length-1)/2)*92,196];
        });
        const middle=paths.filter(p=>p.length===4&&p[2]===4).flatMap(p=>[p[1],p[3]]);
        middle.forEach((x,i)=>pts[x]=[270+(i%2?1:-1)*(46*lanes.length+38+90*(i>>1)),196]);
        hubs.filter(x=>x!==4).forEach((x,i)=>{
          const sign=i?1:-1;
          pts[x]=[270+sign*520,-375];
          paths.filter(p=>p[2]===x).flatMap(p=>[p[1],p[3]]).forEach((y,j)=>
            pts[y]=[270+sign*(148+90*j),-350+90*j]);
        });
      }else{
        pts[0]=[270,196];
        hubs.forEach((x,i)=>{
          const t=(.5+2*i/hubs.length)*Math.PI;
          pts[x]=point(t,488);
          const ends=paths.filter(p=>p[2]===x).flatMap(p=>[p[1],p[3]]);
          ends.forEach((z,j)=>pts[z]=point(t+Math.PI/2,(j-(ends.length-1)/2)*94,...point(t,244)));
        });
      }
      short.forEach((p,i)=>{
        if(hubs.length===3){pts[p[1]]=[270+(i%2?73:-73),196+(i<2?80:-80)];return}
        const arc=Math.PI*.89;
        pts[p[1]]=point((oct.length ? .5 : -.5)*Math.PI+arc*(i/(short.length-1)-.5),
          Math.max(355,short.length*94/arc),...pts[0]);
      });
    }else if(geometry==='triples'||key==='C5xC5'){
      // Each line in the elementary abelian group gives one petal.
      pts[0]=[270,196];
      paths.forEach((p,i)=>p.slice(1).forEach((x,j)=>{
        const t=Math.PI/2+2*Math.PI*i/paths.length;
        pts[x]=p.length===3?point(t+(j?1:-1)*.118,330):
          point(t+[-.263,-.123,.123,.263][j],[162,305,305,162][j]);
      }));
    }else if(geometry==='direct'&&size===30){
      // Align each cycle along the shared central subgroup ⟨c⟩.
      const l=A.baseSize,m=size/l,d=l/2;
      const hub=i=>point(Math.PI/2+2*Math.PI*i/m,312);
      for(let i=0;i<m;i++){
        pts[l*i]=hub(i);
        const t=Math.PI/2+2*Math.PI*(i+.5)/m;
        for(let j=0;j<d;j++){
          const z=l*((i+(m+1)/2)%m)+d+j;
          pts[z]=point(t,95+83*j);
        }
        // Pick an order-15 generator whose d-th power is c.
        const step=paths[0].indexOf(l)/d;
        let x=i*l;
        for(let j=1;j<d;j++){
          x=mul(x,paths[0][step]);
          pts[x]=point(t+(j/d-.5)*2*Math.PI/m,132+83*d);
        }
      }
      const long=paths[0];
      paths[0]=ring(0,long[long.indexOf(l)/d]);
      // A square root of c may lie in the central subgroup itself.
      // Only a generator traverses the entire reflection cycle.
      for(let j=1;j<paths.length;j++){
        const p=paths[j];
        paths[j]=ring(0,p.find(x=>mul(x,x)===l&&A.order(x)===p.length));
      }
    }else if(key==='C7rtC3'){
      ring(0,1).forEach((x,i)=>pts[x]=point(Math.PI/2+i*2*Math.PI/7,139,270,380));
      paths.slice(1).forEach((p,j)=>p.slice(1).forEach((v,i)=>pts[v]=point(.25+(j*2+i)*.205,342,...pts[0])));
    }else if(['C9rtC3','C9xC3','C12xC2','C6xV4','C3rtC8','D4xC3','Q8xC3','D3xV4','C3rtD4','Dic6xC2','D3xC4'].includes(key)){
      // Each long cycle visits a shared cyclic subgroup at regular
      // intervals. Place its intervening vertices on a distinct arc.
      const shared=({C9rtC3:3,C9xC3:3,C12xC2:3,C6xV4:3,C3rtC8:4,D4xC3:3,Q8xC3:6,D3xV4:3,C3rtD4:3,Dic6xC2:3,D3xC4:2})[key];
      const first=paths[0],hubs=first.filter((_,i)=>i%(first.length/shared)===0);
      const main=paths.filter(p=>hubs.every(x=>p.includes(x)));
      const radius=Math.max(263,main.length*64);
      const at=(i,r)=>point(Math.PI/2+2*Math.PI*i/shared,r);
      hubs.forEach((x,i)=>pts[x]=at(i,radius));
      main.forEach((p,j)=>{
        const stride=p.length/shared;
        for(let i=0;i<p.length;i+=stride){
          const from=hubs.indexOf(p[i]),to=hubs.indexOf(p[(i+stride)%p.length]);
          let step=(to-from+shared)%shared;
          if(step>shared/2)step-=shared;
          for(let t=1;t<stride;t++)pts[p[i+t]]=at(from+step*t/stride,
            (key==='D3xC4'?[372,92,172,252]:key==='C3rtC8'?[398,108,211,314]:[])[j]??((first.length===12?164:109)+j*87));
        }
      });
      // In the involutory extensions extra four-cycles share one
      // antipode. The remaining petals only meet at the identity.
      const fours=paths.filter(p=>p.length===4&&!main.includes(p));
      if(fours.length){
        const middle=fours[0][2],top=pts[0][1];
        pts[middle]=[270,top-324];
        fours.flatMap(p=>[p[1],p[3]]).forEach((x,i)=>pts[x]=[270+(i-fours.length+.5)*75,top-162]);
      }
      const petals=paths.filter(p=>p.length<=3);
      const tips=petals.flatMap(p=>p.slice(1));
      tips.forEach((x,i)=>{
        if(fours.length)pts[x]=[270+(i<3?-1:1)*(182+(i%3)*80),pts[0][1]-49];
        else pts[x]=point(.2+(Math.PI-.4)*i/(tips.length-1),Math.max(294,tips.length*30),...pts[0]);
      });
    }else if(key==='V4'){
      pts[0]=[270,196];
      for(let i=1;i<4;i++)pts[i]=polar(i+.75,3,146);
    }else if(key==='C6xC2'||key==='C10xC2'||key==='C14xC2'||key==='D3xC3'){
      // Three long cycles share all even powers. The other C₃s in
      // D₃ × C₃ form three petals meeting those cycles at the identity.
      const n=key==='D3xC3'?6:size/2,scale=Math.max(1,n*.132);
      const hubs=key==='D3xC3'?[0,3,6]:elements.slice(0,n).filter(x=>x%2===0);
      hubs.forEach((x,i)=>pts[x]=polar(i+n/8,n/2,232*scale));
      paths.forEach((cycle,j)=>cycle.forEach((v,i)=>{
        if(cycle.length===3){
          if(i)pts[v]=point(Math.PI/2+(j-4)*.98+(i-1.5)*.52,164,...pts[0]);
        }else if(i%2){
          const u=hubs.indexOf(cycle[i-1]),w=hubs.indexOf(cycle[(i+1)%n]);
          const midpoint=Math.abs(u-w)>1?n-1:u+w;
          pts[v]=polar(midpoint+n/4,n,(72+74*j)*scale);
        }
      }));
    }else if(key==='AGL15'){
      pts[0]=[270,196];
      paths.forEach((p,i)=>p.slice(1).forEach((x,j)=>{
        const t=Math.PI/2+i*Math.PI/3+(2*j+2-p.length)*(p.length===5 ? (j===0||j===3 ? .104 : .14) : .145);
        pts[x]=point(t,p.length===5?(j===0||j===3?154:251):j===1?251:148);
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
    }else if(key==='A4'){
      // Four triangular petals in reflected pairs and three single spokes.
      pts[0]=[270,196];
      paths.forEach((p,i)=>p.slice(1).forEach((x,j)=>{
        const angle=1.75+[-1,1,-2,2,0,-3,3][i];
        pts[x]=polar(angle+(p.length===3?(j?1:-1)*.29:0),7,175);
      }));
    }else if(geometry==='cube'||key==='C3xC3'){
      pts[0]=[270,196];
      paths.forEach((p,i)=>p.slice(1).forEach((x,j)=>pts[x]=polar(i+(p.length===3?(j?1:-1)*.29:0),paths.length,165)));
    }else if(key==='S4'||key==='C3rtD3'){
      pts[0]=[270,196];
      let slot=0;
      for(const p of paths)for(const x of p.slice(1)){
        const radius=p.length===4&&x===p[2]?358:p.length===2?216:264;
        pts[x]=polar(slot++,size-1,radius);
      }
    }else if(['D8','SD8','SA8','C8xC2'].includes(key)){
      // The common red diamond and the involutions above it match the
      // three neighboring diagrams on the Chapter 2 comparison slide.
      const wide=paths[1].length===8;
      const unit=76;
      for(let i=0;i<8;i++){
        const j=i%4;
        pts[i]=[270+unit*(i<4?1:-1)*Math.min(j,4-j)*(wide?1.5:.75),
          196+unit*(3-1.5*Math.abs(4-i))];
      }
      if(wide){
        const p=paths[1];
        for(let i=1;i<8;i+=2){
          const neighbors=[p[i-1],p[(i+1)%8]];
          pts[p[i]]=[pts[neighbors[0]][0]+pts[neighbors[1]][0]-270,
            pts[neighbors[0]][1]+pts[neighbors[1]][1]-196];
        }
        pts[10]=[365,196];pts[14]=[175,196];
      }else if(key==='SD8'){
        for(const i of [9,11,13,15])pts[i]=[270+unit*(i<12?1:-1)*(i%4===1?2.5:3.5),196];
      }
      for(let i=0;i<8;i++)if(!pts[i+8]){
        const d=key==='SD8'&&i%4===2?3:i%4+.5;
        pts[i+8]=[270+unit*(i<4?d:-d),196-5*unit];
      }
    }else if(key==='C4xC2'){
      pts[0]=[270,88];pts[2]=[270,380];
      [7,3,1,5].forEach((x,i)=>pts[x]=[270+(i-1.5)*119,234]);
      pts[4]=[346,6];pts[6]=[194,6];
    }else if(A.shape){
      const n=size/2;
      // A shallow fan keeps the reflections apart without forcing the
      // rotation circle to shrink to the width of a long row of spokes.
      const radius=Math.max(131,20*n),top=166;
      ring(0,1).forEach((x,i)=>pts[x]=point(Math.PI/2+2*i*Math.PI/n,radius,270,top+radius));
      if(n>=11){
        elements.slice(n).forEach((x,i)=>{
          const t=2*i/(n-1)-1;
          pts[x]=[270+32*(n-1)*t,top-118-8*n*(1-t*t)];
        });
      }else elements.slice(n).forEach(x=>pts[x]=[270+(x-(3*n-1)/2)*68,46]);
      return {pts,paths,rim:[270,top+radius,radius]};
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
      const height=size===32?742:geometry==='binary'?520:360;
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
  function bend(pts,i,j,radius,initial=0,grid=false){
    const [x,y]=pts[i],dx=pts[j][0]-x,dy=pts[j][1]-y,len=Math.hypot(dx,dy);
    let best=Infinity,result=initial;
    const near=pts.filter((_,k)=>k!==i&&k!==j).map(([a,b])=>
      [((a-x)*dx+(b-y)*dy)/len,((b-y)*dx-(a-x)*dy)/len]).filter(([d])=>d>0&&d<len);
    const bends=[initial,43,-43,76,-76,108,-108,154,-154,210,-210];
    // A long diagonal may have to go around a whole column.
    if(grid&&len>500)bends.push(275,-275,350,-350,.62*len,-.62*len);
    for(const b of bends){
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
  // Changing generators can send a chord across a dense projection.
  // Also move the control point along the chord, so a curve can dodge
  // a vertex close to just one end without a large symmetric detour.
  function productBend(pts,i,j,radius,initial){
    const [x,y]=pts[i],dx=pts[j][0]-x,dy=pts[j][1]-y,len=Math.hypot(dx,dy);
    const near=[];
    for(const [a,b] of pts){
      const d=((a-x)*dx+(b-y)*dy)/(len*len);
      if(d>1e-8&&d<1-1e-8)near.push([d,((b-y)*dx-(a-x)*dy)/len]);
    }
    let result=[initial,.5],best=0;
    function test(b,f){
      const shift=2*f-1;
      let min=Infinity;
      for(const [d,h] of near){
        // Solve d = t + shift*t*(1-t), then measure perpendicular
        // distance to the tangent at that point on the quadratic.
        const slope=Math.sqrt((1+shift)**2-4*shift*d);
        const t=2*d/(1+shift+slope);
        const gap=Math.abs(h-2*b*t*(1-t))/Math.hypot(1,2*b*(1-2*t)/(len*slope));
        min=Math.min(min,gap);
        if(min<=best)return false;
      }
      best=min;result=[b,f];
      return best>=radius+6;
    }
    if(test(initial,.5))return result;
    for(let b=0;b<=Math.min(500,len*.85);b+=10){
      for(const f of [.5,.32,.68,.15,.85])if(test(b,f)||test(-b,f))return result;
    }
    return result;
  }
  function lattice(diagram,overview=false,groups=A.subgroups,layout,zoom=false){
    // Keep the full layout while focusing on an interval. Filtering before
    // assigning coordinates would change row indices and class positions.
    if((geometry==='cyclicPair'||key==='C8xC4'||key==='V4rtC9'||key==='D3'||key==='Dic6xC2'||key==='Q16'||key==='C4xC4'||key==='S4xC2'&&diagram||size===120)&&groups!==A.subgroups){
      const full=lattice(diagram,overview,A.subgroups,layout,zoom);
      const orders=[...new Set(A.subgroups.map(h=>h.members.length))];
      const visible=new Set(groups.map(h=>h.members.length));
      return {...full,ys:full.ys.filter((_,i)=>visible.has(orders[i]))};
    }
    const rows=new Map(),xs={};
    for(const h of groups){
      if(!rows.has(h.members.length))rows.set(h.members.length,[]);
      rows.get(h.members.length).push(h);
    }
    if(key==='A4xC3'){
      // Spring 2024 midterm 2, problem 3. Expand each conjugacy class
      // within its own band, keeping corresponding Sylow subgroups aligned.
      const band=(ids,center,step)=>ids.split(' ').forEach((id,i,list)=>{
        xs[id]=center+(diagram?0:(i-(list.length-1)/2)*step);
      });
      const mid=diagram?700:1370;
      band('G h12 e',mid,0);
      xs.h1=mid-154;xs.h3=mid;xs.h4=mid+154;
      xs.h2=mid+335;
      band('h5 h6 h7 h8',diagram?350:675,90);
      band('h9 h10 h11',mid+455,96);
      band('h26 h27 h28',mid+175,96);
      band('rot h14 h15 h16',diagram?230:315,82);
      band('h18 h19 h20 h21',diagram?350:675,82);
      band('h22 h25 h23 h24',diagram?470:1035,82);
      xs.center=diagram?590:1280;
      const levels={36:0,12:3,9:4,6:5,4:6,3:7,2:8,1:10},step=diagram?91:126;
      return {xs,width:diagram?1400:2170,margin:150,ys:[...rows.keys()].map(n=>135+levels[n]*step),height:225+10*step};
    }
    // Use actual subgroup identities for the book layouts, independent
    // of the current label mode. Each row runs left to right as in the TikZ.
    // Math 4120 HW 10: D₆ and its preimages in Dic₁₂ share these sites.
    const hexagon=key==='D6'||key==='Dic12';
    const rightBranch=key==='Dic12'?[2.5,3.5,4.5]:[2.4,3.1,3.8];
    const hexRows=[[0],[-2,-1,0],rightBranch,[-2],[0,.6,1.2,1.8,...rightBranch]];
    // The six cyclic order-four subgroups occupy the same sites in
    // both products. The Klein subgroup is central in the semidirect case.
    const fourRows=klein=>[['G'],['h2','h3','h1'],['h5','h7','h6','h8',klein,'rot','h9'],['h12','h13','h11'],['e']];
    const book={
      '2O':[['G'],['h1'],['h2','h3','h4'],['h5','h7','h6','h8'],
        ['h12','h14','h15','h13','rot','h11','h10'],['h16','h17','h18','h19'],
        ['h25','h28','h21','h23','h22','h24','h20','h26','h27'],
        ['h29','h31','h32','h30'],['center'],['e']],
      // Chapter 3, Fig. S4-lattice. Each D₄ has its own C₄ and a
      // nonnormal V₄. Pair the transpositions in that V₄ beneath it.
      S4:[['G'],['h1'],['h4','h3','h2'],['h5','h6','h8','h7'],
        ['h9','h11','h10','h12','h13','h14','h15'],['rot','h17','h19','h18'],
        ['h20','h21','h22','h23','h24','h27','h28','h25','h26'],['e']],
      // Keep the rotation chain vertical and place the two reflection
      // classes on opposite sides, siblings under their common parent.
      D16:[['G'],['h2','rot','h3'],['h5','h7','h4','h6','h8'],
        ['h10','h14','h12','h16','h9','h11','h15','h13','h17'],
        ['h19','h27','h23','h31','h21','h29','h25','h33','center','h20','h28','h24','h32','h22','h30','h26','h34'],['e']],
      Q64:[['G'],['h2','rot','h3'],['h5','h7','h4','h6','h8'],
        ['h10','h14','h12','h16','h9','h11','h15','h13','h17'],
        ['h19','h27','h23','h31','h21','h29','h25','h33','h18','h20','h28','h24','h32','h22','h30','h26','h34'],['center'],['e']],
      Q32:[['G'],['h2','rot','h3'],['h5','h7','h4','h6','h8'],
        ['h10','h14','h12','h16','h9','h11','h15','h13','h17'],['center'],['e']],
      SD16:[['G'],['h2','rot','h3'],['h5','h7','h4','h6','h8'],
        ['h14','h16','h15','h17','h9','h10','h12','h11','h13'],
        ['h19','h23','h21','h25','h20','h24','h22','h26','center'],['e']],
      D9:[['G'],['rot'],['h2','h3','h4'],['h5'],['h6','h9','h12','h7','h10','h13','h8','h11','h14'],['e']],
      // The interval above ⟨r⁶⟩ follows the Chapter 3 D₆ lattice.
      Dic12:[['G'],['rot','h2','h3'],['h4','h5','h6'],['h7'],
        ['h8','h9','h13','h11','h12','h10','h14'],['h15'],['center'],['e']],
      Dic10:[['G'],['rot'],['h2'],['h3','h4','h5','h6','h7'],['center'],['e']],
      AGL15:[['G'],['h1'],['rot'],['h3','h4','h5','h6','h7'],['h8','h11','h9','h12','h10'],['e']],
      C6xC2:[['G'],['rot','h3','h2'],['h4'],['h5'],['h6','h7','h8'],['e']],
      D8:[['G'],['h2','rot','h3'],['h5','h7','h4','h8','h6'],
        ['h10','h14','h12','h16','center','h17','h13','h15','h11'],['e']],
      SD8:[['G'],['h2','rot','h3'],['h7','h8','h4','h5','h6'],
        ['h10','h12','h11','h13','center'],['e']],
      // Flank the elementary abelian subgroup by the two C₄ × C₂s.
      // Keep the cyclic pairs and their squares on the same sides.
      V4rtC4:[['G'],['h1','h3','h2'],
        ['rot','h7','h9','h11','h8','center','h14','h10','h12','h5','h6'],
        ['h18','h15','h16','h17','h19','h20','h21'],['e']],
      // Chapter 6, GAP 32.15. The two SA₈ branches share the center.
      C8dotC4:[['G'],['h2','h3','h1'],['h5','h7','h6','h8','h10','rot','h9'],
        ['center','h13','h11'],['h15','h16','h14'],['e']],
      C4rtC4:fourRows('center'),
      DQ8:[['G'],['h3','h2','h5','h4','h6','h7','h1'],['h12','h13','h14','center','h8','h9','h10'],
        ['rot','h18','h19','h17','h20','h21','h15'],['e']],
      SL23:[['G'],['h1'],['rot','h5','h4','h2'],['h7','h6','h8'],['h9','h12','h11','h10'],['center'],['e']],
      C4xC4:fourRows('h10')
    };
    const symmetric=[[0],[-1.7,0,1.7],[-3.4,-1.7,0,1.7,3.4]];
    const columns={
      C8dotC4:[[0],[-2.25,0,2],[-4.25,-3.25,-2.25,-1.25,0,2,4],[-2.25,0,2],[-2.25,-1.125,0],[0]],
      D9:[[0],[-4.95],[-2.5,.5,3.5],[-4.95],[-3.5,-2.5,-1.5,-.5,.5,1.5,2.5,3.5,4.5],[-.65]],
      D6:[...hexRows,[0]], Dic12:[...hexRows,[-2],[0],[0]],
      C6xC3:[[-1.6],[-3.6],[-1.8,-.6,.6,1.8],[-1.8,-.6,.6,1.8],[3.6],[1.6]],
      D3xC3:[[-.55],[-2.65],[1.35,2.6,3.85,-.55],[-2.1,-1,-4.3,-3.2],[1.35,2.6,3.85],[-1]],
      C3rtD3:[[-2],[-7.7],[-5.4,-4.4,-3.4,-2.2,-1.2,-.2,1,2,3,4.2,5.2,6.2],[-8.65,-7.6,-6.55,-5.5],[-3.9,-2.8,-1.7,-.6,.5,1.6,2.7,3.8,4.9],[-4.75]],
      S4:[[0],[-.25],[-6.4,-5,-3.6],[3,4.36,5.72,7.08],
        [-8.6,-7.5,-6.4,-5,-3.6,-2.2,-.8],[3,4.36,5.72,7.08],
        [-6.15,-5,-3.95,-2.88,-1.94,-1,-.06,.88,1.77],[0]],
      A4xC2:[[0],[-.15],[-2.6],[2.6,3.62,4.64,5.66],
        [1,-5,-4,-3,-2,-1,0],[3.6,4.6,5.6,6.6],[-2,-1,0,1,-5,-4,-3],[2.8]],
      // D₃ occupies the same sites as the subgroups containing ⟨r³⟩ in Dic₆.
      D3:[[0],[-1.5],[.5,1.75,3],[0]],
      Dic6:[[0],[-1.5],[.5,1.75,3],[-2],[0],[0]],
      Dic10:[[0],[-2.5],[-3],[-.55,.55,1.65,2.75,3.85],[0],[0]],
      AGL15:[[0],[-1.43],[-2.5],[-.55,1,3.12,4.5,5.8],[-.55,1.1,2.35,4.7,5.87],[0]],
      // The three cyclic groups at upper left map in order to their
      // involutions at lower right, as in the Chapter 5 Sylow figure.
      C6xC2:[[-.25],[-2.25,-1.25,-.25],[1.25],[-1.25],[.25,1.25,2.25],[.25]],
      C6:[[0],[-1],[1],[0]],
      // Use the same positions and convention as example-actions.
      A4:[[0],[2.2],[-4.4,...(A.side==='left'?[-1.7,-.35]:[-.35,-1.7]),-3.05],
        [.85,...(A.side==='left'?[4.35,2.6]:[2.6,4.35])],[0]],
      D8:[...symmetric,[-4,-3,-2,-1,0,1,2,3,4],[0]],
      SD8:[...symmetric,[-4,-3,-2,-1,0],[0]],
      // Lift D₄'s five columns to Q₁₆. The extra last row lies below ⟨r⁴⟩.
      Q16:[[0],[0,-1,1],[0,-2,-1,2,1],[0],[0]],
      // Chapter 4. The three maximal subgroups and three involutions
      // line up around the central V₄. Four C₄s share the left square.
      C4rtC4:[[0],[-1.5,0,1.5],[-3,-2,-4/3,-2/3,0,1.5,3],[-1.5,0,1.5],[0]],
      DQ8:[[0],[-3,-2,-1,0,1,2,3],[-3,-2,-1,0,1,2,3],
        [-3.25,-2.65,-2.05,-1.45,-.85,-.25,1.1],[-1]],
      SL23:[[0],[-2.5],[.4,1.5,2.6,3.8],[-3.75,-2.5,-1.25],[.85,1.95,3.05,4.25],[-2.5],[0]],
      V4rtC4:[[0],[-3.85,0,3.85],[-5,-4.14,-3.2,-2.15,-1.1,0,1.1,2.15,3.2,4.14,5],[-3.85,-2.4,-1.2,0,1.2,2.4,3.85],[0]]
    };
    const spread=(count,start,step=1)=>Array.from({length:count},(_,i)=>start+i*step);
    // Center both ends over the conjugate complements. Leave the
    // normal cyclic subgroup a little farther out on the left.
    const fan=({D5:5,D7:7,C7rtC3:7,D11:11,D13:13})[key];
    if(fan){
      const pitch=.86,first=fan/2+.4-(fan-1)*pitch,mid=first+(fan-1)*pitch/2;
      columns[key]=[[mid-(fan===13?1.3:0)],[first-1.55],spread(fan,first,pitch),[mid-(fan===13?3.85:fan>7?fan*.19:0)]];
    }
    // Like D₆, each Klein four group sits above its odd reflection.
    // For p > 3 the order-p row precedes the order-four row.
    const evenDihedral=key==='D10'||key==='D14';
    if(evenDihedral&&groups===A.subgroups){
      const p=size/4,kleins=rows.get(4);
      const reflections=parity=>kleins.map(v=>rows.get(2).find(h=>
        h.id!=='center'&&h.gens[0]%2===parity&&h.over.includes(v.id)).id);
      book[key]=[['G'],['rot','h2','h3'],['h4'],kleins.map(v=>v.id),
        ['center',...reflections(0),...reflections(1)],['e']];
      // In the diagram each block of p conjugates needs just one slot.
      const right=diagram?Array(p).fill(4):spread(p,p+2,1.15);
      const left=diagram?Array(p).fill(2):spread(p,key==='D10'?1.85:1.2);
      columns[key]=[[0],[-3,-1.5,0],[-3],right,[0,...left,...right],[0]];
    }
    // Spread the shorter rows over the full width of the middle row.
    columns.D16=[[0],[-4.5,0,4.5],[-6.5,-2.5,0,2.5,6.5],
      [-7.5,-5.5,-3.5,-1.5,0,1.5,3.5,5.5,7.5],spread(17,-8),[0]];
    columns.Q32=[[0],[-2.5,0,2.5],[-3.5,-1.5,0,1.5,3.5],spread(9,-4),[0],[0]];
    columns.Q64=[...columns.Q32.slice(0,4).map(row=>row.map(x=>2*x)),spread(17,-8),[0],[0]];
    columns.SD16=[...columns.Q32.slice(0,4),spread(9,-8),[-2]];
    // Pair the elementary abelian subgroups with the order-four
    // subgroups they contain, instead of following enumeration order.
    book.C4xV4=[['G'],['h1','h4','h2','h5','h3','h6','h7'],
      ['rot','h9','h10','h11','h12','h13','h14','h15','h16','h17','h18'],
      ['h19','h20','h22','h25','h24','h23','h21'],['e']];
    columns.C4xV4=[[0],[-5.4,-3.9,-2.4,-.9,.6,2.1,4.5],spread(11,-5),[-4.5,-2.1,-.6,.9,2.4,3.9,5.4],[0]];
    book.D4xC2=[['G'],['h6','h1','h4','h2','h5','h3','h7'],
      ['h15','h19','h16','h20','h10','h13','rot','center','h9','h14','h11','h17','h21','h18','h22'],
      ['h24','h26','h30','h32','h28','h23','h29','h31','h33','h25','h27'],['e']];
    columns.D4xC2=[[0],[-5,-3,-1.5,0,1.5,3,5],spread(15,-7),[-6.5,-5.2,-3.9,-2.6,-1,0,1,2.6,3.9,5.2,6.5],[0]];
    columns.Q8xC2=[[0],spread(7,-3),[-3,-2,-1,1,2,3,0],[0,-2,2],[0]];
    columns.C3x3=[[0],spread(13,-6),spread(13,-6),[0]];
    columns.Heis3=[[0],[-4.25,-1.65,1.65,4.25],[-6.3,-5.4,-4.35,-3.35,-2.4,-1.3,.95,2,3.12,4.15,5.2,6.35,0],[0]];
    columns.Dic14=[[0],[-3.38],[-3.73],spread(7,-1.55,1.02),[-.65],[-.65]];
    const reflections=spread(3,.3,1.32);
    columns.D3xC5=[[0],[-1.5],reflections,[-3.8],[-2],[-3.1],reflections,[0]];
    const fiveReflections=[-.6,.31,1.36,2.51,3.66];
    columns.D5xC3=[[0],[-1.37],[-3.16],fiveReflections,[-2.55],[-1.37],fiveReflections,[0]];
    columns.D15=[[0],[-7.75],[-5.25,-3.2,-1.15],spread(5,1.25,1.62),[-9.15],[-7.45],spread(15,-6),[-3.7]];
    columns.C10xC2=[[-.86],[-2.86,-1.86,-.86],[-2.06],[1.86],[.86,1.86,2.86],[.86]];
    if(key==='C2x5'&&groups===A.subgroups){
      columns.C2x5=[[0],spread(31,-75,5),spread(155,-77),spread(155,-77),spread(31,-75,5),[0]];
    }
    if(key==='C2x4'){
      const row=(n,gap)=>Array.from({length:n},(_,i)=>(i-(n-1)/2)*gap);
      columns.C2x4=[[0],row(15,2.25),row(35,1),row(15,2.25),[0]];
    }
    columns.C14xC2=[[-1.86],[-2.86,-1.86,-.86],[-1.86],[1.86],[.86,1.86,2.86],[1.86]];
    book.C14xC2=book.C10xC2=book.C6xC2;
    // For cyclic groups the lattice is the divisibility order. Use
    // separate columns for the prime-power chains in a product.
    let cyclicLevels;
    if(geometry==='circle'){
      const primes=[2,3,5,7,11,13].filter(p=>size%p===0);
      // Add the same displacement for every step of a given prime
      // index. The three directions for 30 give a projected cube.
      if([12,18,20,24,28,30].includes(size)){
        const p=size===18?3:2,q=primes.find(t=>t!==p);
        // Use the Z24 directions from Chapter 3 (1.75 across, 1.5
        // or 2.1 down). Rotate the entire staircase to preserve the
        // same diamonds when q < p or q > p² changes the order scale.
        const angle=(q<p?-18:q>p*p?15:0)*Math.PI/180;
        const rotate=(prime,x,y)=>[prime,x*Math.cos(angle)-y*Math.sin(angle),
          x*Math.sin(angle)+y*Math.cos(angle)];
        const steps=size===30?[[2,-1.64,.91],[3,1.64,1.28],[5,0,1.65]]:
          [rotate(p,-7/6,1),rotate(q,7/6,1.4)];
        const sites=[...rows.keys()].map(m=>{
          let index=size/m,x=0,y=0;
          for(const [prime,dx,dy] of steps)while(index%prime===0){
            x+=dx;y+=dy;index/=prime;
          }
          return [x,y];
        });
        const mid=sites.at(-1)[0]/2;
        columns[key]=sites.map(([x])=>[x-mid]);
        cyclicLevels=sites.map(([,y])=>y);
      }
      else if(primes.length===2){
        const q=primes.find(p=>size%(p*p)!==0);
        columns[key]=[...rows.keys()].map(m=>[m===1||m===size?0:m%q===0?1:-1]);
      }
    }
    // The eight upper levels of 2O are the S₄ lattice lifted
    // through the center. Align the extra four C₃s below their C₆s.
    const oct=columns.S4;
    columns['2O']=[oct[1],...oct.slice(1,4),[-3.6,-2.2,-.8,-5,-8.6,-7.5,-6.4],
      oct[5],[...oct[6].slice(3),...oct[6].slice(0,3)],oct[5],[.25],[.25]];
    if(geometry==='octahedral'&&groups===A.subgroups&&rows.size===10){
      // Orders divisible by three on the left, powers of two on the right.
      // Pair rows by composition length, keeping conjugates together.
      const span=(order,left,step=1)=>rows.get(order).map((_,i)=>left+i*step);
      // Put both six-member classes of Klein groups at the left of
      // the order-four row, under the four dihedral groups of order 12.
      const fours=rows.get(4);
      const first=fours.findIndex(h=>h.conjugates.length===6);
      const ranks=[[4.5],[-10,-9,-8],[3.25,4.5,5.75],[-21,-4,-3,-2,-1],span(8,5),
          span(6,-17),fours.map((_,i)=>(i-first+fours.length)%fours.length),span(3,-21),span(2,2),[0]];
      if(diagram){
        // Pack the 98 sites into 33 class positions in the same row order.
        const starts=[0,-6,0,-8,1,-7,0,-8,0,0];
        columns[key]=[...rows.values()].map((row,i)=>{
          const sites=row.map((h,j)=>({rep:h.rep,x:ranks[i][j]}));
          const classes=[...new Set(sites.sort((a,b)=>a.x-b.x).map(site=>site.rep))];
          return row.map(h=>starts[i]+classes.indexOf(h.rep)*(i===3?5:i===6?1:1.4));
        });
      }else if(!zoom){
        // Give sparse ranks wider slots and use the full width for the 31 order-four labels.
        columns[key]=[[0],[-10,-7,-4],[1,4,7],[-18,-12,-9,-6,-3],span(8,-4,1.26),
          span(6,-18.75,1.42),ranks[6].map(x=>x*1.25-18.75),span(3,-18,2),span(2,-12,1.7),[0]];
      }else columns[key]=ranks;
    }
    // Pair orders of the same composition length in the order-24 groups.
    const paired=size===24&&rows.size===8&&!['C24','Dic12','A4xC2','S4','C3rtC8'].includes(key);
    if(key==='Dic6xC2'){
      // Quotienting by ⟨r²⟩ maps the lower C₄ × C₂ onto the upper one.
      // Place matching subgroups one rank down and to the right. Center
      // ⟨s,c⟩, ⟨s⟩ and ⟨sc⟩ in their respective conjugacy classes.
      const unit=3.3, shift=8.1;
      const x=-1, left=x-unit, right=x+unit;
      const triple=(center,dx)=>[center,center-dx,center+dx];
      columns[key]=[[x],[x,left,right],triple(x+shift,1.7),
        [x,left-unit,left],[...triple(x+shift,unit/3),...triple(right+shift,unit/3),left+shift],
        [left],[x+shift,left+shift,left-unit+shift],[left+shift]];
    }else if(paired){
      const ranks=[[0]],pairs=[[12,8],[6,4],[3,2]];
      const dense=['D12','C3rtD4','D3xV4','C6xV4'].includes(key);
      const span=Math.max(...pairs.map(([i,j])=>rows.get(i).length+rows.get(j).length));
      for(const [a,b] of pairs){
        const l=rows.get(a).length,r=rows.get(b).length,mid=(l+r-1)/2;
        const row=(count,start)=>Array.from({length:count},(_,i)=>(start+i-mid)*1.12);
        const gap=Math.max(.45,(l+r)*.078)+(key==='D3xV4'&&a===12?0.78:0);
        // Spread the two upper rows over the available width. Give
        // long generator pairs more space than the involutions below.
        const factor=dense?Math.min(1.68,(span-1+1.35)/(l+r-1+2*gap)):1;
        ranks.push(row(l,-gap).map(x=>x*factor),row(r,l+gap).map(x=>x*factor));
      }
      ranks.push([0]);
      columns[key]=ranks;
      // Two translated copies of the Sylow 2-subgroup lattice. The
      // upper copy consists of the preimages modulo the 3-factor.
      if(key==='C12xC2'||key==='Q8xC3'){
        const kernel=rows.get(3)[0],sylow=rows.get(8)[0];
        const upper=key==='C12xC2'?[[0],[1,0,-1],[0,-1,-2],[-1]]:
          [[0],[-2.6,-1.3,0],[-2.6],[-2.6]];
        const shift=key==='C12xC2'?3.5:2.6;
        const sites={};
        [24,12,6,3].forEach((n,i)=>rows.get(n).forEach((h,j)=>{
          sites[h.id]=upper[i][j];
        }));
        columns[key]=[...rows.values()].map(row=>row.map(h=>{
          if(!A.contains(sylow.members,h.members))return sites[h.id];
          return sites[A.generated([...h.gens,...kernel.gens]).id]+shift;
        }));
      }
    }
    // Chapter 3, Exercise 3.66, Figure 3.70. Each proper row centers
    // on the leftmost subgroup of the preceding row. In the columns
    // layout the powers of r run straight down the left instead.
    const choices=groupGeometry.latticeLayouts(key);
    const staircase=(choices.includes(layout)?layout:choices[0])==='staircase';
    if(choices.includes("staircase")){
      const levels=[...rows.values()],last=levels.length-2,shift=(levels[1].length-1)/2;
      const ranks=levels.map((row,i)=>{
        if(!staircase)return row.map((_,j)=>j-(row.length-1)/2);
        const center=((last+1)/2-Math.min(last,Math.max(1,i)))*shift;
        if(i===0||i>last)return [center];
        // The rotation subgroup comes first in enumeration order.
        // The last row puts the complements together on the left.
        return row.map((_,j)=>center+(i===last&&j?j-1-shift:shift-j));
      });
      columns[key]=ranks;
    }
    if(key==='A5'){
      // Chapter 3, slides 74 and 43. Align each Sylow subgroup with
      // its normalizer. Three involutions sit below each Klein four.
      const span=(n,c,d=1)=>spread(n,c-(n-1)*d/2,d);
      const above=(row,h)=>row.findIndex(k=>A.contains(k.members,h.members));
      const fours=rows.get(4),twos=rows.get(2);
      const positions=span(5,0),left=span(10,-14.5),right=span(6,16.5);
      const column=h=>positions[above(rows.get(12),h)];
      columns.A5=diagram?[0,0,2.65,-2.65,2.65,0,-2.65,0,0].map((x,i)=>
        [...rows.values()][i].map(()=>x)):[[2],positions,right,left,
        rows.get(5).map(h=>right[above(rows.get(10),h)]),fours.map(column),
        rows.get(3).map(h=>left[above(rows.get(6),h)]),
        twos.map(h=>{
          const k=fours[above(fours,h)];
          return 2.55*column(k)+.85*(twos.filter(t=>A.contains(k.members,t.members)).indexOf(h)-1);
        }),[2]];
    }
    if(key==='2I'){
      // Lift the three branches of the Chapter 3 A₅ lattice. Groups
      // of odd order sit below their respective cyclic double covers.
      const columnsFor=(n,center,pitch=1)=>spread(n,center-(n-1)*pitch/2,pitch);
      const above=(order,h)=>rows.get(order).findIndex(k=>A.contains(k.members,h.members));
      const mid=columnsFor(5,0,2.7),left=columnsFor(10,-14.5),right=columnsFor(6,16.5);
      const under=(m,n,cols)=>rows.get(m).map(h=>cols[above(n,h)]);
      const fours=rows.get(4);
      columns[key]=diagram?[0,0,3,-3,3,0,-3,3,0,-3,0,0].map((x,i)=>
        [...rows.values()][i].map(()=>x)):[[2],mid,right,left,under(10,20,right),
        under(8,24,mid),under(6,12,left),under(5,20,right),fours.map(h=>{
          const q=rows.get(8)[above(8,h)];
          return mid[above(24,q)]+.9*(fours.filter(t=>A.contains(q.members,t.members)).indexOf(h)-1);
        }),under(3,12,left),[0],[2]];
    }
    if(key==='C7rtC6'){
      // Chapter 4, slide 40. The two subgroups of each C₆ stay in
      // matching order across the three conjugacy classes.
      const complements=rows.get(6),sites=spread(7,2.7,.68);
      const below=(m,dx)=>rows.get(m).map(h=>sites[complements.findIndex(k=>A.contains(k.members,h.members))]+dx);
      columns[key]=[[-1.75],[-4.25],[-1.75],[-4.25],sites,below(3,-5.3),below(2,0),[-.35]];
    }
    if(key==='Q8rtC9'||key==='V4rtC9'){
      // Chapter 4 coordinates from the Isomorphism Theorems app.
      // Match the two diagonal families by containment, not subgroup ID.
      const diagonal=(m,n,start)=>rows.get(m).map(h=>start+.7*rows.get(n).findIndex(k=>A.contains(k.members,h.members)));
      // In the central quotient retain exactly the rows containing −1.
      // The four order-9 subgroups lift to cyclic groups of order 18.
      const liftColumn=h=>.7*(1+[5,4,6,7].findIndex(x=>h.members.includes(x)));
      const common=[[-1.75],[-3.5],spread(4,.7,.7),spread(3,-2.45,.7)];
      columns[key]=key==='Q8rtC9'?
        [...common,diagonal(9,18,2.45),[-5.25],[0],diagonal(4,12,-4.2),[1.75],[-1.75],[0]]:
        [common[0],common[1],rows.get(9).map(liftColumn),common[3],[-5.25],[0],diagonal(2,6,-4.2),[-1.75]];
    }
    if(key==='GL23'){
      const six=spread(4,-8,1.35);
      columns[key]=[[0],[-2.6],[1,3.7,6.4],six,[.85,2.15,3.45,5,6.3,7.6,-.6],
        [...six,...spread(4,-2.4,1.35),...spread(4,3.4,1.35)],
        [-2.6,-1.3,0,...spread(6,1.35,1.25)],
        six,[...spread(12,-3.4,1.08),-5.8],[0]];
    }
    if(key==='S5'||key==='A5xC2'){
      // Chapter 6 branches. Separate classes of isomorphic subgroups
      // according to their intersection with the alternating group.
      const sites=key==='S5'?
        {G:0,h1:0,h2:-2,h7:5,h13:-6,h20:0,h28:5,h34:0,h59:-8,h49:-6,h62:-4,
          rot:5,h100:-2,h85:0,h103:2,h120:-6,h130:-2,h131:0,e:0}:
        {G:0,h1:0,h2:0,h7:6,h14:-6,h13:0,h28:6,h34:4,h35:8,h46:0,h51:-6,
          h61:-4,h64:-8,rot:6,h87:0,h88:-3,h89:3,h122:-6,h132:-3,center:0,h148:3,e:0};
      columns[key]=[...rows.values()].map(row=>{
        const classes=[...new Set(row.map(h=>h.rep))].sort((a,b)=>sites[a]-sites[b]);
        const ordered=classes.flatMap(id=>row.filter(h=>h.rep===id));
        return row.map(h=>diagram?sites[h.rep]:ordered.indexOf(h)-(row.length-1)/2);
      });
    }
    if(key==='V4rtC27'){
      columns[key]=[[-1.8],[-3.6],spread(4,1.35,.82),spread(3,-2.62,.82),
        [-5.4],[1.8],spread(3,-4.42,.82),[-7.2],[0],spread(3,-6.22,.82),[-1.8]];
    }
    if(key==='Q8rtC27'){
      // The three parallel chains of order 36,12,4 come from i,j,k.
      columns[key]=[[-1.8],[-3.6],spread(4,.6,.82),spread(3,-2.62,.82),
        rows.get(27).map(h=>2.4+.82*rows.get(54).findIndex(k=>h.over.includes(k.id))),
        [-5.4],[0],spread(3,-4.42,.82),[1.8],[-7.2],[-1.8],spread(3,-6.22,.82),[0],[-3.6],[-1.8]];
    }
    if(key==='AGL18'){
      columns[key]=[[0],[-3.7],spread(8,.6,1.05),spread(7,-6.85,1.05),spread(7,-6.85,1.05),[0]];
    }
    if(key==='C7rtC9')columns[key]=[[0],[-4.6],spread(7,-1.7,1.15),[-5.6],[-.9],[-1.9]];
    // Start with D3 above the center. Each halving translates both
    // chains by the same vector, so the diamonds below it are congruent.
    const inversionTower=['C3rtC8','C3rtC16','C3rtC32'].includes(key);
    const towerLevels=[];
    if(inversionTower){
      columns[key]=[[0],[-1.5],[.5,1.75,3]];
      towerLevels.push(0,1.5,18/7);
      for(let i=0;i<Math.log2(size/3)-1;i++){
        columns[key].push([-2-.5*i],[-.5*i]);
        towerLevels.push(3.75+2.25*i,4.5+2.25*i);
      }
      columns[key].push([-.5*(Math.log2(size/3)-1)]);
      towerLevels.push(towerLevels.at(-1)+2.25);
    }
    if(key==='C5rtC8'||key==='C5rtC16'){
      const n=size/5,sites=spread(5,1.6,1.2);
      const below=rows.get(n/2).map(h=>sites[rows.get(n).findIndex(k=>h.over.includes(k.id))]-4);
      columns[key]=[[0],[-2.4],[-4.8],sites,[-6],below,
        ...(n===16?[[-7.2],[-2.4],[-3.6],[-4.8]]:[[-2.4],[-3.6]])];
    }
    // Shared coordinates for the direct and twisted products. The
    // same subgroup may be named center, rot, or hN in different models.
    const pairedProduct=geometry==='cyclicPair'||key==='C8xC4';
    if(pairedProduct){
      // Each rank is listed from left to right, using the original
      // breadth-first subgroup numbers even after grouping conjugates.
      const halfTurn=size===32&&layout==='halfturn';
      const ids={
        32:halfTurn?[[0],[1,3,2],[4,7,5,6,8,9,10],[11,16,17,12,14,13,15],[18,19,20],[21]]:
          [[0],[1,2,3],[4,7,9,8,10,5,6],[11,12,14,17,13,15,16],[19,18,20],[21]],
        64:[[0],[1,3,2],[4,7,5,6,8,10,9],[11,14,12,15,13,17,16],
            [18,23,24,20,22,19,21],[25,27,26],[28]],
        81:[[0],[1,2,3,4],[5,15,16,6,9,12,17,7,10,13,8,11,14],[18,19,20,21],[22]]
      }[size];
      const center=key==='C16rt5C4'?18:size===81?17:8;
      book[key]=ids.map(row=>row.map(i=>i===0?'G':i===ids.at(-1)[0]?'e':
        i===(size===81?5:4)?'rot':i===center&&A.center.id!=='G'?'center':'h'+i));
      if(size===81){
        // The four inner vertices of each central diamond are equally
        // spaced, including the shared elementary abelian subgroup.
        const lines=[-4.5,-1.5,1.5,4.5];
        columns[key]=[[0],lines,spread(13,-6),lines,[0]];
      }else if(halfTurn){
        const top=[[0],[-3.5,-1.5,0],[-4,-3,-2,-1,0,1.5,3.5]];
        columns[key]=[...top,...top.slice().reverse().map(row=>row.map(x=>-x).reverse())];
      }else if(size===32){
        // Reflect the two cyclic branches about the central chain.
        columns[key]=[[0],[-3,0,3],[-3.5,-2.5,-1.5,0,1.5,2.5,3.5],
          spread(7,-3),[-1.5,0,1.5],[0]];
      }else{
        // Half-turn duality. The two rows of seven are translates,
        // with each pair of cyclic children centered on its parent.
        const top=[[-1.5],[-4.5,-2.5,0],spread(7,-5)];
        const middle=[-4.5,-2.5,-1.15,0,1.15,2.5,4.5];
        // In the folded view the two cyclic neighbors merge. Leave
        // their midpoint free of the intervening noncyclic subgroup.
        if(diagram&&key==='C16rt5C4')middle.splice(2,3,.25,-.85,1.45);
        columns[key]=[...top,middle,...top.slice().reverse().map(row=>row.map(x=>-x).reverse())];
      }
    }
    // Keep conjugate complements together. Both extraspecial groups
    // use the same ordering on subspaces containing the common center.
    if(geometry==='extraspecial'||geometry==='wreath'){
      for(const row of rows.values()){
        const code=h=>h.members.reduce((m,x)=>m|(1<<(x&15)),0);
        row.sort((a,b)=>geometry==='extraspecial'?
          Number(b.members.includes(16))-Number(a.members.includes(16))||code(a)-code(b):
          A.subgroups.indexOf(A.byId[a.rep])-A.subgroups.indexOf(A.byId[b.rep]));
      }
    }
    const axis=columns[key==='C4xC4'?'C4rtC4':key];
    const compact=['C4xV4','D4xC2','C3x3','Heis3','C6xV4','D3xV4','Q8xC2'].includes(key);
    const step=geometry==='wreath'||geometry==='extraspecial'?162:pairedProduct?169:['Q8rtC27','V4rtC27'].includes(key)?166:geometry==='metacyclic'&&size>=40?151:key==='AGL18'?142:cyclicLevels?(size===30?168:size===24?155:136):['Q8rtC9','V4rtC9'].includes(key)?154:diagram&&['S5','A5xC2'].includes(key)?82:staircase&&size===27?145:({Q64:140,C16xC2:150,SA16:150,C4xC2:144,C8xC2:137,SA8:137,C6xC2:127,C10xC2:142,C14xC2:162,D3:112,Dic6:112,A4:110,
      Heis3:104,C7rtC6:182,C4rtC4:154,C4xC4:154,Q16:125,C3rtC8:120,Q8xC3:153,C12xC2:170})[key]||(
      evenDihedral?(diagram?144:72):
      geometry==='octahedral'?148:hexagon?144:key==='S4'?98:groups.length>=100?157:compact?88:geometry==='truncated'?99:key==='DQ8'?174:108);
    const fullOverview=!zoom&&groups===A.subgroups;
    // Spread shorter ranks without changing the order of conjugacy classes.
    const spreadRanks=fullOverview&&['WV','Eplus','Eminus','C4xC2x3'].includes(key);
    const widest=Math.max(...[...rows.values()].map(row=>row.length));
    let min=-1.6,max=1.6;
    [...rows.values()].forEach((row,i)=>row.forEach((h,j)=>{
      if(book[key])j=book[key][i].indexOf(h.id);
      const pitch=spreadRanks?Math.min(3.1,(widest/row.length)**.78):1;
      const col=axis?.[i]?.[j]??(j-(row.length-1)/2)*pitch;
      xs[h.id]=col;min=Math.min(min,col);max=Math.max(max,col);
    }));
    const margin=key==='Q64'?265:spreadRanks?335:geometry==='wreath'||geometry==='extraspecial'?225:key==='C5rtC8'||key==='C5rtC16'?258:pairedProduct?205:['C3rtC32','C3rtC16','Q8rtC27','V4rtC27','AGL18','C7rtC9'].includes(key)?224:key==='C8dotC4'?144:key==='Dic6xC2'?232:key==='C4xC2x3'&&fullOverview?460:key==='C2x5'&&fullOverview?1750:key==='S4xC2'&&fullOverview&&!diagram?465:key==='C7rtC6'?320:
      (paired||['S4','C3rtD3','2O','D15'].includes(key))?194:
      ['D5','D7','D9','Dic14','Q8rtC9','V4rtC9','D11','D13','D16','SD16','C4rtC4','C4xC4','V4rtC4','C14xC2','A4xC2'].includes(key)?164:['A5','2I'].includes(key)&&!diagram?205:['DQ8','D3xC4','D4xC3','D3xC3'].includes(key)?155:key==='Dic12'?148:key==='A4'?196:compact?126:geometry==='truncated'?100:overview?205:key==='SL23'?140:124;
    // Keep the default unit steps for all p-groups. Only mixed orders need staggered ranks.
    const levels=cyclicLevels||(inversionTower?towerLevels:null)||
      (key==='V4rtC27'?[0,2.3,3,3.8,4.6,5.3,6.1,6.9,7.6,8.4,9.9]:
       key==='Q8rtC27'?[0,2.45,3.05,3.95,4.42,4.9,5.5,6.4,6.87,7.35,7.95,8.85,9.32,10.4,11.77]:
       key==='AGL18'?[0,3.5,5.5,6.5,10.5,13.5]:
       key==='C7rtC9'?[0,1.7,2.5,3.9,4.7,6.9]:
       key==='C5rtC16'?[0,1.6,3.2,4,4.8,5.6,6.4,7.2,8.8,10.4]:
       key==='C5rtC8'?[0,1.6,3.2,4,4.8,5.6,7.2,8.8]:null)||
      (key==='Dic6xC2'?[0,1,1.3,2,2.3,3,3.3,4.3]:
      key==='C12xC2'||key==='Q8xC3'?[0,2,2.6,4,4.6,6,6.6,8.6]:
      key==='C14xC2'?[0,1.1,2.2,2.65,3.75,4.85]:
      key==='S5'||key==='A5xC2'?[0,1.4,2.6,3.5,4.4,5.25,6,7,7.8,8.7,9.5,10.6,12]:key==='2I'?[0,2,2.7,3.4,4,4.6,5.2,5.9,6.5,7.2,8,9.4]:
      key==='GL23'?[0,1.4,1.85,2.7,3.15,4.55,5.8,6.2,7.65,9]:
      key==='C7rtC6'?[0,.95,1.85,2.65,3.45,4.78,5.33,6.85]:
      key==='V4rtC9'?[0,2.3,3,3.8,4.8,5.3,6.3,7.8]:
      key==='Q8rtC9'?[0,2.3,3,3.8,4.5,4.8,5.3,6.3,6.8,7.8,9.3]:
      key==='A5'?
      (diagram?[0,2,2.75,3.5,4,4.6,5.1,5.7,7]:[0,12.5,15.5,17.5,20.25,21.5,25.5,27.5,32]):key==='2O'?[0,1.25,2,2.33,3.5,4.45,4.95,5.95,6.6,8]:geometry==='octahedral'&&rows.size===10?fullOverview?[0,1,1.6,2.8,3.5,4.8,5.95,7.15,7.8,8.9]:[0,1.1,1.6,3.1,3.6,5.1,5.6,7.1,7.6,8.82]:key==='A4'?[0,2,3,4,6]:
      key==='D3'?[0,1.5,18/7,4.5]:
      key==='Dic6'?[0,1.5,18/7,3.75,4.5,6]:
      key==='D9'?[0,.85,1.85,3.05,3.45,5.15]:
      key==='C6xC2'?[0,1,1.7,2.55,3.25,4.25]:
      key==='C6xC3'?[0,1.52,1.88,3.82,4.18,5.7]:
      ['D10','Dic10','AGL15','C10xC2','D14','Dic14','C14xC2'].includes(key)?[0,1.15,2,2.34,3.5,4.7]:
      key==='D15'?[0,1.2,1.7,2.2,4,4.5,5,6.85]:
      size===30&&geometry!=='circle'?[0,1.2,1.7,2.2,4,4.5,5,6.3]:
      paired?[0,1.55,2.05,3.65,4.15,5.75,6.25,7.8]:
      key==='Dic12'?[0,1,2,3,4,4.65,5.45,6.45]:
      key==='S4'?[0,1.25,2,2.36,3.5,4.45,4.95,6.6]:
      key==='A4xC2'?[0,1.5,1.86,2.24,3.12,4.94,6.58,7.85]:
      fan>7?[0,1.31,1.86,3.2]:fan?[0,1.55-1/fan,1.55+1/fan,3.1]:key==='SL23'?[0,1.65,2.65,3.65,4.65,5.65,7.3]:
      [...rows.keys()].map((_,i)=>i));
    // Keep tall overview ranks separate from the scrollable detail view.
    const gap=pairedProduct?(size===81?294:206):inversionTower?step:key==='C7rtC9'?221:key==='V4rtC27'?193:key==='Q8rtC27'?174:key==='C5rtC8'?196:key==='C5rtC16'?181:cyclicLevels?(size===30?174:step):
      key==='C2x5'?(fullOverview?4350:340):key==='S4xC2'?(fullOverview&&!diagram?590:270):
      key==='C4xC2x3'?(fullOverview?1180:255):
      size===27?(key==='Heis3'?290:key==='C3x3'?315:staircase?248:210):geometry==='circle'&&[2,3].includes(rows.size)?165:
      fan?Math.round(27*fan+26):hexagon?(key==='Dic12'?148:step*1.299):({
      S5:diagram?109:385,A5xC2:diagram?109:385,'2I':diagram?100:402,GL23:168,C7rtC6:285,Q8rtC9:140,V4rtC9:140,A5:108,'2O':183,C16xC2:142,SA16:142,C4xC2:128,C2x3:164,C3xC3:153,C5xC5:198,A4:140,D3:112,Dic6:112,C6xC2:130,C6xC3:126,
      C8dotC4:165,D16:312,SD16:233,Q64:266,Q32:155,DQ16:262,C8xV4:192,C4xC4xC2:328,C8xC4:125,
      D14:239,Dic14:166,C14xC2:176,D15:259,C2x4:overview?620:195,D9:184,D10:175,
      Dic12:104,S4:212,A4xC2:124,C3rtD3:255,AGL15:175,Dic10:175,C10xC2:175,
      D8:176,SD8:168,DQ8:229,C4rtC4:190,SA8:113,SL23:99,C4xV4:268,D4xC2:338,Q8xC2:147,C6xV4:160,D3xV4:259,V4rtC4:224,
      D12:183,Dic6xC2:320,C3rtD4:169,C4xC4:190,Q16:120,C3rtC8:120,C12xC2:108,Q8xC3:96,
      D3xC3:177,D3xC5:131,D3xC4:146,D4xC3:117,D5xC3:120})[key]||110;
    const roomyScales=geometry==='metacyclic'&&size>=40||pairedProduct||['V4rtC27','Q8rtC27','AGL18'].includes(key);
    const top=key==='Q64'?132:spreadRanks?244:roomyScales?126:key==='C4xC2x3'&&fullOverview?390:key==='C2x5'&&fullOverview?1420:key==='S4xC2'&&fullOverview&&!diagram?340:
      (paired||['S4','C7rtC6','C3rtD3','2O','D15','D13','D11','A4xC2','V4rtC4','C4rtC4','C4xC4','C14xC2'].includes(key))?118:key==='A5'&&!diagram?158:overview?160:groups.length>300?110:77;
    // Wide diagrams have room to separate the levels without moving
    // any class horizontally or changing the relative order heights.
    const stepY=(geometry==="extraspecial"||geometry==="wreath")?zoom?190:Math.max(205,(max-min)*step/9):diagram&&A.center.id!=='G'&&levels.at(-1)?
      Math.max(gap,((max-min)*step/1.4-top)/levels.at(-1)):gap;
    const height=top+Math.max(overview?84:55,top*.45)+levels.at(-1)*stepY;
    // Tall lattices can use the empty space on either side for the scales.
    const width=Math.max((max-min)*step+2*margin,1.14*height);
    for(const id in xs)xs[id]=width/2+(xs[id]-(max+min)/2)*step;
    // Collapse each class in place, keeping the lattice's order levels,
    // normal subgroups and left-to-right orientation in both views.
    if(diagram){
      for(const h of groups){
        if(h.id!==h.rep||h.conjugates.length===1)continue;
        const sites=h.conjugates.map(id=>xs[id]).filter(x=>x!==undefined);
        xs[h.id]=(Math.min(...sites)+Math.max(...sites))/2;
      }
    }
    return {xs,width,margin,compact,hexagon,roomyScales,inversionTower,ys:levels.map(i=>top+i*stepY),height};
  }
  // Use the duality of finite abelian groups to pair the two copies of
  // each factor lattice. In cyclic coordinates adapted to N × K, the
  // annihilator reverses inclusion, exchanges N and K and squares to 1.
  function annihilators(n,k){
    const coords=new Map([[0,[]]]),orders=[];
    for(const factor of [n,k]){
      const members=[...factor.members].sort((a,b)=>A.order(b)-A.order(a));
      for(const x of members){
        const cycle=ring(0,x);
        if(cycle.slice(1).some(v=>coords.has(v)))continue;
        orders.push(cycle.length);
        for(const [y,row] of [...coords])cycle.forEach((v,i)=>coords.set(mul(y,v),[...row,i]));
      }
    }
    const orthogonal=elements.map(x=>elements.map(y=>coords.get(x).reduce((sum,i,j)=>
      sum+i*coords.get(y)[j]*(size/orders[j]),0)%size===0));
    return Object.fromEntries(A.subgroups.map(h=>[h.id,
      A.find(elements.filter(x=>h.gens.every(g=>orthogonal[x][g]))).id]));
  }

  function productSymmetry({xs,ys,width},n,k){
    // Pair the heights of complementary orders, retaining their spacing.
    const sum=ys[0]+ys.at(-1);
    for(let i=0,j=ys.length-1;i<=j;i++,j--){
      ys[i]=(ys[i]+sum-ys[j])/2;
      ys[j]=sum-ys[i];
    }
    if(A.center.id!=='G'){
      // The intervals need not be self-dual. Align the opposite
      // factors while keeping the book's order within each row.
      if(['D6','D10','D14'].includes(key)){
        // Multiplication of subgroup orders becomes a vertical translation.
        const levels=[...new Set(A.subgroups.map(h=>h.members.length))];
        const height=ys.at(-1)-ys[0];
        levels.forEach((m,i)=>ys[i]=ys[0]+height*Math.log(size/m)/Math.log(size));
      }
      const shift=(xs[n.id]+xs[k.id]-xs.G-xs.e)/2;
      xs.G+=shift;xs.e+=shift;
      return;
    }
    const dual=annihilators(n,k);
    const rows=new Map();
    for(const h of A.subgroups){
      if(!rows.has(h.members.length))rows.set(h.members.length,[]);
      rows.get(h.members.length).push(h.id);
    }
    for(const row of rows.values())row.sort((a,b)=>xs[a]-xs[b]);
    for(const [order,lo] of rows){
      const hi=rows.get(size/order);
      if(order*order>size)continue;
      // Use the original column slots, averaged with the reflected row.
      const slots=lo.map((id,i)=>(xs[id]+width-xs[hi.at(-1-i)])/2);
      if(lo!==hi){
        lo.forEach((id,i)=>{xs[id]=slots[i];xs[dual[id]]=width-slots[i]});
      }else{
        // In the middle rank, place each colored pair on opposite
        // sides. Self-dual subgroups are outside the four intervals.
        const pairs=lo.filter(id=>xs[id]<xs[dual[id]]).sort((a,b)=>
          (xs[dual[b]]-xs[b])-(xs[dual[a]]-xs[a]));
        pairs.forEach((id,i)=>{xs[id]=slots[i];xs[dual[id]]=width-slots[i]});
        lo.filter(id=>dual[id]===id).forEach((id,i)=>xs[id]=slots[pairs.length+i]);
      }
    }
    // Chapter 6, slide 39. Use the same axes for both decompositions.
    if(key==='C12'){
      const offset={1:0,2:1/3,3:-1,4:1,6:-1/3,12:0};
      for(const h of A.subgroups)xs[h.id]=width/2+139*offset[h.members.length];
    }
    if(key==='C6xC2'){
      xs.G=xs.e=width/2;
      ys.forEach((_,i)=>ys[i]=ys[0]+i*(ys.at(-1)-ys[0])/(ys.length-1));
    }
  }
  return {cayley,cycles,bounds,bend,productBend,productSymmetry,lattice,tetra,rowGap,cubeFaces};
}
// The first layout is the default in the explorer and Visual Catalog.
groupGeometry.latticeLayouts=key=>{
  if(['C8xC4','C8rt5C4'].includes(key))return ['mirror','halfturn'];
  if(['C4xC2','C8xC2','SA8','C16xC2','SA16'].includes(key))return ['staircase','columns'];
  if(['C9xC3','C9rtC3'].includes(key))return ['columns','staircase'];
  return [];
};
if(typeof module!=='undefined')module.exports=groupGeometry;
