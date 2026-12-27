// Compare the sites of corresponding elements, ignoring margins and
// changes in aspect ratio. A different generator or ring order matters.
function distinctLayouts(d,state,items){
  const kept=[];
  for(const item of items){
    const [layout,,gens=state.gens]=item;
    const {pts}=d.layout({...state,layout,gens});
    const axes=[0,1].map(axis=>{
      const coords=pts.map(p=>p[axis]),lo=Math.min(...coords),span=Math.max(...coords)-lo;
      return coords.map(x=>span?(x-lo)/span:.5);
    });
    const sites=axes.flat();
    const same=kept.find(k=>k.steps===gens.join()&&sites.every((x,i)=>Math.abs(x-k.sites[i])<.055));
    if(!same)kept.push({steps:gens.join(),sites,item});
    else if(layout===state.layout||layout==='alignA'&&same.item[0]==='rows')same.item=item;
  }
  return kept.map(k=>k.item);
}

// The catalog shares the explorer's models and SVG renderers. Each group
// keeps its own display state, independent of the active explorer panels.
function createVisualCatalog({directory,entries,groupFor,layoutsFor,latticeLayoutName,linkTo,icon}){
  const {math:m,plain}=Diagrams;
  const views={
    graph:'Cayley graphs',cycle:'Cycle graphs',lattice:'Subgroup lattices',
    diagram:'Subgroup diagrams',direct:'Direct products',semidirect:'Semidirect products'
  };
  const product=v=>v==='direct'||v==='semidirect';
  const view=page=>Object.keys(views).find(v=>page==='catalog-'+v);
  const cache=new Map();
  function model(key){
    const id=linkTo(key);
    if(!cache.has(id)){
      const a=groupFor(key),d=diagramsFor(a);
      const state={mode:'elements',gens:a.key==='DQ16'?a.alternate:a.graphGens||a.gens,layout:'auto',
        notation:a.defaultNotation,thumbnail:true};
      cache.set(id,{a,d,state});
    }
    return cache.get(id);
  }
  const url=(v,query='')=>linkTo('catalog-'+v)+(String(query)?'?'+query:'');
  // Family galleries list a group once even when the catalog has
  // several rows for its inequivalent decompositions.
  function productGroups(kind){
    return [...entries].sort((a,b)=>a.size-b.size||(a.gap||0)-(b.gap||0))
      .map(e=>model(e.key).a)
      .filter(a=>a.complements.some(([,k])=>k.normal===(kind==='direct')));
  }
  function compareLink(a){
    const rows=a.decompositions();
    if(rows.length<2)return '';
    const semi=rows.some(([,k])=>!k.normal);
    const both=semi&&rows.some(([,k])=>k.normal);
    return `<a class="compare-decompositions" href="${url(semi?'semidirect':'direct','group='+a.key+(both?'&include=1':''))}">Compare decompositions</a>`;
  }
  const badge=v=>product(v)?`<span class="vc-sign" aria-hidden="true">${v==='direct'?'×':'⋊'}</span>`:icon(v,19);
  const home=()=>`<section class="vc-start"><h2>Visual Catalog</h2>
    <div>${Object.keys(views).map(v=>`<a href="${url(v)}">${badge(v)}${views[v]}</a>`).join('')}</div></section>`;
  let observer,run=0,events;
  function stop(){
    ++run;
    observer?.disconnect();
    events?.abort();
    directory.classList.remove('vc');
  }
  // Remember the exact diagram for a round trip through the explorer.
  // Keep the return target local even when opening a pasted URL.
  function backLink(){
    const from=new URLSearchParams(location.hash.split('?')[1]).get('from');
    if(!from||!view(from.split(/[/?]/)[0]))return '';
    const [page,query]=from.split('?');
    const target=url(view(page.split('/')[0]),new URLSearchParams(query));
    return `<a class="vc-back" href="${target}">← Visual Catalog</a>`;
  }
  const groupType=t=>/[×⋊]/.test(t)?'('+t+')':t;
  const factorTitle=([n,k])=>`<span class="kernel">${m(groupType(n.type))}</span>
    ${m(k.normal?'×':'⋊')} <span class="complement">${m(groupType(k.type))}</span>`;
  function variants({a,d,state}){
    const choices=layoutsFor(a,d,state);
    for(const {gens,orders} of Catalogue.bases(a).slice(1)){
      choices.push(['factor','Cyclic factors · '+m(orders.map(n=>'C_'+n).join(' × ')),gens]);
    }
    return distinctLayouts(d,state,choices).map(([layout,label,gens])=>({
      ...state,layout,label,gens:gens||state.gens,notation:layout==='spokes'?'exam':state.notation
    }));
  }
  function show(v,p){
    const ticket=run;
    const products=product(v),semi=v==='semidirect';
    const filtered=products&&entries.find(e=>e.key===p.get('group'));
    const canAlternate=v==='graph'||v==='lattice'||v==='diagram';
    const family=p.get('sort')==='family',hide=p.has('hide'),alternate=canAlternate&&p.has('alt');
    const sizes=['Small','Medium','Large'];
    const size=sizes.includes(p.get('size'))?p.get('size'):'Medium';
    const include=semi&&p.has('include');
    const groups=filtered?[filtered]:[...entries];
    const families=[...new Set(entries.map(e=>e.family))].sort();
    groups.sort((a,b)=>(family?families.indexOf(a.family)-families.indexOf(b.family):0)||
      a.size-b.size||(a.gap||0)-(b.gap||0));
    const check=(name,text,on)=>`<label><input type="checkbox" name="${name}" ${on?'checked':''}>${text}</label>`;
    const orderSelect=`<label>Sort by <select name="sort"><option value="order">Order</option><option value="family" ${family?'selected':''}>Family</option></select></label>`;
    const scale=`<label>Size <select name="size">${sizes.map(s=>`<option ${s===size?'selected':''}>${s}</option>`).join('')}</select></label>`;
    const arrows=`<label>Arrowheads <select name="arrowheads"><option value="tip">At tip</option><option value="midpoint" ${Diagrams.atTip?'':'selected'}>Midpoint</option></select></label>
      <label>Arrowhead size <select name="headsize">${Object.keys(Diagrams.headSizes).map(size=>`<option ${Diagrams.headSize===size?'selected':''}>${size}</option>`).join('')}</select></label>`;
    const options=`${v==='graph'||products?arrows:''}${!filtered?orderSelect:''}${!products?scale:''}${check('hide','Hide labels',hide)}
      ${canAlternate?check('alt','Show alternate layouts',alternate):''}
      ${semi?check('include','Include direct products',include):''}`;
    document.title=views[v]+' · Visual Catalog · Small group explorer';
    directory.classList.add('vc');
    directory.innerHTML=`<div class="vc-title"><h2>Visual Catalog${filtered?' · '+m(filtered.type):''}</h2>
      ${filtered?`<div><a href="${linkTo(filtered.key)}">← Back to ${m(filtered.type)}</a><a href="${url(v,include?'include=1':'')}">All groups ${icon('arrow')}</a></div>`:''}
      <span role="status">Preparing diagrams…</span></div>
      <div class="vc-bar">
        <nav aria-label="Catalog views">${Object.keys(views).map(id=>`<a href="${url(id)}" data-view="${id}" ${v===id?'aria-current="page"':''}>${badge(id)}${views[id]}</a>`).join('')}</nav>
        <div class="vc-controls">${options}${filtered?'':'<select name="jump" aria-label="Jump to group"><option value="">Jump to group…</option></select>'}</div>
      </div>
      ${products?`<p class="vc-note">One representative per decomposition up to automorphism.
        <strong class="kernel">Blue</strong> traces the first factor.
        <strong class="complement">Red</strong> traces the second factor and the isomorphic quotient above the first.
        ${!semi||include?'In direct products, the first factor also appears in blue above the second.':''}
        Dashes enclose the two factors’ conjugacy classes.</p>`:''}
      <div class="vc-list ${products?'vc-products':'vc-grid'}" data-size="${size}"></div>
      <dialog class="vc-detail" aria-label="Enlarged diagram"></dialog>`;
    const find=sel=>directory.querySelector(sel);
    const list=find('.vc-list'),bar=find('.vc-bar'),jump=find('[name=jump]'),detail=find('dialog');
    const top=()=>getComputedStyle(bar).position==='sticky'?bar.getBoundingClientRect().height+12:12;
    function atTop(){
      if(scrollY<50)return null;
      if(highlighted&&Math.abs(highlighted.getBoundingClientRect().top-top())<5)return highlighted;
      return [...list.children].find(el=>el.getBoundingClientRect().bottom>top()+20);
    }
    let highlighted;
    function reveal(id){
      const item=[...list.children].find(el=>el.id===id||el.dataset.key===id);
      if(item){
        highlighted=item;
        window.scrollBy(0,item.getBoundingClientRect().top-top());
      }
    }
    function change(params,to=v){
      if(to!==v){
        if(!product(to)||!products||filtered&&!model(filtered.key).a.decompositions().some(([,k])=>k.normal===(to==='direct')))params.delete('group');
        if(to==='semidirect'&&!semi)params.delete('include');
      }
      params.delete('at');
      const anchor=atTop();
      if(anchor)params.set('at',to===v?anchor.id:anchor.dataset.key);
      history.replaceState(null,'',url(to,params));
      const focus=document.activeElement;
      const name=focus?.name;
      stop();
      window.scrollTo(0,0);
      show(to,params);
      if(name)find('[name="'+name+'"]')?.focus({preventScroll:true});
      else find('[aria-current]')?.focus({preventScroll:true});
    }
    events=new AbortController();
    const listen=(node,event,fn)=>node.addEventListener(event,fn,{signal:events.signal});
    listen(bar,'change',e=>{
      const input=e.target;
      if(input===jump){reveal(input.value);input.value='';return}
      const params=new URLSearchParams(p);
      if(input.name==='arrowheads')Diagrams.setArrowheads(input.value);
      else if(input.name==='headsize')Diagrams.setHeadSize(input.value);
      else if(input.type==='checkbox'&&!input.checked)params.delete(input.name);
      else params.set(input.name,input.type==='checkbox'?'1':input.value);
      change(params);
    });
    listen(bar,'click',e=>{
      const link=e.target.closest('[data-view]');
      if(!link||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      e.preventDefault();
      change(new URLSearchParams(p),link.dataset.view);
    });
    listen(list,'click',e=>{
      const link=e.target.closest('a');
      if(link&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){
        const params=new URLSearchParams(p);
        params.set('at',link.closest('.vc-card').id);
        history.replaceState(null,'',url(v,params));
      }
      const button=e.target.closest('button');
      if(!button)return;
      const row=button.closest('article');
      const item=items.get(row),i=Number(button.dataset.panel);
      detail.innerHTML=`<div><h3>${m(item.a.type)} ≅ ${factorTitle(item.pair)}</h3>
        <button class="vc-zoom" aria-pressed="false">Zoom in</button><button aria-label="Close enlarged diagram">${icon('close',22)}</button></div>
        <div class="vc-window"><div class="vc-art ${i===2&&item.a.subgroups.length>60?'larger':''}" inert>${render(item,i)}</div></div>
        <div>${button.getAttribute('aria-label')}${row.querySelector('a').outerHTML}</div>`;
      const zoom=detail.querySelector('.vc-zoom');
      zoom.onclick=()=>{
        const panel=detail.querySelector('.vc-window');
        const enlarged=panel.classList.toggle('magnify');
        zoom.setAttribute('aria-pressed',enlarged);
        zoom.textContent=enlarged?'Fit diagram':'Zoom in';
        panel.scrollLeft=(panel.scrollWidth-panel.clientWidth)/2;
        panel.scrollTop=(panel.scrollHeight-panel.clientHeight)/2;
      };
      detail.querySelector('[aria-label="Close enlarged diagram"]').onclick=()=>detail.close();
      detail.showModal();
    });
    listen(detail,'click',e=>{if(e.target===detail)detail.close()});
    const items=new Map();
    const labels=['Cayley graph','Product layout','Subgroup lattice'];
    function render(item,index){
      const {a,d,state,pair}=item;
      const s={...state,types:['S5','A5xC2','2I','A5','GL23','Q8rtC9','C7rtC6'].includes(a.key),bare:hide,dots:hide,diagram:v==='diagram',index:!hide,order:!hide};
      if(pair){
        s.factors=pair;
        s.gens=pair.flatMap(h=>h.gens);
        if(index===2)return d.lattice({...s,types:true});
        if(index===1)s.layout='product';
        return d.cayley(s);
      }
      return v==='graph'?d.cayley(s):v==='cycle'?d.cycle(s):d.lattice(s);
    }
    observer=new IntersectionObserver(changes=>{
      if(ticket!==run)return;
      for(const {target,isIntersecting} of changes){
        if(!isIntersecting)continue;
        observer.unobserve(target);
        const entry=items.get(target);
        const item=entry.key?model(entry.key):entry;
        target.querySelectorAll('.vc-art').forEach((slot,i)=>slot.innerHTML=render(item,i));
      }
    },{rootMargin:'550px 0px'});
    function add(e,item,id){
      const {state,pair}=item;
      const card=document.createElement(pair?'article':'a');
      card.dataset.key=e.key;
      card.id=id;
      const params=new URLSearchParams({view:pair?'graph':v});
      const source=new URLSearchParams(p);
      source.set('at',id);
      params.set('from',url(v,source).slice(1));
      if(pair){
        params.set('normalFactor',pair[0].id);
        params.set('complement',pair[1].id);
      }else if(state.latticeLayout){
        params.set('latticeLayout',state.latticeLayout);
      }else if(state.layout!=='auto'){
        params.set('layout',state.layout);
        params.set('gens',state.gens.join(','));
        params.set('labels',state.notation);
      }
      const href=linkTo(e.key)+'?'+params;
      const order=`<small>Order ${e.size}</small>`;
      card.className='vc-card';
      if(pair){
        card.dataset.kind=pair[1].normal?'direct':'semidirect';
        card.innerHTML=`<div class="vc-row-head">
          <h3>${m(item.a.type)} ≅ ${factorTitle(pair)}</h3>${order}
          <div class="vc-generators">${pair.map((h,i)=>`<span class="${i?'complement':'kernel'}">${m(item.d.name(h,state))}</span>`).join('')}</div>
          <a href="${href}">Explore factors ${icon('arrow',16)}</a></div>
          <div class="vc-panels">${labels.map((title,i)=>`<button type="button" data-panel="${i}" aria-label="${title}">
            <span class="vc-art" inert></span><span>${title} ${icon('expand',14)}</span></button>`).join('')}</div>`;
      }else{
        card.href=href;
        card.innerHTML=`<div class="vc-card-head">${m(e.type)}${order}</div>
          <div class="vc-art" inert></div>${state.label?`<div class="vc-layout">${state.label}</div>`:family?`<div class="vc-layout">${e.family}</div>`:''}`;
      }
      items.set(card,item);
      list.append(card);
      observer.observe(card);
    }
    // Yield between groups on a cold load. Only the SVGs near the
    // viewport are mounted, including on a direct link to a late group.
    async function build(){
      let count=0,then=performance.now();
      for(const e of groups){
        if(ticket!==run)return;
        // Ordinary views only need the group name to reserve a card.
        // Construct expensive subgroup models when that card approaches.
        const layouts=alternate&&v!=='graph'?groupGeometry.latticeLayouts(e.key):[];
        const item=products||layouts.length||alternate&&v==='graph'?model(e.key):{key:e.key,state:{layout:'auto'}};
        if(products){
          const pairs=item.d.productPairs().filter(([,k])=>semi?!k.normal||include:k.normal);
          if(!pairs.length)continue;
          for(const pair of pairs){
            add(e,{...item,pair},e.key+'-'+pair.map(h=>h.id).join('-'));
          }
        }else{
          const states=layouts.length?layouts.map(latticeLayout=>({
            ...item.state,latticeLayout,label:latticeLayoutName(latticeLayout)
          })):alternate&&v==='graph'?variants(item):[item.state];
          states.forEach((state,i)=>add(e,{...item,state},e.key+(i?'-'+i:'')));
        }
        count++;
        if(jump)jump.add(new Option(plain(e.type)+' · Order '+e.size,e.key));
        if(performance.now()-then>28){
          await new Promise(resolve=>setTimeout(resolve,0));
          then=performance.now();
        }
      }
      if(ticket!==run)return;
      if(!count)list.innerHTML='<p>No matching decompositions. Choose another product view or browse all groups.</p>';
      find('[role=status]').textContent=count+(count===1?' group':' groups')+
        (products?' · '+items.size+(items.size===1?' decomposition':' decompositions'):alternate?' · '+items.size+' layouts':'');
      if(p.has('at')){
        const id=p.get('at');
        reveal([...list.children].some(el=>el.id===id)?id:id.split('-')[0]);
      }
    }
    build();
  }
  return {show,stop,view,home,compareLink,backLink,productGroups};
}
