import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import worker from './app/_worker.js';
const root=resolve('app');
const types={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.txt':'text/plain; charset=utf-8'};
// Serve the explicit front-end snapshot only; never backend code or test files.
const blocked=new Set(['sarvam-worker.mjs','report-server.mjs','report-scheduler.mjs']);
export async function staticResponse(request){
  let path;try{path=decodeURIComponent(new URL(request.url).pathname)}catch{return new Response('Bad path',{status:400})}
  if(request.method!=='GET'&&request.method!=='HEAD')return new Response('Use GET',{status:405});
  const file=resolve(root,'.'+(path==='/'?'/index.html':path));
  const name=file.slice(root.length+1);
  if(!file.startsWith(root+sep)||name.includes(sep)||name.startsWith('_')||name.startsWith('.')||blocked.has(name)||name.endsWith('-tests.mjs')||!types[extname(file)])return new Response('Not found',{status:404});
  try{const data=await readFile(file);return new Response(request.method==='HEAD'?null:data,{headers:{'Content-Type':types[extname(file)],'X-Content-Type-Options':'nosniff','Cache-Control':'no-cache'}})}catch{return new Response('Not found',{status:404})}
}
export function createServer(){return http.createServer(async(req,res)=>{
  try{
    const chunks=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>1100000){res.writeHead(413);res.end('Body too large');return}chunks.push(chunk)}
    const headers=new Headers();for(const [k,v]of Object.entries(req.headers))if(v!==undefined)headers.set(k,Array.isArray(v)?v.join(','):v);
    headers.set('CF-Connecting-IP',req.socket.remoteAddress||'local');
    const url=new URL(req.url,'http://'+(req.headers.host||'localhost:3000'));
    const request=new Request(url,{method:req.method,headers,...(!['GET','HEAD'].includes(req.method)?{body:Buffer.concat(chunks)}:{})});
    // Email jobs deliberately require Cloudflare KV and the scheduled production worker.
    const response=await worker.fetch(request,{SARVAM_API_KEY:process.env.SARVAM_API_KEY||'',ASSETS:{fetch:staticResponse}});
    res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));
  }catch{res.writeHead(500,{'Content-Type':'application/json'});res.end(JSON.stringify({error:'Local server could not complete the request.'}))}
})}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const server=createServer();server.listen(Number(process.env.PORT||3000),process.env.HOST||'127.0.0.1',()=>console.log('Gather: http://localhost:'+(process.env.PORT||3000)));
}
