const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {entries}=require('../polyhedra');

(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const p=await browser.newPage({viewport:{width:1360,height:950},reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
    p.setDefaultTimeout(5000);
    const url=process.argv[2]||pathToFileURL('index.html').href;
    const click=id=>p.locator('[data-do="'+id+'"]:visible').first().click();
    await p.goto(url+'#polyhedra');
    const cards=p.locator('.solid-link');
    await cards.first().waitFor();
    assert.equal(await cards.count(),entries.length);
    const svg=cards.first().locator('svg');
    const before=await svg.innerHTML(),{x,y}=await svg.boundingBox();
    await p.mouse.move(x+90,y+90);
    await p.mouse.down();
    await p.mouse.move(x+160,y+150,{steps:5});
    await p.mouse.up();
    assert.notEqual(await svg.innerHTML(),before);
    assert.ok(p.url().endsWith('#polyhedra'));
    const rotated=await svg.innerHTML();
    await cards.first().press('ArrowRight');
    assert.notEqual(await svg.innerHTML(),rotated);
    for(const [i,item] of entries.entries()){
      const card=cards.nth(i),{vertices,edges,orders}=item.build();
      assert.deepEqual(await card.locator('.solid-order span').allTextContents(),orders.map(String));
      assert.match(await card.locator('.solid-order').textContent(),/^Order:/);
      await card.locator('svg').click();
      await p.waitForSelector('#left .vertex');
      assert.equal(await p.locator('#left .vertex').count(),vertices.length,item.name);
      assert.equal(await p.locator('#left .link').count(),edges.length,item.name);
      assert.equal(await p.locator('#left .link path[transform*="translate(-0.5,0)"]').count(),edges.filter(e=>e.directed).length,item.name);
      await click('menu-layout');
      assert.equal(await p.locator('#popup [data-do="layout-'+item.layout+'"].chosen').count(),1,item.name);
      for(const other of entries.filter(e=>e.group===item.group)){
        assert.equal(await p.locator('#popup [data-do="layout-'+other.layout+'"]').count(),1,other.name);
      }
      await p.keyboard.press('Escape');
      await p.locator('a[href$="#polyhedra"]:visible').first().click();
      await cards.first().waitFor();
    }
    await p.setViewportSize({width:375,height:800});
    await p.locator('.solid-notes').scrollIntoViewIfNeeded();
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await p.setViewportSize({width:1360,height:950});
    await click('compareview-graph');
    await p.locator('[data-layout="polyhedralSnubCube"] .outlink').click();
    await p.locator('a[href$="#polyhedra?tab=graph"]').click();
    await p.locator('[data-layout="polyhedralSnubCube"]').waitFor();
    await p.reload();
    await p.locator('[data-layout="polyhedralSnubCube"]').waitFor();
    await click('menu-convention');await click('convention-left');
    await p.locator('[data-layout="polyhedralSnubCube"] .outlink').click();
    await p.waitForSelector('#left .vertex');
    assert.equal(await p.locator('#left .link').count(),60);
    await click('menu-layout');await click('layout-permutahedron');
    assert.equal(await p.locator('#left .link').count(),36);
    await click('menu-layout');await click('layout-polyhedralSnubCube');
    assert.equal(await p.locator('#left .link').count(),60);
    assert.deepEqual(errors,[]);
    console.log('Rotation, solid links, layout menus, generator orders and midpoint arrows passed.');
  }finally{await browser.close()}
})();
