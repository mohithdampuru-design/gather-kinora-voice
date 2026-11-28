import {recordingGuide} from './interface-help.mjs';
let session=null,requestEpoch=0,processing=null;
export async function stopRecording(discard=false){if(discard){requestEpoch++;processing?.abort();processing=null}const current=session;if(!current)return;current.discard=discard;if(current.recorder.state!=='inactive')current.recorder.stop()}
export async function recordAnswer({language,onState,onTranscript,onError}){
 if(session){await stopRecording();return}
 const epoch=++requestEpoch;processing?.abort();processing=null;
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){onError('Audio recording is unavailable here. Open the prototype in Chrome or Edge.');return}
 let stream;const guide=recordingGuide(language);guide.state('permission');
 try{
 onState('Requesting microphone…');stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false});if(epoch!==requestEpoch){stream.getTracks().forEach(t=>t.stop());guide.close();return}
 const mime=['audio/webm;codecs=opus','audio/ogg;codecs=opus','audio/mp4'].find(x=>MediaRecorder.isTypeSupported(x));const recorder=new MediaRecorder(stream,mime?{mimeType:mime}:undefined),chunks=[];
 const current={recorder,stream,discard:false};session=current;
 recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
 let timer,watch,context,clock;
 const cleanup=()=>{clearTimeout(timer);clearInterval(watch);clearInterval(clock);stream.getTracks().forEach(t=>t.stop());context?.close().catch(()=>{});if(session===current)session=null};
 recorder.onerror=()=>{cleanup();guide.close();onError('Audio recording failed. Please retry.')};
 recorder.onstop=async()=>{cleanup();if(current.discard){guide.close();onState('Ready');return}const audio=new Blob(chunks,{type:recorder.mimeType||'audio/webm'});onState('Understanding your answer…');guide.state('processing');const controller=new AbortController();processing=controller;const deadline=setTimeout(()=>controller.abort(),45000);try{const response=await fetch('/api/transcribe',{method:'POST',headers:{'Content-Type':audio.type,'X-Speech-Language':language},body:audio,signal:controller.signal});const data=await response.json();if(!response.ok)throw Error(data.error);if(!data.text?.trim())throw Error('No speech was understood. Please try again.');if(epoch!==requestEpoch)return;await onTranscript(data.text.trim());if(epoch===requestEpoch)onState('Ready')}catch(e){if(epoch===requestEpoch)onError(e.name==='AbortError'?'Voice processing took too long. Retry or continue by typing.':e.message||'The speech service could not connect.')}finally{clearTimeout(deadline);if(processing===controller)processing=null;guide.close()}};
 recorder.start(250);const began=Date.now();guide.state('listening',20);clock=setInterval(()=>guide.state('listening',Math.max(0,20-Math.floor((Date.now()-began)/1000))),1000);onState('● Listening — speak now. Tap to finish.');timer=setTimeout(()=>stopRecording(),20000);
 // End a short answer after speech followed by two seconds of silence.
 const Audio=window.AudioContext||window.webkitAudioContext;if(Audio){try{context=new Audio();const source=context.createMediaStreamSource(stream),analyser=context.createAnalyser();analyser.fftSize=1024;source.connect(analyser);const samples=new Uint8Array(analyser.fftSize);let heard=false,lastVoice=Date.now();watch=setInterval(()=>{analyser.getByteTimeDomainData(samples);const rms=Math.sqrt(samples.reduce((n,v)=>n+(v-128)**2,0)/samples.length)/128;if(rms>.025){heard=true;lastVoice=Date.now()}if(heard&&Date.now()-lastVoice>2000)stopRecording()},100)}catch{}}
 }catch(e){guide.close();if(epoch!==requestEpoch){stream?.getTracks().forEach(t=>t.stop());return}stream?.getTracks().forEach(t=>t.stop());session=null;onError(e.name==='NotAllowedError'?'Microphone permission was denied. Allow the microphone for this site and retry.':e.name==='NotFoundError'?'No microphone was found. Connect a microphone and retry.':'Could not start recording: '+e.name)}
}
