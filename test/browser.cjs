const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const A=require('../algebra.js');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const p=await browser.newPage({viewport:{width:1360,height:840},reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    p.setDefaultTimeout(3200);
    const click=id=>p.locator('[data-do="'+id+'"]:visible').first().click();
    const subgroup=id=>p.locator('[data-sub="'+id+'"]').click();
    const count=sel=>p.locator(sel).count();
    const text=sel=>p.locator(sel).first().textContent();
    async function open(file){
      await p.goto(pathToFileURL(path.resolve(file)).href);
      await p.evaluate(()=>document.fonts.ready);
      assert.equal(await count('.vertex'),8);
      assert.equal(await count('.cover'),15);
      assert.equal(await count('.subnode'),10);
      assert.equal(await p.locator('#intro a').getAttribute('target'),'_blank');
      assert.equal(await p.locator('#intro a').getAttribute('href'),'https://www.lmfdb.org/Groups/Abstract/8.3');
      assert.deepEqual(await p.locator('footer a').evaluateAll(nodes=>nodes.map(el=>el.href)),[
        'https://www.math.clemson.edu/~macaule/','https://visual-algebra.github.io/',
        'https://www.math.clemson.edu/~macaule/visualalgebra/youtube/index.html']);
      assert.deepEqual(await p.locator('.axis').allTextContents(),['Index1248','Order8421']);
      assert.equal(await p.evaluate(()=>document.fonts.check('18px Book')&&document.fonts.check('18px Letter')),true);
    }
    async function checkWidths(){
      const failures=await p.evaluate(()=>{
        const over=[];
        if(document.documentElement.scrollWidth>innerWidth+1)over.push('page overflow');
        const title=document.querySelector('h1').getBoundingClientRect();
        const brand=document.querySelector('.brand span').getBoundingClientRect();
        if(title.left<brand.right && title.top<brand.bottom)over.push('title/brand overlap');
        for(const item of document.querySelectorAll('.tabs,.options,.sub-info,.caption,.identity,.try,.header,.prompt,.modes')){
          if(item.scrollWidth>item.clientWidth+2)over.push(item.className+' overflow '+(item.scrollWidth-item.clientWidth));
        }
        for(const node of document.querySelectorAll('.subnode text,.vertex text')){
          const box=node.getBoundingClientRect(), parent=node.closest('section').getBoundingClientRect();
          if(parent.width>0 && (box.left<parent.left || box.right>parent.right))over.push(node.textContent+' clipped');
        }
        return over;
      });
      if(failures.length)errors.push(JSON.stringify(p.viewportSize())+': '+failures.join(', '));
    }
    await open('index.html');
    await click('menu-notation');await click('labels-square');
    assert.equal(await count('.tiles'),8);
    assert.equal((await text('[data-v="1"] .tiles')).replace(/\s/g,''),'2341');
    await click('menu-types');await click('type-mini');
    assert.equal(await count('.miniature'),10);
    await subgroup('corners');
    assert.equal(await count('.vertex.active'),4);
    await click('reset');
    await p.locator('[data-v="5"]').hover();
    assert.equal(await count('.subnode.preview'),1);
    await p.locator('[data-v="5"]').click();
    assert.equal(await count('.vertex.active'),2);
    await click('menu-notation');await click('labels-fr');
    assert.match(await text('[data-v="5"]'),/fr3/);
    await click('mode-left');assert.equal(await count('.coset'),4);
    await click('mode-right');await click('mode-compare');assert.equal(await count('.coset'),8);
    await click('mode-normalizer');assert.equal(await count('.subnode.secondary'),1);
    await click('mode-conjugates');assert.equal(await count('.subnode.secondary'),2);
    await click('mode-failure');assert.equal(await count('.link:not(.dim)'),2);
    await click('reset');await click('menu-gens');await click('toggle-4');await click('done');
    assert.equal(await count('.link'),8);
    assert.match(await text('#caption'),/2 components/);
    await click('menu-gens');await click('clear-gens');await click('done');
    assert.equal(await count('.link'),0);
    await click('menu-gens');await click('gens-pair');await click('done');
    assert.equal(await count('.link'),8);
    assert.deepEqual(await p.locator('#left .vertex text').allTextContents(),['1','st','stst','ts','s','sts','tst','t']);
    await click('view-square');
    assert.equal(await count('.axis-choice'),5);
    const axis=p.locator('.axis-choice[data-v="7"] rect');
    await axis.hover();
    assert.match(await text('#caption'),/CG\(t\) = ⟨t, sts⟩/);
    await axis.click();
    assert.match(await text('.centralizer'),/commute/);
    await p.locator('.centralizer .pick').click();
    assert.equal(await count('.axis-choice.active'),2);
    await click('view-graph');assert.equal(await count('.vertex.active'),4);
    await click('clear');
    await click('menu-notation');await click('labels-rf');
    assert.equal(await count('.link'),8);
    await click('menu-notation');await click('labels-st');
    await click('view-cycle');assert.equal(await count('.vertex'),8);
    await click('diagram');assert.equal(await count('.subnode'),8);
    await click('menu-types');await click('type-iso');await click('normal');
    assert.equal(await count('.subnode.normal'),6);
    await click('menu-axis');await click('axis-index');assert.match(await text('.axis'),/Order/);
    await click('axis-order');assert.equal(await count('.axis'),0);
    await click('axis-index');assert.match(await text('.axis'),/Index/);
    await p.keyboard.press('Escape');
    await click('reset');await click('view-table');
    assert.equal(await count('td'),64);
    await click('menu-sort');await click('sort-center');await p.mouse.move(0,0);
    assert.equal(await count('.break'),4);
    assert.match(await text('#caption'),/Each block/);
    await subgroup('f');
    assert.match(await text('#caption'),/Some blocks/);
    await click('menu-sort');await click('side-right');await click('sort-f');await p.mouse.move(0,0);
    assert.match(await text('#caption'),/Right/);
    await p.locator('[data-cell="4,1"]').click();
    assert.match(await text('#caption'),/f · r = r3f/);
    await click('reset');await click('normal');
    for(const h of A.subgroups.filter(h=>h.normal)){
      await subgroup(h.id);
      await click('collapse');
      if(h.index!==8)assert.equal(await count('.quotient-node'),h.index);
      assert.equal(await count('.subnode:not(.dim)'),A.subgroups.filter(k=>A.contains(k.members,h.members)).length);
      await click('collapse');await click('clear');
    }
    await click('properties');
    assert.match(await text('.facts'),/Dihedral group of order 8\s+Also known asSymmetries of the square/);
    assert.equal(await text('.facts .prime'),'′');
    await p.locator('.autos summary').click();
    assert.equal(await count('.images>div:visible'),8);
    await p.locator('.autos summary').click();
    assert.equal(await count('.orbit'),4);
    assert.equal(await count('.orbit .pick:visible'),4);
    const r=await p.locator('.drag-bar').boundingBox();
    await p.mouse.move(r.x+100,r.y+25);await p.mouse.down();
    await p.mouse.move(r.x+45,r.y+25,{steps:3});await p.mouse.up();
    assert.ok(Math.abs((await p.locator('.drag-bar').boundingBox()).x-r.x+55)<2);
    await p.locator('.orbit summary').first().click();
    assert.equal(await count('.orbit .pick:visible'),5);
    await click('product-sides-rf');
    assert.equal(await count('.subnode.secondary'),1);
    await click('help');await p.keyboard.press('Escape');
    await click('expand-left');assert.equal(await count('#right:visible'),0);
    await p.keyboard.press('Escape');
    assert.equal(await count('#right:visible'),1);
    await click('reset');await click('triple');
    assert.equal(await count('.vertex'),16);
    await click('subclasses');assert.equal(await count('.class-ring'),2);
    assert.equal(await count('.class-ring[data-members*=" "]'),2);
    assert.equal(await count('.subnode.singleton'),6);
    assert.equal(await count('.subnode.normal'),0);
    const singleton=()=>p.locator('[data-sub="center"] .outline').evaluate(el=>{
      const style=getComputedStyle(el);
      return [style.strokeDasharray,style.fill];
    });
    assert.notEqual((await singleton())[0],'none');
    assert.ok(['transparent','rgba(0, 0, 0, 0)'].includes((await singleton())[1]));
    assert.equal(await text('[data-do="cyclecolors"]'),'Color both graphs by conjugacy class');
    await p.locator('[data-sub="center"]').hover();
    assert.match(await text('#counts'),/Center Z\(G\) =/);
    await click('normal');
    assert.equal(await count('.class-ring'),2);
    assert.equal(await count('.subnode.normal'),6);
    const border=await p.locator('.subnode.normal .outline').first().evaluate(el=>{
      const style=getComputedStyle(el);
      return [style.strokeDasharray,style.fill];
    });
    assert.notEqual(border[0],'none');
    assert.equal(border[1],'rgb(223, 245, 235)');
    assert.equal(await count('.subnode.singleton'),0);
    await click('subclasses');
    assert.equal(await count('.class-ring'),0);
    assert.equal(await count('.subnode.normal'),6);
    assert.deepEqual(await singleton(),border);
    await click('subclasses');
    await click('normal');
    assert.equal(await count('#classes:visible'),1);
    assert.equal(await count('.box.central'),2);assert.equal(await count('.box.noncentral'),3);
    assert.equal(await count('.vertex .disc[fill="#dfe1e3"]'),16);
    await click('classcolor');
    for(const section of ['#left','#middle']){
      const fills=await p.locator(section+' .vertex .disc').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('fill')));
      assert.equal(new Set(fills).size,5);
      for(const c of A.elementClasses)assert.equal(new Set(c.map(x=>fills[x])).size,1);
    }
    await p.locator('#classes [data-box="4,6"]').press('Enter');
    assert.equal(await count('#right .class-cyclic'),2);
    assert.equal(await count('#right .class-centralizer'),1);
    await click('individual');
    assert.equal(await count('#right .class-cyclic'),1);
    assert.equal(await count('[data-sub="f"].class-cyclic'),1);
    assert.equal(await count('[data-sub="sides"].class-centralizer'),1);
    await p.locator('#classes [data-member="6"]').click();
    assert.equal(await count('[data-sub="r2f"].class-cyclic'),1);
    await p.locator('#classes [data-member="1"]').click();await p.mouse.move(0,0);
    assert.equal(await count('[data-sub="rot"].class-cyclic.class-centralizer'),1);
    assert.equal(await count('.vertex.box-active'),4);
    await p.keyboard.press('Escape');assert.equal(await count('.vertex.box-active'),0);
    await click('cyclecolors');
    assert.equal(await count('.vertex .disc[fill="#dfe1e3"]'),16);
    await click('classcolor');
    await subgroup('f');
    assert.equal(await count('#left .vertex.active'),2);
    assert.equal(await count('#middle .vertex.active'),2);
    await click('mode-compare');
    assert.equal(await count('.compare-grid figure'),2);
    assert.equal(await count('.box.common'),4);assert.equal(await count('.box.different'),4);
    await p.locator('.compare-grid .different').first().hover();
    assert.equal(await count('.vertex.box-active'),4);
    await click('mode-quotient');assert.equal(await count('.quotient-node'),4);
    assert.equal(await text('[data-do="mode-quotient"]'),'Quotient G-set');
    await click('loops');assert.equal(await count('.action-edge[data-gen="4"]'),1);
    assert.equal(await count('.quotient-node'),4);
    await click('loops');
    assert.equal(await count('.action-edge[data-gen="1"]'),4);
    assert.equal(await count('.action-edge[data-gen="4"]'),3);
    await p.locator('[data-coset="1"]').click();await p.mouse.move(0,0);
    assert.equal(await count('#middle .vertex.box-active'),2);
    await click('menu-gens');await click('toggle-1');await click('done');
    assert.equal(await count('.quotient-node'),4);
    assert.match(await text('#caption'),/3 components/);
    await click('collapse');assert.equal(await count('#left .vertex'),8);
    await click('mode-failure');assert.equal(await count('.link:not(.dim)'),2);
    await subgroup('center');await click('mode-quotient');
    assert.match(await text('[data-do="mode-quotient"]'),/Quotient group · V4/);
    assert.equal(await count('.quotient-node'),4);
    assert.deepEqual(await p.locator('.axis').allTextContents(),['Index124','Order421']);
    await click('classes');await click('classes');
    assert.equal(await count('.quotient-node'),4);
    await click('clear');
    for (const h of A.subgroups) {
      await subgroup(h.id);
      for(const panel of ['#left','#middle']){
        const chosen=await p.locator(panel+' .vertex.active').evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.v)));
        assert.deepEqual(chosen,h.members);
      }
      await click('mode-compare');
      assert.equal(await count('.box.coset'),2*h.index);
      assert.equal(await count('.box.common'),2*A.byId[h.normalizer].members.length/h.members.length);
      await click('mode-quotient');
      assert.equal(await count('#left '+(h.id==='e'?'.vertex':'.quotient-node')),h.index);
      await click('clear');
    }
    console.log('Linked views, labels, generator editor, cosets, normality and six quotients passed.');
    await open('dist/Small Groups Explorer.html');
    await p.emulateMedia({reducedMotion:'no-preference'});
    await click('diagram');await p.waitForTimeout(550);
    await click('lattice');await p.waitForTimeout(550);
    await click('normal');await subgroup('center');await click('collapse');
    await p.waitForTimeout(830);
    assert.equal(await count('.transition-layer'),0);
    assert.equal(await count('.quotient-node'),4);
    await click('collapse');await p.waitForTimeout(830);
    assert.equal(await count('.transition-layer'),0);
    await p.emulateMedia({reducedMotion:'reduce'});
    await click('reset');
    const checkLayouts=async()=>{
      for(const width of [1440,1321,1280,1191,1100,1061,1024,981,960,901,820,700,651,620,520,511,501,450,390,375,360,320]){
        await p.setViewportSize({width,height:800});
        await checkWidths();
      }
    };
    await checkLayouts();
    await click('menu-types');await click('type-iso');
    await click('menu-gens');await click('toggle-2');await click('toggle-6');await click('done');
    await subgroup('r3f');await checkLayouts();
    await click('view-table');await click('mode-left');await checkLayouts();
    await p.setViewportSize({width:390,height:844});
    await click('menu-sort');await click('sort-center');
    await click('mode-quotient');
    assert.equal(await count('.quotient-node'),4);
    await p.setViewportSize({width:1360,height:840});
    await click('reset');await click('triple');await click('subclasses');
    await subgroup('f');await click('mode-compare');await checkLayouts();
    await click('mode-quotient');await checkLayouts();
    await click('view-square');await click('menu-notation');await click('labels-st');await checkLayouts();
    for(const n of [3,5,6]){
      const a=A.dihedral(n);
      await p.setViewportSize({width:1360,height:850});
      await click('menu-group');await click('group-'+n);await click('reset');
      assert.equal(await count('.vertex'),a.size);
      assert.equal(await count('.subnode'),a.subgroups.length);
      assert.equal(await count('#classes .box'),a.elementClasses.length);
      assert.equal(await count('#classes:visible'),1);
      await click('properties');
      assert.equal(await count('.images>div'),a.automorphisms.length);
      await click('close');
      await click('subclasses');
      assert.equal(await count('.class-ring'),a.subgroups.filter(h=>h.rep===h.id&&!h.normal).length);
      await click('diagram');assert.equal(await count('.subnode'),a.subgroups.filter(h=>h.rep===h.id).length);
      await click('lattice');
      await click('triple');
      await click('menu-notation');await click(n===3?'labels-perm':'labels-st');
      if(n===3)assert.deepEqual(await p.locator('#left .vertex text').allTextContents(),['1','(123)','(132)','(23)','(13)','(12)']);
      await checkLayouts();
      await p.setViewportSize({width:1340,height:860});
      await click('view-square');assert.equal(await count('.axis-choice'),n+1);
      await p.locator('#left [data-v="'+n+'"] rect').click();
      assert.equal(await count('#middle .vertex.active'),2);
      await click('mode-quotient');assert.equal(await count('.quotient-node'),n);
      await click('mode-compare');assert.equal(await count('.compare-grid .box'),2*n);
      await checkLayouts();
      await p.setViewportSize({width:1340,height:860});await click('clear');
      await click('view-table');assert.equal(await count('td'),a.size**2);
      await click('menu-sort');await click('sort-rot');
      await click('mode-quotient');assert.equal(await count('.quotient-node'),2);
      await click('clear');
      if(n===6){
        await subgroup('center');await click('mode-quotient');assert.equal(await count('.quotient-node'),6);
      }
      await click('reset');
      await click('menu-notation');await click('labels-perm');
      await click('triple');
      await checkLayouts();
      await p.setViewportSize({width:1340,height:860});
      await click('view-square');
      assert.equal(await count('.axis-choice'),n+1);
      await click('view-table');
      assert.equal(await count('td'),a.size**2);
      console.log('Verified D'+n+' labels, properties, linked polygon, cosets, quotients and table.');
    }
    for(const a of [A,A.dihedral(6),A.dicyclic(4),A.dicyclic(6)]){
      await p.setViewportSize({width:1360,height:840});
      await click('menu-group');await click('group-'+(a.dic?a.key:a.n));await click('reset');
      assert.equal(new URL(p.url()).hash,'#'+a.key);
      await click('subclasses');
      assert.equal(await count('.subnode.singleton'),a.subgroups.filter(h=>h.normal).length);
      if(a.quaternion)assert.equal(await count('.class-ring'),0);
      else assert.equal(await p.locator('.class-ring').first().evaluate(el=>getComputedStyle(el).fill),'none');
      if(!a.dic){
        const pairs=a.n===4?[['sides','r2f'],['corners','r3f']]:[['v0','r3f'],['v1','rf'],['v2','r5f']];
        for(const [top,bottom] of pairs)assert.ok(await p.locator('[data-top="'+top+'"][data-bottom="'+bottom+'"]').evaluate(el=>el.getAttribute('x1')===el.getAttribute('x2')));
      }
      await click('triple');
      await click('properties');
      assert.equal(await count('.matrix-grid'),a.quaternion?3:2);
      assert.equal(await count('.images>div'),a.automorphisms.length);
      await click('labels-matrix');
      assert.equal(await count('.matrix-label'),2*a.size);
      await subgroup('center');
      assert.equal(await count('.vertex.active .matrix-label'),4);
      await click('menu-notation');await click('labels-rs');
      assert.equal(await count('.matrix-label'),0);
      assert.equal(await text('#left [data-v="'+a.n+'"] text'),'s');
      if(!a.dic)continue;
      assert.equal(await count('[data-do="view-square"]'),0);
      assert.equal(await count('.link'),a.size*2);
      await click('mode-quotient');assert.equal(await count('.quotient-node'),a.n);
      await click('clear');
      await click('menu-notation');await click('labels-quat');
      assert.equal(await text('#left [data-v="'+a.n+'"] text'),'j');
      await click('menu-gens');await p.selectOption('#layout','octagon');await click('done');
      await click('menu-notation');await click('labels-matrix');
      await checkLayouts();
      await p.setViewportSize({width:1360,height:840});
      await click('menu-types');await click('type-mini');
      assert.equal(await count('.dic-mini'),a.subgroups.length);
      await subgroup('s');await click('mode-compare');
      assert.equal(await count('.compare-grid .box'),a.n);
      await click('view-table');assert.equal(await count('td'),a.size**2);
      await click('menu-sort');await click('sort-center');
      if(!a.quaternion){
        await subgroup('thirds');await click('mode-quotient');
        assert.equal(await count('.quotient-node'),4);
        assert.equal(await count('#left .figure path[transform]'),4);
      }
      console.log('Verified '+a.key+' graphs, subgroup selection, notation, matrices and quotients.');
    }
    assert.deepEqual(errors,[]);
    console.log('Portable app, animations, keyboard and responsive checks passed.');
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
