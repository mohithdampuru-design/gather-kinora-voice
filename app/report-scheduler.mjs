export default {
 async scheduled(event,env,ctx){
  ctx.waitUntil((async()=>{
   if(!env.REPORT_DISPATCH_KEY)throw Error('Report scheduler is not connected');
   const response=await fetch('https://kinora-voice-assistant.pages.dev/api/reports/run',{method:'POST',headers:{Authorization:'Bearer '+env.REPORT_DISPATCH_KEY,'Content-Type':'application/json'},body:JSON.stringify({scheduledTime:event.scheduledTime})});
   if(!response.ok)throw Error('Report delivery failed: '+response.status);
   const result=await response.json();if(result.failed)throw Error('Some email reports could not be sent');
  })());
 },
 async fetch(){return new Response('Gather daily report scheduler',{headers:{'Content-Type':'text/plain'}})}
};
