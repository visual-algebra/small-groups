// Keep the distributable independent of HTTP, CDNs, and the workspace path.
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8');
// Change the published URL only when the corresponding asset changes.
const {createHash} = require('node:crypto');
const source = read('index.html');
const versioned = source.replace(/((?:<script defer src|<link rel="stylesheet" href)=")([\w.-]+\.(?:js|css))(?:\?v=[a-f0-9]+)?"/g,
  (_,prefix,file) => {
    const version = createHash('sha256').update(read(file)).digest('hex').slice(0,12);
    return prefix+file+'?v='+version+'"';
  });
if(versioned!==source)fs.writeFileSync(path.join(__dirname,'index.html'),versioned);

const scripts = [];
const page = versioned
  .replace(/^.* data-goatcounter="[^"]+"[^\n]*\n/gm, '')
  .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_,file) => {
    const css = read(file.split('?')[0]).replace(/url\("(fonts\/[^"]+\.woff2)"\)/g, (_,font) =>
      'url("data:font/woff2;base64,'+fs.readFileSync(path.join(__dirname,font)).toString('base64')+'")');
    return '<style>\n/* KaTeX fonts\n'+read('fonts/LICENSE')+'*/\n'+css+'\n</style>';
  })
  .replace(/^[ \t]*<script defer src="([^"]+)"><\/script>\n?/gm, (_,file) => {
    scripts.push('<script>\n'+read(file.split('?')[0])+'\n</script>');return '';
  })
  .replace('</body>',()=>scripts.join('\n')+'\n</body>');
fs.mkdirSync(path.join(__dirname,'dist'),{recursive:true});
fs.writeFileSync(path.join(__dirname,'dist','Small Groups Explorer.html'),page);
