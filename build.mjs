import {execFileSync} from 'node:child_process';
import {readFileSync as read,writeFileSync as write,mkdirSync,cpSync} from 'node:fs';
const source=path=>read(path,'utf8');
const seed=JSON.parse(source('specification/seed.json'));
const files=Object.fromEntries(seed.objects.filter(o=>o.kind==='artifact').map(o=>[o.id,read('specification/'+o.revision.body.path).toString('base64')]));
const domain=source('src/domain.js'), schemas=domain.slice(0,domain.indexOf('const links='));
const assets={'/':['text/html; charset=utf-8',source('src/index.html')],'/style.css':['text/css',source('src/style.css')],'/client.js':['text/javascript',schemas+source('src/client.js')],'/plate.svg':['image/svg+xml',source('src/plate.svg')]};
mkdirSync('dist/server',{recursive:true});execFileSync('python3',['sourcepack.py']);const software=read('dist/server/software.zip').toString('base64');write('dist/server/index.js','const SOFTWARE='+JSON.stringify(software)+';const SEED='+JSON.stringify(seed)+',FILES='+JSON.stringify(files)+',STATIC='+JSON.stringify(assets)+';\n'+domain+source('src/archive.js')+source('src/server.js'));mkdirSync('dist/.openai',{recursive:true});cpSync('drizzle','dist/.openai/drizzle',{recursive:true});cpSync('.openai/hosting.json','dist/.openai/hosting.json');
