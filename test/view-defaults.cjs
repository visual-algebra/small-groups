const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    const p=await browser.newPage();
    await p.route('https://**',route=>route.abort());
    const errors=[];
    p.on('pageerror',error=>errors.push(error.stack));
    p.setDefaultTimeout(4000);
    for(const file of ['index.html','dist/Small Groups Explorer.html']){
      await p.goto(pathToFileURL(file).href+'#D4');
      const click=id=>p.locator('[data-do="'+id+'"]').first().click();
      const views=()=>p.locator('#workspace>[data-view]').evaluateAll(xs=>xs.map(x=>x.dataset.view));
      const initial=await views();
      assert.deepEqual(initial,['graph','cycle','lattice']);
      assert.ok(await p.locator('#middle:visible .vertex').count());
      await click('workspace');
      await click('classvisibility');
      assert.ok(await p.locator('#classes').isHidden());
      await click('classvisibility');
      await click('viewcount-2');
      assert.ok(await p.locator('#middle').isHidden());
      await click('viewcount-3');
      assert.deepEqual(await views(),initial);
      await p.locator('[data-layout-slot="1"]').selectOption('table');
      assert.deepEqual(await views(),['graph','table','lattice']);
      await click('viewcount-5');
      const five=['graph','cycle','lattice','table','classes'];
      assert.deepEqual(await views(),five);
      const drag=async(parent)=>p.locator(parent+'[data-slot="0"]').dragTo(p.locator(parent+'[data-slot="2"]'));
      await drag('.layout-card');
      assert.deepEqual(await views(),['lattice','cycle','graph','table','classes']);
      await click('close');
      await drag('.tabs');
      assert.deepEqual(await views(),five);
      await p.locator('#right [data-sub="f"]').first().click();
      for(const width of [1280,900,390]){
        await p.setViewportSize({width,height:900});
        const panels=await p.locator('#workspace>[data-view]').evaluateAll(xs=>xs.map(x=>x.getBoundingClientRect().toJSON()));
        const controls=await p.locator('#explore').boundingBox();
        const next=width===1280?3:width===900?2:1;
        assert.ok(controls.y>=panels[next-1].bottom&&controls.y+controls.height<=panels[next].top);
      }
      await p.setViewportSize({width:1280,height:900});
      await click('clear');
      assert.ok(await p.locator('#explore').isHidden());
      const heading=p.locator('th[data-col="1"] button');
      await heading.click();
      assert.ok(await p.locator('#left .vertex.dim').count());
      await heading.click();
      assert.equal(await p.locator('#left .vertex.dim').count(),0);
      await heading.click();
      await p.locator('[data-view="table"] [data-do="clear"]').click();
      assert.equal(await p.locator('#left .vertex.dim').count(),0);
      const links=[];
      for(const view of five){
        const panel=p.locator('#workspace>[data-view="'+view+'"]');
        links.push(await panel.locator('.popout').getAttribute('href'));
        await panel.locator('.view-tikz').click();
        assert.match(await p.locator('#tikz-view textarea').inputValue(),/begin\{tikzpicture\}/);
        await p.keyboard.press('Escape');
      }
      await click('expand-classes');
      assert.ok(await p.locator('#left').isHidden());
      await click('expand-classes');
      await click('workspace');
      await click('swap-4-3');
      assert.deepEqual(await views(),['graph','cycle','lattice','classes','table']);
      await click('viewcount-3');
      assert.deepEqual(await views(),['graph','table','lattice']);
      await p.locator('[data-layout-slot="2"]').selectOption('cycle');
      await click('close');
      await p.locator('#classes button[data-box]').first().click();
      await click('reset');
      assert.deepEqual(await views(),initial);
      assert.ok(await p.locator('#middle').isVisible());
      for(const link of links){
        await p.goto(new URL(link,p.url()).href);
        await p.waitForSelector('.detached .full:visible');
        assert.ok(await p.locator('.sheet:visible').count()===1,link);
      }
      await p.goto(pathToFileURL(file).href+'#Dic12?view=all');
      await p.waitForSelector('#workspace.five');
      assert.deepEqual(await views(),five);
      assert.equal(await p.locator('td[data-product]').count(),24*24);
      await p.goto(pathToFileURL(file).href+'#Eminus?view=all');
      await p.waitForSelector('body[data-group="Eminus"] .lattice-zoom');
      const sizes=await p.locator('.lattice-zoom .subnode text').evaluateAll(nodes=>nodes.map(n=>+n.getAttribute('font-size')));
      assert.ok(sizes.length>=78&&Math.min(...sizes)>=.9*Math.max(...sizes));
      assert.equal(await p.locator('#classes [data-member]').count(),32);
      const presentation=()=>p.locator('.presentation').textContent();
      assert.match(await presentation(),/⟨a,b,c,d \|/);
      await click('menu-gens');
      await click('gens-alt');
      assert.match(await presentation(),/x = ac, y = bd.*⟨a,b,x,y \|/);
      await click('gens-rf');
      assert.match(await presentation(),/⟨a,b,c,d \|/);
      await click('done');
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})()
