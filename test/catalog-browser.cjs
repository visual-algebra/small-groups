const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');

(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const page=await browser.newPage({viewport:{width:1360,height:850},reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.route('https://gc.zgo.at/**',route=>route.abort());
    page.setDefaultTimeout(10000);
    const url=process.argv[2]||pathToFileURL('index.html').href;
    const count=selector=>page.locator(selector).count();
    const ready=()=>page.waitForFunction(()=>document.querySelector('.vc-title [role=status]')?.textContent.match(/^\d/));
    const click=selector=>page.locator(selector).first().click();
    const tab=async view=>{await click('.vc-bar [data-view="'+view+'"]');await ready()};
    async function fits(){
      for(const width of [320,390,768,1024,1360]){
        await page.setViewportSize({width,height:850});
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),page.url()+' at '+width);
      }
    }
    await page.goto(url);
    assert.equal(await count('.vc-start a'),6);
    await fits();
    await click('.vc-start a');
    await ready();
    assert.equal(await count('.vc-grid .vc-card'),107);
    await page.selectOption('[name=jump]','D6');
    await page.waitForSelector('#D6 .vertex');
    await tab('cycle');
    await page.waitForSelector('#D6 .vertex');
    assert.ok(await page.locator('#D6').evaluate(el=>el.getBoundingClientRect().top<innerHeight));
    await tab('lattice');
    await page.waitForSelector('#D6 .subnode');
    await click('[name=alt]');
    await ready();
    assert.equal(await count('.vc-grid .vc-card'),114);
    for(const group of ['C4xC2','C8xC2','SA8','C16xC2','SA16','C9xC3','C9rtC3']){
      const labels=await page.locator('[data-key="'+group+'"] .vc-layout').allTextContents();
      assert.deepEqual(labels.sort(),['Aligned columns','Staircase']);
    }
    await page.selectOption('[name=jump]','SA16');
    await click('#SA16-1');
    await page.waitForSelector('#right .subnode');
    const position=id=>page.locator('#right [data-sub="'+id+'"]').getAttribute('transform');
    const columns=await position('G');
    assert.match(await page.locator('#right .popout').getAttribute('href'),/latticeLayout=columns/);
    await click('#right [data-sub="h2"]');
    await click('[data-do=menu-ranks]');
    await click('[data-do=ranks-staircase]');
    assert.notEqual(await position('G'),columns);
    assert.equal(await count('#right .picked[data-sub=h2]'),1);
    await fits();
    await click('.vc-back');
    await ready();
    assert.ok(await page.locator('[name=alt]').isChecked());
    await click('[name=alt]');
    await ready();
    await page.selectOption('[name=jump]','D6');
    await click('[name=hide]');
    await ready();
    await page.waitForSelector('#D6 .sub-dot');
    assert.equal(await count('#D6 text'),0);
    await tab('diagram');
    await page.waitForSelector('#D6 .sub-dot');
    assert.equal(await count('#D6 .subnode'),10);
    await click('[name=alt]');
    await ready();
    assert.equal(await count('.vc-grid .vc-card'),114);
    assert.equal(await count('[data-key="SA16"]'),2);
    await click('[name=alt]');
    await ready();
    await click('[name=hide]');
    await ready();
    await page.selectOption('[name=sort]','family');
    await ready();
    await page.selectOption('[name=size]','Large');
    await ready();
    await tab('graph');
    await click('[name=alt]');
    await ready();
    for(const group of ['D8','SD8','SA8']){
      const captions=await page.locator('[data-key="'+group+'"] .vc-layout').allTextContents();
      assert.equal(captions.filter(x=>x.startsWith('Semidirect product')).length,1);
      assert.ok(captions.includes('Default')&&!captions.includes('Rows of cycles'));
    }
    await page.selectOption('[name=jump]','S4');
    const nauru=page.locator('[data-key="S4"]').filter({hasText:'Nauru graph'});
    await nauru.click();
    await page.waitForSelector('#left .vertex');
    assert.equal(await count('#left .link'),36);
    await fits();
    await click('.vc-back');
    await ready();
    assert.ok(await nauru.evaluate(el=>el.getBoundingClientRect().top<innerHeight));
    await tab('direct');
    assert.equal(await count('.vc-card'),69);
    assert.equal(await count('[data-key=D6]'),1);
    await tab('semidirect');
    assert.equal(await count('.vc-card'),105);
    await click('[name=include]');
    await ready();
    assert.equal(await count('.vc-card'),174);
    await page.selectOption('[name=jump]','D6');
    await page.waitForSelector('[data-key=D6] .factor-ring');
    assert.equal(await count('[data-key=D6]'),4);
    await click('[data-key=D6] [data-panel="2"]');
    await click('.vc-zoom');
    assert.equal(await count('dialog[open] .factor-ring'),2);
    await page.keyboard.press('Escape');
    await click('[data-key=D6] a');
    await page.waitForSelector('#explore .explain');
    await click('.compare-decompositions');
    await ready();
    assert.equal(await count('.vc-card'),4);
    await fits();
    await click('[name=include]');
    await ready();
    assert.equal(await count('.vc-card'),3);
    await page.goto(url+'#D3');
    await page.waitForSelector('#left .vertex');
    assert.equal(await count('.compare-decompositions'),0);
    assert.deepEqual(errors,[]);
    console.log('Visual Catalog views, navigation, factors and mobile widths passed.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
