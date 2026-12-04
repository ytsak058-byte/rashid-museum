const $=s=>document.querySelector(s);
const number=x=>x.toLocaleString('ar-EG');
const CARDS=[
 {key:'castle',type:'img',src:'assets/castle.webp',name:'قلعة قايتباي'},
 {key:'forts',type:'img',src:'assets/forts.webp',name:'الطوابي التسعة'},
 {key:'port',type:'img',src:'assets/port.webp',name:'ميناء رشيد'},
 {key:'stone',type:'emoji',emoji:'🪨',name:'حجر رشيد'},
 {key:'boat',type:'emoji',emoji:'⛵',name:'مراكب النيل'},
 {key:'sea',type:'emoji',emoji:'🌊',name:'النيل والبحر'},
 {key:'mosque',type:'emoji',emoji:'🕌',name:'مآذن رشيد'},
 {key:'palm',type:'emoji',emoji:'🌴',name:'نخيل رشيد'}
];
let pairCount=6,deck=[],first=null,lock=false,matched=0,moves=0,seconds=0,timer=null,started=false;
function fmtTime(s){return number(Math.floor(s/60))+':'+String(s%60).padStart(2,'0').replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d])}
function bestKey(){return 'rashid-memory-best-'+pairCount}
function showBest(){const b=localStorage.getItem(bestKey());$('#memory-best').textContent=b?number(Number(b))+' محاولة':'—'}
function startTimer(){if(timer)return;timer=setInterval(()=>{seconds++;$('#memory-time').textContent=fmtTime(seconds)},1000)}
function stopTimer(){clearInterval(timer);timer=null}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function build(){
 stopTimer();deck=[];first=null;lock=false;matched=0;moves=0;seconds=0;started=false;
 $('#memory-moves').textContent='٠';$('#memory-time').textContent='٠:٠٠';
 $('#memory-celebrate').hidden=true;$('#memory-board').classList.remove('peeking');
 $('#memory-peek').disabled=false;
 const picks=CARDS.slice(0,pairCount);
 deck=shuffle(picks.flatMap(c=>[c,c]));
 const cols=pairCount===3?3:4;
 const board=$('#memory-board');
 board.style.gridTemplateColumns=`repeat(${cols},1fr)`;
 board.replaceChildren();
 deck.forEach((c,i)=>{
  const b=document.createElement('button');
  b.className='memory-card';b.dataset.key=c.key;b.dataset.index=i;
  b.setAttribute('aria-label','كارت مقلوب رقم '+number(i+1));
  const front=c.type==='img'
   ?`<img src="${c.src}" alt=""><span class="card-label">${c.name}</span>`
   :`<span class="card-emoji" aria-hidden="true">${c.emoji}</span><span class="card-name">${c.name}</span>`;
  b.innerHTML=`<span class="card-inner"><span class="face back"></span><span class="face front">${front}</span></span>`;
  b.onclick=()=>flip(b);
  board.append(b);
 });
 updateStats();
 $('#memory-status').textContent='جاهز؟ أول كارت تقلبه بتبدأ الحكاية.';
 showBest();
}
function updateStats(){
 $('#memory-moves').textContent=number(moves);
 $('#memory-found').textContent=number(matched)+' / '+number(pairCount);
 $('#memory-progress').style.width=(matched/pairCount*100)+'%';
}
function flip(b){
 if(lock||b.classList.contains('flipped')||b.classList.contains('matched'))return;
 if(!started){started=true;startTimer()}
 b.classList.add('flipped');
 b.setAttribute('aria-label',deck[b.dataset.index].name);
 if(!first){first=b;return}
 moves++;updateStats();
 const a=first;first=null;
 if(a.dataset.key===b.dataset.key){
  a.classList.add('matched');b.classList.add('matched');
  a.classList.remove('flipped');b.classList.remove('flipped');
  matched++;updateStats();
  $('#memory-status').textContent='زوج صح! '+deck[b.dataset.index].name+'. كمّل.';
  if(matched===pairCount)win();
 }else{
  lock=true;
  $('#memory-status').textContent='مش شبه بعض.. افتكر مكانهم.';
  setTimeout(()=>{
   a.classList.remove('flipped');b.classList.remove('flipped');
   a.setAttribute('aria-label','كارت مقلوب رقم '+number(Number(a.dataset.index)+1));
   b.setAttribute('aria-label','كارت مقلوب رقم '+number(Number(b.dataset.index)+1));
   lock=false;
  },900);
 }
}
function win(){
 stopTimer();
 const best=localStorage.getItem(bestKey());
 if(!best||moves<Number(best))localStorage.setItem(bestKey(),String(moves));
 showBest();
 $('#memory-peek').disabled=true;
 $('#memory-status').textContent='كمّلت اللعبة!';
 $('#memory-celebrate-text').textContent=`خلّصت في ${number(moves)} محاولة و${fmtTime(seconds)}. الذاكرة دي تتدرّب عليها أهل رشيد نفسهم.`;
 $('#memory-celebrate').hidden=false;
}
$('#memory-difficulty').onchange=e=>{pairCount=Number(e.target.value);build()};
$('#memory-restart').onclick=build;
$('#memory-peek').onclick=()=>{
 if(started)return;
 const board=$('#memory-board');
 board.classList.add('peeking');$('#memory-peek').disabled=true;
 $('#memory-status').textContent='احفظ أماكن الكروت بسرعة!';
 setTimeout(()=>{board.classList.remove('peeking');$('#memory-status').textContent='دلوقتي دورك. اقلب كارتين.'},1800);
};
document.addEventListener('visibilitychange',()=>{});
build();
