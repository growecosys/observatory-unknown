import './build.mjs';import {createServer} from 'node:http';import {mkdirSync} from 'node:fs';import {database} from './local-db.mjs';import worker from './dist/server/index.js';
mkdirSync('.local',{recursive:true,mode:0o700});const db=database(process.env.OBS_DB||'.local/observatory.sqlite');
const i=process.argv.indexOf('--port'),port=Number(process.env.PORT||(i>=0?process.argv[i+1]:5173));
const preview=process.env.SITES_MANAGED_LINUX_CONTAINER==='1'&&process.argv.includes('--host');
createServer(async(req,res)=>{try{const host=req.headers.host||'';if(!preview&&!['localhost','127.0.0.1','[::1]'].some(x=>host===x||host.startsWith(x+':'))){res.writeHead(403).end();return}
 const headers=new Headers(req.headers);headers.set('oai-authenticated-user-id',process.env.OBS_LOCAL_ID||'local-investigator');const parts=[];let n=0;for await(const chunk of req){n+=chunk.length;if(n>4700000){res.writeHead(413).end();return}parts.push(chunk)}
 const r=await worker.fetch(new Request('http://'+host+req.url,{method:req.method,headers,body:parts.length?Buffer.concat(parts):undefined}),{DB:db});res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()))}catch{res.writeHead(500).end()}}).listen(port,preview?'0.0.0.0':'127.0.0.1',()=>console.log('Observatory listening on port '+port));
