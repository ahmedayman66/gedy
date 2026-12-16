
'use strict';
const $=id=>document.getElementById(id);
const icon=(name,n=22)=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="${n}" height="${n}" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
const escapeText=s=>String(s??'').replace(/[<>&"']/g,k=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[k]));
const routed=()=>location.hash.slice(1)||'home';
const number=n=>Number(n).toLocaleString('ar-EG');
const storageKey='gedy-saved-v1';
let fav=new Set(),heroIndex=0,currentCity='الأقصر',noticeTimer,lastPage='home',query='',localItems=[],speech,formDraft=null,mediaUrl='',viewSeq=0;
try{fav=new Set(JSON.parse(localStorage.getItem(storageKey)||'[]'))}catch{}
function toast(msg){$('toast').textContent=msg;$('toast').classList.add('on');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('toast').classList.remove('on'),3600)}
const brand=`<a href="#home" class="brand" aria-label="جدييىى، الرئيسية">${icon('Landmark',32)}<b>جدييىى</b></a>`;
const qrAction=`<a href="#qr" class="qrbtn" title="اعرض رمز التجربة" aria-label="اعرض رمز التجربة">${icon('QrCode',23)}</a>`;
const micLink=`<a href="#add" class="btn gold mic">${icon('Mic',21)}سجّل حكايتك</a>`;
function nav(route,mobile=false){
 return `<nav class="${mobile?'mobile':'desktop'}" aria-label="التنقل">${[['home','Compass','اكتشف'],['map','Map','الخريطة'],['add','CirclePlus','أضف حكاية'],['saved','Bookmark','محفوظاتي']].filter(([k])=>k!=='add'||mobile).map(([k,i,t])=>`<a href="#${k}" ${route===k?'aria-current="page"':''}>${icon(i,mobile?23:20)}${t}</a>`).join('')}</nav>`
}
function head(active){
 return `<header><div class="wrap top">${brand}${nav(active)}<div class="actions">${qrAction}${micLink}</div></div></header>`
}
const footer=`<footer class="wrap"><a href="#about" class="signature"><img width="34" height="34" src="assets/mnu.webp" alt="">فريق جامعة المنوفية الأهلية</a><a href="#about">عن المشروع</a></footer>`;
const art=(code)=>`<span class="photo ${code}" aria-hidden="true"><span></span></span>`;
function bookmark(item){
 let on=fav.has(item.id);
 return `<button class="saveIcon ${on?'filled':''}" data-save="${item.id}" aria-label="${on?'إزالة من المحفوظات':'حفظ'} ${item.title}" aria-pressed="${on}">${icon('Bookmark',21)}</button>`
}
const searchBar=()=>`<div class="search">${icon('Search',22)}<input type="text" inputmode="search" id="find" value="${escapeText(query)}" aria-label="ابحث عن مكان أو حرفة أو حكاية" placeholder="ابحث عن مكان أو حرفة أو حكاية" autocomplete="off"><button aria-label="مسح البحث" type="button" id="resetQuery" ${query?'':'hidden'}>${icon('X',19)}</button></div>`;
function showcase(){
 const x=featured[heroIndex];
 return `<div class="feature" id="feature">${art(x.photo)}
 <a class="featureMain" href="#view/${x.id}">
 <span class="location">${icon('MapPin',18)}${x.city}</span><h1>${x.title}</h1>
 <span class="intro">${x.question}</span><span class="more">${icon('BookOpen',19)}اكتشف المكان</span></a>
 ${bookmark(x)}<div class="dots">${featured.map((v,i)=>`<button data-hero="${i}" aria-label="اعرض ${v.title}" aria-pressed="${heroIndex===i}"><i></i></button>`).join('')}</div></div>`
}
function homeCards(){
 return `${showcase()}<section class="stories"><div class="titleRow"><h2>حكايات من مصر</h2><a href="#map">${icon('MapPinned',18)}<span>خريطة التراث</span></a></div>
 <div class="cards">${stories.map(s=>`<article><a href="#view/${s.id}" class="storyCard">${art(s.photo)}<div class="meta"><strong>${s.title}</strong><small>${s.city} <em>·</em> ${s.kind}</small></div><span class="headphones">${icon('Headphones',22)}</span></a></article>`).join('')}</div></section><div class="mobCTA">${micLink}</div>`
}
function listRow(item,canSave=true){
 return `<div class="entry"><a href="#view/${item.id}">${item.photo?art(item.photo):`<span class="symbol">${icon('Landmark',24)}</span>`}<span class="meta"><strong>${item.title}</strong><small>${item.city} <em>·</em> ${item.kind}</small></span></a>${canSave?bookmark(item):icon('BookOpen',19)}</div>`
}
const normalize=s=>s.normalize("NFKD").replace(/[\u064B-\u065F\u0670ـ]/g,'').replace(/ى/g,'ي').replace(/ة/g,'ه').toLowerCase().trim();
function results(){
 let words=normalize(query).split(/\s+/);
 let items=entries.filter(x=>words.every(word=>normalize([x.title,x.city,x.kind,x.question,x.text,x.story?'حكاية':'معبد آثار مكان',x.city==='النوبة'?'أسوان':''].join(' ')).includes(word)));
 return `<section class="results"><h2>نتائج البحث <small>${number(items.length)}</small></h2>${items.length?items.map(x=>listRow(x)).join(''):empty('Search','مفيش نتيجة بالاسم ده','جرّب تكتب «فيلة» أو «فخار» أو «الأقصر».','<button class="btn gold" id="resetSearch">كل الحكايات</button>')}</section>`;
}
function discover(){return `<main class="wrap home">${searchBar()}<div id="feed">${query.trim()?results():homeCards()}</div></main>`}
function back(to='home',title='رجوع'){
 return `<a class="back" href="#${to}">${icon('ChevronRight',20)}${title}</a>`
}
function empty(i,t,txt,cta){return `<div class="empty"><span class="symbol">${icon(i,32)}</span><h2>${t}</h2><p>${txt}</p>${cta}</div>`}
const quickTools = item=>`<div class="toolbar">${back(lastPage==='map'?'map':lastPage==='saved'?'saved':'home',lastPage==='map'?'الخريطة':lastPage==='saved'?'محفوظاتي':'اكتشف')}<button class="share" data-share="${item.id}">${icon('Share2',19)} مشاركة</button></div>`;
const ext=(url,label)=>`<a href="${url}" target="_blank" rel="noopener noreferrer" class="sourceLink">${icon('ExternalLink',18)}${label}</a>`;
function detail(x){
 if(!x)return discover();
 let region=x.city==='الأقصر'?87:88;
 return `<main class="wrap narrow detail">${quickTools(x)}
 <section class="paper"><div class="cover ${x.photo?'':'artless'}">${x.photo?art(x.photo):''}
 <div class="coverText"><span class="location">${icon('MapPin',18)}${x.city} · ${x.kind}</span><h1>${x.title}</h1></div>${bookmark(x)}</div>
 <section class="textBody">
 <h2>${x.question}</h2>
 ${x.story?`<div class="listen"><button id="listen" data-speak="${x.id}">${icon('Volume2',20)} استمع للحكاية</button><small>قراءة آلية بصوت جهازك</small></div>`:''}
 <p class="narrative">${x.text}</p>
 ${x.story?`<p class="note">حكاية توضيحية من إعداد الفريق. المصدر يقدّم خلفية عن الموضوع.</p>`:''}
 <div class="source"><div class="meta"><strong>${icon('BookOpenCheck',18)} ${x.author}</strong><small>${x.story?'عن التراث المحلي':'مصدر المعلومة التاريخية'}</small></div>${ext(x.url,'اقرأ المصدر')}</div>
 ${!x.story?`<a class="extra" href="https://whc.unesco.org/en/list/${region}/" target="_blank" rel="noreferrer">${icon('Landmark',20)}${region===87?'طيبة القديمة ومقبرتها':'آثار النوبة من أبو سمبل إلى فيلة'} على قائمة اليونسكو ${icon('ExternalLink',16)}</a>`:''}
 ${x.id==='luxor'?`<section class="quiz"><h3>${icon('CircleAlert',19)} جرّب تتحقّق</h3><p>صورة فيها مياه على الطريق جنب المعبد. هل ده كفاية علشان نقول إن المياه دخلت المعبد؟</p><div id="answers"><button data-answer="yes">أيوه، الصورة كفاية</button><button data-answer="no">محتاجين نحدّد المكان</button></div><div id="explain" aria-live="polite"></div></section>`:''}
 <a href="#add/${x.id}" class="btn gold">${icon('Mic',20)} سجّل حكايتك عن ${x.title}</a></section></section></main>`
}
function mapRegion(){
 let arr=places.filter(x=>x.city===currentCity);
 return `<div class="citytabs">${['الأقصر','أسوان'].map(c=>`<button data-city="${c}" aria-pressed="${currentCity===c}">${c}</button>`).join('')}</div>
 <div class="cityList">${arr.map(x=>listRow(x,false)).join('')}</div>`
}
function mapPage(){
 let coords=boundary.map(([x,y])=>`${(x-23.8)*25},${(32.6-y)*25}`).join(' ');
 return `<main class="wrap middle mapPage"><h1>خريطة التراث</h1><p>اختار الأقصر أو أسوان علشان تكتشف حكايات ١٠ مواقع على ضفتي النيل.</p>
 <div class="mapLayout"><div class="mapFrame"><div class="mapImage">
 <svg viewBox="0 0 360 294" aria-hidden="true"><polygon fill="#e9c988" stroke="#c79951" stroke-width="1.1" points="${coords}"/></svg>
 ${[['الأقصر',32.64,25.70],['أسوان',32.9,24.09]].map(([city,x,y],i)=>`<button data-city="${city}" aria-pressed="${city===currentCity}" class="pin p${i}" style="left:${(x-23.8)*25/3.6}%;top:${(32.6-y)*25/2.94}%"><i></i><b>${city}</b></button>`).join('')}</div></div>
 <section id="city">${mapRegion()}</section></div></main>`
}
function about(){return `<main class="wrap narrow">${back()}<div class="paper about"><img src="assets/mnu.webp" width="85" alt="شعار جامعة المنوفية الأهلية"><h1>عن جدييىى</h1>
 <p>إيه اللي ممكن يضيع لو صوّرنا الإناء ونسينا نسأل صاحبه إزاي صنعه؟</p>
 <p>«جدييىى» مشروع طلابي لفريق جامعة المنوفية الأهلية ضمن «حماية الذاكرة والمكان». بنجمع حكايات الناس مع مصادر عن الأماكن والحِرف، وبنبدأ بالأقصر وأسوان.</p>
 <p>الصور توضيحية من مواد العرض وورقة العمل. الحكايات أمثلة كتبها الفريق، والقراءة الصوتية بتعتمد على الأصوات المتاحة على جهازك.</p>
 <h2>خصوصية حكايتك</h2><p>الحكايات اللي بتضيفها بتتحفظ في المتصفح ده بس. مفيش رفع أو نشر، ومسح بيانات الموقع هيمسحها. تقدر تحذف حكايتك أو تنزّل التسجيل من «محفوظاتي».</p>
 <a class="btn gold" href="#qr">${icon('QrCode')}شارك التجربة</a></div></main>`}
function qrPage(){return `<main class="projector"><div class="show"><section>${brand}<h1>امسح الكود <br>وجرّب <strong>جدييىى</strong></h1><p>اكتشف معبد الأقصر وسجّل حكايتك من الموبايل.</p><div class="by"><img src="assets/mnu.webp" alt="">فريق جامعة المنوفية الأهلية</div></section>
 <div class="qrbox"><a href="#home"><img src="assets/qr.png" alt="رمز تجربة جدييىى"></a><a class="qrurl" dir="ltr" href="${baseURL}">${baseURL.replace('https://','')}</a></div></div>
 <div class="qtools">${back('home','التطبيق')}<button id="copy">${icon('Copy',18)} نسخ الرابط</button><a href="assets/qr.png" download="Gedy-GitHub-QR.png">${icon('Download',18)}تنزيل الكود</a>${document.fullscreenEnabled?`<button id="maximize" aria-label="ملء الشاشة">${icon('Maximize',19)}</button>`:''}</div></main>`}


let temp=[], draft, rec, stream, ticker, version=0;
function audioURL(blob){
 if(mediaUrl)URL.revokeObjectURL(mediaUrl);
 mediaUrl=blob?URL.createObjectURL(blob):'';return mediaUrl
}
function db(op,param){
 return new Promise((resolve,reject)=>{
  const open=indexedDB.open('gedy',1);
  open.onupgradeneeded=()=>open.result.createObjectStore('stories',{keyPath:'id'});
  open.onerror=open.onblocked=()=>reject(Error('open'));
  open.onsuccess=()=>{
   const ds=open.result,tx=ds.transaction('stories',op==='getAll'?'readonly':'readwrite'),store=tx.objectStore('stories');
   const job=op==='getAll'?store.getAll():store[op](param);
   tx.oncomplete=()=>{ds.close();resolve(job.result)};
   tx.onabort=()=>{ds.close();reject(tx.error)}
  }
 })
}
async function refreshItems(){
 let rows=await db('getAll').catch(()=>[]);localItems=[...rows,...temp].sort((a,b)=>b.id-a.id)
}
function saved(){
 const selected=entries.filter(s=>fav.has(s.id));
 const savedRow=m=>`<div class="entry"><a href="#mine/${m.id}"><span class="symbol">${icon(m.blob?'Mic':'NotebookPen')}</span><span class="meta"><strong>${escapeText(m.title)}</strong><small>${escapeText(m.place)} · ${new Date(m.id).toLocaleDateString('ar-EG')}</small></span></a>${icon('ChevronLeft',20)}</div>`;
 return `<main class="wrap narrow saved"><h1>محفوظاتي</h1>
 ${localItems.length?`<section><h2>حكاياتي على الجهاز</h2>${localItems.map(savedRow).join('')}</section>`:''}
 ${selected.length?`<section><h2>بطاقات محفوظة</h2>${selected.map(s=>listRow(s)).join('')}</section>`:''}
 ${!localItems.length&&!selected.length?empty('Bookmark','لسّه مفيش محفوظات','اضغط علامة الحفظ على أي مكان أو حكاية علشان تلاقيها هنا.',`<a href="#home" class="btn gold">اكتشف الحكايات</a>`):micLink}</main>`
}
function privatePage(s){
 if(!s)return saved();
 const fmt=s.blob?.type||'',ext=fmt.includes('mp4')?'m4a':fmt.includes('mpeg')?'mp3':fmt.includes('wav')?'wav':fmt.includes('ogg')?'ogg':'webm';
 return `<main class="wrap narrow">${back('saved','محفوظاتي')}<section class="paper private"><span class="sourceLink">${icon('LockKeyhole',18)}${temp.includes(s)?'مؤقتة لحد ما تقفل الصفحة':'محفوظة على جهازك فقط'}</span><h1>${escapeText(s.title)}</h1>
 <p>${icon('MapPin',18)} ${escapeText(s.place)} · ${new Date(s.id).toLocaleDateString('ar-EG')}</p>
 ${s.body?`<p class="preserve">${escapeText(s.body)}</p>`:''}
 ${s.blob?`<audio src="${audioURL(s.blob)}" controls></audio><a href="${mediaUrl}" download="gedy-${s.id}.${ext}" class="sourceLink">${icon('Download',18)} نزّل التسجيل</a>`:''}
 ${s.source?`<p>المصدر ${escapeText(s.source)}</p>`:''}
 <div class="deleteArea"><button id="confirmDelete" class="danger">${icon('Trash2',17)} احذف الحكاية</button><div hidden id="deletePrompt"><strong>متأكد إنك عايز تحذف الحكاية من جهازك؟</strong><div class="inline"><button class="danger" data-delete="${s.id}">احذف نهائيًا</button><button id="cancelDelete">إلغاء</button></div></div></section></main>`
}
function addPage(preset){
 const key=preset?.id||'';
 if(draft?.key!==key)draft={key,title:preset?'حكايتي مع '+preset.title:'',place:preset?.city||''};
 let f=draft;
 return `<main class="wrap addPage">${back(preset?'view/'+key:'home',preset?.title||'اكتشف')}
 <section class="paper addWrap"><div class="addTop"><h1>إضافة حكاية</h1><span>${icon('LockKeyhole',16)} على جهازك فقط</span></div>
 <form id="newStory">
 <div class="pair"><label>عنوان الحكاية<input name="title" maxlength="80" required placeholder="كيف تعلّمت صناعة الفخار؟" value="${escapeText(f.title)}"></label>
 <label>المكان<input name="place" required maxlength="60" placeholder="أسوان، مصر" value="${escapeText(f.place)}"></label></div>
 <div class="field"><label for="words">احكي بصوتك أو اكتب</label>
 <div id="recBox">${recorderBox()}</div><div id="micNote" role="status"></div>
 <div class="recMeta"><small>لحد دقيقة واحدة</small><label class="upload">${icon('Upload',16)} اختار ملف صوت<input type="file" accept="audio/*,.m4a,.mp3,.wav,.ogg,.webm" id="upload"></label></div>
 <textarea id="words" name="body" rows="3" maxlength="1600" placeholder="فاكر أول مرة شفت فيها…">${escapeText(f.body)}</textarea></div>
 <label>مصدر الحكاية <small>اختياري</small><input name="source" maxlength="100" value="${escapeText(f.source)}" placeholder="تجربة شخصية أو حكاية سمعتها من جدّي"></label>
 <label class="consent"><input type="checkbox" name="consent" required ${f.consent?'checked':''}>الحكاية تخصّني أو صاحبها وافق إني أحفظها.</label>
 <div id="errors" role="alert"></div><button class="btn gold" id="submitStory">${icon('Bookmark',20)}احفظ الحكاية على جهازي</button>
 <p class="center note">التجربة مش بترفع التسجيل ومش بتنشره.</p></form></section></main>`
}
function recorderBox(){
 if(draft.blob)return `<div class="preview"><audio controls src="${audioURL(draft.blob)}"></audio><button type="button" id="clearAudio" class="danger" aria-label="احذف التسجيل">${icon('Trash2',19)}</button></div>`;
 return `<button class="record" id="record" type="button" aria-label="ابدأ تسجيل الصوت"><span class="round">${icon('Mic',24)}</span><b>ابدأ التسجيل</b><span class="wave" aria-hidden="true">${Array.from({length:42},(_,i)=>`<i style="--delay:${-(i%8)*.16}s;height:${Math.round(6+Math.abs(Math.sin(i*.35)*Math.sin(i*3.8))*28)}px"></i>`).join('')}</span><time dir="ltr">00:00</time></button>`
}
function shutdown(){
 clearInterval(ticker);stream?.getTracks().forEach(t=>t.stop());stream=null
}
function endRec(cancel=false){
 if(cancel)version++;
 if(rec?.state==='recording')rec.stop();
 if(cancel)rec=null;
 shutdown()
}
function err(s){if($('errors'))$('errors').textContent=s}
async function record(){
 if(rec){endRec();return}
 let token=++version,btn=$('record');
 btn.disabled=$('submitStory').disabled=$('upload').disabled=true; btn.querySelector('b').textContent='افتح الميكروفون';err('');
 $('micNote').textContent='';
 const reset=msg=>{if(token!==version)return;endRec(true);$('micNote').textContent=msg;$('recBox').innerHTML=recorderBox();$('submitStory').disabled=$('upload').disabled=false};
 const fail=()=>reset('الميكروفون مش متاح. افتح الرابط في Safari أو Chrome واسمح بالتسجيل، أو اختار ملف صوت أو اكتب الحكاية.');
 try{
  if(!window.MediaRecorder||!navigator.mediaDevices?.getUserMedia)throw Error();
  const input=await navigator.mediaDevices.getUserMedia({audio:true});
  if(token!==version){input.getTracks().forEach(t=>t.stop());return}
  stream=input;
  const parts=[],r=new MediaRecorder(stream);rec=r;
  r.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
  r.onerror=fail;
  r.onstop=()=>{
   if(token!==version)return;
   if(parts.length)draft.blob=new Blob(parts,{type:r.mimeType||parts[0].type});
   reset(parts.length?'اسمع التسجيل قبل ما تحفظه.':'التسجيل فاضي. جرّب تاني أو اكتب حكايتك.')
  };
  r.start();const start=Date.now();btn.disabled=false;btn.setAttribute('aria-label','أوقف التسجيل');btn.classList.add('live');
  btn.querySelector('b').textContent='وقف التسجيل';btn.querySelector('.round').innerHTML=icon('Square',18);
  ticker=setInterval(()=>{let t=Math.floor((Date.now()-start)/1000);btn.querySelector('time').textContent='00:'+String(t).padStart(2,'0');if(t>=60)endRec()},200)
 }catch{fail()}
}
document.addEventListener('submit',async e=>{
 if(e.target.id!=='newStory')return;e.preventDefault();
 const data=new FormData(e.target),val=k=>(data.get(k)||'').trim();
 if(!val('title')||!val('place'))return err('اكتب عنوان الحكاية والمكان.');
 if(!draft.blob&&!val('body'))return err('سجّل صوتك أو اكتب الحكاية الأول.');
 if(!data.get('consent'))return err('تأكّد من موافقة الراوي.');
 if(rec)return;
 let item={id:Date.now(),title:val('title'),place:val('place'),body:val('body'),source:val('source'),blob:draft.blob};
 $('submitStory').disabled=true;
 try{await db('put',item);toast('اتحفظت حكايتك على الجهاز')}catch{temp.unshift(item);toast('الحفظ مؤقت. نزّل تسجيلك قبل ما تقفل الصفحة.')}
 draft=null;location.hash='mine/'+item.id;
})
document.addEventListener('input',e=>{
 let el=e.target;
 if(el.id==='find'){query=el.value;$('resetQuery').hidden=!query;$('feed').innerHTML=query.trim()?results():homeCards()}
 if(el.closest('#newStory')&&el.name){draft[el.name]=el.type==='checkbox'?el.checked:el.value;err('')}
})
document.addEventListener('change',e=>{
 if(e.target.id!=='upload')return;
 const file=e.target.files[0];if(!file)return;
 if(file.size>12*1024*1024||!file.size||(!file.type.startsWith('audio/')&&!/\.(mp3|m4a|ogg|wav|webm)$/i.test(file.name))){err('اختار ملف صوت حجمه أقل من ١٢ ميجابايت.');e.target.value='';return}
 draft.blob=file;$('recBox').innerHTML=recorderBox();$('micNote').textContent='';e.target.value='';err('')
})


function stopSpeech(){speech=null;window.speechSynthesis?.cancel();if($('listen'))$('listen').innerHTML=icon('Volume2',20)+' استمع للحكاية'}
function narrate(x){
 if(speech){stopSpeech();return}
 const noAudio=()=>{stopSpeech();toast('القراءة العربية مش متاحة في المتصفح ده. الحكاية مكتوبة بالكامل تحت الزر.')};
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return noAudio();
 let voices=speechSynthesis.getVoices(),voice=voices.find(v=>v.lang.toLowerCase().startsWith('ar-eg'))||voices.find(v=>v.lang.startsWith('ar'));
 if(!voice&&voices.length)return noAudio();
 const read=speech=new SpeechSynthesisUtterance(x.text);read.lang=voice?.lang||'ar-EG';read.rate=.95;if(voice)read.voice=voice;
 let started=false;
 read.onstart=()=>{started=true};read.onend=()=>{if(read===speech)stopSpeech()};read.onerror=()=>{if(read===speech)noAudio()};
 $('listen').innerHTML=icon('Square',17)+' إيقاف القراءة';speechSynthesis.speak(read);
 setTimeout(()=>{if(!started&&read===speech)noAudio()},5000)
}
async function share(url,title,copy=false){
 try{
  if(navigator.share&&!copy){await navigator.share({title,url});return}
  await navigator.clipboard.writeText(url);toast('اتنسخ الرابط')
 }catch(e){if(e.name!=='AbortError')window.prompt('انسخ الرابط',url)}
}
function changeHero(i){heroIndex=(i+featured.length)%featured.length;$('feature').outerHTML=showcase()}
let touch;
document.addEventListener('touchstart',e=>{touch=e.target.closest('#feature')?e.touches[0]:null},{passive:true});
document.addEventListener('touchend',e=>{
 if(!touch||!$('feature'))return;
 let dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
 if(Math.abs(dx)>58&&Math.abs(dy)<36)changeHero(heroIndex+(dx>0?1:-1));touch=null
},{passive:true})
document.addEventListener('click',async e=>{
 let el=e.target.closest('button,a');if(!el)return;
 const a=el.dataset;
 if(a.hero!==undefined)changeHero(+a.hero);
 if(a.city){currentCity=a.city;$('city').innerHTML=mapRegion();document.querySelectorAll('.pin').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.city===currentCity)))}
 if(a.save){
  const id=a.save,added=!fav.has(id);
  if(added)fav.add(id);else fav.delete(id);
  let ok=true;try{localStorage.setItem(storageKey,JSON.stringify([...fav]))}catch{ok=false}
  if(routed()==='saved')document.querySelector('main').outerHTML=saved();
  else el.outerHTML=bookmark(byId(id));toast(!ok?'الحفظ مؤقت في الجلسة دي':added?'اتضافت لمحفوظاتك':'اتشالت من المحفوظات')
 }
 if(a.speak)narrate(byId(a.speak))
 if(a.share)share(baseURL+'#view/'+a.share,byId(a.share).title)
 if(a.answer){
  const right=a.answer==='no';
  $('explain').innerHTML=`<strong>${right?'صح، المكان هو المفتاح.':'الصورة وحدها مش كفاية.'}</strong> المعاينة المنشورة يوم ٢٨ أغسطس ٢٠٢٦ أظهرت تجمع المياه على الطريق خارج المعبد، وكان حرمه جافًّا وقتها. ${ext('https://www.cairo24.com/2484528','شوف المعاينة')}`;
  document.querySelectorAll('[data-answer]').forEach(b=>b.setAttribute('aria-pressed',String(el===b)))
 }
 if(a.delete){
  const id=Number(a.delete);
  try{if(!temp.some(x=>x.id===id))await db('delete',id);temp=temp.filter(t=>t.id!==id);location.replace('#saved');toast('اتحذفت الحكاية من الجهاز')}catch{toast('تعذر الحذف. حاول تاني.')}
 }
 switch(el.id){
  case 'resetSearch':case 'resetQuery':$('find').value='';$('find').dispatchEvent(new Event('input',{bubbles:true}));$('find').focus();break;
  case 'copy':share(baseURL,'جدييىى',true);break;
  case 'maximize':if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen().catch(()=>toast('ملء الشاشة مش متاح هنا'));break;
  case 'confirmDelete':case 'cancelDelete': $('deletePrompt').hidden=el.id==='cancelDelete';$('confirmDelete').hidden=!$('deletePrompt').hidden;break;
  case 'record':record();break;
  case 'clearAudio':draft.blob=null;audioURL(null);$('recBox').innerHTML=recorderBox();$('micNote').textContent='';break
 }
})
let previous='home';
async function render(){
 const req=++viewSeq,[page,id]=routed().split('/');
 endRec(true);stopSpeech();audioURL(null);
 if(page==='view'&&['home','map','saved'].includes(previous))lastPage=previous;
 if(page!=='qr'&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 previous=page;
 let content,active=page;
 if(page==='saved'||page==='mine'){await refreshItems();if(req!==viewSeq)return}
 switch(page){
 case 'qr':content=qrPage();break;
 case 'map':content=mapPage();break;
 case 'about':content=about();break;
 case 'view':content=detail(byId(id));active=lastPage;break;
 case 'saved':content=saved();break;
 case 'mine':content=privatePage(localItems.find(x=>x.id===Number(id)));active='saved';break;
 case 'add':content=addPage(byId(id));break;
 default:content=discover();active='home';
 }
 document.body.classList.toggle('showQR',page==='qr');
 $('app').innerHTML=page==='qr'?content:head(active)+content+footer+nav(active,true);
 document.title='جدييىى | '+(page==='home'?'حكايات من مصر':document.querySelector('h1')?.innerText||'حكايات من مصر');
 window.scrollTo(0,0)
}
window.addEventListener('hashchange',render);
window.addEventListener('pagehide',()=>{endRec(true);stopSpeech()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopSpeech();if(rec)endRec()}});
window.speechSynthesis?.getVoices();
render()

