const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');

(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const p=await browser.newPage({viewport:{width:1360,height:840},reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(5000);
    const url=process.argv[2]||pathToFileURL('index.html').href;
    const click=id=>p.locator('[data-do="'+id+'"]:visible').first().click();
    const count=sel=>p.locator(sel).count();
    const checkWidth=async()=>{
      for(const width of [320,390,820,1080,1360]){
        await p.setViewportSize({width,height:840});
        assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),p.url()+' at '+width);
      }
    };
    await p.goto(url);
    await click('menu-group');
    assert.equal(await count('#popup [data-do^="group-"]'),68);
    assert.equal(await count('#popup :last-child.comparison-list button'),8);
    await click('compare20');
    assert.equal(new URL(p.url()).hash,'#compare20');
    await p.reload();
    assert.equal(await count('#comparison .vertex'),80);
    await click('trace-5');
    const destinations=()=>p.locator('#comparison .destination').evaluateAll(xs=>xs.map(x=>x.dataset.do));
    assert.deepEqual(await destinations(),['trace-6','trace-7','trace-8','trace-9']);
    assert.equal(await count('.link.follow'),4);
    await click('abstract');
    assert.deepEqual(await destinations(),['trace-6','trace-7','trace-8','trace-9']);
    await click('multiplier-5');
    assert.deepEqual(await destinations(),Array(4).fill('trace-10'));
    await checkWidth();
    for(const [id,total,counts] of [
      ['order8',40,[1,3,7,5,1]],['order12',60,[1,3,7,1,3]],['order18',90,[1,1,9,3,9]],
      ['order20',100,[1,3,11,1,5]],['dicyclic',80,[1,1,1,1,1]]
    ]){
      await click('menu-comparisons');await click(id);
      assert.equal(await count('#comparison .vertex'),total);
      await click('trace-2');
      const highlighted=()=>p.locator('.four-graphs article').evaluateAll(els=>els.map(el=>el.querySelectorAll('.source').length));
      assert.deepEqual(await highlighted(),counts);
      await click('abstract');
      assert.deepEqual(await highlighted(),counts);
      assert.equal(await count('#comparison .vertex'),total);
      await checkWidth();
    }
    await click('menu-comparisons');await click('compare24');
    assert.equal(await count('#comparison .vertex'),48);
    await click('trace-0');
    assert.equal(await count('.link.follow'),2);
    await click('trace-3');
    assert.equal(new Set(await destinations()).size,2);
    await click('abstract');await checkWidth();
    await click('group-A4xC2');
    assert.equal(await count('#left .vertex'),24);
    await click('menu-group');await click('group-C2x4');
    await p.evaluate(()=>document.fonts.ready);
    assert.equal(await count('#left .link[data-gen="8"] [stroke="#D287FF"]'),8);
    const positions=await p.locator('.group-title .scripts>*').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().left));
    assert.equal(positions.length,2);
    assert.equal(positions[0],positions[1]);
    const [pop]=await Promise.all([p.context().waitForEvent('page'),p.locator('.popout').click()]);
    await pop.waitForSelector('#right.full .subnode');
    assert.equal(await pop.locator('#right .subnode').count(),67);
    assert.equal(await pop.locator('#right .lattice-zoom').count(),0);
    await pop.close();
    await click('expand-right');
    await click('subclasses');
    assert.equal(await count('.subnode.singleton'),67);
    for(const width of [390,1360]){
      await p.setViewportSize({width,height:810});
      assert.ok(await p.locator('#right .subnode').evaluateAll(nodes=>nodes.every(el=>{
        const r=el.getBoundingClientRect();
        return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight;
      })));
    }
    await p.locator('[data-sub="h20"]').click();
    assert.equal(await count('.cover.incident'),6);
    await p.keyboard.press('Escape');
    assert.equal(await count('#left .vertex.active'),4);
    assert.equal(await count('.lattice-zoom'),1);
    await click('menu-group');await click('group-SA8');
    assert.equal(await count('.class-blocks .boxes .box'),10);
    assert.deepEqual(errors,[]);
    console.log('Comparison menu, action traces, cycle graphs, stacked scripts, lattice pop-out and singleton outlines passed on',url);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
