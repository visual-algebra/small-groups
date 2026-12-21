// The subscript counts rotations for D, SD and SA, and elements for Q.
const Catalogue=(()=>{
  const algebra=typeof module==='undefined'?Algebra:require('./algebra.js');
  const entries=[
    ['C6','C_6',6,2,'Cyclic group','Abelian'],
    ['C8','C_8',8,1,'Cyclic group','Abelian'],
    ['C4xC2','C_4 × C_2',8,2,'Direct product','Abelian'],
    ['C2x3','C_2^3',8,5,'Elementary abelian group','Abelian'],
    ['A4','A_4',12,3,'Alternating group','Other groups'],
    ['D8','D_8',16,7,'Dihedral group','Dihedral groups'],
    ['SD8','SD_8',16,8,'Semidihedral group','Other groups'],
    ['SA8','SA_8',16,6,'Semiabelian group','Other groups'],
    ['DQ8','DQ_8',16,13,'Diquaternion group','Other groups'],
    ['Q16','Q_16',16,9,'Generalized quaternion group','Dicyclic groups'],
    ['C4rtC4','C_4 ⋊ C_4',16,4,'Semidirect product','Other groups'],
    ['SL23','SL_2(ℤ_3)',24,3,'Binary tetrahedral group','Other groups']
  ].map(([key,type,size,gap,title,family])=>({key,type,size,gap,title,family}));
  const range=n=>Array.from({length:n},(_,i)=>i);
  const pow=(v,i)=>i===0?'':i===1?v:v+'^'+i;
  const root=(n,k)=>{
    k=(k+n)%n;
    if(!k)return '1';
    if(2*k===n)return '−1';
    if(4*k===n)return 'i';
    if(4*k===3*n)return '−i';
    return pow('ζ',k);
  };
  const diag=(a,b,c)=>[a,'0','0','0',b,'0','0','0',c];
  const unit=['1','i','−1','−i','j','k','−j','−k'];
  const sign=x=>x<0?'−1':'1';
  const tuple=(i,j)=>'('+i+','+j+')';
  function cyclic(n){
    return {gens:[1],alternate:[2,3],notation:{power:'Powers',add:'Residues',root:'Roots of unity'},
      word:(x,t)=>t==='add'?String(x):t==='root'?root(n,x):pow('r',x)||'1',
      mul:(x,y)=>(x+y)%n,matrix:x=>[root(n,x),'0','0',root(n,-x)],
      matrixNames:['R'],root:n,alias:'ℤ_'+n,aut:n===6?'C_2':'V_4',
      presentation:`⟨ r | r^${n} = 1 ⟩`,geometry:'circle',
      tip:n===6?'Choose the generators r² and r³. Neither generates the group alone. Together they connect all six vertices.':'Select the order-four subgroup and follow every second arrow around the circle.'};
  }
  function cube(){
    return {gens:[1,2,4],alternate:[3,5,7],notation:{letters:'Products',binary:'Binary triples'},
      word:(x,t)=>t==='binary'?x.toString(2).padStart(3,'0').split('').reverse().join(''):
        ['1','a','b','ab','c','ac','bc','abc'][x],mul:(x,y)=>x^y,
      matrix:x=>diag(...[1,2,4].map(i=>x&i?'−1':'1')),matrixNames:['A','B','C'],
      alias:'ℤ_2^3',aut:'GL_3(𝔽_2)',presentation:'⟨a,b,c | a^2 = b^2 = c^2 = 1, ab = ba, ac = ca, bc = cb⟩',
      geometry:'cube',tip:'Each generator toggles one coordinate. Switch to binary triples and select a Klein four-subgroup to see a plane in the three-dimensional vector space.'};
  }
  function split(key){
    const q=key==='Q16', d=key==='D8', direct=key==='C4xC2', four=key==='C4rtC4';
    const n=four||direct?4:8, m=four?4:2;
    const action=direct?1:key==='SD8'?3:key==='SA8'?5:n-1;
    const a=four?'t':'r',b=d?'f':'s';
    const notation={[d?'rf':'rs']:a+' first',reverse:b+' first'};
    if(d)Object.assign(notation,{rs:'r first · s = f',st:'Two reflections',perm:'Permutations'});
    if(direct)notation.coords='Coordinates';
    if(q)notation.quat='Quaternions';
    const mul=(x,y)=>(x%n+((x/n|0)%2?action:1)*(y%n)+(q&&x>=n&&y>=n?4:0))%n+n*((Math.floor(x/n)+Math.floor(y/n))%m);
    const word=(x,t)=>{
      const i=x%n,j=Math.floor(x/n);
      if(t==='coords')return tuple(i,j);
      if(t==='quat'){
        const z=['','ζ','i','ζ^3'][i%4];
        return (i>=4?'−':'')+((z+(j?'j':''))||'1');
      }
      if(t==='reverse')return pow(b,j)+pow(a,(i*(j%2?action:1))%n)||'1';
      return pow(a,i)+pow(t==='rs'?'s':b,j)||'1';
    };
    const matrix=x=>{
      const i=x%n,j=Math.floor(x/n),r=root(n,i),s=root(n,action*i+(q&&j?4:0));
      if(four)return j%2?['0',r,'0',s,'0','0','0','0',root(4,j)]:diag(r,s,root(4,j));
      return j?[ '0',r,s,'0']:[r,'0','0',s];
    };
    const relation=four?'s^3ts = t^3':direct?'rs = sr':q?'r^4 = s^2, rsr = s':b+'r'+b+' = '+pow('r',action);
    const presentation='⟨'+a+','+b+' | '+pow(a,n)+' = '+(q?'':pow(b,m)+' = ')+'1, '+relation+'⟩';
    const alias={D8:'Octagon symmetries',SD8:'Quasidihedral group',SA8:'Modular group of order 16',Q16:'Dic_8',C4xC2:'ℤ_4 × ℤ_2',C4rtC4:'Nontrivial action by inversion'}[key];
    const tip=four?'The second generator reverses the first. Look at the red arrows in successive rows, then take the quotient by the square of the second generator.':
      q?'Follow two blue arrows to the antipodal element. The quotient by the center is the square group.':
      'Start at the identity. Compare the next red step on the outer and inner circles. The second generator changes the step on the inner circle to '+action+' modulo '+n+'.';
    const octagon=d?{
      shape:'Octagon',cycles:x=>{
        const seen=new Set(),parts=[];
        for(let i=0;i<8;i++){
          const c=[];
          for(let j=i;!seen.has(j);j=(x<8?j+x:4-j-x+24)%8){seen.add(j);c.push(j+1)}
          if(c.length>1)parts.push('('+c.join('')+')');
        }
        return parts.join('')||'1';
      }
    }:{};
    return {gens:[1,n],alternate:d?[8,15]:[1,n+1],notation,word,mul,matrix,alias,tip,presentation,
      matrixNames:[a.toUpperCase(),b.toUpperCase()],root:n,geometry:four?'grid':'rings',...octagon,
      aut:direct?'D_4':undefined,outer:direct?'D_4':q||d?'V_4':undefined};
  }
  function pauli(){
    const q=algebra.dicyclic(4);
    // Conjugation by F negates i and j while fixing k.
    const flip=[0,3,2,1,6,5,4,7];
    const mul=(x,y)=>q.mul(x%8,x>=8?flip[y%8]:y%8)+((x^y)&8);
    const matrix=x=>{
      const [a,b,c,d]=q.matrix(x%8);
      return x<8?[a,b,c,d]:[b,a,d,c];
    };
    const paulis=['I','iZ','−I','−iZ','iY','iX','−iY','−iX','X','−Y','−X','Y','Z','iI','−Z','−iI'];
    return {gens:[8,11,12],alternate:[1,4,8],notation:{pauli:'Pauli matrices',quat:'Quaternions and f',words:'Generator words'},
      word:(x,t)=>t==='pauli'?paulis[x]:t==='words'?(pow('r',x%4)+(x&4?'s':'')+(x&8?'f':'')||'1'):
        x<8?unit[x]:['f','if','−f','−if','jf','kf','−jf','−kf'][x-8],
      mul,matrix,matrixNames:['X','Y','Z'],geometry:'pauli',alias:'Pauli group · C_4 ∘ Q_8',
      presentation:'⟨i,j,f | i^4 = f^2 = 1, i^2 = j^2, iji = j, fif = i^3, fjf = j^3⟩',
      tip:'Follow the involutions X and Y on the outer octagon. Z sends each vertex to the inner octagon. Switch to quaternion labels and choose the alternate generators i, j, f. Removing f leaves two copies of the quaternion graph.'};
  }
  function alternating(){
    // V4 ⋊ C3, where a cycles x,y,z by conjugation.
    const shift=(v,k)=>v===0?0:1+(v-1+k)%3;
    const mul=(x,y)=>((x%4)^shift(y%4,x>>2))+4*(((x>>2)+(y>>2))%3);
    const perm=x=>{
      const seen=new Set(),parts=[];
      for(let i=0;i<4;i++){
        const c=[];
        for(let j=i;!seen.has(j);){
          seen.add(j);c.push(j+1);j^=x%4;
          if(j<3)j=(j+(x>>2))%3;
        }
        if(c.length>1)parts.push('('+c.join('')+')');
      }
      return parts.join('')||'1';
    };
    return {gens:[4,1],alternate:[4,5],notation:{perm:'Permutations',words:'Generator words'},
      word:(x,t)=>t==='perm'?perm(x):(['','x','y','z'][x%4]+pow('a',x>>2)||'1'),mul,
      matrix:x=>range(9).map(i=>Math.floor(i/3)===(i%3+(x>>2))%3?sign(! (x%4)||x%4===1+Math.floor(i/3)?1:-1):'0'),
      matrixNames:['A','X'],geometry:'tetra',alias:'Tetrahedron rotations · V_4 ⋊ C_3',aut:'S_4',outer:'C_2',
      presentation:'⟨a,x | a^3 = x^2 = (ax)^3 = 1⟩',
      tip:'The three double transpositions form a Klein four-group together with the identity. Select it and take the quotient to see a three-cycle.'};
  }
  function binary(){
    // Work directly over ℤ₃. R = −u and S = i, with u cycling i,j,k.
    const product=([a,b,c,d],[e,f,g,h])=>[a*e+b*g,a*f+b*h,c*e+d*g,c*f+d*h].map(x=>x%3);
    const I=[1,0,0,1],R=[2,1,0,2],S=[0,1,2,0],B=[2,0,1,2];
    const neg=a=>a.map(x=>2*x%3),u=neg(R),v=product(u,u),j=product(product(u,S),v),k=product(S,j);
    const quats=[I,S,neg(I),neg(S),j,k,neg(j),neg(k)];
    const mats=[I,u,v].flatMap(t=>quats.map(q=>product(q,t)));
    const lookup=new Map(mats.map((m,i)=>[m.join(),i]));
    const id=m=>lookup.get(m.join());
    const mul=(x,y)=>id(product(mats[x],mats[y]));
    const gens=[id(R),id(S)];
    const words=['1'],queue=[0];
    for(const x of queue)for(const g of gens){
      const y=mul(x,g);
      if(words[y])continue;
      words[y]=(x?words[x]:'')+(g===gens[0]?'R':'S');queue.push(y);
    }
    const quat=x=>x<8?unit[x]:(['','i','−','−i','j','k','−j','−k'][x%8]+pow('u',x>>3));
    return {gens,alternate:[id(R),id(B)],notation:{quat:'Quaternions',words:'Generator words'},
      word:(x,t)=>t==='words'?words[x].replace(/R+/g,w=>pow('R',w.length)).replace(/S+/g,w=>pow('S',w.length)):quat(x),
      mul,matrix:x=>mats[x].map(String),matrixNames:['R','S'],geometry:'binary',alias:'2T · Q_8 ⋊ C_3',aut:'S_4',outer:'C_2',
      presentation:'⟨R,S | R^6 = S^4 = (RS)^3 = 1, R^3 = S^2⟩',
      tip:'The eight signed quaternion units form a normal subgroup. Collapse it to see a three-cycle, or collapse just the center to get the tetrahedral group.'};
  }
  function create(key){
    const entry=entries.find(e=>e.key===key);
    if(!entry)throw Error('Unknown example '+key);
    const model=key==='C6'||key==='C8'?cyclic(entry.size):key==='C2x3'?cube():key==='DQ8'?pauli():
      key==='A4'?alternating():key==='SL23'?binary():split(key);
    return algebra.finiteGroup({...entry,...model,custom:true,n:entry.size/2});
  }
  return {entries,create};
})();
if(typeof module!=='undefined')module.exports=Catalogue;
