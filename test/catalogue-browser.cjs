const {chromium}=require('playwright');
const C=require('../groups'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const errors=[];
  const p=await browser.newPage({viewport:{width:1320,height:850},reducedMotion:'reduce'});
  const click=id=>p.locator('[data-do="'+id+'"]:visible').first().click();
  const count=sel=>p.locator(sel).count();
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(5000);
  const url=process.argv[2]||pathToFileURL('index.html').href;
  await p.goto(url);
  await click('menu-group');
  assert.equal(await count('#popup [data-do^="group-"]'),18);
  await p.keyboard.press('Escape');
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
    await responsive(key,'initial');
    await click('subclasses');await click('diagram');
    assert.equal(await count('.subnode'),a.subgroups.filter(h=>h.rep===h.id).length);
    await click('lattice');await click('triple');
    await click('properties');
    assert.doesNotMatch(await p.locator('#dialog').textContent(),/undefined|NaN/);
    assert.equal(await count('.images>div'),a.automorphisms.length);
    await click('labels-matrix');
    assert.equal(await count('.matrix-label'),2*a.size);
    const h=a.subgroups.find(h=>!h.normal)||a.subgroups[1];
    await p.locator('[data-sub="'+h.id+'"]').click();
    assert.equal(await count('.active.vertex'),2*h.members.length);
    await click('mode-compare');
    assert.equal(await count('.compare-grid .box'),h.index*2);
    await responsive(key,'compare');
    await click('mode-quotient');
    assert.equal(await count('.quotient-node'),h.index);
    await click('clear');
    await click('menu-gens');await click('gens-alt');await click('done');
    await click('menu-types');await click('type-mini');
    assert.equal(await count('.miniature'),a.subgroups.length);
    await click('view-table');
    assert.equal(await count('td'),a.size*a.size);
    await click('menu-sort');await click('sort-'+h.id);
    await responsive(key,'table');
    if(key==='D8'){await click('view-square');assert.equal(await count('.axis-choice'),9)}
    console.log('Verified',key);
  }
  if(errors.length)console.log(errors);
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
