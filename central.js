// Shared by Small Groups and the Isomorphism Theorems snapshot.
const CentralQuotients=(()=>{
  const chains=[
    ['C_3 ⋊ C_32','C3rtC32','C3rtC16','C3rtC8','Dic6','D3'],
    ['C_5 ⋊ C_16','C5rtC16','C5rtC8','AGL15'],
    ['C_7 ⋊ C_9','C7rtC9','C7rtC3'],
    ['Q_8 ⋊ C_27','Q8rtC27','Q8rtC9','SL23','A4']
  ];
  // Identify G/N with the named target by extending generator images.
  // This also works across changes of presentation such as Dic₆ → D₃.
  function projection(G,H){
    const N=G.subgroups.find(k=>k.index===H.size&&G.contains(G.center.members,k.members));
    if(!N)throw Error('Missing central subgroup in '+G.key);
    const q=G.quotient(N);
    if(q.type!==H.type)throw Error('Unexpected quotient '+q.type+' for '+G.key);
    const choices=G.gens.map(g=>{
      const n=G.order(g)/G.generated([g]).members.filter(x=>N.members.includes(x)).length;
      return H.elements.filter(x=>H.order(x)===n);
    });
    for(const a of choices[0])for(const b of choices[1]){
      const images=[a,b],map=[0],queue=[0];
      let ok=true;
      for(const x of queue){
        for(const [i,g] of G.gens.entries()){
          const y=G.mul(x,g),v=H.mul(map[x],images[i]);
          if(map[y]===undefined){map[y]=v;queue.push(y)}
          else if(map[y]!==v){ok=false;break}
        }
        if(!ok)break;
      }
      if(ok&&new Set(map).size===H.size&&N.members.every(x=>map[x]===0))return {N,map};
    }
    throw Error('No projection from '+G.key+' to '+H.key);
  }
  function render(host,get,link,back){
    const diagrams=typeof SmallGroups==='undefined'?Diagrams:SmallGroups.Diagrams;
    const m=diagrams.math;
    let family=0,step=0,types=true;
    const cache=new Map();
    const group=k=>{if(!cache.has(k))cache.set(k,get(k));return cache.get(k)};
    function draw(){
      const keys=chains[family].slice(1),groups=keys.map(group);
      const G=groups[step],H=groups[step+1],{N,map}=projection(G,H);
      const panels=[G,H].map((A,i)=>{
        const d=diagrams.forGroup(A),s={types,index:true,order:true,mode:i?'elements':'quotient',notation:A.defaultNotation,gens:A.gens};
        const svg=d.lattice(s,i?null:N).replaceAll('data-sub=','data-match=');
        return {name:k=>m(d.name(k,{...s,types:false})),html:`<article>
          <h3>${m(A.type)} <small>Order ${A.size}</small></h3>
          ${svg}<a href="${link(A.key,i?null:N)}">${i?'Explore quotient':'Explore group'} →</a></article>`};
      });
      host.innerHTML=`<section class="central-view">
        ${back}<h2>Successive central quotients</h2>
        <p>At each step we divide by a subgroup ${m('N')} of the center. The highlighted part of the first lattice consists of the subgroups containing ${m('N')}. Select a highlighted subgroup or any subgroup of the quotient to see its partner.</p>
        <div class="central-tabs" aria-label="Starting group">${chains.map(([title],j)=>`<button data-family-index="${j}" aria-pressed="${family===j}">${m(title)}</button>`).join('')}</div>
        <div class="central-path">${groups.map((g,j)=>(j?`<button data-step-index="${j-1}" aria-label="Step ${j}, divide by order ${groups[j-1].size/g.size}" aria-pressed="${j===step+1}">÷ ${groups[j-1].size/g.size} ↠</button>`:'')+m(g.type)).join('')}</div>
        <div class="central-actions"><button data-step-index="${step-1}" ${step?'':'disabled'}>← Previous</button>
        <span>Step ${step+1} of ${groups.length-1} · ${m('N')} = ${panels[0].name(N)} ≅ ${m(N.type)}</span>
        <button data-step-index="${step+1}" ${step+2===groups.length?'disabled':''}>Next →</button>
        <label><input type="checkbox" ${types?'checked':''}> Show types</label></div>
        <div class="central-status" aria-live="polite"></div>
        <div class="central-pair">${panels.map(p=>p.html).join('')}</div>
        </section>`;
      const root=host.querySelector('.central-view'),status=root.querySelector('.central-status');
      const pairs=new Map(),reverse=new Map();
      for(const k of G.subgroups)if(G.contains(k.members,N.members)){
        const image=H.generated(k.gens.map(x=>map[x]));
        pairs.set(k,image);reverse.set(image,k);
      }
      function highlight(k){
        const v=pairs.get(k);
        root.querySelectorAll('[data-match]').forEach(el=>{
          const hit=el.dataset.match===(el.closest('article').previousElementSibling?v:k).id;
          el.classList.toggle('matched',hit);
          el.setAttribute('aria-pressed',hit);
        });
        status.innerHTML=panels[0].name(k)+' ↦ '+panels[1].name(v)+' &nbsp; · &nbsp; Orders '+k.members.length+' → '+v.members.length+' &nbsp; · &nbsp; Index '+k.index+' in both groups';
      }
      for(const el of root.querySelectorAll('[data-match]')){
        const k=el.closest('article').previousElementSibling?reverse.get(H.byId[el.dataset.match]):G.byId[el.dataset.match];
        if(!pairs.has(k)){el.removeAttribute('tabindex');el.removeAttribute('role');continue}
        el.onpointerenter=el.onfocus=el.onclick=()=>highlight(k);
        el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();highlight(k)}};
      }
      highlight(N);
      root.querySelectorAll('[data-family-index]').forEach(b=>b.onclick=()=>{family=+b.dataset.familyIndex;step=0;draw()});
      root.querySelectorAll('[data-step-index]').forEach(b=>b.onclick=()=>{step=+b.dataset.stepIndex;draw()});
      root.querySelector('input').onchange=()=>{types=!types;draw()};
    }
    draw();
  }
  return {chains,projection,render};
})();
if(typeof module!=='undefined')module.exports=CentralQuotients;
