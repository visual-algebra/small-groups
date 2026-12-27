(() => {
  'use strict';
  // Use the same fixed content as the example chooser.
  const exampleNote=document.getElementById('va-example');
  function showExample(title,description){
    exampleNote.hidden=!title;
    exampleNote.firstElementChild.innerHTML=title?'<strong>'+title+'</strong> '+description:'';
  }
  exampleNote.querySelector('button').addEventListener('click',event=>{
    event.stopPropagation();
    showExample();
  });
  const {math:m,plain}=Diagrams;
  let A,D,n,size,G,bases;
  let side='right';
  const leftAction=()=>side==='left';
  const sideName=()=>leftAction()?'Left':'Right';
  const direction=()=>leftAction()?'Right-to-left':'Left-to-right';
  const readingOrder=()=>direction().toLowerCase().replaceAll('-',' ');
  const actionFormula=()=>leftAction()?'g · xH = gxH':'Hx · g = Hxg';
  const productText=(x,g)=>leftAction()?g+' · '+x:x+' · '+g;
  const linkTo=id=>'#'+id+(leftAction()?'/rtl':'');
  const groupFor=key=>(Catalogue.entries.some(e=>e.key===key)?Catalogue.create(key):
    key==='Q8'?dicyclic(4):key==='Dic6'?dicyclic(6):dihedral(+String(key).replace(/^D/,''))).withAction(side);
  function useGroup(key){
    showExample();
    A=groupFor(key);
    bases=Catalogue.bases(A);
    n=A.n;D=diagramsFor(A);size=A.size;G=A.type;
    document.body.dataset.n=n;
    document.body.dataset.group=A.key;
    document.body.style.setProperty('--cells',size+1);
    document.body.classList.toggle('catalogue',!!A.custom);
    document.body.classList.toggle('large-table',size>=16);
    document.title=plain(G)+' · Small group explorer · Visual Algebra';
  }
  const displayType=e=>e.key==='2I'?'SL_2(ℤ_5) ≅ 2I':e.key==='AGL15'?e.type+' ≅ Fr_20':e.key==='SL23'?e.type+' ≅ 2T':e.key==='D3'?'D_3 ≅ S_3':e.type;
  const groupName=()=>A.key==='S5'?'Symmetric group · Order 120':A.key==='S4xC2'?'Cube symmetries · Order 48':A.key==='AGL15'?'Affine group of order 20':A.key==='V4'?A.title:A.custom?A.title+(A.key==='SL23'?'':' of order '+size):A.quaternion?'Quaternion group':(A.dic?'Dicyclic':'Dihedral')+' group of order '+size;
  const compareKeys=['C8xC2','D8','SD8','SA8'];
  const cyclicKeys=Catalogue.entries.filter(e=>e.family==='Cyclic').map(e=>e.key);
  const dicyclicKeys=['Q8','Dic6','Q16','Dic10','Dic12','Dic14','Q32'];
  const families={
    cyclic:{title:'Cyclic groups',keys:cyclicKeys,
      summary:'One generator reaches every element.',
      intro:'A cyclic group consists of the powers of a single element. It has exactly one subgroup for each divisor of its order. Compare prime orders with 12 or 24 in the lattices.'},
    abelian:{title:'Abelian groups',keys:Catalogue.entries.filter(e=>['Cyclic','Abelian'].includes(e.family)).sort((a,b)=>a.size-b.size).map(e=>e.key),
      summary:'Commuting generators and products of cyclic groups.',
      intro:'In an abelian group, xy = yx for every pair of elements. Every finite abelian group is a direct product of cyclic groups. Compare the groups of order 8. Which have elements of order 4?'},
    simple:{title:'Simple groups',keys:['C2','C3','C5','C7','C11','C13','C17','C19','C23','C29','C31','A5'],
      summary:'Cyclic groups of prime order and the rotations of an icosahedron.',
      intro:'A nontrivial group is simple if its only normal subgroups are the identity subgroup and the whole group. Every finite group can be broken down into simple groups by repeatedly taking normal subgroups and quotients. A cyclic group of prime order has just two subgroups. A₅, the smallest nonabelian simple group, has 59. Which two are normal?'},
    direct:{title:'Direct products',product:'direct',
      summary:`Groups of the form ${m('G = NH')}, with ${m('N ∩ H = {e}')} and ${m('N, H ⊴ G')}.`,
      intro:'In a direct product, every element has a unique expression as a product of one element from each factor. Elements from different factors commute. A group can have several such decompositions. For instance, C₆ × C₂ also splits as V₄ × C₃.'},
    semidirect:{title:'Semidirect products',product:'semidirect',
      summary:`Groups of the form ${m('G = NH')}, with ${m('N ∩ H = {e}')} and ${m('N ⊴ G')}.`,
      intro:'In a semidirect product, one factor is normal and the other acts on it by conjugation. This gallery shows groups that admit a nontrivial action. For example, in D₆ a reflection inverts the rotations. D₆ also splits as the direct product D₃ × C₂.'},
    dihedral:{title:'Dihedral groups',keys:Array.from({length:14},(_,i)=>'D'+(i+3)),
      summary:'Rotations and reflections of regular polygons.',
      intro:'The symmetries of a regular n-gon form Dₙ, a group of order 2n. A reflection reverses a rotation under conjugation. Highlight centers to see the difference between even and odd n.'},
    dicyclic:{title:'Dicyclic groups',keys:dicyclicKeys,
      summary:'Double covers of dihedral groups, including Q₈.',
      intro:'A dicyclic group has a cyclic subgroup of index two. Each element outside it inverts that subgroup by conjugation and squares to its unique involution. Quotienting by that involution gives a dihedral group.'},
    quaternions:{title:'Finite subgroups of the unit quaternions',keys:['C6','C8','C12','C24',...dicyclicKeys,'SL23','2O','2I'],
      summary:'From unit quaternions to rotations via the quotient by {±1}.',
      intro:'The unit quaternions form SU(2). Its finite subgroups are cyclic, binary dihedral (dicyclic), or binary tetrahedral, octahedral or icosahedral. These even-order examples all contain −1. Identifying q with −q gives a group of rotations in three dimensions.'},
    frobenius:{title:'Frobenius groups',keys:['D3','D5','A4','D7','D9','C3rtD3','AGL15','C7rtC3','D11','D13','D15','C7rtC6'],
      summary:'Transitive actions with strong restrictions on fixed points.',
      intro:'A Frobenius group acts transitively with nontrivial point stabilizers, and only the identity fixes two distinct points. The translations in an affine group form the Frobenius kernel. In A₄ acting on four letters, the kernel is the Klein four-group.'}
  };
  const comparisons={
    compare16:{title:'Four semidirect products {C_8 ⋊ C_2}',keys:compareKeys,steps:[1,8],notation:'rs',
      intro:'Start with an element r of order 8 and an element s of order 2. Conjugating r by s can give r, r³, r⁵ or r⁷. The four choices change how the red cycles line up across the blue edges.'},
    compare32:{title:'Four semidirect products {C_16 ⋊ C_2}',keys:['C16xC2','D16','SD16','SA16'],steps:[1,16],notation:'rs',
      intro:'An element s of order 2 acts on a cyclic group of order 16 by sending its generator r to r, r⁷, r⁹ or r¹⁵. Applying any of these rules twice brings r back to itself. Each rule gives a different group.'},
    compare20:{title:'Four semidirect products {C_5 ⋊ C_4}',steps:[1,5],notation:'ab',
      intro:'A generator of C₄ can act on C₅ by raising its elements to the first, second, third or fourth power. These four choices give just three groups up to isomorphism. The second and third choices are interchanged by reversing the generator of C₄.'},
    order8:{title:'All five groups of order 8',keys:['C8','C4xC2','C2x3','D4','Q8'],
      intro:'Three of these groups are abelian. The other two are the symmetries of a square and the quaternion group. Count the elements of order two to see how those last two groups differ.'},
    order12:{title:'All five groups of order 12',keys:['C12','C6xC2','D6','Dic6','A4'],
      intro:'The rotations of a tetrahedron and the symmetries of a hexagon both form groups of order 12. Compare their subgroups of order four. Which of those subgroups are normal?'},
    order16:{title:'All fourteen groups of order 16',keys:['C16','C8xC2','C4xC4','C4xV4','C2x4','D8','SD8','SA8','Q16','D4xC2','Q8xC2','C4rtC4','V4rtC4','DQ8'],
      intro:'Five of these fourteen groups are abelian. Among the other nine, the dihedral, semidihedral and generalized quaternion groups all contain a cyclic subgroup of order eight. Their cycle graphs show how the elements outside it differ.'},
    order18:{title:'All five groups of order 18',keys:['C18','C6xC3','D9','D3xC3','C3rtD3'],
      intro:'Each group has a unique subgroup of order nine, so that subgroup is normal. It can be cyclic or a product of two groups of order three. Look for elements of order nine to tell the two cases apart.'},
    order20:{title:'All five groups of order 20',keys:['C20','C10xC2','D10','Dic10','AGL15'],
      intro:'Each group has a unique subgroup of order five. A subgroup of order four acts on it by conjugation. The five groups arise from the choice of that subgroup and how it acts.'},
    order24:{title:'All fifteen groups of order 24',keys:Catalogue.entries.filter(e=>e.size===24).sort((a,b)=>a.gap-b.gap).map(e=>e.key),
      intro:'Both S₄ and A₄ × C₂ admit a Cayley graph shaped like a truncated cube. Their element orders tell them apart. Which of the fifteen groups on this page have elements of order six?'},
    order27:{title:'All five groups of order 27',keys:['C27','C9xC3','C3x3','C9rtC3','Heis3'],
      intro:'Three groups here are abelian and two are nonabelian. The two nonabelian groups have centers of order three, but only one contains an element of order nine.'},
    order120:{title:'Three groups of order 120',keys:['2I','A5xC2','S5'],
      intro:'All three have composition factors A₅ and C₂. In 2I, divide by the center to obtain A₅. In the direct product, A₅ is both a subgroup and a quotient. In S₅, the even permutations form a normal A₅ and the quotient is C₂.'},
    order48:{title:'Three groups of order 48',keys:['2O','GL23','S4xC2'],
      intro:'In each group {G}, only the identity and one other element {z} commute with every element. Together they form the center {Z(G)}. Pairing each {g} with {gz} gives 24 pairs that multiply like the permutations of four objects. This group of pairs is the central quotient, {G/Z(G) ≅ S_4}.'},
    order32:{title:'Twelve groups of order 32',keys:Catalogue.entries.filter(e=>e.size===32).map(e=>e.key),
      intro:'These twelve examples include all seven abelian groups of order 32 and five nonabelian groups. Four of the five nonabelian groups contain an element of order 16. Can you find the exception?'},
    abelian32:{title:'All seven abelian groups of order 32',keys:Catalogue.entries.filter(e=>e.size===32&&['Cyclic','Abelian'].includes(e.family)).map(e=>e.key),
      intro:'Each way of writing 5 as a sum of positive integers, ignoring order, gives one abelian group of order 32. For example, 5 = 3 + 2 gives C₈ × C₄. The largest summand determines the largest element order.'},
    ...families,
    polyhedra:{title:'Polyhedral Cayley graphs',keys:[...new Set(Polyhedra.entries.map(item=>item.group))],
      intro:'A solid can serve as a Cayley graph when its vertices represent group elements and each edge color represents a generator. The same solid can represent different groups. Compare the two cubes below.'},
    compare24:{title:'Two flattened cubes · {S_4} and {A_4 × C_2}',keys:['S4','A4xC2'],steps:[4,13],notation:'words',
      intro:'Both groups have Cayley graphs on the 24 vertices of a truncated cube. Flattening the cube preserves which vertices are joined. The red triangles show how the same edges can encode different multiplication rules.'}
  };
  const canZoom=()=>A.subgroups.length>=15||A.key==='D7';
  const entries=[
    ...[3,4,5,6].map(i=>({family:'Dihedral groups',type:i===3?'D_3 ≅ S_3':'D_'+i,key:'D'+i,size:2*i,title:['','','','Triangle','Square','Pentagon','Hexagon'][i],action:i})),
    {family:'Dicyclic groups',key:'Q8',type:'Q_8',size:8,title:'Quaternion group'},
    {family:'Dicyclic groups',key:'Dic6',type:'Dic_6',size:12,title:'Dicyclic group'},
    ...Catalogue.entries];
  const $=id=>document.getElementById(id);
  const fresh=()=>({view:'graph',showOrder:false, panels:['graph','cycle','subgroups'], gens:[...(A.key==='DQ16'?A.alternate:A.graphGens||A.gens)], focus:false, layout:'auto', latticeLayout:groupGeometry.latticeLayouts(A.key)[0], notation:A.defaultNotation, matrices:false, bare:false, squares:false, diagram:false,
    types:['S5','A5xC2','2I','A5','GL23','C7rtC6'].includes(A.key), mini:false, index:true, order:true, normal:false, subClasses:false, triple:false, showClasses:true, colorClasses:false, zoom:size>=32&&A.subgroups.length>=36||['C2x4','D3xV4'].includes(A.key), signed:false,
    cycleColor:false, cosetPoints:null, cosetMoves:[], cosetScale:1, selected:null, element:null, classMember:null, classNormalizers:false, individual:false, mode:'elements', collapsed:false, hideLoops:false, sort:'', complement:null});
  let s;
  const W=x=>D.word(x,s.notation), N=h=>D.name(h,s), T=t=>D.typeLabel(t,s);
  const additive=()=>['add','binary','coords'].includes(s.notation);
  const H=()=>A.byId[s.selected];
  function presentation(){
    if(s.notation==='exam')return m('⟨a,b | a^4 = b^'+n/2+' = 1, ba = ab^'+(n/2-1)+'⟩');
    if(A.custom){
      if(A.key==='AGL15'&&s.notation==='maps')return m('r(x) = '+W(1)+', s(x) = '+W(5));
      if(A.key==='AGL15'&&['ab','ba'].includes(s.notation))return m('⟨a,b | a^5 = b^4 = 1, ab = ba^3⟩');
      if(A.key==='Dic10'&&['ab','ba'].includes(s.notation))return m('⟨a,b | a^5 = b^4 = 1, ab = ba^4⟩');
      if(A.key==='DQ8'&&s.notation==='pauli')return m('⟨X,Y,Z | X^2 = Y^2 = Z^2 = I, (XY)^2 = (YZ)^2 = (ZX)^2, (XY)^4 = I⟩');
      if(A.key==='DQ8'&&s.notation==='words')return m('⟨r,s,f | r^4 = f^2 = 1, r^2 = s^2, rsr = s, frf = r^3, fsf = s^3⟩');
      if(A.shape&&s.notation==='perm')return m('r = '+W(1)+',  f = '+W(n));
      if(['A5','S5','A5xC2'].includes(A.key))return m('a = '+W(A.gens[0])+', b = '+W(A.gens[1]));
      if(A.key==='A4'&&s.notation==='perm')return m('a = '+W(4)+', x = '+W(1));
      if(A.key==='SL23'&&A.same(s.gens,A.graphGens))return m(s.notation==='quat'?'R = −u,  S = i':'R = a,  S = aba,  R^6 = S^4 = (RS)^3 = 1');
      if(A.key==='SL23'&&s.notation==='quat')return m('a = −u, b = ku, u = (−1−i−j−k)/2');
      if(A.key==='V4')return m(A.presentation);
      if(A.factors||A.key==='C2x4'||A.key==='C4xV4')return m(G+' ≅ '+A.alias);
      if(s.notation==='add')return m(G+' ≅ ℤ_'+size);
      if(A.shape&&s.notation==='st')return m('⟨s,t | s^2 = t^2 = (st)^'+n+' = 1⟩');
      if(A.shape&&['rs','sr'].includes(s.notation))return m('⟨r,s | r^'+n+' = s^2 = 1, srs = r^'+(n-1)+'⟩');
      return m(A.presentation);
    }
    if(A.dic)return m(`⟨ r, s  |  r^${n} = 1,  r^${n/2} = s^2,  rsr = s ⟩`);
    if(s.notation==='perm')return m('r = '+W(1)+',  f = '+W(n));
    if(s.notation==='st')return m(`⟨ s, t  |  s^2 = t^2 = (st)^${n} = 1 ⟩`);
    const f=['rs','sr'].includes(s.notation)?'s':'f';
    return m(`⟨ r, ${f}  |  r^${n} = ${f}^2 = 1,  r${f}r = ${f} ⟩`);
  }
  const classColorsOn=()=>s.mode==='elements' && (s.view==='cycle'?s.cycleColor:s.colorClasses);
  const icons={
    zoom:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M6 10h8M10 6v8"/>',
    fit:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M6 10h8"/>',
    columns:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M9 4v16M15 4v16"/>',
    get square(){
      // Match the orientation of the full reflection diagram.
      const point=(t,r)=>[12+r*Math.sin(t),12-r*Math.cos(t)].map(x=>+x.toFixed(2)).join(',');
      const offset=n===4?Math.PI/4:n%2?0:Math.PI/2;
      const radius=n<=4?11:10;
      const corners=Array.from({length:n},(_,i)=>point(offset+i*2*Math.PI/n,radius));
      const axes=Array.from({length:n<=6?n:1},(_,i)=>{
        const t=i*Math.PI/n;
        const halfAxis=angle=>{
          const vertex=Math.round((angle-offset)*n/Math.PI)%2===0;
          const length=vertex?radius:radius*Math.cos(Math.PI/n);
          return `M${point(angle,1.8)}L${point(angle,length)}`;
        };
        return halfAxis(t)+halfAxis(t+Math.PI);
      });
      return `<polygon points="${corners.join(' ')}"/><path d="${axes.join('')}" stroke-width="1.1" stroke-dasharray="2 1.8" opacity=".58"/>`;
    },
    boxes:'<rect x="2" y="4" width="20" height="16" rx="1"/><path d="M8 4v16M14 4v16M14 12h8M2 12h6"/>',
    move:'<path d="M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3"/>',
    graph:'<path d="m5 8 6-4 8 4v8l-7 4-7-4z M5 8l7 4 7-4m-7 4v8"/><circle cx="5" cy="8" r="2"/><circle cx="19" cy="8" r="2"/><circle cx="12" cy="20" r="2"/>',
    cycle:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="4" r="2"/><circle cx="5" cy="16" r="2"/><circle cx="19" cy="16" r="2"/>',
    table:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
    lattice:'<path d="m12 4 8 8-8 8-8-8z M12 4v16"/><circle cx="12" cy="4" r="2"/><circle cx="4" cy="12" r="2"/><circle cx="20" cy="12" r="2"/><circle cx="12" cy="20" r="2"/>',
    diagram:'<path d="M12 7v5m-7 4v-4h14v4"/><rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="16" width="6" height="5" rx="1"/><rect x="16" y="16" width="6" height="5" rx="1"/>',
    close:'<path d="m6 6 12 12M6 18 18 6"/>',
    expand:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
    shrink:'<path d="M4 9h5V4m6 0v5h5m0 6h-5v5m-6 0v-5H4"/>',
    reset:'<path d="M3 11a9 9 0 1 1 2 7M3 5v6h6"/>',
    help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4.2 1.9q-1.7 1-1.7 2.4m0 3v.1"/>',
    down:'<path d="m6 9 6 6 6-6"/>',
    external:'<path d="M14 4h6v6m0-6L10 14m0-9H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-5"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.2"/>',
    focus:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3m14 0h3"/>',
    check:'<path d="m5 12 4 4L19 6"/>',
    arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
    settings:'<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.6"/><circle cx="15" cy="17" r="2.6"/>',
    mouse:'<path d="m4 3 16 9-7 1-3 7z"/>',
    link:'<path d="M10 14 14 10m-6-1-3 3a5 5 0 0 0 7 7l3-3m1-1 3-3a5 5 0 0 0-7-7L9 8"/>',
    alert:'<path d="M11 4a1.2 1.2 0 0 1 2 0l9 15a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1zM12 9v4m0 3v.2"/>'
  };
  const icon=(k,n=18)=>`<svg aria-hidden="true" class="icon" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${icons[k]}</svg>`;
  const btn=(id,body,cls='',extra='')=>`<button data-do="${id}" class="${cls}" ${extra}>${body}</button>`;
  const titled=(action,title,k)=>btn(action,icon(k),'icon-btn',`title="${title}" aria-label="${title}"`);
  const menu=(id,body,aria,cls='')=>btn('menu-'+id,body+icon('down',15),'choose '+cls,`aria-haspopup="true" aria-expanded="false" aria-label="${aria}"`);
  const conventionMenu=()=>menu('convention',direction(),'Read products '+readingOrder(),'convention');
  const tab=(a,text,ic,active)=>btn(a,icon(ic)+text,'tab',`aria-pressed="${active}"`);
  const toggle=(id,title,active)=>btn(id,'<span class="track"></span>'+title,'switch',`role="switch" aria-checked="${active}"`);
  const badge=(txt,cls='')=>`<span class="badge ${cls}">${txt}</span>`;
  const setsText=xs=>m(D.set(xs,s));
  const pick=(h,caption='')=>btn('pick-'+h.id,caption+m(N(h)),'pick');
  const lmfdb=()=>`<a class="outlink" href="https://www.lmfdb.org/Groups/Abstract/${size}.${A.gap}" target="_blank" rel="noopener noreferrer" title="Open ${plain(G)} in the LMFDB in a new tab or window">LMFDB ${icon('external',16)}</a>`;
  const comparison=$('comparison');
  let examples,comparisonId,startVertex,multiplier,alternateView,compareView,compareTypes,compareCenter,compareNormal,compareClasses;
  let latticeObserver,quotientGroups;
  // Use the computed quotient type to select its own gallery drawing.
  function rotationGroup(a){
    const minusOne=a.elements.find(x=>a.order(x)===2);
    const type=a.quotient(a.generated([minusOne])).type;
    return groupFor(entries.find(e=>e.type===type||e.type.startsWith(type+' ≅')).key);
  }
  const comparisonViews=[['graph','Cayley graphs'],['cycle','Cycle graphs'],['lattice','Subgroup lattices']];
  const byOrderView=()=>!comparisons[comparisonId].steps||compareView!=='graph';
  function comparedGroups(){
    if(comparisonId==='polyhedra'&&compareView==='graph'){
      return Polyhedra.entries.map(item=>examples.find(a=>a.key===item.group));
    }
    if(comparisonId==='compare20'&&compareView!=='graph')return examples.map(action=>action.example);
    return quotientGroups||examples;
  }
  const compareList=()=>'<div class="comparison-list">'+Object.entries(comparisons).map(([id,c])=>
    btn(id,icon('columns',16)+mTitle(c.title),'compare-shortcut',`aria-pressed="${id===comparisonId}"`)).join('')+'</div>';
  const mTitle=title=>title.replace(/\{([^}]+)\}/g,(_,formula)=>m(formula));
  function drawComparison(){
    latticeObserver?.disconnect();
    const config=comparisons[comparisonId],byOrder=byOrderView();
    const diagram=compareView==='diagram',lattice=diagram||compareView==='lattice',groups=comparedGroups();
    const rings=comparisonId==='compare16'||comparisonId==='compare32',half=examples[0].size/2,grid=comparisonId==='compare20';
    const label=x=>examples[0].word(x,examples[0].notationFor(config.notation));
    const poly=comparisonId==='polyhedra',flat=poly&&compareView==='graph';
    const family=Object.hasOwn(families,comparisonId);
    const nativeLattice=lattice&&family;
    const diagramsTab=['diagram','Subgroup diagrams'];
    const views=poly?[['solids','Rotate solids'],...comparisonViews]:
      family?[...comparisonViews,diagramsTab]:comparisonId==='order120'?[diagramsTab,...comparisonViews]:comparisonViews;
    const showOrder=family&&comparisonId!=='dicyclic'||comparisonId==='order120';
    const quaternion=comparisonId==='quaternions';
    const help=flat?'Compare the two truncated cubes. Which triangles reverse direction? Select a vertex to highlight the same element order across all drawings.':
      poly&&compareView!=='solids'?'Each group appears once here. The same group can have several polyhedral Cayley graphs.':quaternion?(quotientGroups?'The cards now show the rotation groups. Each quotient has half as many elements. Compare 2T, 2O and 2I with A₄, S₄ and A₅.':'Highlight −1 to find the unique element of order two. In the cycle graphs, every maximal cycle contains it.'):
      comparisonId==='order48'?(lattice?'Select order 24 to compare subgroups of index two.':'Select order 2 to count the elements of order two. Then clear the selection and highlight the centers.'):lattice?'Select a subgroup to compare how many subgroups of that order each group has.':
      byOrder?'Choose a vertex or an order below to highlight every element of that order.':
      rings?'Each group has '+m('r^'+half+' = s^2 = 1')+' and '+m('srs = r^k')+'. Compare the red arrows on the inner ring.':
      grid?'Each action has '+m('ba = a^k b')+'. Replacing '+m('b')+' by its inverse interchanges the two affine presentations.':
      'Compare the directions of the eight red triangles. Alternate red and blue from the identity to test the order of '+m(leftAction()?'ba':'ab')+'.';
    if(!helpClosed)showExample('Try this',compareView==='solids'?'Rotate both cubes. Which coloring lets you travel around a square using just one generator?':help);
    const orders=byOrder?[...new Set(groups.flatMap(a=>lattice?a.subgroups.map(h=>h.members.length):a.elements.map(a.order)))].sort((a,b)=>a-b):[];
    // Share one scale across the cards, including orders missing in a group.
    const levels=orders.slice().reverse(),charts=[];
    const chartHeight=Math.max(245,60*(levels.length-1)+62);
    const controls=byOrder?(lattice?'Subgroup order ':'Element order ')+orders.map(x=>btn('trace-'+x,x,'pick')).join(''):
      'Multiply on the '+side+' by '+config.steps.map((x,i)=>btn('multiplier-'+x,m(label(x)),i?'blue-step':'red-step')).join('');
    comparison.innerHTML=`<div class="comparison-intro">
      ${fromHome?'<a class="choose compare-back" href="'+linkTo('home')+'">← Home</a>':btn('back','← Back to '+m(G),'choose compare-back')}
      <div><h2>${mTitle(config.title)}</h2></div>
      </div>
      ${config.intro?`<p class="family-intro">${mTitle(config.intro)}${config.product?' <a href="'+linkTo('catalog-'+config.product)+'">See all decompositions in the Visual Catalog</a>':''}</p>`:''}
      <div class="comparison-tools"><div role="group" class="view-picker" aria-label="Compare views">
        ${views.map(([id,title])=>btn('compareview-'+id,title,'view-option',`aria-pressed="${id===compareView}"`)).join('')}
      </div>
      ${quaternion?`<div class="view-picker">
        ${!quotientGroups?btn('minusone',lattice?'Highlight ⟨−1⟩':'Highlight −1','view-option',`aria-pressed="${startVertex===2}"`):''}
        ${toggle('rotationquotient','Quotient by {±1}',!!quotientGroups)}</div>`:''}
      <div class="view-picker">${lattice?toggle('comparetypes','Isomorphism types',compareTypes)+toggle('comparenormal','Normal subgroups',compareNormal)+(diagram?'':toggle('compareclasses','Subgroup conjugacy classes',compareClasses)):
        compareView==='solids'?'':byOrder?toggle('comparecenter','Highlight centers',compareCenter):rings?'':toggle('abstract',grid?'Relabel the vertices':'Permutations',alternateView)}</div>
      </div>${compareView==='solids'?'<section class="solids"></section>':`<div class="four-graphs ${nativeLattice?'lattice-cards family-lattices':lattice?'lattice-cards':''} ${groups.length>5?'many-cards':''}" data-comparison="${comparisonId}" style="--cards:${groups.length};--chart-height:${chartHeight}px">${groups.map((a,i)=>{
        const solid=flat?Polyhedra.entries[i]:null;
        const action=flat?a:examples[i];
        const d=diagramsFor(a),notation=!byOrder&&config.notation?(comparisonId==='compare24'&&alternateView?'perm':a.notationFor(config.notation)):
          comparisonId==='dicyclic'?a.notationFor('rs'):a.defaultNotation;
        const state={gens:a.key==='DQ16'?a.alternate:a.graphGens||a.gens,notation,layout:'auto',mode:'elements',compare:true,byOrder,types:compareTypes,normal:compareNormal,relabel:grid&&alternateView};
        if(solid)Object.assign(state,{gens:solid.gens,layout:solid.layout,atTip:false});
        if(lattice){
          if(!nativeLattice&&a.key==='A4')state.notation='words';
          state.subClasses=!diagram&&compareClasses;
          if(nativeLattice)Object.assign(state,{diagram,index:true,order:true,thumbnail:true,notation:a.defaultNotation});
          else{
            // Order comparisons share levels. The polyhedra page keeps
            // its full-width cube lattice and per-group order scales.
            const scale=poly?[...new Set(a.subgroups.map(h=>h.members.length))]:levels;
            const height=poly?Math.max(265,(a.key==='S4xC2'?86:a.size>=48?62:48)*scale.length):chartHeight;
            charts.push(width=>d.lattice(diagram?{...state,diagram:true}:{...state,chart:{width,height,levels:scale}}));
          }
        }
        const sites=comparisonId==='compare24'?d.layout(state).sites:a.elements;
        state.traceIds=a.elements.map(x=>byOrder?a.order(x):sites.indexOf(x));
        const sourceName=action.key==='SL23'?'2T':action.type;
        const binaryName=comparisonId==='order24'&&a.key==='SL23'?'Binary tetrahedral':
          comparisonId==='order120'&&a.key==='2I'?'Binary icosahedral':'';
        const title=binaryName?displayType(a):quotientGroups?a.type:quaternion?sourceName:comparisonId==='dicyclic'?'Dic_'+a.size/2:action.type;
        const detail=quotientGroups?sourceName+' / ⟨−1⟩':showOrder?'Order '+a.size:byOrder?(title===a.type?'':a.type):rings?'srs = '+label(a.mul(half,1)-half):
          grid?'ab = ba'+(a.k===1?'':'^'+a.k**3%5):(leftAction()?'|ba| = ':'|ab| = ')+a.order(a.step(...a.gens));
        const target=grid?Catalogue.entries.find(e=>e.key===action.target):a;
        if(solid){
          const href=Polyhedra.href(solid,linkTo,'graph');
          return `<article class="sheet" data-example="${a.key}" data-layout="${solid.layout}">
            <a class="example-title" href="${href}"><h3>${m(a.type)}</h3><span>${solid.name}</span></a>
            <div class="example-graph">${d.cayley(state)}</div>
            <div class="example-result" aria-live="polite"></div>
            <a class="outlink" href="${href}">Explore ${m(a.type)}${icon('arrow',15)}</a>
          </article>`;
        }
        const pairs=config.product?a.decompositions().filter(([,k])=>k.normal===(config.product==='direct')):[];
        const productLink=pairs.length?`<a class="family-product" href="${linkTo('catalog-'+config.product)}?group=${a.key}">
          ${m(pairs[0].map(h=>/[×⋊]/.test(h.type)?'('+h.type+')':h.type).join(config.product==='direct'?' × ':' ⋊ '))}
          ${pairs.length>1?' + '+(pairs.length-1)+' more':''}${icon('arrow',14)}</a>`:'';
        const count=diagram?a.subgroups.filter(h=>h.rep===h.id).length:a.subgroups.length;
        const density=nativeLattice?(count>=45?'expansive':count>=20||a.size>=20?'roomy':''):'';
        return `<article class="sheet ${density}${diagram?' folded':''}" data-example="${action.key}">
          <div class="example-title"><h3>${m(title)}</h3>${binaryName||(detail?(showOrder&&!quotientGroups?detail:m(detail)):'')}</div>
          ${productLink}<div class="example-graph">${nativeLattice?d.lattice(state):lattice?'':compareView==='cycle'?d.cycle(state):d.cayley(state)}</div>
          <div class="example-result" aria-live="polite"></div>
          ${btn('group-'+target.key+(grid?'-'+action.k:''),'Explore '+m(target.type)+icon('arrow',15),'outlink')}
        </article>`;
      }).join('')}</div>
      <div class="trace-bar sheet"><div>${controls}</div>
        ${byOrder?'':`<p>Choose a starting vertex in any graph.</p>`+
          btn('trace-'+(rings?half:grid?5:0),'Start at '+m(label(rings?half:grid?5:0)),'pick')}
        ${btn('untrace','Clear','quiet')}</div>`}`;
    if(compareView==='solids'){
      return Polyhedra.mount(comparison.querySelector('.solids'),m,linkTo,groups);
    }
    if(nativeLattice){
      // Start wide drawings at the center of the lattice.
      for(const panel of comparison.querySelectorAll('.expansive .example-graph'))
        panel.scrollLeft=(panel.scrollWidth-panel.clientWidth)/2;
    }
    if(lattice&&!nativeLattice){
      const panels=[...comparison.querySelectorAll('.example-graph')];
      function resizeCharts(){
        let changed=false;
        const widths=panels.map(p=>p.clientWidth);
        panels.forEach((panel,i)=>{
          const width=widths[i];
          if(!width||+panel.dataset.width===width)return;
          panel.dataset.width=width;
          panel.innerHTML=charts[i](width);
          const svg=panel.querySelector('svg');
          if(diagram){
            const box=svg.viewBox.baseVal;
            panel.style.setProperty('--chart-height',Math.round(width*box.height/box.width)+'px');
            svg.style.width='100%';
            changed=true;
            return;
          }
          panel.style.setProperty('--chart-height',svg.viewBox.baseVal.height+'px');
          svg.style.width=svg.viewBox.baseVal.width+'px';
          if(!panel.dataset.ready)panel.scrollLeft=(panel.scrollWidth-width)/2;
          panel.dataset.ready='1';
          changed=true;
        });
        if(changed)trace();
      }
      resizeCharts();
      latticeObserver=new ResizeObserver(resizeCharts);
      for(const panel of panels)latticeObserver.observe(panel);
    }else trace();
  }
  function trace(){
    const {notation}=comparisons[comparisonId],steps=!byOrderView(),lattice=['diagram','lattice'].includes(compareView);
    comparison.querySelector('[data-do=minusone]')?.setAttribute('aria-pressed',startVertex===2);
    const buttons=comparison.querySelectorAll('.trace-bar button:not(.quiet)');
    for(const button of buttons){
      const [action,x]=button.dataset.do.split('-');
      button.setAttribute('aria-pressed',+x===(action==='multiplier'?multiplier:startVertex));
    }
    const cards=comparison.querySelectorAll('.four-graphs article');
    for(const [i,a] of comparedGroups().entries()){
      const card=cards[i];
      const sites=comparisonId==='compare24'?diagramsFor(a).layout({}).sites:a.elements;
      const label=x=>a.word(x,comparisonId==='compare24'&&alternateView?'perm':a.notationFor(notation));
      const source=steps&&startVertex!==null?sites[startVertex]:null;
      const result=source===null?null:a.step(source,multiplier);
      const centers=!steps&&!lattice&&compareCenter;
      const count=compareView==='diagram'?a.subgroups.filter(h=>h.members.length===startVertex).length:card.querySelectorAll(`[data-do="trace-${startVertex}"]`).length;
      for(const el of card.querySelectorAll('.vertex,.subnode')){
        const x=Number(el.dataset.do.split('-')[1]);
        const central=centers&&el.hasAttribute('data-central');
        el.classList.toggle('central',central);
        el.classList.toggle('source',x===startVertex);
        el.classList.toggle('destination',!!steps&&sites[x]===result);
        el.classList.toggle('dim',!steps&&(startVertex!==null?x!==startVertex:centers&&!central));
        el.setAttribute('aria-pressed',x===startVertex);
      }
      for(const edge of card.querySelectorAll('.link')){
        const {from,to,gen}=edge.dataset;
        const hit=+gen===multiplier&&(+from===source&&+to===result||a.order(multiplier)===2&&+to===source&&+from===result);
        edge.classList.toggle('follow',hit);
        edge.classList.toggle('dim',startVertex!==null&&!hit);
      }
      const summary=card.querySelector('.example-result');
      delete summary.dataset.summary;
      summary.innerHTML=comparisonId==='polyhedra'&&compareView==='graph'&&startVertex===null&&!centers?
        Polyhedra.counts(Polyhedra.entries[i],m):!steps?
        (startVertex===null?centers?m('|Z(G)| = '+a.center.members.length):lattice&&compareNormal?a.subgroups.filter(h=>h.normal).length+' normal subgroups':a.subgroups.length+' subgroups':count+(lattice?' subgroup':' element')+(count===1?'':'s')+' of order '+startVertex):
        result!==null?m(productText(label(source),label(multiplier))+' = '+label(result)):
        a.k?m('≅ '+Catalogue.entries.find(e=>e.key===a.target).type):
        comparisonId==='compare24'?m('a^3 = b^2 = 1'):m('k = '+(a.mul(a.size/2,1)-a.size/2));
    }
  }
  let helpClosed=false;
  exampleNote.querySelector('button').addEventListener('click',()=>{helpClosed=true});
  let fromHome=false;
  const polyTab=tab=>comparisonViews.some(([key])=>key===tab)?tab:'solids';
  const comparisonLink=(id,tab)=>linkTo(id)+(id==='polyhedra'&&polyTab(tab)!=='solids'?'?tab='+tab:'');
  function compare(id,landing=false,tab){
    fromHome=landing;
    helpClosed=false;
    showExample();
    comparisonId=id;quotientGroups=null;
    comparison.hidden=!id;
    for(const name of ['intro','workspace','explore','classes'])$(name).hidden=!!id;
    history.replaceState(null,'',comparisonLink(id||A.key,tab));
    if(id){
      const config=comparisons[id];
      examples=config.product?catalog.productGroups(config.product):id==='compare20'?[1,2,3,4].map(k=>Catalogue.action20(k).withAction(side)):config.keys.map(groupFor);
      if(id==='compare20')for(const a of examples)a.example=groupFor(a.target);
      compareView=id==='polyhedra'?polyTab(tab):id==='order120'?'diagram':'graph';
      compareTypes=['simple','order120','order12','order48'].includes(id);
      compareCenter=false;compareNormal=id==='simple';compareClasses=false;
      document.title=plain(config.title.replace(/[{}]/g,''))+' · Visual Algebra';
      $('tools').innerHTML='<div class="view-tools">'+conventionMenu()+menu('comparisons','Compare','Choose a comparison')+'</div>';
      startVertex=null;multiplier=config.steps?.[0];alternateView=false;
      drawComparison();
    }else{
      document.title=plain(G)+' · Small group explorer · Visual Algebra';
      latticeObserver?.disconnect();
      comparison.replaceChildren();
      groupBar();draw();
    }
    window.scrollTo(0,0);
  }
  function polySource(){
    const p=new URLSearchParams(location.hash.split('?')[1]);
    return p.get('from')==='polyhedra'?p:null;
  }
  function polyBack(){
    const source=polySource();
    if(!source)return '';
    return `<a class="vc-back" href="${comparisonLink('polyhedra',source.get('tab'))}">← Polyhedral Cayley graphs</a>`;
  }
  function groupBar(){
    $('tools').innerHTML='<div class="view-tools">'+conventionMenu()+btn('triple',icon('columns')+'Three views','view-option','aria-pressed="false"')+
      btn('classes',icon('boxes')+'Conjugacy classes','view-option','aria-pressed="false" aria-controls="classes"')+'</div>'+
      btn('reset',icon('reset',16)+'Reset','quiet')+btn('help',icon('help',17)+'Guide','quiet');
    $('intro').innerHTML=`<div class="identity">
      ${menu('group',m(displayType(A))+'<span>'+groupName()+'</span>','Choose a group example','group-title')}
      <span class="presentation">${presentation()}</span>
      </div><div class="tools">${polyBack()}${catalog.backLink()}${catalog.compareLink(A)}${lmfdb()}${btn('properties',icon('info',17)+'Group properties','primary')}</div>`;
  }
  const legend=(g,cs)=>`<span class="legend"><svg width="25" height="13" viewBox="0 0 25 13" aria-hidden="true" style="color:${cs[g]}">
    <path d="M1 6.5H23" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>${A.order(g)>2?'<path d="M25 6.5 14 2l2 4.5-2 4.5Z" fill="currentColor"/>':''}</svg>${m(W(g))}</span>`;
  function generators(){
    const cs=D.palette(s.gens);
    const limit=A.key==='S4'?3:s.notation==='perm'&&n>3&&A.geometry!=='truncated'?1:A.custom&&A.key!=='DQ16'&&s.gens.some(x=>W(x).length>3)?2:A.key==='C2x4'?4:3;
    const text = s.gens.length ? s.gens.slice(0,limit).map(g=>legend(g,cs)).join('')+(s.gens.length>limit?'+'+(s.gens.length-limit):''):'None';
    return menu('gens',text,'Change generators','gen-select');
  }
  function wordForm(id){
    if(A.productLetters&&(id==='reverse'||id===Object.keys(A.notation)[0])){
      const factors=[...A.productLetters].map((v,i)=>v+'^'+'ijkl'[i]);
      if(id==='reverse')factors.reverse();
      return m(factors.join(''));
    }
    const forms={rf:'r^if^j',fr:'f^jr^i',rs:'r^is^j',sr:'s^jr^i',ab:'a^ib^j',ba:'b^ja^i'};
    return forms[id]?m(forms[id]):'';
  }
  function labelTitle(){
    if(s.view==='graph'&&s.showOrder&&!s.collapsed)return 'Order';
    if(s.matrices)return 'Matrices';
    if(s.bare)return 'Hidden';
    if(s.squares)return 'Squares';
    if(s.notation==='exam')return m(leftAction()?'b^ja^i':'a^ib^j');
    if(A.dic&&s.notation==='quat')return m(A.quaternion?'±i, ±j, ±k':'ζ, j');
    return wordForm(s.notation)||({
      axes:'Signed coordinates',entries:'Matrix entries',quat:'Quaternions',words:A.key==='SL23'?m('a, b'):'Words',pairs:'Ordered pairs',
      maps:'Affine maps',coords:'Coordinates',binary:'Binary',perm:'Permutations',letters:A.key==='V4'?m('h, v'):'Products',
      power:'Powers',add:'Residues',root:'Roots',pauli:'Pauli',st:m('s, t')
    })[s.notation]||m(A.gens.map(W).join(', '));
  }
  const hasTable=()=>s.triple?s.panels.includes('table'):s.view==='table';
  const viewNames=()=>({graph:'Cayley graph',cycle:'Cycle graph',table:'Cayley table',
    ...(!A.dic&&A.shape?{square:A.shape}:{}),lattice:'Subgroup lattice',diagram:'Subgroup diagram'});
  const subgroupView=()=>s.diagram?'diagram':'lattice';
  const panelKind=view=>['diagram','lattice'].includes(view)?'subgroups':view;
  function choosePanel(index,view){
    const kind=panelKind(view),other=s.panels.indexOf(kind);
    if(other!==-1)s.panels[other]=s.panels[index];
    s.panels[index]=kind;
    if(kind==='subgroups')s.diagram=view==='diagram';
    if(!s.panels.includes('graph')){
      s.collapsed=false;
      if(['quotient','failure'].includes(s.mode))s.mode='elements';
    }
    if(!hasTable())s.sort='';
    else if(['left','right'].includes(s.mode))s.sort=s.mode;
  }
  function showGraph(){
    if(s.triple&&!s.panels.includes('graph'))choosePanel(s.panels.findIndex(v=>v!=='subgroups'),'graph');
    s.view='graph';
  }
  // Graph transitions and lattice zoom keep their own DOM hosts, even when
  // the reader changes their positions. Move the hosts into reading order.
  function arrangePanels(){
    const views=s.triple?s.panels:[s.view,null,'subgroups'];
    const elements=views.filter(v=>v&&v!=='subgroups');
    const primary=elements.includes('graph')?'graph':elements[0];
    const rest=elements.filter(v=>v!==primary);
    const hosts={left:primary,middle:rest[0],right:views.includes('subgroups')?subgroupView():rest[1]};
    s.view=primary;
    const workspace=$('workspace');
    const order=s.triple?views.map(v=>Object.keys(hosts).find(id=>panelKind(hosts[id])===v)):['left','middle','right'];
    order.forEach((id,i)=>{
      const panel=$(id);
      if(workspace.children[i]!==panel)workspace.insertBefore(panel,workspace.children[i]);
      panel.dataset.view=hosts[id]||'';
      panel.setAttribute('aria-label',viewNames()[hosts[id]]||'');
    });
    return hosts;
  }
  // Pop-outs share the same static document, including the offline build.
  // Encode only display choices and group indices, never HTML or labels.
  const viewFlags=['showOrder','matrices','bare','squares','signed','types','mini','index','order',
    'normal','subClasses','colorClasses','cycleColor','focus','collapsed','hideLoops'];
  function popout(view){
    if(!['graph','cycle','diagram','lattice'].includes(view)||document.body.classList.contains('detached'))return '';
    const params=new URLSearchParams(),defaults=fresh();
    for(const flag of viewFlags)if(s[flag]!==defaults[flag])params.set(flag,+s[flag]);
    if(s.notation!==defaults.notation)params.set('labels',s.notation);
    if(panelKind(view)==='subgroups'&&s.latticeLayout!==defaults.latticeLayout)params.set('latticeLayout',s.latticeLayout);
    if(view==='graph'){
      if(s.layout!=='auto')params.set('layout',s.layout);
      if(s.atTip!==undefined)params.set('atTip',+s.atTip);
      if(s.gens.join()!==defaults.gens.join())params.set('gens',s.gens.join());
    }
    if(H()){params.set('sub',s.selected);params.set('mode',s.mode)}
    const href=linkTo(view+'-'+A.key)+(params.size?'?'+params:'');
    return `<a class="outlink popout" href="${href}" target="_blank" rel="noopener" aria-label="Pop out ${viewNames()[view]}">Pop out ${icon('external',14)}</a>`;
  }
  function openPanel(view,query,detached=true){
    const p=new URLSearchParams(query);
    const lattice=panelKind(view)==='subgroups';
    if(!lattice)s.view=view;
    s.diagram=view==='diagram';
    const latticeLayout=p.get('latticeLayout');
    if(lattice&&groupGeometry.latticeLayouts(A.key).includes(latticeLayout))s.latticeLayout=latticeLayout;
    for(const flag of viewFlags)if(p.has(flag))s[flag]=p.get(flag)==='1';
    s.squares=s.squares&&A.key==='D4';
    const labels=A.custom?Object.keys(A.notation):A.dic?['rs','sr','quat']:['rf','fr','rs','sr','st','perm'];
    if(hasSpokes())labels.push('exam');
    if(labels.includes(p.get('labels')))s.notation=p.get('labels');
    if(p.has('gens')){
      const gens=p.get('gens').split(',').filter(Boolean).map(Number);
      if(gens.every(x=>x&&A.elements.includes(x))&&new Set(gens).size===gens.length)s.gens=gens;
    }
    const layout=A.key==='SL23'&&p.get('layout')==='matrix'?'auto':p.get('layout');
    if(layoutChoices().some(([id,,pair])=>id===layout&&(!pair||A.same(pair,s.gens)))||
      layout==='factor'&&bases.some(b=>A.same(b.gens,s.gens)))s.layout=layout;
    if(view==='graph'&&(p.get('from')==='polyhedra'||s.layout.startsWith('polyhedral')))s.atTip=false;
    if(p.has('atTip'))s.atTip=p.get('atTip')==='1';
    const h=A.subgroups.find(k=>k.id===p.get('sub'));
    if(h){
      s.selected=h.id;
      if(['left','right','quotient','compare','normalizer'].includes(p.get('mode')))s.mode=p.get('mode');
    }
    if(s.mode!=='quotient')s.collapsed=false;
    if(!detached){
      const pair=A.complements.find(([n,k])=>n.id===p.get('normalFactor')&&k.id===p.get('complement'));
      if(pair){
        s.selected=pair[0].id;s.complement=pair[1].id;s.mode='product';
        s.gens=pair.flatMap(h=>h.gens);
      }
      return;
    }
    document.body.classList.add('detached');
    expand(lattice?'right':'left');
  }
  function graphFoot(view){
    return `<span class="caption-text">${caption(view)}</span>${popout(view)}`;
  }
  function toolbar(side,view=s.view) {
    const h=H();
    if(side==='right'&&panelKind(view)==='subgroups') return `<div class="options">
       <div>Labels ${menu('types',s.mini?'Cycle graphs':s.types?'Isomorphism types':'Generators','Subgroup labels')}
       ${s.latticeLayout?menu('ranks','Layout','Subgroup lattice layout','layout-select'):''}</div>
       <div class="end">${popout(view)}
       ${titled('menu-axis','Order and index settings','settings')}</div>
      </div>`;
    const notation=menu('notation',labelTitle(),'Element labels');
    if(side!=='left'&&view==='cycle')return `<div class="options cycle-options"><div>${toggle('cyclecolors',s.view==='graph'?'Color both graphs by conjugacy class':'Color by conjugacy class',classColorsOn())}</div></div>`;
    const sortBy=s.sort && h?m(N(h))+' · '+s.sort:'Standard';
    const left=view==='graph'? 'Generators '+generators()+menu('layout','Layout','Cayley graph layout','layout-select') : view==='table' ?
      'Sort by coset '+menu('sort',sortBy,'Sort table by cosets') : view==='square'?
      '<span class="cycle-title">Reflection axes and rotation</span>':'<span class="cycle-title">Maximal cyclic subgroups</span>';
    if(side!=='left')return `<div class="options cycle-options"><div>${left}</div></div>`;
    return `<div class="options"><div>${left}</div><div>Labels ${notation}</div></div>`;
  }
  function tabs(side) {
    const left=side==='left', big=$(side).classList.contains('full');
    const graphName=s.mode==='quotient' && s.collapsed ? (H().normal?'Quotient graph':'Action graph'):'Cayley graph';
    const view=$(side).dataset.view;
    const slot=s.panels.indexOf(panelKind(view));
    const title=view==='graph'?graphName:viewNames()[view];
    const items = s.triple?menu('panel'+slot,icon(view)+title,'Panel '+(slot+1)+' · '+title+' · Choose view','panel-choice') :
      left ? tab('view-graph',graphName,'graph',s.view==='graph')+
      tab('view-cycle','<span>Cycle<span class="long-name"> graph</span></span>','cycle',s.view==='cycle')+
      tab('view-table','<span class="table-name"><span class="long-name">Cayley </span>table</span>','table',s.view==='table')+
      (A.dic||!A.shape?'':tab('view-square',A.shape,'square',s.view==='square')) :
      tab('lattice','Subgroup lattice','lattice',!s.diagram)+tab('diagram','Subgroup diagram','diagram',s.diagram);
    const zoom=panelKind(view)==='subgroups'&&canZoom()?titled('zoom',s.zoom?'Fit lattice':'Zoom in on lattice',s.zoom?'fit':'zoom'):'';
    return `<div class="tabs">${items}${zoom}${titled('expand-'+side,big?'Restore all panels':'Expand panel',big?'shrink':'expand')}</div>`;
  }
  const matrixNote=()=>A.key==='C2x5'?'5 × 5 real diagonal matrices':A.modulus?m('ℤ_'+A.modulus)+' · Entries modulo '+A.modulus:A.root&&A.matrix(0).length>4?m('ζ = ζ_'+A.root):A.geometry==='plane'&&A.key!=='C6xC3'?m('GL_'+Math.sqrt(A.matrix(0).length)+'(ℂ), ζ = ζ_3'):A.key==='AGL15'?'Affine matrices · Entries modulo 5':A.key==='SL23'?m('SL_2(ℤ_3)')+' · Entries modulo 3':A.matrix(0).length===16?'4 × 4 matrices':A.matrix(0).length===9?
    '3 × 3 matrices':A.key==='V4'||size<=2?'Real matrices':A.key==='DQ8'?m('XY = iZ, YZ = iX, ZX = iY'):A.root&&A.root!==4?'<span>'+m('ζ = ζ_'+A.root+' = e')+'<sup>2π'+m('i')+'/'+A.root+'</sup></span>':m('i^2 = −1');
  const rootLegend=()=>n===4?m('i^2 = −1'):'<span>'+m('ζ = ζ_'+n+' = e')+'<sup>2π'+m('i')+'/'+n+'</sup></span>';
  const cycleSummary=()=>size===1?'The identity is the only element':A.custom?[...new Set(A.maximalCycles.map(h=>h.members.length))].map(k=>{
    const count=A.maximalCycles.filter(h=>h.members.length===k).length;
    return count+' × '+k+'-cycle'+(count===1?'':'s');
  }).join(' · '):A.quaternion?'Three 4-cycles share 1 and −1':A.dic?'One 6-cycle and three 4-cycles share 1 and −1':`One ${n}-cycle and ${n} 2-cycles`;
  function caption(view=s.view) {
    if(view==='cycle'&&s.triple)return cycleCaption();
    const gen=A.generated(s.gens), h=H();
    if(view==='graph' && s.mode==='quotient') {
      const count=A.orbitCount(h,s.gens);
      const status=s.collapsed && count>1 ? ' · '+count+' components':'';
      return (h.normal?m(T(G)+'/N ≅ '+T(A.quotient(h).type)):m(leftAction()?G+'/H':'H ∖ '+G))+status+
        (!h.normal && s.collapsed?toggle('loops','Hide loops',s.hideLoops):'')+
        btn('collapse',s.collapsed?'Show original graph':'Collapse cosets '+icon('arrow',15),'switch-view');
    }
    if(view==='graph' && s.mode==='failure') return 'The same generator reaches two different '+A.opposite+' cosets.';
    if(view==='graph' && gen.index>1) return `${icon('alert',16)} ${m(N(gen))} has order ${gen.members.length} · ${gen.index} components (${A.opposite} cosets)`;
    if(view==='square'&&s.notation==='perm'&&A.shape&&n>=7)return 'Select an axis to see its reflection subgroup.';
    if(view==='square')return ['rs','sr'].includes(s.notation)?m('s = f,  s^2 = 1'):s.notation==='st'?m('s = f,  t = fr,  st = r'):s.notation==='perm'?presentation():'Select a reflection axis or the red rotation.';
    if(view==='table') return s.sort && h ?
      `${h.normal?'Each block is one coset':'Some blocks mix cosets'} · ${s.sort==='left'?'Left':'Right'} cosets of ${m(N(h))}` :
      additive()?'Row + column · Select a cell to see the sum':['perm','maps'].includes(s.notation)?
        'Row × column · Apply the '+(leftAction()?'column':'row')+' first':'Row × column · Select a cell to see the product';
    if(s.mode==='normalizer'||s.mode==='compare') return 'Blue cosets are both left and right cosets.';
    if(view==='graph'&&s.showOrder)return 'Element orders · Hover over a vertex to see its label.';
    if(s.matrices&&A.custom)return matrixNote();
    if(s.matrices)return 'Complex matrices · '+rootLegend();
    if(view==='cycle' && !h) return cycleSummary();
    if(view==='cycle') return 'Select a vertex to see its cyclic subgroup.';
    if(s.layout==='spokes')return m('a = s, b = r^2')+' · '+m('C_'+n/2+' ⋊ C_4')+' · Adjacent spokes reverse the blue step';
    if(A.custom){
      if(A.key==='DQ16'&&!h&&A.same(s.gens,A.alternate))return m('X = f, Y_8 = r^7f, Z = sf')+btn('pick-'+A.generated([1,8]).id,'Highlight '+m('Q_16'),'switch-view');
      if(comparisons.compare32.keys.includes(A.key)&&!h&&!additive())return m('⟨'+s.gens.map(W).join(', ')+'⟩ = '+G)+btn('compare32','Compare four graphs '+icon('arrow',15),'switch-view');
      if(compareKeys.includes(A.key)&&!h&&!additive())return m('⟨'+s.gens.map(W).join(', ')+'⟩ = '+G)+btn('compare16','Compare four graphs '+icon('arrow',15),'switch-view');
      if(s.layout==='factor'){
        const b=bases.find(b=>A.same(s.gens,b.gens));
        if(b)return m(T(G)+' ≅ '+T(b.orders.map(m=>'C_'+m).join(' × ')))+' · '+m('⟨'+s.gens.map(W).join(', ')+'⟩');
      }
      if(s.notation==='entries')return m('H(x,y,z)')+' · Entries above the diagonal in row order';
      if(s.notation==='add')return 'Addition modulo '+size;
      if(s.notation==='binary')return 'Add each coordinate modulo 2';
      if(s.notation==='coords'){
        const moduli={C3x3:'3',C5xC5:'5',C9xC3:'9 and 3',C6xC3:'6 and 3',C6xV4:'6, 2 and 2',V4:'2',C3xC3:'3',C4xC4:'4',C4xV4:'4, 2 and 2'};
        return 'Add coordinates modulo '+(A.factors?.join(', ')||moduli[A.key]||size/2+' and 2');
      }
      if(A.key==='AGL15'&&s.notation==='maps')return leftAction()?'Column maps modulo 5 · Apply the right map first':'Inverse maps modulo 5 · Apply the left map first';
      if(A.key==='Dic10'&&['ab','ba'].includes(s.notation))return m('a = r^2, b = s');
      if(A.key==='SL23'&&s.notation==='quat')return m('u = (−1−i−j−k)/2, u^3 = 1');
      if(A.key==='S4xC2'){
        if(!A.same(s.gens,A.gens)&&s.layout!=='prism')return m('⟨'+s.gens.map(W).join(', ')+'⟩ = '+G);
        if(s.layout==='prism')return 'Two truncated cubes · '+m('c = −I')+' pairs corresponding vertices';
        if(s.layout==='solid')return 'Drag to rotate · 12 squares, 8 hexagons, 6 octagons';
        if(s.layout==='hexFace')return m('⟨t,u⟩')+' · Eight hexagons, one per cube vertex';
        if(s.layout==='squareFace')return m('⟨s,u⟩')+' · Twelve squares, one per cube edge';
        if(s.notation==='axes')return 'Signed coordinates · '+m('s, t, u')+' are mirror reflections';
        if(s.notation==='perm')return 'Permutations of the four body diagonals · '+m('c')+' is central inversion';
        return m('s = xc, t = adc, u = dc, c = −I')+' · Three mirrors of the cube';
      }
      if(A.key==='S4'){
        const preset=layoutChoices().find(([id,,pair])=>id===s.layout&&pair&&A.same(s.gens,pair));
        return preset?preset[1]+' · '+m('⟨'+s.gens.map(x=>A.word(x,'perm')).join(', ')+'⟩'):
          m('⟨'+s.gens.map(W).join(', ')+'⟩ = '+G);
      }
      if(A.geometry==='truncated')return m('a = '+A.word(4,'perm')+', x = '+A.word(1,'perm')+', y = '+A.word(2,'perm')+', z = xy, b = xc');
      if(A.key==='A4'&&s.notation==='words')return m(['x','y','z'].map((v,i)=>v+' = '+A.word(i+1,'perm')).join(', '));
      return m('⟨'+s.gens.map(W).join(', ')+'⟩ = '+G)+' · '+sideName()+' multiplication';
    }
    if(s.notation==='perm'&&n>3)return presentation();
    if(A.dic && A.same(s.gens,[1,n]))return A.quaternion?m('r = i, s = j, rs = k, i^2 = j^2 = k^2 = −1'):m('r = ζ_6, s = j, r^3 = s^2 = −1');
    if(A.same(s.gens,[1,n])) return `<span class="key">${legend(1,D.palette(s.gens))}${360/n}° rotation</span><span class="key">${legend(n,D.palette(s.gens))}Reflection</span>`;
    return `${m('⟨'+s.gens.map(W).join(', ')+'⟩ = '+G)} · ${sideName()} multiplication`;
  }
  // Conjugate elements may generate the same subgroup or have the same centralizer.
  function classTargets(x){
    const members=x===null?[]:s.individual?[x]:A.elementClasses.find(c=>c.includes(x));
    const cyclic=[...new Set(members.map(v=>A.generated([v])))];
    const central=[...new Set(members.map(v=>A.centralizers[v]))];
    const normalizers=s.classNormalizers?[...new Set(cyclic.map(k=>A.byId[k.normalizer]))]:[];
    return {members,cyclic,central,normalizers};
  }
  function counts(){
    const h=H();
    if(s.classMember!==null){
      const x=s.classMember,{members,cyclic,central,normalizers}=classTargets(x);
      const sub=cyclic.length===1?'Cyclic '+m('⟨'+W(x)+'⟩'):cyclic.length+' cyclic subgroups';
      const comm=central.length>1?central.length+' centralizers':'Centralizer '+m((members.length===1?'C_G('+W(x)+') = ':'')+N(central[0]));
      const same=A.same(cyclic,central);
      const norm=normalizers.length===1?'Normalizer '+m((members.length===1?'N_G(⟨'+W(x)+'⟩) = ':'')+N(normalizers[0])):normalizers.length+' normalizers';
      return `<span class="class-key cyclic-key">${sub}</span>
        <span class="class-key commute-key">${comm}</span>${same?(cyclic.length===1?' · Same subgroup':' · Same subgroups'):''}
        ${s.classNormalizers?`<span class="class-key norm-key">${norm}</span>`:''}`;
    }
    if(s.focus&&h)return 'Subgroups contained in or containing '+m(N(h));
    if(h&&canZoom()&&$('right').classList.contains('full'))return m(N(h))+' = '+setsText(h.members);
    if(s.mode==='quotient' && h.normal) {
      if(s.collapsed) {
        const count=A.subgroups.filter(k=>A.contains(k.members,h.members)).length;
        return m(T(A.quotient(h).type))+' · '+count+(count===1?' subgroup':' subgroups');
      }
      return 'Highlighted subgroups contain '+m('N = '+N(h));
    }
    return s.diagram?A.subgroups.filter(h=>h.rep===h.id).length+' conjugacy classes · Left subscripts give class sizes':A.subgroups.length+(size===1?' subgroup · ':' subgroups · ')+A.subgroups.filter(h=>h.normal).length+' normal';
  }
  function cycleCaption(){
    if(s.mode==='quotient' && s.collapsed)return 'Colors match the cosets in the '+(H().normal?'quotient graph':'action graph')+'.';
    if(s.mode==='normalizer'||s.mode==='compare')return 'Blue cosets belong to the normalizer.';
    return H() ? m(N(H()))+' · '+H().members.length+(H().id==='e'?' element':' elements') : cycleSummary();
  }
  function elementPanel(){
    const abelian=A.center.id==='G';
    return `<div class="class-intro"><h2>Conjugacy classes</h2>
      <p>${A.elementClasses.length} ${size===1?'class':'classes'} · ${abelian?'All singletons':m(size+' = '+A.elementClasses.map(c=>c.length).sort((a,b)=>a-b).join(' + '))}</p>
      ${toggle('classcolor','Color vertices by conjugacy class',classColorsOn())}
      ${abelian?'':toggle('individual','Individual element',s.individual)}
      ${toggle('classnormalizers','Show normalizers',s.classNormalizers)}
      </div>
      ${D.classPartition(s)}
      <div class="box-guide"><span><i class="central"></i> Center ${m('Z(G) = '+(abelian?'G':D.set(A.center.members,s)))}</span>
      ${abelian?'':'<span><i class="noncentral"></i> Noncentral classes</span>'}<p>${abelian||s.individual?'Select an element to see its cyclic subgroup and centralizer.':'Select a class to see all its cyclic subgroups and centralizers.'}${s.classNormalizers?' Blue underlines mark the normalizers of the cyclic subgroups.':''}</p></div>
      ${titled('classes','Close conjugacy classes','close')}`;
  }
  // Keep the two scales against the sides of the panel, including when a
  // tall lattice leaves space between its viewBox and the panel edges.
  function alignScales(){
    const scroller=$('right').querySelector('.lattice-zoom');
    if(!scroller){
      const svg=$('right').querySelector('.lattice');
      if(!svg?.clientHeight)return;
      const {width,height}=svg.viewBox.baseVal;
      const extra=Math.max(0,(svg.clientWidth*height/svg.clientHeight-width)/2);
      for(const axis of svg.querySelectorAll('.axis.scaled')){
        const left=axis.firstElementChild.textContent==='Index';
        axis.setAttribute('transform',`translate(${left?-extra:extra} 0)`);
      }
      return;
    }
    // Zoomed lattices use separate rails outside the horizontal scroller.
    if(!scroller.clientWidth)return;
    const svg=scroller.querySelector('.figure'),scale=svg.getScreenCTM().a;
    const offset=(svg.clientHeight-svg.viewBox.baseVal.height*scale)/2-scroller.scrollTop;
    for(const axis of $('right').querySelectorAll('.scale-rail .axis')){
      const x=axis.querySelector('text').getAttribute('x');
      axis.setAttribute('transform',`translate(${axis.parentNode.clientWidth/2} ${offset}) scale(${scale}) translate(${-x} 0)`);
    }
  }
  const scaleObserver=new ResizeObserver(alignScales);
  const portrait=matchMedia('(max-aspect-ratio: 4/5)');
  portrait.addEventListener('change',()=>{
    if(!main.hidden&&comparison.hidden&&$('right').classList.contains('overview'))draw();
  });
  function zoomLattice(panel,oldScroll,h){
    const box=panel.querySelector('.viewport'),svg=box.querySelector('svg');
    box.classList.add('zoomed');
    const scroller=document.createElement('div');
    scroller.className='lattice-zoom';
    scroller.tabIndex=0;
    scroller.setAttribute('aria-label','Scroll to explore the subgroup lattice');
    scroller.append(svg);box.append(scroller);
    for(const axis of svg.querySelectorAll('.axis')){
      const rail=document.createElementNS(svg.namespaceURI,'svg');
      rail.classList.add('scale-rail');
      rail.append(axis);
      if(axis.querySelector('text').textContent==='Index')box.prepend(rail);
      else box.append(rail);
    }
    svg.style.width=s.focus&&svg.viewBox.baseVal.width<1200?'100%':svg.viewBox.baseVal.width*.73+'px';
    svg.style.minHeight=svg.viewBox.baseVal.height*(size===32 ? .54 : .65)+'px';
    scroller.addEventListener('scroll',alignScales,{passive:true});
    scroller.scrollTop=oldScroll?.top||0;
    scroller.scrollLeft=oldScroll?.left??(scroller.scrollWidth-scroller.clientWidth)/2;
    if(h){
      const node=scroller.querySelector('.subnode.picked');
      if(node){
        const r=node.getBoundingClientRect(),b=scroller.getBoundingClientRect();
        if(r.top<b.top||r.bottom>b.bottom)scroller.scrollTop+=r.top+r.height/2-b.top-b.height/2;
        if(r.left<b.left||r.right>b.right)scroller.scrollLeft+=r.left+r.width/2-b.left-b.width/2;
      }
    }
    alignScales();
    scaleObserver.observe(scroller);
  }
  function draw() {
    const h=H(),left=$('left'),right=$('right'),middle=$('middle');
    document.querySelector('.presentation').innerHTML=presentation();
    document.body.classList.toggle('permutations',s.notation==='perm'&&n>3);
    document.body.classList.toggle('triple',s.triple);
    findAction('triple').setAttribute('aria-pressed',s.triple);
    findAction('classes').setAttribute('aria-pressed',s.showClasses);
    middle.hidden=!s.triple;
    const hosts=arrangePanels(),subgroups=panelKind(hosts.right)==='subgroups';
    const img=s.view==='graph' && s.mode==='quotient' && s.collapsed ? D.collapsed(s,h) :
      ({cycle:D.cycle,table:D.table,square:D.axes,graph:D.cayley})[s.view](s,h);
    const weak=s.view==='graph' && A.generated(s.gens).index>1 && !s.collapsed;
    const faceTools=A.key==='S4xC2'&&s.view==='graph'&&!s.collapsed&&A.same(s.gens,A.gens)?
      '<div class="face-tools">Color faces'+[[0,2,'Squares'],[1,2,'Hexagons'],[0,1,'Octagons']].map(([i,j,name])=>{
        const sub=A.generated([A.gens[i],A.gens[j]]);
        return btn('faces-'+sub.id,name,'quiet',`aria-pressed="${h===sub&&s.mode===A.opposite}" title="${sub.index} ${A.opposite} cosets of ${plain(N(sub))}"`);
      }).join('')+'</div>':'';
    const rotation=s.view==='graph'&&s.layout==='solid'&&!s.collapsed?`<div class="coset-controls">
      <label>Turn <input id="yaw" type="range" min="-180" max="180" value="${s.yaw??22}"></label>
      <label>Tilt <input id="pitch" type="range" min="-90" max="90" value="${s.pitch??16}"></label>
      ${btn('orient','Reset angle','quiet')}</div>`:'';
    const sizing=s.collapsed&&h&&h.id!=='e'&&s.view==='graph'?`<div class="coset-controls">
      <span>Drag cosets to move</span>
      <label>Size <input id="coset-size" aria-label="Coset size" type="range" min="50" max="150" step="5" value="${s.cosetScale*100}"></label>
      ${btn('undo','Undo move','quiet',s.cosetMoves.length?'':'disabled')}
      ${btn('recenter','Reset layout','quiet')}</div>`:'';
    left.innerHTML=tabs('left')+toolbar('left')+rotation+faceTools+sizing+`<div class="viewport">${img}</div><div id="caption" class="caption ${weak?'warn':''}">${graphFoot(s.view)}</div>`;
    function extraPanel(id,view){
      return tabs(id)+toolbar(id,view)+`<div class="viewport">${({cycle:D.cycle,table:D.table,square:D.axes})[view](s,h)}</div>
        <div class="caption">${graphFoot(view)}</div>`;
    }
    middle.innerHTML=s.triple?extraPanel('middle',hosts.middle):'';
    const previousLattice=right.dataset.group===A.key&&right.dataset.focus===String(s.focus)&&right.querySelector('.lattice-zoom');
    const oldScroll=previousLattice&&{left:previousLattice.scrollLeft,top:previousLattice.scrollTop};
    right.dataset.group=A.key;
    right.dataset.focus=String(s.focus);
    right.classList.toggle('wide',subgroups&&canZoom());
    right.classList.toggle('crowded',subgroups&&A.subgroups.length>=98&&!s.focus);
    right.classList.toggle('dense',subgroups&&A.subgroups.length>=26);
    right.classList.toggle('overview',subgroups&&A.key==='C2x4'&&!s.zoom);
    s.portrait=right.classList.contains('full')&&portrait.matches;
    const generatorKey=A.key==='S4'&&!s.types&&!s.mini?
      '<div class="generator-key">'+[4,13,12,1,2,3].map(x=>m(A.word(x,'words')+' = '+A.word(x,'perm'))).join('')+'</div>':'';
    right.innerHTML=!subgroups?extraPanel('right',hosts.right)+'<span id="counts" hidden></span>':
      tabs('right')+toolbar('right',hosts.right)+generatorKey+`<div class="viewport">${D.lattice(s,h)}</div>
      <div class="caption lattice-foot">
        <span id="counts" aria-live="polite">${counts()}</span>
        <div class="subgroup-switches">${toggle('normal','Normal subgroups',s.normal)}
        ${A.subgroups.length>=98&&h&&h.id!=='G'&&h.id!=='e'?toggle('focus','Focus on subgroup',s.focus):s.diagram?'':toggle('subclasses','Subgroup conjugacy classes',s.subClasses)}</div></div>`;
    scaleObserver.disconnect();
    if(subgroups&&s.zoom)zoomLattice(right,oldScroll,h);
    else if(subgroups)scaleObserver.observe(right.querySelector('.lattice'));
    emphasizeCovers(h);
    $('explore').innerHTML=explorer(h);
    $('explore').hidden=s.showClasses && !h;
    $('classes').hidden=!s.showClasses;
    $('classes').innerHTML=s.showClasses?elementPanel():'';
    if(s.classMember!==null)markMember(s.showClasses?s.classMember:null);
  }


  function cosetLine(h,side) {
    const sets = A.cosets(h.members,side);
    return `<div class="cosets">${sets.map((c,i)=>{
      const op=additive()?'+':'';
      const prefix=i===0?'H':side==='left'?W(c[0])+op+'H':'H'+op+W(c[0]);
      const normalizing=A.byId[h.normalizer].members.includes(c[0]);
      const color=['normalizer','compare'].includes(s.mode)? (normalizing?'#bfbfff':'#ffbfbf') : D.fills[i];
      return `<span class="coset" style="--swatch:${color}">${m(prefix+' = '+D.set(c,s))}</span>`;
    }).join('')}</div>`;
  }
  const productSign=(h,k)=>h.members.every(x=>k.members.every(y=>A.mul(x,y)===A.mul(y,x)))?' × ':' ⋊ ';
  function details(h){
    const norm=A.byId[h.normalizer], base=m('N')+' = '+m(N(h));
    if(s.mode==='elements' && s.element!==null){
      const x=s.element,c=A.centralizers[x];
      return `<div class="explain centralizer"><strong>Centralizer</strong>
        <span>${m('C_G('+W(x)+') = ')} ${pick(c)}</span>
        <span>${c.id==='G'?'Every element commutes with '+m(W(x))+'.':'The '+c.members.length+' elements that commute with '+m(W(x))+' are '+setsText(c.members)+'.'}</span></div>`;
    }
    if(s.mode==='left'||s.mode==='right') return cosetLine(h,s.mode);
    if(s.mode==='compare') return `<div class="compare-grid">
      <figure><figcaption>Left cosets ${m(additive()?'x+H':'xH')}</figcaption>${D.shoebox(h,'left',s)}</figure>
      <figure><figcaption>Right cosets ${m(additive()?'H+x':'Hx')}</figcaption>${D.shoebox(h,'right',s)}</figure>
      <div class="box-guide"><span><i class="common"></i>${h.index===1?'One shared coset':norm.members.length/h.members.length+' of '+h.index+' cosets agree'}</span>
        ${h.normal?'':'<span><i class="different"></i>Different cosets</span>'}<p>${m('N_G(H) = '+N(norm))}</p>
        <p>Each element stays in the same position.</p></div>
      </div>`;
    if(s.mode==='normalizer') return `<div class="explain">${m('N_G(H) = '+N(norm))} <span>·</span>
      ${norm.members.length/h.members.length} of ${h.index} cosets agree <span>·</span>
      Degree of normality ${h.normal?'1':'1/'+h.conjugates.length}</div>`+cosetLine(h,side);
    if(s.mode==='conjugates') return `<div class="explain">${h.normal?'All conjugates equal '+m('H')+'.':
      'Conjugates of '+m('H')+' '+h.conjugates.map(id=>pick(A.byId[id])).join(' ')+'.'}
      <span>·</span> ${m('['+G+' : N_G(H)] = '+h.conjugates.length)}</div>`;
    if(s.mode==='quotient' && !h.normal) return `<div class="explain"><strong>${sideName()} coset action</strong> ${m(actionFormula())}
      <span>The ${side} cosets form a transitive ${m(G)}-set. ${s.hideLoops&&s.collapsed?'Fixed-point loops are hidden.':'A loop means the generator fixes that coset.'}</span></div>`+cosetLine(h,side);
    if(s.mode==='quotient') return `<div class="explain">${base} <span>·</span> ${m(T(G)+'/N ≅ '+T(A.quotient(h).type))}
        <span>${s.collapsed?'The highlighted interval is the quotient lattice. Identity loops are omitted.':'Each color marks one coset of the kernel.'}</span></div>`;
    if(s.mode==='failure') {
      const {g,y,end}=A.obstruction(h,s.gens);
      const coset=leftAction()?'H'+W(g):W(g)+'H';
      return `<div class="explain">${m(W(0)+', '+W(y)+' ∈ H')} <span>·</span>
        ${m(productText(W(0),W(g))+' = '+W(g)+' ∈ '+coset)} <span>·</span> ${m(productText(W(y),W(g))+' = '+W(end)+' ∉ '+coset)}
        <span>The destination depends on the representative.</span></div>`;
    }
    if(s.mode==='product') {
      const k=A.byId[s.complement], sign=productSign(h,k);
      const [x,y]=k.members.flatMap(x=>h.members.map(y=>[x,y])).find(([x,y])=>A.mul(x,y)!==A.mul(y,x))||[];
      const g=x&&(leftAction()?x:A.inverse(x));
      return `<div class="explain">${m(G+' ≅ '+h.type+sign+k.type)} <span>·</span> Normal factor ${m(N(h))} <span>·</span>
        Complement ${m(N(k))}<span>·</span> ${g?m(W(g)+' · '+W(y)+' · '+W(A.inverse(g))+' = '+W(A.conjugate(g,y))):'The two factors commute.'}</div>`;
    }
    return '';
  }
  function explorer(h) {
    if(!h) return `<div class="prompt">
        <div class="prompt-icon">${icon('focus',22)}</div>
        <div><h2>Explore a subgroup</h2><p>Select a subgroup or ${s.view==='table'?'a row or column heading in the table':s.view==='square'?'a symmetry of the '+A.shape.toLowerCase():'a vertex in the graph'}.</p></div>
        <div class="try">${A.custom?[...new Set(A.gens.map(x=>A.generated([x])))].filter(h=>h!==A.center).map(h=>pick(h)).join(''):A.dic?pick(A.byId.rot)+pick(A.byId.s):pick(A.byId.rot,'Rotations ')+pick(A.byId.f,'Reflection ')}${pick(A.center,'Center ')}</div>
      </div>`;
    const modes=[['elements','Elements'],['left','Left cosets'],['right','Right cosets'],['compare','Compare cosets'],
      ['normalizer','Normalizer'],['conjugates','Conjugates'],['quotient',h.normal?'Quotient group · '+m(T(A.quotient(h).type)):'<span>Quotient '+m('G')+'-set</span>'],
      ...(!h.normal?[['failure','Why no quotient group?']]:[])];
    const panel=details(h);
    const choices=modes.map(([key,text])=>btn('mode-'+key,text,'mode',`aria-pressed="${s.mode===key}"`)).join('');
    return `<div class="sub-info">
      ${menu('pick',m('H = '+N(h)+(h.id==='G'?'':' ≅ '+T(h.type))),'Choose a subgroup','h-title')}
      ${badge(h.normal?'Normal':A.key==='D4'?'Moderately unnormal':'Nonnormal',h.normal?'good':'purple')}
      <span>Order <b>${h.members.length}</b></span><span>Index <b>${h.index}</b></span>
      ${setsText(h.members)}
      ${titled('clear','Clear selection','close')}
      </div><div class="modes">${choices}</div>
      ${panel?`<div class="details">${panel}</div>`:''}`;
  }
  const choice=(key,txt,on=false,hint='')=>btn(key,`<span>${txt}${hint?'<small>'+hint+'</small>':''}</span>${on?icon('check',16):''}`,'item'+(on?' chosen':''),key.startsWith('convention-')?`aria-pressed="${on}"`:'');
  const options=(arr)=>arr.map(v=>choice(...v)).join('');
  let browseOrder=0;
  const hasSpokes=(a=A)=>['Dic6','Dic10','Dic14'].includes(a.key);
  const layoutChoices=()=>layoutsFor(A,D,s);
  function layoutsFor(A,D,s){
    const {n,size}=A;
    const stepLabel=g=>m(D.word(g,s.notation));
    const dic=A.dic||['Q16','Q32','Dic10','Dic12','Dic14'].includes(A.key);
    const items=dic?[['auto','Aligned rings ('+m('r')+'-cycles)'],['octagon','Cycles of '+m('s')],['offset','Offset rings']]:
      A.key==='C9rtC3'?[['auto','Ring steps +1, −2, +4'],['fourFirst','Ring steps +1, +4, −2']]:[['auto','Default']];
    if(A.shape&&!A.dic){
      const flips=s.gens.length===2&&s.gens.every(g=>g>=n)&&A.generated(s.gens).id==='G';
      items.push(['rings','Concentric circles'],['polygon',size+'-gon',flips?s.gens:[n,size-1],'Alternate two reflections']);
    }
    if(A.key==='C7rtC6')items[0]=['auto','Six translation cycles',A.graphGens];
    if(A.key==='Q8rtC9')items[0]=['auto','Eight cycles of '+m('s'),A.gens];
    if(A.key==='GL23')items[0]=['auto','Six octagons',A.gens];
    for(const item of Polyhedra.entries.filter(e=>e.group===A.key)){
      items[0][2]??=A.gens;
      if(item.layout==='auto')items[0]=['auto',item.name+' · Default',item.gens];
      else if(item.layout.startsWith('polyhedral'))items.push([item.layout,item.name,item.gens]);
    }
    if(A.key==='A5')items[0]=['auto','Truncated icosahedron · Soccer ball',A.gens];
    if(A.key==='S4xC2'){
      items[0]=['auto','Truncated cuboctahedron · Octagonal face · Six rings',A.gens];
      items.push(['hexFace','Hexagonal face',A.gens],['squareFace','Square face',A.gens],
        ['solid','3D truncated cuboctahedron',A.gens,'Drag to rotate'],
        ['prism','Truncated cube prism',A.alternate,'Two copies of '+m('S_4')]);
    }
    if(A.key==='S4'){
      items[0]=['auto','Truncated cube',A.gens];
      items.push(['permutahedron','Truncated octahedron · Permutahedron',[12,16,13]],
        ['nauru','Nauru graph',[19,22,13]],['rhombi','Rhombicuboctahedron',[4,23]]);
    }
    if(hasSpokes(A)){
      if(s.layout==='spokes')items.forEach(item=>item[2]=A.gens);
      items.push(['spokes','Four spokes · '+m('C_'+n/2+' ⋊ C_4'),[n,2],'2022 final exam · '+m('a = s, b = r^2')]);
    }
    if(A.key==='Dic10')items.push(['pentagons','Four pentagons',A.alternate]);
    if(A.key==='SL23'){
      items[0]=['auto','Hexagons · R, S',A.graphGens,'Chapter 2'];
      items.push(['hexagons','Hexagons · a, b',A.gens,'Section 4.5'],['quaternion','Quaternion cosets']);
    }
    if(s.layout==='factor')items.push(['factor','Cyclic factors']);
    if(A.custom&&!dic){
      if(size>2)items.push(['rows','Rows of cycles'],['layers','Concentric cycles']);
      items.push(['circle','Single circle']);
    }
    if(A.split){
      const pair=A.cyclicFactors(s.gens)||A.split;
      const [a,b]=pair,cs=D.palette(pair);
      const step=g=>s.thumbnail?stepLabel(g):legend(g,cs);
      items.push(['alignB','Align '+step(b)+' in columns',pair],
        ['alignA','Semidirect product '+m('C_'+A.order(a)+' ⋊ C_'+A.order(b)),pair]);
    }
    return items;
  }
  function popupBody(key) {
    if(key==='layout'){
      const atTip=s.atTip??Diagrams.atTip;
      return '<h3>Cayley graph layout</h3>'+distinctLayouts(D,s,layoutChoices()).map(([id,title,pair,hint])=>{
        const change=pair&&!A.same(pair,s.gens);
        const note=change?'Also selects '+m('⟨'+pair.map(W).join(', ')+'⟩'):hint;
        return choice('layout-'+id,title,s.layout===id,note);
      }).join('')+'<h3>Arrowheads</h3>'+options([
        ['arrowheads-tip','At tip',atTip,s.atTip===undefined?'Default':''],
        ['arrowheads-midpoint','Midpoint',!atTip,s.atTip===undefined?'':'Default']
      ])+'<h3>Arrowhead size</h3>'+options(Object.keys(Diagrams.headSizes).map(size=>
        ['headsize-'+size,size,Diagrams.headSize===size,size==='Medium'?'Default':'']));
    }
    if(key.startsWith('panel')){
      const slot=Number(key.slice(5));
      return '<h3>Choose view</h3>'+Object.entries(viewNames()).map(([view,name])=>{
        const other=s.panels.indexOf(panelKind(view));
        const active=other===slot&&(panelKind(view)!=='subgroups'||view===subgroupView());
        return choice('panel-'+slot+'-'+view,icon(view)+name,active,other>=0&&other!==slot?'Swap with panel '+(other+1):'');
      }).join('');
    }
    if(key==='convention')return `<h3>How to read products</h3>`+options([
      ['convention-right','Left-to-right',!leftAction(),
        'Right Cayley graph '+m('x ↦ xg')+'<br>Right action on cosets '+m('Hx ↦ Hxg')+'<br>'+m('(123)(23) = (13)')+' · Apply '+m('(123)')+' first.'],
      ['convention-left','Right-to-left',leftAction(),
        'Left Cayley graph '+m('x ↦ gx')+'<br>Left action on cosets '+m('xH ↦ gxH')+'<br>'+m('(123)(23) = (12)')+' · Apply '+m('(23)')+' first.']
    ]);
    if(key==='comparisons')return compareList();
    if(key==='group'){
      const cards=list=>options(list.map(e=>
        ['group-'+(e.action||e.key),m(displayType(e))+' · '+(e.key==='D8'?'Octagon':e.key==='SL23'?'Binary tetrahedral':e.key==='AGL15'?'Affine group':e.title),A.key===e.key,browseOrder?'':'Order '+e.size]));
      const mode='<div class="browse-picker" role="group" aria-label="Browse groups">'+
        [['family','By family'],['order','By order']].map(([k,label])=>btn('browse-'+k,label,'view-option',`aria-pressed="${!!browseOrder===(k==='order')}"`)).join('')+'</div>';
      const section=name=>'<h3>'+name+'</h3>'+cards(entries.filter(e=>e.family===name).sort((a,b)=>a.size-b.size));
      const cyclic='<h3>Cyclic groups · choose an order</h3><div class="cyclic-grid">'+entries.filter(e=>e.family==='Cyclic').map(e=>
        btn('group-'+e.key,m(e.type),'cyclic-choice',`aria-pressed="${A.key===e.key}" aria-label="Cyclic group of order ${e.size}"`)).join('')+'</div>';
      const list=entries.filter(e=>e.size===browseOrder);
      const groups=browseOrder?'<h3>Choose an order</h3><div class="cyclic-grid">'+
        [...new Set(entries.map(e=>e.size))].sort((a,b)=>a-b).map(order=>btn('order-'+order,order,'cyclic-choice',`aria-pressed="${browseOrder===order}" aria-label="Order ${order}"`)).join('')+
        `</div><h3>Order ${browseOrder} · ${list.length} group${list.length===1?'':'s'}</h3><div class="catalogue-menu" data-order="${browseOrder}">${cards(list)}</div>`:cyclic+
        '<div class="catalogue-menu"><div>'+section('Abelian')+section('Dihedral groups')+'</div><div>'+
        section('Dicyclic groups')+section('Other named groups')+section('Other direct products')+section('Other semidirect products')+'</div></div>';
      return mode+groups+'<h3>Compare</h3>'+compareList();
    }
    if(key==='notation'){
      const graph=s.view==='graph'||s.view==='cycle';
      const selected=v=>!s.bare && !s.squares && !s.matrices && s.notation===v;
      const words=A.custom?Object.entries(A.notation).map(([id,label])=>['labels-'+id,wordForm(id)||label,selected(id),
        (A.key==='Dic10'&&['ab','ba'].includes(id)?A.alternate:A.gens).map(x=>plain(D.word(x,id))).join(', ')]):A.dic?[
        ['labels-quat',m(A.quaternion?'±1, ±i, ±j, ±k':'ζ, j')+' · Quaternions',selected('quat'),A.quaternion?'r = i,  s = j,  rs = k':'r = ζ₆,  s = j'],
        ['labels-rs',m('r^i s^j')+' · Generator words',selected('rs')],
        ['labels-sr',m('s^j r^i')+' · Generator words',selected('sr')]
      ]:[
        ['labels-rf',m('r^i f^j')+' · Rotation on the left',selected('rf')],
        ['labels-rs',m('r^i s^j')+' · '+m('s = f'),selected('rs')],
        ['labels-fr',m('f^j r^i')+' · Flip on the left',selected('fr')],
        ['labels-sr',m('s^j r^i')+' · '+m('s = f'),selected('sr')],
        ['labels-st',m('s, t')+' · Two reflections',selected('st'),'s = f,  t = fr,  st = r'],
        ['labels-perm','Permutations · '+m('S_'+n),selected('perm'),'r = '+A.cycles(1)+',  f = '+A.cycles(n)]
      ];
      if(hasSpokes())words.push(['labels-exam','Four spokes · '+m('a = s, b = r^2'),selected('exam')]);
      if(graph){
        const dim=Math.sqrt(A.matrix(0).length);
        if(A.key==='SL23'||A.modulus===3){
          words.push(['labels-matrix','Matrices · {0, 1, 2}',s.matrices&&!s.signed],
            ['labels-signed','Matrices · {0, 1, −1}',s.matrices&&s.signed]);
        }else words.push(['labels-matrix',`Matrices · ${dim} × ${dim}`,s.matrices]);
        if(A.key==='D4')words.push(['labels-square','Square configurations',s.squares]);
        words.push(['labels-hide','Hide labels',s.bare]);
      }
      return '<h3>Element labels</h3>'+(s.view==='graph'?toggle('showorder','Show order',s.showOrder):'')+options(words)+(graph?toggle('colors','Color by conjugacy class',classColorsOn()):'');
    }
    if(key==='ranks')return '<h3>Subgroup lattice layout</h3>'+groupGeometry.latticeLayouts(A.key).map((id,i)=>
      choice('ranks-'+id,latticeLayoutName(id),s.latticeLayout===id,i?'':'Default')).join('');
    if(key==='types') return options([['type-gen','Generators',!s.types&&!s.mini],['type-iso','Isomorphism types',s.types],['type-mini','Cycle graphs',s.mini]]);
    if(key==='axis') return '<h3>Level labels</h3>'+['index','order'].map(k=>
      toggle('axis-'+k,'Hide '+k,!s[k])).join('');
    if(key==='pick') return '<h3>Subgroups</h3>'+A.subgroups.map(h=>choice('pick-'+h.id,m(N(h))+' · Order '+h.members.length,s.selected===h.id)).join('');
    if(key==='sort') return `<h3>Sort by cosets of</h3>
      <div class="side-choices">${['left','right'].map(k=>btn('side-'+k,k==='left'?'Left cosets':'Right cosets','mode',`aria-pressed="${(s.sort||'left')===k}"`)).join('')}</div>`+
      choice('unsort','Standard order',!s.sort)+A.subgroups.map(h=>choice('sort-'+h.id,m(N(h))+' · '+(h.normal?'Normal':'Nonnormal'),s.sort && s.selected===h.id)).join('');
    if(key==='gens') {
      const gen=A.generated(s.gens), cs=D.palette(s.gens);
      const components=s.collapsed?A.orbitCount(H(),s.gens):gen.index;
      const factors=bases.length>1?'<h3>Cyclic factors · change generators</h3>'+options(bases.map(({gens,orders},i)=>
        ['basis-'+i,m(T(orders.map(m=>'C_'+m).join(' × '))),A.same(gens,s.gens),plain(gens.map(W).join(', '))])):'';
      const connectivity=components===1?'Connected graph':components+' components';
      return `<h3>Choose generators</h3>
        <div class="gen-grid">${A.elements.slice(1).map(x=>btn('toggle-'+x,legend(x,cs)+(s.gens.includes(x)?icon('check',14):''),'option',`aria-pressed="${s.gens.includes(x)}"`)).join('')}
         ${btn('clear-gens','Clear','quiet')}</div>
        <p class="feedback ${gen.index>1?'incomplete':''}">${gen.index>1?`Generates ${m(N(gen))} · ${connectivity}`:size===1?'Generates the trivial group':'Generates all '+size+' elements'}</p>
        <h3>Presets</h3>
        ${options(A.custom?[
          ['gens-rf',m((A.graphGens||A.gens).map(W).join(', '))+' · Standard',A.same(s.gens,A.graphGens||A.gens)],
          ['gens-alt',(A.alternate.length?m(A.alternate.map(W).join(', ')):'Empty set')+(A.key==='SL23'?' · Section 4.5':A.key==='DQ16'?' · Chapter 2':' · Alternate'),A.same(s.gens,A.alternate)],
          ['gens-rot',m(W(A.gens[0]))+' only',A.same(s.gens,A.gens.slice(0,1))]]:A.dic?[
          ['gens-rf',m(W(1)+', '+W(n))+' · Standard pair',A.same(s.gens,[1,n])],
          ['gens-alt',m(W(A.quaternion?n+1:2)+', '+W(n))+' · Alternate pair',A.same(s.gens,[A.quaternion?n+1:2,n])],
          ['gens-rot',m(W(1))+' only',A.same(s.gens,[1])]]:[['gens-rf',m(['rs','sr'].includes(s.notation)?'r, s':'r, f')+' · Rotation and flip',A.same(s.gens,[1,n])],['gens-pair',m('s, t')+' · Two reflections',A.same(s.gens,[n,size-1]),'s = f,  t = fr,  st = r'],
          ['gens-rot',m('r')+' · Rotations only',A.same(s.gens,[1])]])}
        ${factors}${btn('done','Done','primary done')}`;
    }
  }


  function automorphismList(offset=0,open=false){
    const generators=s.notation==='st'?[n,size-1]:A.gens;
    const list=Array.isArray(A.automorphisms)?A.automorphisms.slice().sort((a,b)=>Number(b.inner)-Number(a.inner)):A.automorphisms;
    return `<details class="autos"${open?' open':''}><summary>Images of the generators</summary>
      <p>Each row determines one automorphism. Inner automorphisms act by conjugation. ${A.custom?'':A.quaternion?"The 24 automorphisms permute the three cyclic subgroups of order four. The kernel of this action is the inner automorphism group.":n===3?"Every automorphism here is inner.":"The outer automorphisms form the other coset of Inn("+m("G")+")."}</p>
      ${list.length>200?`<div class="auto-pages">
        ${btn('autos-'+(offset-200),'Previous','pick',offset?'':'disabled')}
        ${offset+1}–${Math.min(offset+200,list.length)} of ${list.length}
        ${btn('autos-'+(offset+200),'Next','pick',offset+200<list.length?'':'disabled')}</div>`:''}
      ${list.length>2000?`<div class="auto-jump"><label>Page <input type="number" min="1" max="${Math.ceil(list.length/200)}" value="${1+offset/200}" required></label> of ${Math.ceil(list.length/200)} ${btn('jump','Go','pick')}</div>`:''}
      <div class="images" style="--arity:${generators.length}">${list.slice(offset,offset+200).map(({images,inner})=>`<div>
        ${generators.map(x=>m(W(x)+' ↦ '+W(images[x]))).join(' ')}<span>${inner?'Inner':'Outer'}</span>
      </div>`).join('')}</div></details>`;
  }
  function representation(){
    const matrix=(symbol,x)=>`<span class="matrix-pair">${m(symbol+' = ')}
      <span class="matrix-grid" style="--dim:${Math.sqrt(A.matrix(x).length)}">${A.matrix(x,s.signed).map(m).join('')}</span></span>`;
    if(A.custom)return `<div class="representation"><div>
      ${A.gens.map((x,i)=>matrix(A.matrixNames[i],x)).join('')}</div>
      ${A.key==='DQ16'?'<div>'+matrix('X',16)+matrix('Y_8',23)+matrix('Z',24)+'</div>':''}
      ${A.key==='DQ8'?'<div>'+matrix('R',1)+matrix('S',4)+matrix('F',8)+'</div>':''}
      ${A.key==='SL23'?'<div>'+m('a = −u, b = ku, u = (−1−i−j−k)/2')+'</div>':''}
      <div>${matrixNote()}</div>
      ${A.key==='SL23'||A.modulus===3?toggle('entries','Use −1 for 2',s.signed):''}
      ${btn(s.signed?'labels-signed':'labels-matrix','Show matrices on graph','pick')}</div>`;
    return `<div class="representation">
      <div>${matrix('R',1)}${matrix(A.dic?'S':'F',n)}${A.quaternion?matrix('T',n+1):''}</div>
      ${A.quaternion?'<div>'+m('i ↦ R, j ↦ S, k ↦ T = RS')+'</div>':''}
      <div>${n===4?m(A.dic?'R^2 = S^2 = T^2 = −I':'R^2 = −I, F^2 = I'):rootLegend()+' · '+m(A.dic?'S^2 = −I':'F^2 = I')}</div>
      ${btn('labels-matrix','Show matrices on graph','pick')}</div>`;
  }
  function properties(){
    const pair=(label,val)=>`<div><span>${label}</span><div>${val}</div></div>`;
    const sylow=[2,3,5,7,11,13,17,19,23,29,31].filter(p=>size%p===0).map(p=>{
      let power=p;
      while(size%(power*p)===0)power*=p;
      const groups=A.subgroups.filter(h=>h.members.length===power);
      return pair('Sylow '+p+'-subgroups',groups.map(h=>pick(h)).join(' ')+(groups.length===1?' (unique)':''));
    });
    const normalCount=A.subgroups.filter(h=>h.normal).length;
    const inn=A.center.index;
    const abelian=A.center.id==='G';
    const automorphism=A.aut||({D8:'C_8 ⋊ V_4',Q16:'C_8 ⋊ V_4',SA8:'C_2 × D_4',SD8:'C_2 × D_4',DQ8:'S_4 × C_2'})[A.key];
    const outer=abelian?automorphism||'Aut(G)':A.outer||({SA8:'V_4',SD8:'C_2',DQ8:'D_6',C4rtC4:'D_4'})[A.key];
    const matrixGroup=A.key==='2I'?'SL_2(ℤ_5)':A.key==='GL23'?G:A.key==='Q8rtC9'?'GL_2(𝔽_19)':A.key==='C7rtC6'?'GL_2(𝔽_7)':A.key==='A5'?'SL_5(ℝ)':size===120?'GL_5(ℝ)':A.key==='2O'?'SL_2(ℤ_7)':A.key==='C2x5'?'GL_5(ℝ)':A.key==='Heis3'?'UT_3(ℤ_3)':A.key==='C9rtC3'?'GL_2(ℤ_9)':A.key==='AGL15'?'GL_2(ℤ_5)':A.key==='SL23'?G:A.matrix(0).length===16?(['C3rtD3','C3rtD4','D3xV4','C4xC2x3'].includes(A.key)?'GL_4(ℂ)':'GL_4(ℝ)'):A.matrix(0).length===9?(['C2x3','A4','S4','A4xC2','S4xC2'].includes(A.key)?'GL_3(ℝ)':'GL_3(ℂ)'):A.dic||['Q16','Q32','Dic10','Dic12','Dic14'].includes(A.key)?'SL_2(ℂ)':'GL_2(ℂ)';
    const orders=[...new Set(A.elements.map(A.order))].sort((a,b)=>a-b);
    return `<div class="facts">
      ${pair('Group',m(G)+' · '+groupName())}
      ${pair('Also known as',A.custom?A.alias.split(' · ').map(t=>t.includes('_')||t==='2T'?m(t):t).join(' · '):A.quaternion?m('Dic_4'):A.dic?m('C_3 ⋊ C_4')+' · Binary dihedral group of order 12':(n===3?m('S_3')+' · ':n===6?m('S_3 × C_2')+' · ':'')+'Symmetries of the '+A.shape.toLowerCase())}
      ${pair('GAP SmallGroup ID','['+size+', '+A.gap+'] &nbsp; '+lmfdb())}
      ${pair('Presentation',A.custom&&A.key!=='DQ8'?m(A.presentation):presentation())}
      ${pair('Matrix representation '+m(matrixGroup),representation())}
      ${pair('Properties',A.key==='2I'?'Nonabelian · Perfect · Quasisimple':size===120?'Nonabelian · Nonsolvable':A.key==='A5'?'Nonabelian · Simple · Perfect':abelian?'Abelian · Solvable':'Nonabelian · Solvable'+(size===32?' · Nilpotent of class '+(A.key==='SA16'?2:A.key==='DQ16'?3:4):A.custom&&size===16?' · Nilpotent of class '+(['D8','SD8','Q16'].includes(A.key)?3:2):size===27||n===4?' · Nilpotent of class 2':''))}
      ${pair('Exponent',A.elements.slice(1).map(x=>A.order(x)).reduce((k,v)=>{let r=k;while(r%v)r+=k;return r},1))}
      ${pair('Center '+m('Z(G)'),pick(A.center))}
      ${pair('Commutator '+m('G')+'<sup class="prime">′</sup>',pick(A.derived))}
      ${pair('Abelianization',btn('preset-quotient',m(G+'/'+N(A.derived)+' ≅ '+A.quotient(A.derived).type),'pick'))}
      ${sylow.join('')}
      ${pair('Element orders',orders.map(n=>A.elements.filter(v=>A.order(v)===n).length+' of order '+n).join(' · '))}
      ${pair('Subgroups',btn('show-normal',normalCount+' normal out of '+A.subgroups.length,'pick'))}
      </div>
      <h3>Automorphisms</h3>
      <div class="facts">
        ${pair('Aut('+m('G')+')',(A.custom?(automorphism?m(automorphism)+' · ':''):m(A.quaternion?'S_4':A.dic?'D_6':n===5?'C_5 ⋊ C_4':G)+' · ')+'Order '+A.automorphisms.length)}
        ${pair('Inn('+m('G')+')',m('G/Z(G) ≅ '+A.quotient(A.center).type)+' · Order '+inn)}
        ${pair('Out('+m('G')+')','Aut('+m('G')+') / Inn('+m('G')+') '+m(A.custom?'≅ '+outer:A.quaternion?'≅ S_3':'≅ C_'+A.automorphisms.length/inn)+' · Order '+A.automorphisms.length/inn)}
      </div>
      ${automorphismList()}
      <h3>${abelian?'Direct products':A.custom||!A.dic&&n===6?"Direct and semidirect products":"Semidirect products"}</h3>
      ${A.quaternion?'<p>Every nontrivial subgroup contains '+m('−1')+'. No two can be complementary factors.</p>':!A.complements.length?'<p>There is no nontrivial pair of complementary factors.</p>':`<p>${A.complements.length} factor pairs form ${A.productClasses.length} class${A.productClasses.length===1?"":"es"} under simultaneous conjugation in ${m(G)}. Select a pair to see its factors.</p>`}
      ${productList()}`;
  }
  function productList(offset=0){
    const total=A.productClasses.length;
    return `<div class="products">
      ${total>100?`<div class="auto-pages">
        ${btn('pairs-'+(offset-100),'Previous','pick',offset?'':'disabled')}
        ${offset+1}–${Math.min(offset+100,total)} of ${total}
        ${btn('pairs-'+(offset+100),'Next','pick',offset+100<total?'':'disabled')}</div>`:''}
      ${A.productClasses.slice(offset,offset+100).map(pairs=>{
        const [n,k]=pairs[0];
        const sign=productSign(n,k);
        const pairButton=([a,b])=>btn('product-'+a.id+'-'+b.id,m(N(a)+sign+N(b)),'pick');
        return `<div class="orbit"><div>${m(n.type+sign+k.type)}${pairButton(pairs[0])}</div>
          ${pairs.length===1?'<small>1 pair</small>':`<details><summary>${pairs.length} pairs</summary>${pairs.slice(1).map(pairButton).join('')}</details>`}</div>`;
      }).join('')}</div>`;
  }
  function guide(){
    return `<div class="guide"><h3>Read products ${readingOrder()}</h3>
      <p>Follow a generator ${m('g')} from ${m('x')} to ${m(leftAction()?'gx':'xg')}. If your generators span a proper subgroup, its ${A.opposite} cosets are the connected components. Collapsing ${side} cosets gives the action ${m(actionFormula())}. In the table the entry in row ${m('x')} and column ${m('y')} is always ${m('xy')}.</p>
      <h3>Choose three views</h3><p>Turn on Three views and open any panel title to change its view. Choose a view that is already open to swap the two panels. Try the Cayley table in the middle, then select a subgroup and sort by its cosets.</p></div>`+groupGuide();
  }
  function groupGuide(){
    if(A.custom)return `<div class="guide">
      <h3>Explore ${m(G)}</h3><p>${A.key==='AGL15'?
        'Choose Affine maps in Labels. '+(leftAction()?'The matrices act on columns.':'The right action uses the inverse of each matrix’s column map.')+
        ' Modulo five, '+m('r(x) = '+A.word(1,'maps'))+' and '+m('s(x) = '+A.word(5,'maps'))+'. ':''}${mTitle(A.tip)}</p>
      ${A.key==='C9rtC3'?'<h3>Follow the red arrows</h3><p>From outside to inside, the steps are +1, −2, +4 modulo 9. Since '+m('sr = r^4s')+' and '+m('s^2r = r^7s^2')+', seven forward steps equal two backward steps. Open Layout to exchange the inner two rings.</p>':''}
      ${compareKeys.includes(A.key)?'<h3>Compare the four semidirect products</h3><p>Choose Compare four graphs and start at '+m('s')+'. Follow the red arrow to see how the exponent in '+m(leftAction()?'rs = sr^k':'sr = r^ks')+' changes. Try the same step on the outer ring.</p>':''}
      ${A.key==='C2x4'?'<h3>See all 67 subgroups</h3><p>Expand the lattice or choose Pop out to open a separate view. Hover over a subgroup or tap it to see its elements and trace the lines to its neighbors. The magnifying glass switches between detail and overview.</p>':canZoom()?'<h3>Read a wide lattice</h3><p>Choose Pop out to open the lattice in a separate tab. Use the magnifying glass to zoom or fit the entire lattice. Scroll sideways when zoomed in. Hover over a subgroup to trace its immediate connections.</p>':''}
      ${A.key==='SL23'?'<h3>Compare the two hexagon layouts</h3><p>Chapter 2 uses '+m('R = a')+' and '+m('S = aba')+', of orders six and four. Choose '+m('a, b')+' for the two generators of order six from Section 4.5. Under Labels, choose matrices with entries 0, 1, 2 or 0, 1, −1. Both choices give the same matrices modulo three.</p>':''}
      <h3>Compare the views</h3><p>Choose Three views. Select a subgroup in the lattice to highlight its elements in both graphs. Each cycle represents a maximal cyclic subgroup.</p>
      <h3>Try different generators</h3><p>Select Generators and toggle individual elements. The connected component of the identity is the subgroup that they generate. Use Layout to rearrange the graph.${bases.length>1?' Choose a decomposition under Cyclic factors to switch to generators of the indicated orders.':''}</p>
      <h3>Compare subgroups</h3><p>Hover over the center to see its elements and the label ${m('Z(G)')}. Choose Subgroup conjugacy classes to outline every class, including singletons. Turn on Normal subgroups to give every normal subgroup a dashed border and green shading, even when the other switch is off.</p>
      <h3>Read the labels</h3><p>Switch between the element names and matrices under Labels. Hover over a matrix to see its name, order and centralizer. Group properties shows the generating matrices.</p>
      <h3>Follow a quotient</h3><p>Choose a normal subgroup and collapse its cosets. The highlighted subgroups in the lattice give the subgroups of the quotient. Drag a coset or use the arrow keys to move it. The Size slider changes the circles and labels. Reset layout restores their starting positions and size.</p></div>`;

    if(A.dic)return `<div class="guide">
      <h3>Follow the blue arrows</h3>
      <p>Start at 1. Two steps by ${m('s = j')} take you to ${m('−1')}, the same destination as ${n/2} steps by ${m(A.quaternion?'r = i':'r = ζ_6')}. Two more blue steps take you home.</p>
      <h3>See the shared center</h3>
      <p>Open Layout and choose Cycles of ${m('s')}. Turn on Three views and select ${m(N(A.center))} in the lattice. Every maximal cycle contains both highlighted elements.</p>
      <h3>Compare labels</h3>
      <p>Choose quaternions, generator words or matrices under Labels. The vertices stay in place. In Group properties, compare the matrices for ${m('r')} and ${m('s')} with those for ${m('r')} and ${m('f')} in ${m('D_'+n)}.</p>
      <h3>Try a quotient</h3>
      <p>Select the center and choose Quotient group to see ${m(A.quaternion?'V_4':'D_3')}. ${A.quaternion?'Compare the result with the quotient of the square group by its center.':'Now select '+m(N(A.derived))+' to see a cyclic group of order four.'}</p></div>`;
    if(n!==4)return `<div class="guide">
      <h3>Explore the ${A.shape.toLowerCase()}</h3><p>The red generator ${m('r')} rotates counterclockwise through ${360/n}°. The blue generator ${m('f')} reflects across the vertical axis. Read products from ${readingOrder()}.</p>
      <h3>Choose a notation</h3><p>In Labels, switch between the words ${m('r^if^j')}, ${m('f^jr^i')}, and the adjacent reflections ${m('s = f')} and ${m('t = fr')}. Choose Two reflections under Generators to change the edges too. Permutations show how the numbered corners move. For the larger polygons, subgroup and coset names keep their shorter rotation and reflection words.</p>
      ${n===3?'<h3>See the permutations</h3><p>Choose Permutations in Labels, then Triangle. The vertices run counterclockwise from 1 at the top. The product '+m(leftAction()?'(123)(23) = (12)':'(123)(23) = (13)')+' applies the '+(leftAction()?'reflection':'rotation')+' first.</p>':''}
      <h3>Compare classes</h3><p>Open Three views and select a box in Conjugacy classes. Turn on Subgroup conjugacy classes to group conjugate subgroups in dashed outlines.</p>
      <h3>Follow a subgroup</h3><p>Choose a vertex to find its centralizer, or select a subgroup to compare cosets, see its normalizer or collapse its ${side} cosets. For normal subgroups this gives a quotient group.</p>
      <h3>Try an example</h3><p>${n===6?'Choose the center '+m('⟨r^3⟩')+' and take the quotient to see '+m('D_3')+'.':'Select a reflection subgroup. Compare its left and right cosets, then see the action on '+n+' points.'}</p></div>`;
    return `<div class="guide">
      <h3>Read the Cayley graph</h3><p>Start at ${m('1')} on the right. A red arrow multiplies on the ${side} by ${m('r')}, a counterclockwise quarter-turn. A blue edge multiplies by ${m('f')}, a horizontal flip. Follow words from ${readingOrder()}.</p>
      <h3>Watch the square move</h3><p>Choose Square configurations under Labels. Start with 1 and 2 on top. A horizontal flip swaps the left and right columns. Hover over a square to read its group element.</p>
      <h3>Generate the group with two reflections</h3><p>In Generators, choose Two reflections. The octagon has alternating blue and green edges. Open Square and find the axes of ${m('s = f')} and ${m('t = fr')}. Reflecting first across ${m(leftAction()?'t':'s')} and then across ${m(leftAction()?'s':'t')} gives the red quarter-turn ${m('st = r')}. Use Labels to change words without changing the edges.</p>
      <h3>Find commuting elements</h3><p>Hover over a vertex to see its centralizer. Click it, then select the subgroup in the Centralizer row to highlight every element that commutes with it. Try a quarter-turn, a half-turn and a reflection.</p>
      <h3>Try removing a generator</h3><p>Open Generators and turn off ${m('f')}. The two components are the ${A.opposite} cosets of ${m('⟨r⟩')}. Two reflections give a different picture of the same group.</p>
      <h3>Link the three views</h3><p>Choose Three views, then select a subgroup in the lattice to see its elements in both graphs. Click a vertex to generate its cyclic subgroup. Click a selected lattice node again to clear it. The settings beside Subgroup labels control the index and order scales.</p>
      <h3>Compare conjugacy classes</h3><p>The Conjugacy classes panel shows the partition of ${m(G)}. Turn on Color vertices by conjugacy class to color the graphs. Purple boxes mark central elements. Choose a class to highlight the cyclic subgroups its elements generate in green and their centralizers in purple. Use Individual element to follow one element. Show normalizers underlines the normalizer of each cyclic subgroup in blue. The Subgroup conjugacy classes switch under the lattice groups conjugate subgroups inside dashed outlines.</p>
      <h3>Read the shoeboxes</h3><p>Select ${m('⟨f⟩')} and choose Compare cosets. Blue boxes are cosets in the normalizer. In the red region the left cosets run vertically and the right cosets run horizontally. Each element keeps its position, even when its word changes. Select a box to find its members on the graphs.</p>
      <h3>Compare the two Klein four-groups</h3><p>Choose Cycle graphs under the lattice’s Labels menu. The two copies of ${m('V_4')} contain different reflections. Blue marks axes through opposite sides. Green marks the diagonals.</p>
      <h3>Read the subgroup diagram</h3><p>One node represents a conjugacy class. A left subscript gives its size. Selecting a class shows a representative. Choose Conjugates to see all its members, or use the subgroup picker to switch representatives.</p>
      <h3>Compare products</h3><p>The table entry in row ${m('x')} and column ${m('y')} is ${m('xy')}. Sort both axes by cosets, then compare ${m('⟨r^2⟩')} with ${m('⟨f⟩')}. Hover or select a cell to read its product.</p>
      <h3>Take a quotient</h3><p>Select ${m('⟨r^2⟩')} and choose Quotient to see the Cayley graph of ${m('V_4')}. The highlighted interval gives its subgroup lattice. Choose Show original graph to see the cosets before they collapse.</p>
      <h3>Act on ${side} cosets</h3><p>Select ${m('H = ⟨f⟩')} and choose Quotient ${m('G')}-set to see the action ${m(actionFormula())}. The blue loops mark the two cosets that ${m('f')} fixes. Hide loops leaves the fixed points in place. Try Why no quotient group? to see why ${side} multiplication can fail on ${A.opposite} cosets.</p>
      <h3>Explore decompositions</h3><p>Drag Group properties by its title bar or focus the title and use the arrow keys. Each semidirect product row represents a class of factor pairs. Expand the row to see the conjugate choice.</p>
      <p>Press Escape to close a menu, leave an expanded panel, or clear a selection.</p></div>`;
  }
  const pop=$('popup'), dialog=$('dialog');
  const findAction=id=>document.querySelector(`[data-do="${id}"]`);
  let popKey='';
  const isOpen=()=>pop.matches(':popover-open');
  const closePop=()=>{if(isOpen())pop.hidePopover()};
  function position(){
    const trigger=findAction('menu-'+popKey);
    if(!isOpen() || !trigger) return;
    const r=trigger.getBoundingClientRect(), height=pop.offsetHeight;
    pop.style.left=Math.max(10,Math.min(r.left,innerWidth-pop.offsetWidth-12))+'px';
    pop.style.top=Math.max(10,Math.min(r.bottom+7,innerHeight-height-10,
      r.bottom+height+7>innerHeight && r.top>height+10 ? r.top-height-7:Infinity))+'px';
    trigger.setAttribute('aria-expanded','true');
  }
  function openMenu(key,refocus){
    popKey=key;
    pop.className='pop-'+key;
    pop.innerHTML=popupBody(key);
    if(!isOpen()){pop.showPopover();pop.scrollTop=0}
    position();
    if(refocus) findAction(refocus)?.focus({preventScroll:true});
  }
  pop.addEventListener('toggle',()=>{
    if(!isOpen()) document.querySelectorAll('[aria-expanded=true]').forEach(b=>b.setAttribute('aria-expanded',false));
  });
  window.addEventListener('resize',position);
  window.addEventListener('scroll',position,{passive:true});
  function select(id,mode='elements'){
    if(id!==s.selected){s.cosetPoints=null;s.cosetMoves=[]}
    s.classMember=null; s.selected=id; s.element=null; s.collapsed=false; s.mode=mode;
    if(!id||id==='G'||id==='e')s.focus=false;
    if(!id) s.sort='';
    if(hasTable() && s.sort && id && mode==='elements')s.mode=s.sort;
  }
  function expand(side){
    const was=$(side).classList.contains('full');
    document.querySelectorAll('.full').forEach(panel=>panel.classList.remove('full'));
    document.body.classList.toggle('expanded',!was);
    if(!was)$(side).classList.add('full');
    else if(document.body.classList.contains('detached')){
      document.body.classList.remove('detached');
      history.replaceState(null,'',linkTo(A.key));
    }
    if(side==='right'&&canZoom()){
      if(!was){s.previousZoom=s.zoom;s.zoom=A.subgroups.length>=98}
      else{s.zoom=s.previousZoom??fresh().zoom;history.replaceState(null,'',linkTo(A.key))}
    }
  }
  // Move the original vertices to their actual image cosets, keeping
  // the finished graph immediately usable for keyboard and reduced-motion users.
  function animateQuotient(before){
    const h=H();
    if(!h || h.index===size || !before || matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const after=$('left').querySelector('.figure');
    const moving=s.collapsed?before:after, fixed=s.collapsed?after:before;
    const src=D.layout(s).pts, dst=s.cosetPoints||D.quotientPositions(h), {of}=A.action(h);
    before.classList.add('transition-layer');
    before.setAttribute('inert','');
    before.setAttribute('aria-hidden','true');
    $('left').querySelector('.viewport').append(before);
    const timing={duration:750,easing:'ease-in-out',direction:s.collapsed?'normal':'reverse',fill:'both'};
    const transform=p=>'translate('+p[0]+'px, '+p[1]+'px)';
    for(const v of moving.querySelectorAll('.vertex')){
      const x=Number(v.dataset.v);
      v.animate([{transform:transform(src[x])},{transform:transform(dst[of[x]])}],timing);
    }
    moving.querySelectorAll('.link').forEach(e=>e.animate([{opacity:1},{opacity:0,offset:.5},{opacity:0}],timing));
    moving.animate([{opacity:1},{opacity:1,offset:.60},{opacity:0,offset:.91},{opacity:0}],timing);
    const anim=fixed.animate([{opacity:0},{opacity:0,offset:.6},{opacity:1}],timing);
    anim.onfinish=()=>before.remove();
  }
  function animateClasses(before){
    if(!before || matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const after=$('right').querySelector('.figure');
    const open=s.diagram?before:after, reduced=s.diagram?after:before;
    const timing={duration:440,easing:'ease-in-out',direction:s.diagram?'normal':'reverse',fill:'both'};
    before.classList.add('transition-layer');
    before.setAttribute('inert','');
    before.setAttribute('aria-hidden','true');
    $('right').querySelector('.viewport').append(before);
    for(const v of open.querySelectorAll('.subnode')){
      const k=A.byId[v.dataset.sub];
      if(k.conjugates.length===1) continue;
      const target=k.conjugates.map(id=>reduced.querySelector('[data-sub="'+id+'"]')).find(Boolean);
      const point=el=>el.transform.baseVal.getItem(0).matrix;
      v.animate([v,target].map(el=>({transform:'translate('+point(el).e+'px, '+point(el).f+'px)'})),timing);
    }
    open.animate([{opacity:1},{opacity:1,offset:.4},{opacity:0}],timing);
    reduced.animate([{opacity:0},{opacity:0,offset:.45},{opacity:1}],timing).onfinish=()=>before.remove();
  }
  // Keep the title bar reachable, even if a dragged dialog is resized.
  let drag;
  function moveDialog(x,y){
    const box=dialog.getBoundingClientRect();
    dialog.style.margin='0';
    dialog.style.left=Math.max(0,Math.min(x,innerWidth-box.width))+'px';
    dialog.style.top=Math.max(0,Math.min(y,innerHeight-box.height))+'px';
  }
  dialog.addEventListener('pointerdown',e=>{
    const bar=e.target.closest('.drag-bar');
    if(!bar || e.target.closest('button') || e.button!==0 || !e.isPrimary)return;
    const r=dialog.getBoundingClientRect();
    drag={dx:e.clientX-r.x,dy:e.clientY-r.y,id:e.pointerId};
    bar.setPointerCapture(e.pointerId);
  });
  dialog.addEventListener('pointermove',e=>{
    if(e.pointerId===drag?.id)moveDialog(e.clientX-drag.dx,e.clientY-drag.dy);
  });
  dialog.addEventListener('lostpointercapture',()=>{drag=null});
  dialog.addEventListener('close',()=>{drag=null});
  dialog.addEventListener('keydown',e=>{
    if(!e.target.matches('.drag-bar'))return;
    const arrows={ArrowLeft:[-16,0],ArrowRight:[16,0],ArrowDown:[0,16],ArrowUp:[0,-16]};
    if(!arrows[e.key])return;
    e.preventDefault();
    const r=dialog.getBoundingClientRect(), [dx,dy]=arrows[e.key];
    moveDialog(r.x+dx,r.y+dy);
  });
  window.addEventListener('resize',()=>{
    if(dialog.open && dialog.style.left){
      const r=dialog.getBoundingClientRect();moveDialog(r.x,r.y);
    }
  });
  function handle(id,keyboard,origin) {
    const [action,v,b]=id.split('-');
    const keep=['toggle','gens','basis','side','axis'].includes(action) || id==='clear-gens';
    const oldMenu=popKey, inMenu=isOpen();
    if(action==='menu'){
      if(v==='group'&&browseOrder)browseOrder=size;
      return openMenu(v,keyboard&&v==='convention'?'convention-'+side:null);
    }
    if(action==='browse'||action==='order'){
      browseOrder=action==='order'?+v:v==='order'?size:0;
      openMenu('group',keyboard?id:null);
      pop.scrollTop=0;
      return;
    }
    if(!keep) closePop();
    if(action==='convention'){
      if(side!==v){
        const coloringFaces=document.querySelector('.face-tools [aria-pressed=true]');
        side=v;
        A=A.withAction(side);
        if(coloringFaces&&comparison.hidden){
          s.mode=A.opposite;
          if(hasTable())s.sort=s.mode;
        }
        s.notation=A.notationFor(s.notation);
        D=diagramsFor(A);
        findAction('menu-convention').outerHTML=conventionMenu();
        if(comparison.hidden)draw();
        else{
          if(quotientGroups)quotientGroups=quotientGroups.map(a=>a.withAction(side));
          examples=examples.map(a=>{
            const next=a.withAction(side);
            if(a.example)next.example=a.example.withAction(side);
            return next;
          });
          drawComparison();
        }
        document.querySelector('.app-home').href=$('home-link').href=linkTo('home');
        const source=polySource();
        history.replaceState(null,'',comparisonId?comparisonLink(comparisonId,compareView):linkTo(A.key)+(source?'?'+source:''));
        $('announce').textContent=direction()+'. '+sideName()+' Cayley graph and '+side+' actions.';
      }
      if(keyboard)findAction('menu-convention').focus({preventScroll:true});
      return;
    }
    if(action==='back')return compare(null);
    if(Object.hasOwn(comparisons,action))return compare(action);
    if(action==='minusone'){startVertex=startVertex===2?null:2;compareCenter=false;drawComparison();findAction(id).focus({preventScroll:true});return}
    if(action==='rotationquotient'){
      quotientGroups=quotientGroups?null:examples.map(rotationGroup);
      startVertex=null;compareCenter=false;
      drawComparison();findAction(id).focus({preventScroll:true});return;
    }
    if(action==='trace'||action==='untrace'||action==='multiplier'){
      if(action==='multiplier')multiplier=+v;
      else startVertex=action==='trace'?+v:null;
      return trace();
    }
    if(['compareview','comparetypes','comparecenter','comparenormal','compareclasses'].includes(action)){
      if(action==='comparecenter')compareCenter=!compareCenter;
      else if(action==='compareclasses')compareClasses=!compareClasses;
      else if(action==='comparenormal')compareNormal=!compareNormal;
      else if(action==='comparetypes')compareTypes=!compareTypes;
      else{
        if((['lattice','diagram'].includes(compareView)!==['lattice','diagram'].includes(v)||comparisons[comparisonId].steps)&&!(comparisonId==='quaternions'&&!quotientGroups&&startVertex===2))startVertex=null;
        compareView=v;
        if(comparisonId==='polyhedra')history.replaceState(null,'',comparisonLink(comparisonId,v));
      }
      drawComparison();findAction(id).focus({preventScroll:true});return;
    }
    if(action==='abstract'){alternateView=!alternateView;drawComparison();findAction('abstract').focus({preventScroll:true});return}
    if(action==='properties'||action==='help') {
      dialog.removeAttribute('style');
      const movable=action==='properties';
      dialog.innerHTML=`<div class="dialog-heading ${movable?'drag-bar':''}" ${movable?'tabindex="0" title="Drag to move, or use the arrow keys"':''}>
        ${movable?icon('move'):''}<h2 id="dialog-title">${movable?'Group properties':'Explorer guide'}</h2>${titled('close','Close','close')}</div>
        <div class="dialog-body">${movable?properties():guide()}</div>`;
      dialog.showModal(); dialog.scrollTop=0; return;
    }
    if(action==='entries'){
      s.signed=!s.signed;
      dialog.querySelector('.representation').outerHTML=representation();
      draw();findAction('entries').focus({preventScroll:true});return;
    }
    if(action==='jump'){
      const input=dialog.querySelector('.auto-jump input');
      if(!input.reportValidity())return;
      return handle('autos-'+(input.valueAsNumber-1)*200);
    }
    if(action==='pairs'){
      dialog.querySelector('.products').outerHTML=productList(+v);
      dialog.querySelector('.products .auto-pages button:enabled').focus({preventScroll:true});return;
    }
    if(action==='autos'){
      dialog.querySelector('.autos').outerHTML=automorphismList(+v,true);
      dialog.querySelector('.autos .auto-pages button:enabled').focus({preventScroll:true});return;
    }
    if(dialog.open)dialog.close();
    if(id==='close')return;
    if(action==='group'){
      trackSelection(v);
      if(!comparison.hidden){
        useGroup(v);s=fresh();
        if(['compare16','compare32','dicyclic'].includes(comparisonId))s.notation=A.notationFor('rs');
        if(comparisonId==='compare20'){
          s.gens=({1:[4,5],2:[1,5],3:[1,15],4:[2,10]})[b];
          if(+b===2||+b===4)s.notation=A.notationFor('ab');
        }
        if(comparisonId==='compare24')s.notation=alternateView?'perm':'words';
        if(compareView==='cycle')s.view='cycle';
        const full=document.querySelector('.full');
        if(full)expand(full.id);
        if(['diagram','lattice'].includes(compareView)){s.diagram=compareView==='diagram';s.types=compareTypes;s.normal=compareNormal;s.subClasses=compareClasses;expand('right');s.zoom=A.subgroups.length>=98}
        return compare(false);
      }
      if($('right').classList.contains('full')&&canZoom())expand('right');
      const previous=s, previousDefault=A.defaultNotation, wasCustom=A.custom, wasDic=A.dic, twoReflections=!A.custom&&!A.dic&&A.same(s.gens,[n,size-1]);
      useGroup(v);
      s=fresh();
      for(const key of ['triple','panels','showOrder','matrices','view','index','order','types','mini','diagram','subClasses','normal','showClasses','classNormalizers','individual','colorClasses','cycleColor'])s[key]=previous[key];
      if(!A.custom&&!wasCustom&&previous.notation!==previousDefault&&(wasDic===A.dic||['rs','sr'].includes(previous.notation)))s.notation=previous.notation;
      if((!A.shape||A.dic) && s.view==='square')s.view='graph';
      if((!A.shape||A.dic)&&s.panels.includes('square')){
        s.panels[s.panels.indexOf('square')]=['graph','cycle','table','subgroups'].find(v=>!s.panels.includes(v));
      }
      if(twoReflections && !A.dic&&!A.custom)s.gens=[n,size-1];
      if($('right').classList.contains('full')&&canZoom())s.zoom=A.subgroups.length>=98;
      history.replaceState(null,'',linkTo(A.key));
      groupBar();
    }
    if(action==='reset'||action==='preset') {
      const triple=s.triple;
      s=fresh();
      if(action==='preset')s.triple=triple;
      if(v==='quotient'){s.normal=true;select(A.derived.id,'quotient');s.collapsed=true}
      const full=document.querySelector('.full');
      if(full)expand(full.id);
    }
    if(action==='triple'){
      const full=document.querySelector('.full');
      if(full)expand(full.id);
      s.triple=!s.triple;
      if(s.triple&&['quotient','failure'].includes(s.mode))showGraph();
      if(hasTable()&&['left','right'].includes(s.mode))s.sort=s.mode;
      if(!hasTable())s.sort='';
    }
    if(action==='classes'){
      s.showClasses=!s.showClasses;
    }
    if(action==='classnormalizers')s.classNormalizers=!s.classNormalizers;
    if(action==='individual')s.individual=!s.individual;
    if(['colors','cyclecolors','classcolor'].includes(action)){
      s.colorClasses=!classColorsOn();s.cycleColor=s.colorClasses;
      if(s.colorClasses){
        s.showClasses=true;s.mode='elements';s.sort='';s.collapsed=false;
      }
    }
    if(action==='subclasses')s.subClasses=!s.subClasses;
    if(action==='loops')s.hideLoops=!s.hideLoops;
    if(action==='expand')expand(v);
    if(action==='panel'){
      const full=document.querySelector('.full');
      if(full)expand(full.id);
      choosePanel(+v,b);
    }
    if(action==='view'){
      s.view=v; s.collapsed=false;
      if(v==='table'||v==='square'){s.bare=false;s.squares=false;s.matrices=false}
      if(v==='table' && ['left','right'].includes(s.mode))s.sort=s.mode;
      if(['quotient','failure'].includes(s.mode)) s.mode='elements';
    }
    const changeClasses=(action==='diagram'&&!s.diagram)||(action==='lattice'&&s.diagram);
    if(action==='diagram'||action==='lattice')s.diagram=action==='diagram';
    if(action==='focus')s.focus=!s.focus;
    if(action==='zoom')s.zoom=!s.zoom;
    if(action==='normal')s.normal=!s.normal;
    if(action==='show'){s.normal=true;select(null)}
    if(action==='axis')s[v]=!s[v];
    if(action==='ranks')s.latticeLayout=v;
    if(action==='type'){
      s.types=v==='iso';s.mini=v==='mini';
      if(s.mini)s.collapsed=false;
    }
    if(action==='showorder'){
      s.showOrder=!s.showOrder;
      if(s.showOrder)s.collapsed=false;
    }
    if(action==='labels'){
      s.showOrder=false;
      s.bare=v==='hide';s.squares=v==='square';
      s.matrices=v==='matrix'||v==='signed';
      if((A.key==='SL23'||A.modulus===3)&&s.matrices)s.signed=v==='signed';
      if(s.matrices && ['table','square'].includes(s.view)){s.view='graph';s.sort=''}
      if(!s.bare && !s.squares && !s.matrices)s.notation=v;
      if(s.collapsed && (s.bare||s.squares||s.matrices))s.collapsed=false;
    }
    if(action==='pick'||action==='node'||action==='vertex'){
      const k=action==='vertex'?A.generated([Number(v)]).id:v;
      if(action==='node' && k===s.selected)select(null);
      else select(k,action==='node' && s.normal && s.view==='graph' && A.byId[k].normal?'quotient':'elements');
      if(action==='vertex')s.element=Number(v);
    }
    if(id==='clear')select(null);
    if(action==='product'){
      select(v,'product');s.complement=b;s.sort='';showGraph();s.diagram=false;
    }
    if(action==='mode'){
      s.mode=v; s.collapsed=false;
      if(['left','right'].includes(v)&&hasTable())s.sort=v;
      else s.sort='';
      if(v==='quotient'||v==='failure'){
        const full=document.querySelector('.full');
        if(full && full.id!=='left')expand(full.id);
        showGraph(); s.diagram=false;
        s.collapsed=v==='quotient';
        if(s.collapsed && s.mini && H().normal){s.mini=false;s.types=true}
      }
    }
    if(action==='undo')return undoCosetMove();
    if(action==='recenter'){s.cosetPoints=null;s.cosetMoves=[];s.cosetScale=1}
    if(action==='collapse'){
      s.collapsed=!s.collapsed;
      if(s.collapsed && s.mini){s.mini=false;s.types=true}
    }
    if(action==='sort'||action==='side'){
      s.sort=action==='side'?v:s.sort||'left';
      select(action==='sort'?v:s.selected||A.generated([A.gens[0]]).id,s.sort);
    }
    if(action==='unsort'){s.sort='';select(null)}
    if(action==='faces'){
      const clear=s.selected===v&&s.mode===A.opposite;
      select(clear?null:v,clear?'elements':A.opposite);
      s.sort=!clear&&hasTable()?A.opposite:'';
    }
    if(action==='orient'){s.yaw=22;s.pitch=16}
    if(action==='headsize')Diagrams.setHeadSize(v);
    if(action==='arrowheads'){
      if(s.atTip!==undefined)s.atTip=v==='tip';
      else Diagrams.setArrowheads(v);
    }
    if(action==='layout'){
      const [,,pair]=layoutChoices().find(([key])=>key===v);
      if(pair&&pair.join()!==s.gens.join()){
        s.gens=[...pair];
        if(s.mode!=='quotient')select(null);
        s.sort='';
      }
      if(v==='spokes')s.notation='exam';
      else if(s.layout==='spokes'&&s.notation==='exam')s.notation=A.defaultNotation;
      s.layout=v;
      s.atTip=Polyhedra.entries.some(e=>e.group===A.key&&e.layout===v)?false:undefined;
    }
    if(action==='basis'){
      s.gens=[...bases[+v].gens];s.layout=+v?'factor':'auto';
      if(s.mode!=='quotient')select(null);
      s.sort='';
    }
    if(action==='toggle'||id==='clear-gens'||action==='gens'){
      delete s.atTip;
      if(s.layout.startsWith('polyhedral')||['factor','polygon','alignA','alignB','matrix','hexagons','spokes','nauru','permutahedron','rhombi','pentagons','prism','solid','hexFace','squareFace'].includes(s.layout))s.layout='auto';
      const g=+v;
      if(id==='clear-gens')s.gens=[];
      else if(action==='gens'){
        s.gens=A.custom?[...({rf:A.graphGens||A.gens,alt:A.alternate,rot:A.gens.slice(0,1)})[v]]:({rf:[1,n],alt:[A.quaternion?n+1:2,n],pair:[n,size-1],rot:[1]})[v];s.layout='auto';
        if(v==='alt'&&A.key==='SL23')s.layout='hexagons';
        if(v==='alt'&&A.key==='S4xC2')s.layout='prism';
        if(v==='alt'&&A.key==='Dic10')s.layout='pentagons';
        if(!A.custom&&(v==='pair'||s.notation==='st')){
          s.notation=v==='pair'?'st':A.defaultNotation;s.squares=false;s.bare=false;
        }
      }
      else s.gens=s.gens.includes(g)?s.gens.filter(x=>x!==g):[...s.gens,g];
      if(s.mode!=='quotient') {
        const generated=A.generated(s.gens);
        select(generated.id==='G'?null:generated.id);
      }
      s.sort='';
    }
    let oldGraph=action==='collapse' && $('left').querySelector('.figure');
    if(id==='mode-quotient'){
      const start=document.createElement('template');
      start.innerHTML=D.cayley(s,H());
      oldGraph=start.content.firstElementChild;
    }
    const oldLattice=changeClasses && $('right').querySelector('.figure');
    draw();
    if(oldGraph)animateQuotient(oldGraph);
    if(oldLattice)animateClasses(oldLattice);
    if(keep)openMenu(oldMenu,keyboard?id:null);
    else if(keyboard){
      const btn=action==='node'?document.querySelector(`[data-sub="${v}"]`):action==='vertex'?$(origin||'left').querySelector(`[data-v="${v}"]`):findAction(inMenu?'menu-'+oldMenu:id);
      btn?.focus({preventScroll:true});
    }
    const h=H();
    if(action==='classes' && s.showClasses && matchMedia('(min-width:901px)').matches)$('classes').scrollIntoView({block:'nearest'});
    if(action==='mode'){
      if(matchMedia('(min-width:901px)').matches)$('explore').scrollIntoView({block:'nearest'});
      else if(v==='quotient'||v==='failure')$('left').scrollIntoView({block:'start'});
    }
    $('announce').textContent=h?`Selected ${plain(N(h))}, order ${h.members.length}, index ${h.index}. ${s.mode}`:caption().replace(/<[^>]*>/g,'');
  }
  function product(cell){
    document.querySelectorAll('.operand,.product').forEach(x=>x.classList.remove('operand','product'));
    const [x,y]=cell.dataset.cell.split(',').map(Number);
    document.querySelector(`[data-row="${x}"]`)?.classList.add('operand');
    document.querySelector(`[data-col="${y}"]`)?.classList.add('operand');
    cell.parentElement.classList.add('product');
    cell.closest('.sheet').querySelector('.caption-text').innerHTML=m(W(x)+(additive()?' + ':' · ')+W(y)+' = '+W(A.mul(x,y)));
  }
  function highlightBox(item){
    const members=item?.dataset.box ? item.dataset.box.split(',').map(Number) :
      item && H()? A.action(H()).sets[+item.dataset.coset]:null;
    document.querySelectorAll('.box-active,.box-muted').forEach(x=>x.classList.remove('box-active','box-muted'));
    if(!members)return;
    const partition=s.collapsed && H()?A.action(H()).sets:null;
    document.querySelectorAll('#workspace [data-v],#workspace [data-product],#workspace [data-coset]').forEach(el=>{
      const hit=el.hasAttribute('data-coset') ? partition?.[el.dataset.coset]?.some(x=>members.includes(x)) :
        members.includes(Number(el.dataset.v??el.dataset.product));
      el.classList.add(hit?'box-active':'box-muted');
    });
    document.querySelectorAll('[data-box]').forEach(el=>{
      if(A.same(members,el.dataset.box.split(',').map(Number)))el.classList.add('box-active');
    });
    if(item.hasAttribute('data-coset'))$('counts').innerHTML=setsText(members);
  }
  // Redraw just the quotient so the slider, keyboard focus and pointer
  // capture remain in place while edges follow the moved coset.
  let movingCoset=null;
  function redrawCosets(){
    const svg=$('left').querySelector('.coset-graph:not(.transition-layer)');
    if(!svg)return;
    const focus=svg.querySelector(':focus')?.dataset.coset;
    const selected=svg.querySelector('[aria-pressed=true]')?.dataset.coset;
    const template=document.createElement('template');
    template.innerHTML=D.collapsed(s,H());
    svg.replaceChildren(...template.content.firstElementChild.childNodes);
    if(focus!==undefined)svg.querySelector(`[data-coset="${focus}"]`).focus({preventScroll:true});
    if(selected!==undefined)svg.querySelector(`[data-coset="${selected}"]`).setAttribute('aria-pressed','true');
    highlightBox(markedBox());
  }
  // Each snapshot shares the untouched coordinate pairs. Null restores
  // the automatic layout, including its original curved edges.
  function rememberMove(before){
    if(before===s.cosetPoints)return;
    s.cosetMoves.push(before);
    findAction('undo').disabled=false;
  }
  function undoCosetMove(){
    if(!s.cosetMoves.length||movingCoset)return;
    s.cosetPoints=s.cosetMoves.pop();
    redrawCosets();
    findAction('undo').disabled=!s.cosetMoves.length;
    $('announce').textContent='Undid the last coset move.';
  }
  function moveCoset(svg,i,x,y){
    const box=svg.viewBox.baseVal,radius=+svg.querySelector('.quotient-node circle').getAttribute('r');
    const loop=svg.querySelector(`.action-edge[data-from="${i}"][data-to="${i}"]`);
    const r=loop?radius*2.2+4:radius+6;
    const clamp=(v,min,len)=>Math.max(min+r,Math.min(v,min+len-r));
    const points=s.cosetPoints||D.quotientPositions(H());
    const next=[clamp(x,box.x,box.width),clamp(y,box.y,box.height)];
    if(points[i].every((v,j)=>v===next[j]))return;
    s.cosetPoints=points.slice();
    s.cosetPoints[i]=next;
    redrawCosets();
  }
  const leftPanel=$('left');
  let turning=null;
  function orient(yaw,pitch){
    s.yaw=Math.round(((yaw+180)%360+360)%360-180);
    s.pitch=Math.max(-90,Math.min(90,Math.round(pitch)));
    $('yaw').value=s.yaw;$('pitch').value=s.pitch;
    leftPanel.querySelector('.cube-solid').outerHTML=D.cayley(s,H());
    if(s.classMember!==null)markMember(s.classMember);
  }
  leftPanel.addEventListener('pointerdown',e=>{
    if(!e.target.closest('.cube-solid')||!e.isPrimary||e.button!==0)return;
    turning={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:s.yaw??22,pitch:s.pitch??16};
  });
  leftPanel.addEventListener('pointermove',e=>{
    if(!turning||turning.id!==e.pointerId||!$('yaw'))return;
    const dx=e.clientX-turning.x,dy=e.clientY-turning.y;
    if(!turning.active&&Math.hypot(dx,dy)<4)return;
    if(!turning.active){leftPanel.setPointerCapture(e.pointerId);turning.active=true}
    orient(turning.yaw-dx*.5,turning.pitch+dy*.5);
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(type,e=>{
    if(turning?.id===e.pointerId)turning=null;
  });
  leftPanel.addEventListener('input',e=>{
    if(['yaw','pitch'].includes(e.target.id))orient(+$('yaw').value,+$('pitch').value);
    if(e.target.id==='coset-size'){s.cosetScale=+e.target.value/100;redrawCosets()}
  });
  leftPanel.addEventListener('keydown',e=>{
    const node=e.target.closest('[data-coset]'),delta={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
    if(!node||!delta)return;
    e.preventDefault();
    const p=node.transform.baseVal.getItem(0).matrix,step=e.shiftKey?20:5;
    const before=s.cosetPoints;
    moveCoset(node.ownerSVGElement,+node.dataset.coset,p.e+delta[0]*step,p.f+delta[1]*step);
    rememberMove(before);
  });
  leftPanel.addEventListener('pointerdown',e=>{
    const node=e.target.closest('[data-coset]');
    if(!node||!e.isPrimary||e.button!==0)return;
    const p=node.transform.baseVal.getItem(0).matrix;
    movingCoset={before:s.cosetPoints,i:+node.dataset.coset,svg:node.ownerSVGElement,id:e.pointerId,x:e.clientX,y:e.clientY,px:p.e,py:p.f};
  });
  leftPanel.addEventListener('pointermove',e=>{
    const drag=movingCoset;
    if(!drag||e.pointerId!==drag.id||!drag.svg.isConnected)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.started&&Math.hypot(dx,dy)<4)return;
    if(!drag.started){leftPanel.setPointerCapture(e.pointerId);drag.started=true}
    const scale=drag.svg.getScreenCTM().a;
    moveCoset(drag.svg,drag.i,drag.px+dx/scale,drag.py+dy/scale);
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(type,e=>{
    const drag=movingCoset;
    if(!drag||drag.id!==e.pointerId)return;
    movingCoset=null;
    if(!drag.started||!drag.svg.isConnected)return;
    const [x,y]=(s.cosetPoints||D.quotientPositions(H()))[drag.i];
    if(e.type==='pointercancel'||Math.hypot(x-drag.px,y-drag.py)<.01){
      s.cosetPoints=drag.before;
      redrawCosets();
    }else rememberMove(drag.before);
  });
  const markedBox=()=>document.querySelector('[data-box][aria-pressed=true],[data-coset][aria-pressed=true],[data-member][aria-pressed=true]')?.closest('[data-box],[data-coset]');
  // Keep the entire class lit on the graphs, with distinct marks on the lattice.
  function markMember(x){
    s.classMember=x;
    const {members,cyclic,central,normalizers}=classTargets(x);
    for(const b of $('classes').querySelectorAll('button[data-box],button[data-member]')){
      const v=Number(b.dataset.member??b.dataset.box.split(',')[0]);
      b.setAttribute('aria-pressed',members.includes(v));
    }
    const matches=(groups,id)=>groups.some(h=>s.diagram?h.conjugates.includes(id):h.id===id);
    for(const el of $('right').querySelectorAll('.subnode')){
      el.classList.toggle('class-cyclic',matches(cyclic,el.dataset.sub));
      el.classList.toggle('class-centralizer',matches(central,el.dataset.sub));
      el.classList.toggle('class-normalizer',matches(normalizers,el.dataset.sub));
    }
    $('counts').innerHTML=counts();
    highlightBox(markedBox());
    const scroller=$('right').querySelector('.lattice-zoom');
    // The class key can wrap and change the height available to the lattice.
    if(!scroller)alignScales();
    if(scroller&&cyclic.length){
      const node=scroller.querySelector('.class-cyclic');
      if(node){
        const a=node.getBoundingClientRect(),b=scroller.getBoundingClientRect();
        if(a.left<b.left||a.right>b.right)scroller.scrollLeft+=a.left+a.width/2-b.left-b.width/2;
      }
    }
  }
  document.addEventListener('click',e=>{
    const target=e.target.closest('[data-do],[data-v],[data-sub],[data-cell],[data-box],[data-coset]');
    if(!target) {
      if(e.target===dialog) dialog.close();
      return;
    }
    if(target.hasAttribute('data-cell')) return product(target);
    if(target.closest('#classes')&&target.hasAttribute('data-box')){
      const button=e.target.closest('[data-member]')||target.querySelector('[data-member]');
      const x=+button.dataset.member;
      if(H()){
        select(null);draw();
        if(!e.detail)$('classes').querySelector(`[data-member="${x}"]`).closest('button').focus({preventScroll:true});
      }
      markMember(classTargets(s.classMember).members.includes(x)?null:x);
      $('announce').textContent=$('counts').textContent;
      return;
    }
    if(target.matches('[data-box],[data-coset]')){
      const prev=markedBox();
      prev?.setAttribute('aria-pressed','false');
      if(prev!==target)target.setAttribute('aria-pressed','true');
      $('counts').innerHTML=counts();
      return highlightBox(markedBox());
    }
    const {do:id,v,sub}=target.dataset;
    handle(id || (sub?'node-'+sub:'vertex-'+v),e.detail===0,target.closest('section')?.id);
  });
  document.addEventListener('keydown',e=>{
    if(main.hidden)return;
    if(e.key==='Escape'){
      if(dialog.open || isOpen())return;
      if(!comparison.hidden)return compare(false);
      if(s.classMember!==null)return markMember(null);
      if(markedBox()){
        markedBox().setAttribute('aria-pressed','false');
        highlightBox(null);$('counts').innerHTML=counts();return;
      }
      const full=document.querySelector('.full');
      if(full) handle('expand-'+full.id,true);
      else if(H())handle('clear',true);
    }
    if((e.key==='Enter'||e.key===' ') && e.target.matches('g[role=button]')){
      e.preventDefault();
      e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));
    }
  });
  function emphasizeCovers(h){
    if(A.subgroups.length<19)return;
    const id=s.diagram&&h?h.rep:h?.id;
    for(const line of $('right').querySelectorAll('.cover')){
      line.classList.toggle('incident',!!h&&[line.dataset.top,line.dataset.bottom].includes(id));
    }
  }
  // Compute only the quotients the reader inspects. The same subgroup
  // objects survive notation changes, so cache the type before formatting.
  const quotientTypes=new WeakMap();
  function quotientHint(group,h,highlighted,format){
    if(!quotientTypes.has(h))quotientTypes.set(h,group.quotient(h).type);
    const type=format(quotientTypes.get(h));
    return (highlighted?'':'Normal · ')+m('G/N ≅ '+type);
  }
  function comparisonHover(e){
    const node=e.target.closest('[data-normal-id]');
    if(!node||e.relatedTarget instanceof Node&&node.contains(e.relatedTarget))return;
    const card=node.closest('[data-example]');
    const result=card.querySelector('.example-result');
    if(e.type==='pointerout'||e.type==='focusout'){
      if(result.dataset.summary!==undefined){
        result.innerHTML=result.dataset.summary;
        delete result.dataset.summary;
      }
      return;
    }
    const i=examples.findIndex(a=>a.key===card.dataset.example);
    const group=comparedGroups()[i],d=diagramsFor(group);
    const h=group.byId[node.dataset.normalId];
    result.dataset.summary??=result.innerHTML;
    result.innerHTML=quotientHint(group,h,compareNormal,type=>d.typeLabel(type,{notation:group.defaultNotation}));
  }
  function hover(e){
    if(comparison.contains(e.target))return comparisonHover(e);
    const item=e.target.closest('[data-v],.subnode,[data-cell],[data-box],[data-coset]');
    if(!item)return;
    if(item.matches('[data-box],[data-coset]'))return highlightBox(item);
    if(item.hasAttribute('data-cell')) return product(item);
    const {sub,v}=item.dataset, h=sub?A.byId[sub]:A.generated([+v]);
    if(sub){
      emphasizeCovers(h);
      if(s.collapsed && A.contains(h.members,H().members)){
        const of=A.action(H()).of;
        h.members.forEach(x=>document.querySelector('[data-coset="'+of[x]+'"]')?.classList.add('preview'));
      }
      document.querySelectorAll('[data-v],[data-product]').forEach(el=>{
        if(h.members.includes(Number(el.dataset.v??el.dataset.product)))el.classList.add('preview');
      });
      const info=h.normal?quotientHint(A,h,s.normal,T)+' · ':'';
      $('counts').innerHTML=info+(h===A.center?'Center '+m('Z(G)')+' = ':'')+m(N(h))+' = '+setsText(h.members);
    }else{
      const node=document.querySelector(`[data-sub="${h.id}"]`) || h.conjugates.map(id=>document.querySelector(`[data-sub="${id}"]`)).find(Boolean);
      node?.classList.add('preview');
      document.querySelectorAll(`[data-v="${v}"]`).forEach(el=>el.classList.add('preview'));
      if(s.collapsed)document.querySelector(`[data-coset="${A.action(H()).of[+v]}"]`)?.classList.add('preview');
      item.closest('.sheet').querySelector('.caption-text').innerHTML=`<span>${m(W(+v))} · ${A.custom||A.dic?'':D.actions[v]+' · '}Order ${A.order(+v)}  ${m('C_G('+W(+v)+') = '+N(A.centralizers[v]))}</span>`;
    }
  }
  function unhover(e) {
    if(comparison.contains(e.target))return comparisonHover(e);
    const item=e.target.closest('[data-v],.subnode,[data-cell],[data-box],[data-coset]');
    if(!item || (e.relatedTarget instanceof Node && item.contains(e.relatedTarget)))return;
    document.querySelectorAll('.preview,.operand,.product').forEach(x=>x.classList.remove('preview','operand','product'));
    emphasizeCovers(H());
    // Focus can leave a class button between pointerdown and click.
    // Keep the caption's live action in place when it is already visible.
    if(item.matches('[data-v],[data-cell]')){
      const panel=item.closest('.sheet'),foot=panel?.querySelector('.caption-text');
      if(foot&&!foot.querySelector('button'))foot.innerHTML=caption(panel.dataset.view);
    }
    $('counts').innerHTML=counts();
    highlightBox(markedBox());
  }
  const main=document.querySelector('main');
  main.addEventListener('pointerover',hover);
  main.addEventListener('pointerout',unhover);
  main.addEventListener('focusin',hover);
  main.addEventListener('focusout',unhover);
  function trackSelection(v){
      const tracker=document.querySelector('script[data-goatcounter]');
      if(tracker){
        const selected=v;
        const count=()=>window.goatcounter?.count?.({
          event:true,
          path:'small-groups/select/'+selected,
          title:'Small group selection · '+selected
        });
        if(window.goatcounter?.count)count();
        else tracker.addEventListener('load',count,{once:true});
      }
  }

  const directory=$('directory');
  const latticeLayoutName=id=>id==='columns'?'Aligned columns':'Staircase';
  const catalog=createVisualCatalog({directory,entries,groupFor,layoutsFor,latticeLayoutName,linkTo,icon});
  let orderMode=false;
  function groupDirectory(){
    const groups=new Map();
    const families=['Cyclic','Abelian','Dihedral groups','Dicyclic groups','Other named groups','Other direct products','Other semidirect products'];
    for(const entry of [...entries].sort((a,b)=>a.size-b.size)){
      const category=orderMode?entry.size:entry.family;
      if(!groups.has(category))groups.set(category,[]);
      groups.get(category).push(entry);
    }
    $('group-list').innerHTML=(orderMode?[...groups.keys()]:families).map(category=>{
      const title=orderMode?'Order '+category:category==='Cyclic'?'Cyclic groups':category==='Abelian'?'Other abelian groups':category;
      const links=groups.get(category).map(e=>`<a href="${linkTo(e.key)}" data-example="${e.key}" title="${e.title} · Order ${e.size}">${m(displayType(e))}${e.key==='S4xC2'?' · <span class="math">Aut(cube)</span>':e.key==='SL23'?' · Binary tetrahedral':e.key==='2O'?' · Binary octahedral':e.key==='2I'?' · Binary icosahedral':''}${orderMode||category==='Cyclic'?'':'<small><span class="sr-only">Order </span>'+e.size+'</small>'}</a>`).join('');
      return `<div class="directory-row"><h3>${title}</h3><div>${links}</div></div>`;
    }).join('');
    for(const button of directory.querySelectorAll('[data-sort]'))button.setAttribute('aria-pressed',(button.dataset.sort==='order')===orderMode);
  }
  function home(){
    document.title='Small group explorer · Visual Algebra';
    $('tools').replaceChildren();
    const starters=[
      ['D6','Symmetries of a hexagon','This group splits as a semidirect product in three ways and as a direct product in one way.'],
      ['Q8','The quaternion group','Every subgroup is normal. Q₈ cannot be written as a nontrivial semidirect product.'],
      ['A4','The alternating group','The even permutations of four elements. Its Cayley graphs include the edge graphs of the truncated tetrahedron, cuboctahedron, and icosahedron.'],
      ['DQ8','The diquaternion group','Adjoin a reflection f from D₄ to the quaternion group Q₈. In quantum physics, this group is also known as the Pauli group.'],
      ['C7rtC3','A Frobenius group','With 21 elements, this is the smallest nonabelian group of odd order.'],
      ['SL23','Binary tetrahedral group','Along with S₄, it is one of the two smallest solvable groups of derived length three. Its elements can be represented by 24 unit quaternions.'],
      ['S4xC2','The symmetries of the cube','Open Layout and rotate the 3D truncated cuboctahedron. Which mirrors trace a hexagon?']
    ];
    const featured=[
      ['order8','Which two groups are nonabelian? Compare their cycle graphs.'],
      ['order12','Compare the subgroup lattices and highlight normal subgroups.'],
      ['order16','Which of these groups contain an element of order eight?'],
      ['compare24','How do the red triangles distinguish the two groups?'],
      ['compare20','Four actions give just three groups up to isomorphism. Which two give the same group?'],
      ['compare16','Includes a dihedral, a semidihedral, an abelian, and a semiabelian group.'],
      ['order48','How can three different groups give S₄ when you collapse their centers?'],
      ['order120','Find A₅ as a subgroup or quotient in three groups of order 120.'],
      ['polyhedra','Rotate polyhedral Cayley graphs and compare their generators.'],
      ['order27','Compare element orders in the five groups, including the Heisenberg group.']
    ];
    const row=(key,title,desc,preview='')=>`<a class="starter" href="${linkTo(key)}" ${preview?'data-example="'+key+'"':''}>${preview}<span>${title}<small>${desc}</small></span>${icon('arrow')}</a>`;
    const samples=starters.map(([key,title,desc])=>{
      const a=groupFor(key);
      const svg=diagramsFor(a).cayley({gens:a.graphGens||a.gens,mode:'elements',layout:'auto',notation:a.defaultNotation,bare:true,radius:key==='D6'?19:undefined,previewHeadSize:29})
        .replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ').replace('><g','><style>.halo{display:none}.disc{stroke:#183338;stroke-width:5;fill:white}.link path[stroke]{stroke-width:8}</style><g');
      return row(key,m(a.type)+' · '+title,desc,`<img alt="" width="62" height="62" src="data:image/svg+xml,${encodeURIComponent(svg)}">`);
    }).join('');
    directory.innerHTML=`${catalog.home()}<div class="starters">
      <section><h2>Start with an example</h2>${samples}</section>
      <section class="family-links"><h2>Families</h2>${Object.entries(families).map(([id,c])=>row(id,c.title,c.summary)).join('')}</section>
      <section class="compare-links"><h2>Compare groups</h2>${featured.map(([id,desc])=>row(id,mTitle(comparisons[id].title),desc)).join('')}
      <details><summary>More comparisons</summary>${Object.entries(comparisons).filter(([id])=>!families[id]&&!featured.some(([key])=>id===key)).map(([id,c])=>`<a href="${linkTo(id)}">${mTitle(c.title)}</a>`).join('')}</details></section>
    </div>
    <section><div class="directory-head"><h2>Choose a group</h2><div class="browse-picker" role="group" aria-label="Browse groups">
      <button data-sort="family" class="view-option">By family</button><button data-sort="order" class="view-option">By order</button></div></div>
      <p>Explore Cayley graphs, cycle graphs, and subgroup lattices for ${entries.length} groups, including every group of order at most 31.</p>
      <div id="group-list"></div></section>`;
    groupDirectory();
  }
  let starter;
  directory.addEventListener('click',e=>{
    const linkRow=e.target.closest('a.starter');
    if(linkRow&&!linkRow.closest('.family-links')&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){
      const text=linkRow.querySelector('span').cloneNode(true);
      const desc=text.querySelector('small');
      desc.remove();
      starter={hash:linkRow.hash,title:text.innerHTML,desc:desc.textContent};
    }
    const button=e.target.closest('[data-sort]');
    if(button){orderMode=button.dataset.sort==='order';groupDirectory()}
    const link=e.target.closest('[data-example]');
    if(link)trackSelection(entries.find(e=>e.key===link.dataset.example)?.action||link.dataset.example);
  });

  function route(){
    const [fragment,query]=location.hash.slice(1).split('?');
    const popped=fragment.match(/^(graph|cycle|diagram|lattice)-/)?.[1];
    const [page,reading]=fragment.slice(popped?popped.length+1:0).split('/');
    side=reading==='rtl'?'left':'right';
    closePop();
    if(dialog.open)dialog.close();
    scaleObserver.disconnect();
    latticeObserver?.disconnect();
    document.body.classList.remove('expanded','triple','detached');
    document.querySelector('.full')?.classList.remove('full');
    comparisonId=null;
    comparison.hidden=true;
    comparison.replaceChildren();
    showExample();
    if(starter?.hash===location.hash)history.replaceState({starter},'');
    starter=null;
    const picked=history.state?.starter;
    catalog.stop();
    const catalogView=catalog.view(page);
    const atHome=!page||page==='home';
    main.hidden=atHome||!!catalogView;
    directory.hidden=!main.hidden;
    $('home-link').hidden=atHome;
    document.querySelector('.app-home').href=$('home-link').href=linkTo('home');
    window.scrollTo(0,0);
    if(main.hidden){
      document.body.classList.remove('catalogue','large-table','permutations');
      delete document.body.dataset.group;
      delete document.body.dataset.n;
      $('tools').replaceChildren();
      if(catalogView)return catalog.show(catalogView,new URLSearchParams(query));
      return home();
    }
    directory.replaceChildren();
    const comparing=Object.hasOwn(comparisons,page);
    useGroup(comparing?comparisons[page].keys?.[0]||'C20':entries.some(e=>e.key===page)?page:4);
    s=fresh();
    if(comparing)compare(page,true,new URLSearchParams(query).get('tab'));
    if(!comparing&&picked?.hash===location.hash){
      helpClosed=true;
      showExample(picked.title,picked.desc);
    }
    if(comparing)return;
    $('intro').hidden=$('workspace').hidden=false;
    if(popped)openPanel(popped,query);
    else if(query){
      const params=new URLSearchParams(query),view=params.get('view');
      if(['graph','cycle','lattice','diagram'].includes(view))openPanel(view,query,false);
    }
    groupBar();draw();
  }
  window.addEventListener('hashchange',route);
  route();
})();
