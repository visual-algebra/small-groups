const {chromium}=require('playwright');
const C=require('../groups'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const errors=[];
  const p=await browser.newPage({viewport:{width:1320,height:850},reducedMotion:'reduce'});
  const click=id=>p.locator('[data-do="'+id+'"]:visible').first().click();
  const panel=async(i,view)=>{await click('menu-panel'+i);await click('panel-'+i+'-'+view)};
  const count=sel=>p.locator(sel).count();
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(5000);
  const url=process.argv[2]||pathToFileURL('index.html').href;
  await p.goto(url+'#D4');
  await click('menu-group');
  assert.equal(await count('#popup [data-do^="group-"]'),107);
  assert.equal(await count('#popup [data-do^="preset-"]'),0);
  assert.deepEqual(await p.locator('#popup .cyclic-grid button').evaluateAll(xs=>xs.map(x=>x.dataset.do)),
    Array.from({length:32},(_,i)=>'group-C'+(i+1)));
  await click('compare16');
  assert.equal(new URL(p.url()).hash,'#compare16');
  await p.reload();
  assert.equal(await count('#comparison .vertex'),64);
  await click('trace-8');
  const destinations=()=>p.locator('#comparison .destination').evaluateAll(xs=>xs.map(x=>x.dataset.do));
  assert.deepEqual(await destinations(),['trace-9','trace-15','trace-11','trace-13']);
  assert.equal(await count('[data-do=abstract]'),0);
  assert.match(await p.locator('.comparison-intro h2').textContent(),/Four semidirect products/);
  await click('multiplier-8');
  assert.deepEqual(await destinations(),Array(4).fill('trace-0'));
  await click('untrace');
  assert.equal(await count('#comparison .follow'),0);
  await responsive('compare16','four graphs');
  await click('group-SD8');
  assert.equal(new URL(p.url()).hash,'#SD8');
  assert.equal(await count('.vertex'),16);
  await click('compare16');await click('back');
  assert.equal(new URL(p.url()).hash,'#SD8');
  async function responsive(key,view){
    for(const width of [1200,1040,901,820,520,390,320]){
      await p.setViewportSize({width,height:810});
      const issues=await p.evaluate(()=>{
        const list=[];
        if(document.documentElement.scrollWidth>innerWidth+1)list.push('page');
        for(const el of document.querySelectorAll('.tabs,.options,.identity,.caption,.sub-info,.header,#classes,.compare-grid,.class-blocks,.dialog-body')){
          if(el.scrollWidth>el.clientWidth+3)list.push(el.className+' '+(el.scrollWidth-el.clientWidth));
        }
        return list;
      });
      if(issues.length)errors.push([key,view,width,issues].join(' '));
    }
    await p.setViewportSize({width:1320,height:850});
  }
  for(const {key} of C.entries){
    const a=C.create(key);
    if(process.argv[2]){
      await p.goto(url+'#'+key);
      await p.reload();
    }else{
      await click('menu-group');await click('group-'+key);await click('reset');
    }
    assert.equal(new URL(p.url()).hash,'#'+key);
    assert.equal(await count('.vertex'),a.size);
    assert.equal(await count('.subnode'),a.subgroups.length);
    assert.equal(await count('.class-blocks .box'),a.elementClasses.length);
    assert.equal(await count('#classes [data-member]'),a.size);
    const cls=a.elementClasses.find(c=>c.length>1)||[0],member=p.locator('#classes [data-member="'+cls[0]+'"]');
    await member.click();
    for(const [selector,groups] of [['.class-cyclic',cls.map(x=>a.generated([x]))],['.class-centralizer',cls.map(x=>a.centralizers[x])]]){
      const actual=await p.locator('#right '+selector).evaluateAll(els=>els.map(el=>el.dataset.sub));
      assert.deepEqual(actual.sort(),[...new Set(groups.map(h=>h.id))].sort(),key);
    }
    await member.click();
    assert.equal(await count('.class-centralizer,.class-cyclic'),0);
    if(key==='C2x5'){
      const h=a.subgroups.find(h=>h.members.length===8);
      await p.locator('[data-sub="'+h.id+'"]').click();
      await click('focus');
      assert.equal(await count('.subnode'),a.subgroups.filter(k=>a.contains(k.members,h.members)||a.contains(h.members,k.members)).length);
      await click('clear');
      assert.equal(await count('.subnode'),374);
    }
    if(key==='DQ16'){
      await click('pick-'+a.generated([1,8]).id);
      assert.equal(await count('.active.vertex'),16);
      await click('clear');
    }
    if(key==='C4xV4'){
      const coverage=await p.locator('#right .lattice').evaluate(el=>{
        const panel=el.getBoundingClientRect(),r=el.querySelector('g').getBoundingClientRect();
        return {height:r.height/panel.height,fit:r.left>=panel.left-1&&r.right<=panel.right+1};
      });
      assert.ok(coverage.fit&&coverage.height>.8);
      assert.equal(await count('#right .lattice-zoom'),0);
    }
    if(['C12','C24','C30','Q8xC3','C3rtC8','SL23'].includes(key)){
      for(const width of [1360,390]){
        await p.setViewportSize({width,height:850});
        await p.waitForFunction(()=>{
          const svg=document.querySelector('#right .lattice'),box=svg.getBoundingClientRect();
          const [index,order]=Array.from(svg.querySelectorAll('.axis'),g=>g.getBoundingClientRect());
          return index.left>=box.left-1&&index.left<box.left+12&&order.right<=box.right+1&&order.right>box.right-12;
        });
      }
      await p.setViewportSize({width:1320,height:850});
    }
    assert.equal(await count('.vertex .disc[fill="#dfe1e3"]'),a.size);
    if(key==='C2x4'){
      assert.equal(await count('.scale-rail .axis'),2);
      await click('zoom');assert.equal(await count('.lattice-zoom'),0);
      await click('zoom');
    }
    if(key==='SL23'){
      await click('menu-notation');await click('labels-signed');
      const label=()=>p.locator('#left [data-v="10"] .matrix-label').getAttribute('aria-label');
      assert.equal(await label(),'Matrix −1, 1, 0, −1');
      await click('properties');await click('entries');
      assert.equal(await label(),'Matrix 2, 1, 0, 2');
      await click('close');
      await click('reset');
    }
    await responsive(key,'initial');
    await click('subclasses');await click('diagram');
    assert.equal(await count('.subnode'),a.subgroups.filter(h=>h.rep===h.id).length);
    await click('lattice');await click('triple');
    await click('properties');
    assert.doesNotMatch(await p.locator('#dialog').textContent(),/undefined|NaN/);
    assert.equal(await count('.images>div'),Math.min(200,a.automorphisms.length));
    if(key==='C2x4'){
      await p.locator('.autos summary').click();
      await click('autos-200');
      assert.match(await p.locator('.autos .auto-pages').textContent(),/201–400 of 20160/);
    }
    if(key==='C31')assert.match(await p.locator('#dialog').textContent(),/Sylow 31-subgroups/);
    if(key==='C2x5'){
      await p.locator('.autos summary').click();
      await p.fill('.auto-jump input','49997');
      await click('jump');
      assert.match(await p.locator('.autos .auto-pages').textContent(),/9999201–9999360 of 9999360/);
      assert.equal(await count('.images>div'),160);
      await click('pairs-100');
      assert.match(await p.locator('.products .auto-pages').textContent(),/101–200 of 20832/);
    }
    await click('labels-matrix');
    assert.equal(await count('.matrix-label'),2*a.size);
    const h=a.subgroups.find(h=>!h.normal)||a.subgroups[1]||a.byId.G;
    await p.locator('[data-sub="'+h.id+'"]').click();
    assert.equal(await count('.active.vertex'),2*h.members.length);
    await click('mode-compare');
    assert.equal(await count('.compare-grid .box'),h.index*2);
    await responsive(key,'compare');
    await click('mode-quotient');
    assert.equal(await count(h.id==='e'?'#left .vertex':'.quotient-node'),h.index);
    await click('clear');
    await click('menu-gens');await click('gens-alt');await click('done');
    await click('menu-types');await click('type-mini');
    assert.equal(await count('.miniature'),a.subgroups.length);
    await panel(0,'table');
    assert.equal(await count('td'),a.size*a.size);
    await click('menu-sort');await click('sort-'+h.id);
    await responsive(key,'table');
    if(key==='D8'){await panel(0,'square');assert.equal(await count('.axis-choice'),9)}
    console.log('Verified',key);
  }
  if(errors.length)console.log(errors);
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
