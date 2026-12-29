const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const route='D6',expected=3;
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    const page=await browser.newPage({viewport:{width:1350,height:930}});
    page.setDefaultTimeout(6000);
    const download=async button=>{
      const [file]=await Promise.all([page.waitForEvent('download'),button.click()]);
      return fs.readFileSync(await file.path());
    };
    for(const file of ['index.html','dist/'+fs.readdirSync('dist').find(x=>x.endsWith('.html'))]){
      await page.goto(pathToFileURL(path.resolve(file)).href+'#'+route);
      const buttons=page.locator('.view-tikz:visible');
      await buttons.first().waitFor();
      assert.equal(await buttons.count(),expected);
      for(const [i,button] of (await buttons.all()).entries()){
        await button.click();
        const box=page.locator('#tikz-view'),select=box.locator('select'),pkg=box.locator('a[download]');
        await select.selectOption('generic');
        assert.equal(await pkg.isVisible(),false);
        const generic=await box.locator('textarea').inputValue();
        assert.match(generic,/\\begin\{tikzpicture\}/);
        assert.doesNotMatch(generic,/undefined|NaN|Infinity|vaColor/);
        await select.selectOption('va');
        assert.deepEqual(await download(pkg),fs.readFileSync('visualalgebra.sty'));
        const code=await box.locator('textarea').inputValue();
        if(!i)assert.match(code,/\\colorlet\{/);
        for(const picture of [generic,code]){
          assert.doesNotMatch(picture,/vaColor|line width=[0-9]/);
          assert.match(picture,/\\def\\[A-Za-z]+Width\{/);
          assert.ok(picture.includes('scale=\\labelScale'));
        }
        if(!i)for(const style of ['rr','bb'])assert.ok(code.includes('\\path['+style+','));
        await box.locator('.primary').click();
        await box.getByText('Copied!',{exact:true}).waitFor();
        const standalone=(await download(box.locator('.outlink'))).toString();
        assert.ok(standalone.includes(code)&&standalone.includes('\\usepackage{visualalgebra}'));
        await page.keyboard.press('Escape');
        await box.waitFor({state:'hidden'});
      }
      await page.locator('[data-do=cyclecolors]').click();
      await page.locator('#left .view-tikz').click();
      for(const format of ['generic','va']){
        await page.locator('#tikz-view select').selectOption(format);
        const code=await page.locator('#tikz-view textarea').inputValue();
        for(const name of ['classFill','rEdge','fEdge'])assert.ok(code.includes('{'+name+'}'),name);
      }
      await page.keyboard.press('Escape');
      console.log(file,'passed');
    }
  }finally{await browser.close()}
})();
