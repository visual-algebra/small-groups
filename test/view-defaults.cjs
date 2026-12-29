const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    const p=await browser.newPage();
    await p.route('https://**',route=>route.abort());
    p.setDefaultTimeout(4000);
    for(const file of ['index.html','dist/Small Groups Explorer.html']){
      await p.goto(pathToFileURL(file).href+'#D4');
      const click=id=>p.locator('[data-do="'+id+'"]').first().click();
      const views=()=>p.locator('#workspace>.sheet').evaluateAll(xs=>xs.map(x=>x.dataset.view));
      const initial=await views();
      assert.deepEqual(initial,['graph','cycle','lattice']);
      assert.ok(await p.locator('#middle:visible .vertex').count());
      for(const id of ['classpanel','classes']){
        await click(id);
        assert.equal(await p.locator('#classes:visible .class-toggle').innerText(),'Show');
        await click('classpanel');
        assert.equal(await p.locator('#classes .class-toggle').innerText(),'Hide');
        assert.ok(await p.locator('#classes [data-box]').count());
      }
      await click('triple');
      assert.ok(await p.locator('#middle').isHidden());
      await click('reset');
      assert.deepEqual(await views(),initial);
      assert.ok(await p.locator('#middle').isVisible());
    }
  }finally{await browser.close()}
})()
