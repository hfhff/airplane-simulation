const fs = require('node:fs')
const path = require('node:path')
const esbuild = require('esbuild')
process.chdir(path.join(__dirname,'src'))
require('./src/verify.cjs')
const read = file => fs.readFileSync(file,'utf8')
const encode = file => fs.readFileSync(file,'base64')
const code = esbuild.buildSync({
  entryPoints:[path.join(process.cwd(),'main.js')],
  bundle:true, minify:true, write:false
}).outputFiles[0].text
const license = read(path.join(path.dirname(require.resolve('three')),'../LICENSE'))
const html = ['head','geo.js','fine.js','close.js','clips.js','world.js'].map(read).join('') +
  "const TAKE='" + encode('smooth.mp3') + "';const SKY=\"data:image/jpeg;base64," +
  encode('small.jpg') + "\";\n" + code + '</script><!--\n' + license + '--></html>\n'
fs.writeFileSync('../index.html',html)
