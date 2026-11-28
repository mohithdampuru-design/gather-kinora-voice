const greetings={
 'en-IN':['Welcome to Gather. Take a breath. Let’s make your day a little easier.','Welcome to Gather','Your day, a little calmer.','Speak. Plan. Keep life moving.','Continue','Skip welcome','Hear welcome','Pause motion','Resume motion'],
 'te-IN':['గ్యాదర్‌కు స్వాగతం. ప్రశాంతంగా ఉండండి. మీ రోజును మరింత సులభం చేద్దాం.','గ్యాదర్‌కు స్వాగతం','మీ రోజుకు కాస్త ప్రశాంతత.','మాట్లాడండి. ప్రణాళిక చేసుకోండి. ముందుకు సాగండి.','కొనసాగించు','స్వాగతం దాటవేయి','స్వాగతం వినండి','కదలిక ఆపు','కదలిక కొనసాగించు'],
 'hi-IN':['गैदर में आपका स्वागत है। एक पल सुकून लें। चलिए आपके दिन को थोड़ा आसान बनाते हैं।','गैदर में आपका स्वागत है','आपके दिन में थोड़ा सुकून।','बोलें। योजना बनाएँ। आगे बढ़ें।','आगे बढ़ें','स्वागत छोड़ें','स्वागत सुनें','हलचल रोकें','हलचल चलाएँ'],
 'kn-IN':['ಗ್ಯಾದರ್‌ಗೆ ಸ್ವಾಗತ. ನೆಮ್ಮದಿಯ ಕ್ಷಣ ತೆಗೆದುಕೊಳ್ಳಿ. ನಿಮ್ಮ ದಿನವನ್ನು ಸ್ವಲ್ಪ ಸುಲಭವಾಗಿಸೋಣ.','ಗ್ಯಾದರ್‌ಗೆ ಸ್ವಾಗತ','ನಿಮ್ಮ ದಿನಕ್ಕೆ ಸ್ವಲ್ಪ ನೆಮ್ಮದಿ.','ಮಾತನಾಡಿ. ಯೋಜಿಸಿ. ಮುಂದೆ ಸಾಗಿರಿ.','ಮುಂದುವರಿಸಿ','ಸ್ವಾಗತ ಬಿಟ್ಟುಬಿಡಿ','ಸ್ವಾಗತ ಕೇಳಿ','ಚಲನೆ ನಿಲ್ಲಿಸಿ','ಚಲನೆ ಮುಂದುವರಿಸಿ'],
 'ta-IN':['கேதருக்கு வரவேற்கிறோம். ஒரு நிமிடம் அமைதியாக இருங்கள். உங்கள் நாளை கொஞ்சம் எளிதாக்குவோம்.','கேதருக்கு வரவேற்கிறோம்','உங்கள் நாளில் சிறிது அமைதி.','பேசுங்கள். திட்டமிடுங்கள். முன்னேறுங்கள்.','தொடரவும்','வரவேற்பை தவிர்','வரவேற்பைக் கேள்','அசைவை நிறுத்து','அசைவை தொடங்கு'],
 'ml-IN':['ഗാദറിലേക്ക് സ്വാഗതം. ഒരു നിമിഷം ശാന്തമാകാം. നിങ്ങളുടെ ദിവസം കുറച്ചുകൂടി എളുപ്പമാക്കാം.','ഗാദറിലേക്ക് സ്വാഗതം','നിങ്ങളുടെ ദിവസത്തിന് അൽപം ശാന്തത.','സംസാരിക്കൂ. പദ്ധതിയിടൂ. മുന്നോട്ട് പോകൂ.','തുടരുക','സ്വാഗതം ഒഴിവാക്കുക','സ്വാഗതം കേൾക്കുക','ചലനം നിർത്തുക','ചലനം തുടരുക']};
export function showMountainWelcome({uiLanguage='en-IN',language='en-IN',say,stop,onContinue}){
 const ui=greetings[uiLanguage]||greetings['en-IN'],voice=greetings[language]||greetings['en-IN'];
 const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n};
 const scene=el('dialog',null,'mountain-welcome cinematic-welcome');scene.dataset.stage='loading';scene.setAttribute('aria-labelledby','mountain-title');
 const picture=el('img',null,'mountain-background');picture.src='/mountain-storm.png';picture.alt='';picture.width=1536;picture.height=1024;picture.decoding='async';scene.append(picture);
 for(const cls of ['mountain-shade','storm-atmosphere','mountain-clouds cloud-near','mountain-clouds cloud-far','ice-lightning','frost-beam','freeze-impact','frozen-water','ice-sparks']){const layer=el('div',null,cls);layer.setAttribute('aria-hidden','true');scene.append(layer)}
 const owl=el('div',null,'flying-owl');owl.setAttribute('role','img');owl.setAttribute('aria-label','Gather’s flying snowy owl');for(const cls of ['owl-wing owl-wing-left','owl-wing owl-wing-right','owl-body'])owl.append(el('div',null,cls));scene.append(owl);
 const frost=scene.querySelector('.frozen-water'),ns='http://www.w3.org/2000/svg',cracks=document.createElementNS(ns,'svg');cracks.setAttribute('viewBox','0 0 1200 300');cracks.setAttribute('preserveAspectRatio','none');const path=document.createElementNS(ns,'path');path.setAttribute('d','M600 80L470 112L380 70L290 133L155 107L0 178M600 80L735 110L800 64L930 138L1080 113L1200 173M600 80L570 170L480 210L450 300M570 170L660 210L710 300M380 70L365 8M290 133L243 223L127 268M930 138L960 241L1110 290M735 110L695 5M480 210L355 277M800 64L840 8');path.setAttribute('fill','none');path.setAttribute('stroke','#edffff');path.setAttribute('stroke-width','2');cracks.append(path);frost.append(cracks);
 const brand=el('div','GATHER · KINORA','cinematic-brand');scene.append(brand);
 const card=el('section',null,'frost-greeting');card.setAttribute('aria-live','polite');card.hidden=true;card.append(el('p',ui[2],'mountain-eyebrow'));const heading=el('h1',ui[1]);heading.id='mountain-title';card.append(heading,el('p',ui[3],'mountain-description'));const continueButton=el('button',ui[4],'btn primary mountain-continue');continueButton.type='button';card.append(continueButton);scene.append(card);
 const loading=el('p',ui[2],'cinematic-loading');loading.setAttribute('role','status');scene.append(loading);
 let finished=false,revealed=false;const timers=[];
 const finish=()=>{if(finished)return;finished=true;timers.forEach(clearTimeout);stop();scene.close();scene.remove();onContinue()};
 const reveal=()=>{if(finished||revealed)return;revealed=true;scene.dataset.stage='greeting';card.hidden=false;loading.hidden=true;continueButton.focus();say(voice[0],language).catch(()=>{})};
 const schedule=(fn,ms)=>timers.push(setTimeout(()=>{if(!finished)fn()},ms));continueButton.onclick=finish;
 scene.addEventListener('cancel',event=>{event.preventDefault();finish()});document.body.append(scene);scene.showModal();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;if(reduced){scene.classList.add('cinematic-reduced');reveal();return}
 const asset=new Image();asset.src='/owl-flight-sheet.png';const ready=asset.decode().catch(()=>{});let started=false;
 const start=()=>{if(started||finished)return;started=true;loading.hidden=true;scene.dataset.stage='flight';schedule(()=>{scene.dataset.stage='beam'},2600);schedule(()=>{scene.dataset.stage='freeze'},3300);schedule(reveal,5200)};
 Promise.allSettled([ready,picture.decode()]).then(start);schedule(start,3500);
}
