import {getAccountSession} from './auth.mjs';
export async function showGuestMessage(language='en-IN'){
 // Wait for Firebase to restore the session; a loading session is not a guest.
 try{if(await getAccountSession())return}catch{return}
 if(document.querySelector('.guest-notice'))return;
 const te=language==='te-IN',dialog=document.createElement('dialog');dialog.className='guest-notice';dialog.setAttribute('aria-labelledby','guest-title');
 const icon=document.createElement('div');icon.className='tour-icon';icon.textContent='✦';icon.setAttribute('aria-hidden','true');
 const title=document.createElement('h2');title.id='guest-title';title.textContent=te?'అతిథిగా ప్రారంభించండి':'Start exploring as a guest';
 const message=document.createElement('p');message.textContent=te?'అతిథిగా అన్ని ఫీచర్లను ఉపయోగించండి: వాయిస్ ఆదాయం, ఖర్చులు, నా రోజు, గుర్తింపులు, గ్రాఫ్‌లు, తొలగింపు, రద్దు మరియు డేటా డౌన్‌లోడ్. వాయిస్ పరిమితి ఖాతా వినియోగదారులతో సమానంగా ఉంటుంది.':'Enjoy full access as a guest: voice income and expenses, My Day, reminders, graphs, delete and undo, and data downloads. You get the same voice allowance as account users.';
 const note=document.createElement('p');note.className='speech-note';note.textContent=te?'అన్ని ఫీచర్లు అతిథిగా అందుబాటులో ఉన్నాయి. ఎప్పుడైనా పై బటన్‌లతో ఖాతా సృష్టించవచ్చు. 5 రోజుల అతిథి గడువు ఇంకా అమలులో లేదు. వాయిస్ సేవ క్రెడిట్లు మరియు సాధారణ పరిమితులకు లోబడి ఉంటుంది.':'All features remain available as a guest. You can create an account anytime using the buttons at the top. The planned 5-day guest expiry is not enforced yet. Voice is subject to shared service limits and provider credits.';
 const button=document.createElement('button');button.className='btn primary';button.textContent=te?'అతిథిగా కొనసాగించండి':'Continue as guest';const previous=document.activeElement;const close=()=>{dialog.close();dialog.remove();if(previous?.isConnected)previous.focus()};button.onclick=close;dialog.addEventListener('cancel',e=>{e.preventDefault();close()});dialog.append(icon,title,message,note,button);document.body.append(dialog);dialog.showModal();button.focus();
}
