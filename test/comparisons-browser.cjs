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
    const homeOrder=await p.locator('.compare-links a').evaluateAll(links=>links.map(a=>a.hash.slice(1)));
    await click('menu-comparisons');
    assert.deepEqual(await p.locator('#popup .compare-shortcut').evaluateAll(items=>items.map(b=>b.dataset.do)),homeOrder);
    await p.goto(url+'#D4');
    assert.equal(await p.locator('h1').textContent(),'Small group explorer');
    await click('menu-group');
    assert.equal(await count('#popup [data-do^="group-"]'),137);
    assert.equal(await count('#popup :last-child.comparison-list button'),37);
    await click('browse-order');
    await click('order-16');
    assert.equal(await count('[data-order="16"] .item'),14);
    await click('order-32');
    assert.equal(await count('[data-order="32"] .item'),18);
    await click('order-48');
    assert.equal(await count('[data-order="48"] .item'),4);
    await click('order-27');
    assert.equal(await count('[data-order="27"] .item'),5);
    await click('browse-family');
    assert.equal(await count('#popup [data-do^="group-"]'),137);
    await click('order27');
    const rowCounts=selector=>p.locator('#comparison article').evaluateAll((cards,sel)=>cards.map(card=>card.querySelectorAll(sel).length),selector);
    assert.deepEqual(await rowCounts('.vertex'),[27,27,27,27,27]);
    await click('trace-9');
    assert.deepEqual(await rowCounts('.source'),[6,18,0,18,0]);
    await click('compareview-cycle');
    assert.deepEqual(await rowCounts('.source'),[6,18,0,18,0]);
    await click('untrace');
    await click('comparecenter');
    assert.deepEqual(await rowCounts('.central'),[27,27,27,3,3]);
    await checkWidth();
    await click('compareview-lattice');
    assert.deepEqual(await rowCounts('.subnode'),[4,10,28,10,19]);
    await click('comparenormal');
    assert.deepEqual(await rowCounts('.normal'),[4,10,28,7,7]);
    await click('trace-9');
    assert.deepEqual(await rowCounts('.source'),[1,4,13,4,4]);
    await checkWidth();
    await click('menu-families');await click('quaternions');
    const orders=[6,8,12,24,8,12,16,20,24,28,32,24,48,120];
    assert.deepEqual(await rowCounts('.vertex'),orders);
    await click('minusone');assert.deepEqual(await rowCounts('.source'),Array(14).fill(1));
    await click('rotationquotient');assert.deepEqual(await rowCounts('.vertex'),orders.map(n=>n/2));
    await click('compareview-cycle');assert.deepEqual(await rowCounts('.vertex'),orders.map(n=>n/2));
    await click('compareview-lattice');assert.deepEqual((await rowCounts('.subnode')).slice(-3),[10,30,59]);
    await click('rotationquotient');assert.deepEqual((await rowCounts('.subnode')).slice(-3),[15,35,76]);
    await click('menu-comparisons');await click('order120');
    assert.deepEqual(await rowCounts('.subnode'),[12,22,19]);
    const binary=p.locator('#comparison [data-example="2I"]');
    assert.match(await binary.locator('.example-title').textContent(),/SL2\(ℤ5\) ≅ 2I/);
    const center=binary.locator('[data-normal-id="center"]');
    await center.hover();
    assert.equal(await binary.locator('.example-result').textContent(),'Normal · G/N ≅ A5');
    await p.mouse.move(0,0);
    assert.equal(await binary.locator('.example-result').textContent(),'76 subgroups');
    await click('comparenormal');
    await center.focus();
    assert.equal(await binary.locator('.example-result').textContent(),'G/N ≅ A5');
    await click('compareview-graph');assert.deepEqual(await rowCounts('.vertex'),[120,120,120]);
    await click('trace-2');assert.deepEqual(await rowCounts('.source'),[1,31,25]);
    await click('compareview-lattice');assert.deepEqual(await rowCounts('.subnode'),[76,164,156]);
    await click('menu-comparisons');await click('order16');
    assert.equal(await count('#comparison .vertex'),14*16);
    await click('menu-comparisons');await click('order48');
    assert.equal(await p.locator('.comparison-intro h2').textContent(),'Three groups of order 48');
    const intro=p.locator('#comparison .family-intro');
    assert.match(await intro.textContent(),/24 pairs/);
    assert.match(await intro.textContent(),/central quotient/);
    const explanation=await intro.textContent();
    assert.deepEqual(await rowCounts('.vertex'),[48,48,48]);
    await click('trace-2');
    assert.deepEqual(await rowCounts('.source'),[1,13,19]);
    await click('compareview-cycle');
    assert.deepEqual(await rowCounts('.source'),[1,13,19]);
    await click('untrace');await click('comparecenter');
    assert.deepEqual(await rowCounts('.central'),[2,2,2]);
    await click('compareview-lattice');
    assert.deepEqual(await rowCounts('.subnode'),[35,55,98]);
    assert.equal(await intro.textContent(),explanation);
    await checkWidth();
    await click('menu-families');await click('nonsolvable');
    assert.deepEqual(await rowCounts('.vertex'),[60,120,120,120]);
    await click('compareview-lattice');
    assert.deepEqual(await rowCounts('.normal'),[2,3,4,3]);
    assert.equal(await count('#comparison [data-example=A5] .subnode'),59);
    await checkWidth();
    await click('menu-comparisons');await click('polyhedra');
    assert.equal(await count('.solid-grid article'),21);
    await checkWidth();
    await click('compareview-graph');
    assert.deepEqual(await rowCounts('.vertex'),[4,6,8,8,12,12,12,14,14,24,24,24,24,24,24,48,60,60,60,60,120]);
    await checkWidth();
    await click('compareview-cycle');
    assert.deepEqual(await rowCounts('.vertex'),[4,6,8,8,12,14,24,24,48,60,120]);
    await click('compareview-lattice');
    assert.deepEqual(await rowCounts('.subnode'),[5,6,16,10,10,10,30,26,98,59,164]);
    assert.ok(await p.locator('#comparison [data-example=A5] .lattice').evaluate(svg=>svg.clientHeight>700));
    const cube=p.locator('#comparison [data-example=S4xC2]');
    assert.equal(await cube.locator('.subnode').count(),98);
    assert.ok(await cube.evaluate(card=>card.clientWidth>=card.parentElement.clientWidth-3&&
      card.querySelector('.example-graph').clientHeight>card.previousElementSibling.querySelector('.example-graph').clientHeight));
    await checkWidth();
    for(const width of [1080,1360,1600]){
      await p.setViewportSize({width,height:840});
      const cards=await p.locator('.family-lattices article').evaluateAll(items=>items.map(c=>[c.offsetTop,c.clientWidth/c.parentElement.clientWidth]));
      assert.equal(cards[3][0],cards[4][0]);
      assert.equal(cards[4][0],cards[5][0]);
      assert.equal(cards[6][0],cards[7][0]);
      assert.ok(cards[6][1]>.47&&cards[7][1]>.47);
    }
    await p.setViewportSize({width:1360,height:840});
    const a5Nodes=p.locator('#comparison [data-example=A5] .subnode');
    const defaults=await a5Nodes.allTextContents();
    await p.selectOption('#poly-labels','gens');
    assert.notDeepEqual(await a5Nodes.allTextContents(),defaults);
    await p.selectOption('#poly-labels','gallery');
    assert.deepEqual(await a5Nodes.allTextContents(),defaults);
    await click('compareview-diagram');
    assert.equal(new URL(p.url()).hash,'#polyhedra?tab=diagram');
    await p.reload();
    await p.waitForSelector('.family-lattices .subnode');
    assert.deepEqual(await rowCounts('.subnode'),[5,4,16,8,5,4,11,12,33,9,22]);
    await checkWidth();
    await click('menu-comparisons');await click('compare20');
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
      ['order20',100,[1,3,11,1,5]],['dicyclic',140,[1,1,1,1,1,1,1]],['abelian32',224,[1,3,3,7,7,15,31]]
    ]){
      await click(id==='dicyclic'?'menu-families':'menu-comparisons');await click(id);
      assert.equal(await count('#comparison .vertex'),total);
      await click('trace-2');
      const highlighted=()=>p.locator('.four-graphs article').evaluateAll(els=>els.map(el=>el.querySelectorAll('.source').length));
      assert.deepEqual(await highlighted(),counts);
      await click('compareview-cycle');
      assert.deepEqual(await highlighted(),counts);
      assert.equal(await count('#comparison .vertex'),total);
      await click('compareview-lattice');
      await click('trace-2');
      assert.deepEqual(await highlighted(),counts);
      if(id==='order12'){
        assert.equal(await p.locator('[data-do="comparetypes"]').getAttribute('aria-checked'),'true');
        assert.ok(await p.locator('.lattice .subnode text').evaluateAll(ts=>ts.every(t=>t.getBoundingClientRect().height>14)));
        assert.equal(await count('[data-example="A4"] [data-do="trace-6"]'),0);
      }
      for(const toggle of ['compareclasses','comparenormal','comparetypes']){
        await click(toggle);
        assert.deepEqual(await highlighted(),counts);
        assert.ok(await p.locator('.lattice-cards').evaluate(grid=>{
          const levels=new Map();
          for(const node of grid.querySelectorAll('.subnode')){
            const y=node.getScreenCTM().f-node.closest('article').getBoundingClientRect().top;
            if(!grid.classList.contains('family-lattices')&&Math.abs((levels.get(node.dataset.do)??y)-y)>1)return false;
            levels.set(node.dataset.do,y);
          }
          return [...grid.querySelectorAll('article')].every(card=>{
            const ringMembers=[...card.querySelectorAll('.class-ring')].reduce((sum,r)=>sum+r.dataset.members.split(' ').length,0);
            return card.querySelectorAll('.normal,.singleton').length+ringMembers===card.querySelectorAll('.subnode').length;
          });
        }),id+' '+toggle);
      }
      await checkWidth();
    }
    for(const [id,all,normal,rings] of [
      ['lattices27',[10,10],[10,7],[0,1]],
      ['lattices32',[22,22],[22,18],[0,2]],
      ['lattices64',[29,29,29],[29,19,25],[0,4,2]],
      ['lattices81',[23,23],[23,14],[0,3]]
    ]){
      await click('menu-comparisons');await click(id);
      assert.deepEqual(await rowCounts('.subnode'),all);
      await click('comparenormal');
      assert.deepEqual(await rowCounts('.normal'),normal);
      await click('compareclasses');
      if(id==='lattices27'||id==='lattices32'){
        const positions=()=>p.locator('#comparison article').evaluateAll(cards=>
          cards.map(card=>[...card.querySelectorAll('.subnode')].map(n=>n.getAttribute('transform'))));
        const mirror=await positions();
        await click('comparelayout');
        const alternate=await positions();
        assert.equal(alternate.length,2);
        alternate.forEach((x,i)=>assert.notDeepEqual(x,mirror[i]));
        assert.deepEqual(await rowCounts('.normal'),normal);
        assert.deepEqual(await rowCounts('.class-ring'),rings);
        await click('comparelayout');
        assert.deepEqual(await positions(),mirror);
      }
      assert.deepEqual(await rowCounts('.class-ring'),rings);
      assert.deepEqual(await rowCounts('.normal'),normal);
      await checkWidth();
      await click('comparenormal');
      assert.equal(await count('#comparison .normal'),0);
      assert.deepEqual(await rowCounts('.class-ring'),rings);
      await click('compareclasses');
      assert.equal(await count('#comparison .class-ring'),0);
      await click('compareview-diagram');
      assert.deepEqual(await rowCounts('.subnode'),normal.map((n,i)=>n+rings[i]));
    }
    await click('menu-comparisons');await click('compare32');
    await click('trace-16');
    assert.deepEqual(await destinations(),['trace-17','trace-31','trace-23','trace-25']);
    await click('menu-comparisons');await click('order32');
    assert.equal(await count('#comparison .vertex'),18*32);
    await click('menu-comparisons');await click('order24');
    assert.equal(await count('#comparison .vertex'),15*24);
    assert.match(await p.locator('#comparison [data-example="SL23"] .example-title').textContent(),/SL2\(ℤ3\) ≅ 2T.*Binary tetrahedral/);
    await click('compareview-lattice');
    assert.equal(await count('#comparison .lattice'),15);
    await p.locator('#comparison .subnode[data-do="trace-3"]').first().click();
    assert.equal(await count('#comparison .lattice:has(.subnode.source)'),15);
    await checkWidth();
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
    const [pop]=await Promise.all([p.context().waitForEvent('page'),p.locator('#right .popout').click()]);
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
    const group=async key=>{await click('menu-group');await click('group-'+key)};
    await group('C7rtC3');
    const layout=async name=>{await click('menu-layout');await click('layout-'+name)};
    await layout('circle');
    const red=p.locator('.link[data-from="20"][data-gen="1"]');
    assert.equal(await red.getAttribute('data-to'),'17');
    assert.equal(await red.locator('path[transform]').count(),1);
    assert.match(await red.locator('path').first().getAttribute('d'),/ Q/);
    const site=v=>p.locator('#left [data-v="'+v+'"]').getAttribute('transform');
    await layout('alignB');const aligned=await site(8);
    await layout('alignA');assert.notEqual(await site(8),aligned);
    await group('6');await click('menu-layout');
    assert.match(await p.locator('[data-do="layout-polygon"]').textContent(),/12-gon.*Also selects/);
    await click('layout-polygon');
    assert.equal(await count('.link[data-gen="6"],.link[data-gen="11"]'),12);
    await click('menu-gens');await click('toggle-11');await click('done');
    assert.equal(await count('.link'),6);
    await click('menu-layout');
    assert.equal(await count('[data-do="layout-auto"].chosen'),1);
    await p.keyboard.press('Escape');
    await group('V4');
    assert.deepEqual(await p.locator('#left .vertex text').allTextContents(),['e','h','v','hv']);
    await click('menu-notation');await click('labels-coords');
    await click('menu-types');await click('type-iso');
    assert.equal(await count('#right .subnode:has-text("ℤ")'),5);
    await group('C12xC2');
    await click('menu-gens');await click('basis-1');
    await click('done');await click('menu-layout');
    assert.equal(await count('[data-do="layout-factor"].chosen'),1);
    await p.keyboard.press('Escape');
    assert.equal(await count('#left .vertex'),24);
    for(const key of ['Q8','Dic6','Q16','Dic10','Dic12','Dic14','Q32','Q64']){
      await group(key);
      const positions=()=>p.locator('#left .vertex').evaluateAll(els=>els.map(el=>el.getAttribute('transform')));
      const initial=await positions();
      for(const shape of ['offset','octagon']){
        await click('menu-layout');await click('layout-'+shape);
        const pts=await positions();
        assert.equal(new Set(pts).size,initial.length);
        assert.notDeepEqual(pts,initial);
      }
    }
    await group('Dic6');
    await layout('spokes');
    assert.equal(await count('#left .link[data-gen="6"] [stroke="#ff0000"]'),12);
    assert.equal(await count('#left .link[data-gen="2"] [stroke="#0000ff"]'),12);
    await click('triple');
    assert.equal(await count('#workspace .popout'),3);
    await click('menu-axis');
    assert.equal(await p.locator('[data-do="axis-index"]').textContent(),'Hide index');
    assert.equal(await p.locator('[data-do="axis-order"]').textContent(),'Hide order');
    await click('axis-order');await p.keyboard.press('Escape');
    for(const [sheet,selector,total] of [['left','.link[data-gen="6"]',12],['middle','.vertex',12],['right','.axis',1]]){
      const [pop]=await Promise.all([p.context().waitForEvent('page'),p.locator('#'+sheet+' .popout').click()]);
      await pop.waitForSelector('.full '+selector);
      assert.equal(await pop.locator('.full '+selector).count(),total);
      assert.equal(await pop.locator('#workspace .sheet:visible').count(),1);
      if(sheet==='middle')assert.equal(await pop.locator('.full').getAttribute('data-view'),'cycle');
      await pop.keyboard.press('Escape');
      await pop.waitForSelector('#right:not(.full):visible');
      assert.equal(await pop.locator('#workspace .sheet:visible').count(),2);
      await pop.close();
    }
    await click('reset');
    await group('DQ8');
    const pres=()=>p.locator('.presentation').textContent();
    assert.match(await pres(),/⟨X,Y,Z.*\(XY\)4 = I⟩/);
    await click('menu-notation');await click('labels-quat');
    assert.match(await pres(),/⟨i,j,f/);
    await click('menu-notation');await click('labels-pauli');
    await click('menu-notation');await click('labels-matrix');
    assert.match(await pres(),/⟨X,Y,Z/);
    assert.match(await p.locator('#caption').textContent(),/XY = iZ.*YZ = iX.*ZX = iY/);
    await group('SL23');
    const layouts=new Set();
    for(const shape of ['auto','hexagons','quaternion']){
      await click('menu-layout');
      if(shape==='auto')assert.match(await p.locator('[data-do=layout-auto]').textContent(),/Hexagons · R, S/);
      await click('layout-'+shape);
      const sites=await p.locator('#left .vertex').evaluateAll(els=>els.map(el=>el.getAttribute('transform')));
      assert.equal(new Set(sites).size,24);
      layouts.add(sites.join());
    }
    assert.equal(layouts.size,3);
    for(const key of ['S4','A4xC2']){
      await group(key);
      if(key==='S4'){
        assert.equal(await count('.generator-key .math'),6);
        assert.equal(await count('.subnode > text'),30);
        for(const [shape,total] of [['nauru',36],['permutahedron',36],['rhombi',48],['auto',36]]){
          await layout(shape);
          assert.equal(await count('#left .link'),total);
          await checkWidth();
        }
        const member=p.locator('#classes [data-member="4"]');
        await member.click();
        assert.equal(await count('.class-normalizer'),0);
        await click('classnormalizers');
        assert.equal(await count('.class-cyclic.class-centralizer'),4);
        assert.equal(await p.locator('.class-normalizer .norm-mark').evaluateAll(nodes=>nodes.filter(n=>getComputedStyle(n).display!=='none').length),4);
        assert.ok(await p.locator('.class-normalizer').evaluateAll(ns=>ns.every(n=>n.getAttribute('aria-label').endsWith('order 6'))));
        await click('individual');
        assert.equal(await p.locator('.class-normalizer .norm-mark').evaluateAll(nodes=>nodes.filter(n=>getComputedStyle(n).display!=='none').length),1);
        await click('diagram');
        assert.equal(await count('.class-normalizer'),1);
        await click('lattice');
        await click('classnormalizers');
        assert.equal(await count('.class-normalizer'),0);
        await member.click();
      }
      for(const width of [1180,1200,1260,1360]){
        await p.setViewportSize({width,height:810});
        assert.ok(await p.locator('#left .options').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
        assert.ok(await p.locator('#right .subnode text').evaluateAll(texts=>
          texts.every(text=>text.getBoundingClientRect().height>=9)));
      }
      const [lattice]=await Promise.all([p.context().waitForEvent('page'),p.locator('#right .popout').click()]);
      await lattice.waitForSelector('#right.full .subnode');
      assert.equal(await lattice.locator('#right .subnode').count(),key==='S4'?30:26);
      await lattice.close();
    }
    await group('V4rtC4');
    await p.locator('#right [data-sub="h15"]').click();
    await click('mode-quotient');
    assert.equal(await count('#left .quotient-node'),8);
    const coset=p.locator('#left [data-coset="0"]'),radius=()=>coset.locator('circle').getAttribute('r');
    const point=()=>coset.evaluate(el=>{const m=el.transform.baseVal[0].matrix;return [m.e,m.f]});
    const undo=p.locator('[data-do="undo"]');
    assert.ok(await undo.isDisabled());
    const start=await point();
    assert.equal(await radius(),'22');
    await p.locator('#coset-size').press('Home');
    assert.equal(await radius(),'11');
    const box=await coset.locator('circle').boundingBox();
    await p.mouse.move(box.x+box.width/2,box.y+box.height/2);
    await p.mouse.down();
    await p.mouse.move(box.x+box.width/2-35,box.y+box.height/2+25,{steps:5});
    await p.mouse.up();
    const moved=await point();
    assert.ok(moved[0]<start[0]-15 && moved[1]>start[1]+10);
    await coset.press('ArrowRight');
    assert.equal((await point())[0],moved[0]+5);
    await click('undo');
    assert.deepEqual(await point(),moved);
    await click('undo');
    assert.deepEqual(await point(),start);
    assert.equal(await radius(),'11');
    assert.ok(await undo.isDisabled());
    await coset.press('ArrowRight');
    assert.ok(await undo.isEnabled());
    await click('recenter');
    assert.ok(await undo.isDisabled());
    assert.deepEqual(await point(),start);
    assert.equal(await radius(),'22');
    await coset.press('ArrowRight');
    await click('clear');
    await p.locator('#right [data-sub="center"]').click();
    await click('mode-quotient');
    assert.ok(await undo.isDisabled());
    const normalStart=await point();
    await coset.press('ArrowDown');
    assert.notDeepEqual(await point(),normalStart);
    await click('undo');
    assert.deepEqual(await point(),normalStart);
    await checkWidth();
    assert.deepEqual(errors,[]);
    console.log('Comparisons, alternate layouts, additive labels, lattice pop-out, coset dragging, undo and resizing passed on',url);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
