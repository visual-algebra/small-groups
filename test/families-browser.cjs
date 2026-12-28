const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');

(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const p=await browser.newPage({viewport:{width:1360,height:910},reducedMotion:'reduce'});
    p.setDefaultTimeout(20000);
    const errors=[];
    p.on('pageerror',e=>errors.push(e.stack));
    const url=process.argv[2]||pathToFileURL('index.html').href;
    const click=id=>p.locator('[data-do="'+id+'"]:visible').first().click();
    const dimensions=async selector=>p.locator(selector).evaluateAll(cards=>Object.fromEntries(cards.map(card=>{
      const svg=card.querySelector('.lattice');
      const nodes=[...svg.querySelectorAll('.subnode')].map(e=>e.getAttribute('transform'));
      const edges=[...svg.querySelectorAll('.cover')].map(e=>e.dataset.bottom+'-'+e.dataset.top);
      return [card.dataset.key||card.dataset.example,[svg.getAttribute('viewBox'),nodes,edges]];
    })));
    await p.goto(url);
    const ids=await p.locator('.family-links a').evaluateAll(links=>links.map(a=>a.hash.slice(1)));
    assert.equal(ids.length,14);
    assert.ok(ids.includes('inversionTower'));
    assert.deepEqual(ids.slice(ids.indexOf('dicyclic'),ids.indexOf('symmetries')),
      ['dicyclic','inversionTower','quaternions','tetrahedral']);
    const catalog={};
    for(const kind of ['diagram','lattice']){
      await p.goto(url+'#catalog-'+kind);
      const cards=p.locator('.vc-grid .vc-card');
      await cards.nth(133).waitFor({state:'attached'});
      for(let i=0;i<134;i+=8){
        await cards.nth(i).evaluate(card=>card.scrollIntoView({block:'start'}));
        await cards.nth(i).locator('.lattice').waitFor({state:'attached'});
      }
      await cards.last().locator('.lattice').waitFor({state:'attached'});
      catalog[kind]=await dimensions('.vc-grid .vc-card');
    }
    for(const id of ids){
      await p.goto(url+'#'+id);
      if(id==='wreathProducts'){
        const x=await p.locator('[data-example="D3xC3"] .subnode').evaluateAll(nodes=>
          Object.fromEntries(nodes.map(n=>[n.dataset.groupId,n.transform.baseVal.getItem(0).matrix.e])));
        assert.equal(x.G,x.h5);
        assert.ok(Math.abs(x.h1-(x.h8+x.center)/2)<0.01);
        for(const view of ['lattice','diagram']){
          await click('compareview-'+view);
          for(const card of await p.locator('.family-lattices article').all()){
            for(const cls of ['.subnode.cp0','.subnode.cp1','.subnode.cp2'])assert.equal(await card.locator(cls).count(),1);
            for(const cls of ['.cover.cp-blue','.cover.cp-red'])assert.ok(await card.locator(cls).count());
            if(view==='lattice')assert.ok(await card.locator('.subnode.cp-muted').count());
          }
          await click('wreath-D4');
          assert.equal(await p.locator('.subnode.cp0').count(),5);
          await click('wreath-D4');
        }
        await click('compareview-graph');
      }
      if(id==='centralProducts'){
        assert.equal(await p.locator('.subnode.cp2').count(),11);
        const dq=p.locator('article[data-example="DQ8"]');
        for(const cls of ['.cover.cp-blue','.cover.cp-red','.subnode.cp-muted','.cover.cp-muted'])
          assert.ok(await dq.locator(cls).count());
        await click('factors-DQ8-0');
        assert.equal(await dq.locator('.cp-muted,.cp-blue,.cp-red,.cp0,.cp1,.cp2').count(),0);
        assert.equal(await p.locator('.subnode.cp2').count(),10);
        await click('factors-DQ8-1');
        assert.equal(await p.locator('[data-example="DQ8"] .cp0[data-normal-id="h1"]').count(),1);
        for(const c of ['cp0','cp1','cp2'])assert.equal(await p.locator('.subnode.'+c).count(),11);
        await click('compareview-graph');
      }
      await p.locator('.four-graphs .vertex').first().waitFor({state:'attached'});
      const cards=p.locator('.four-graphs article');
      const keys=await cards.evaluateAll(cs=>cs.map(c=>c.dataset.example));
      assert.equal(new Set(keys).size,keys.length,id);
      if(id==='tetrahedral')assert.deepEqual(keys,['A4','SL23','V4rtC9','Q8rtC9','V4rtC27','Q8rtC27']);
      if(id==='inversionTower')assert.deepEqual(keys,['D3','Dic6','C3rtC8','C3rtC16','C3rtC32']);
      const product=id==='direct'||id==='semidirect';
      if(product){
        assert.equal(keys.length,id==='direct'?54:68);
        assert.ok(keys.includes('D6'));
        assert.equal(await p.locator('.family-product').count(),keys.length);
        assert.equal(await p.locator('.vc-products,.factor-ring').count(),0);
        await click('compareview-cycle');
        assert.equal(await cards.count(),keys.length);
      }
      for(const kind of ['lattice','diagram']){
        await click('compareview-'+kind);
        const actual=await dimensions('.family-lattices article');
        for(const key of keys)assert.deepEqual(actual[key],catalog[kind][key],id+' '+key+' '+kind);
        for(const width of [320,820,1360]){
          await p.setViewportSize({width,height:910});
          assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' '+kind+' '+width);
        }
        if(id==='tetrahedral'){
          await click('showlift');
          const pairs=await cards.evaluateAll(cs=>cs.map(c=>[
            c.querySelectorAll('.subnode:not(.dim)').length,c.querySelectorAll('.cover:not(.dim)').length]));
          for(let i=0;i<6;i+=2)assert.deepEqual(pairs[i],pairs[i+1]);
          assert.equal(await p.locator('.family-lattices .picked').count(),3);
          await click('trace-3');
          const sources=await cards.evaluateAll(cs=>cs.map(c=>c.querySelectorAll('.source').length));
          for(let i=0;i<6;i+=2)assert.equal(sources[i],sources[i+1]);
          await click('showlift');
          assert.equal(await p.locator('.outside-lift').count(),0);
        }
        if(id==='dihedral'){
          const card=p.locator('[data-example="D13"]');
          assert.ok(await card.evaluate(c=>{
            const svg=c.querySelector('svg.lattice').getBoundingClientRect();
            const end=c.querySelector('.outlink').getBoundingClientRect().bottom;
            return svg.height>340&&c.getBoundingClientRect().bottom-end<20;
          }));
        }
      }
      await click('trace-1');
      assert.equal(await p.locator('.subnode.source').count(),keys.length);
      await click('trace-1');
      assert.equal(await p.locator('.subnode.source').count(),0);
      if(product){
        await p.locator('[data-example=D6] .family-product').click();
        await p.waitForSelector('.vc-products .factor-ring');
        assert.equal(await p.locator('.vc-products .vc-card').count(),id==='direct'?1:3);
      }
      console.log(id,keys.length,'groups match both catalog views');
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})();
