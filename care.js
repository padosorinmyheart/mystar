'use strict';
const $=id=>document.getElementById(id), app=$('app'), sheet=$('sheet');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const iso=(dt=new Date())=>[dt.getFullYear(),pad(dt.getMonth()+1),pad(dt.getDate())].join('-');
const clock=(dt=new Date())=>pad(dt.getHours())+':'+pad(dt.getMinutes());
const dateObj=d=>new Date(d+'T12:00:00');
const plus=(d,n)=>{let dt=dateObj(d);dt.setDate(dt.getDate()+n);return iso(dt)};
const pretty=(d,year=false)=>{const a=dateObj(d);return (year?a.getFullYear()+'년 ':'')+(a.getMonth()+1)+'월 '+a.getDate()+'일 '+'일월화수목금토'[a.getDay()]+'요일'};
const uid=()=>crypto.randomUUID?.()||Date.now()+'-'+Math.floor(Math.random()*1e8);
const fallbackNames=['첫째','둘째'],birthDefault=['',''];
const safeName=x=>typeof x==='string'&&/^[가-힣ㄱ-ㅎㅏ-ㅣA-Za-z0-9]{1,6}$/.test(x);
let names=[...fallbackNames];
const allergyExamples=['우유, 치즈, 달걀흰자, 달걀노른자, 새우','밀, 호두, 우유, 달걀흰자'];
const storedName=k=>safeName(db.names?.[k])?db.names[k]:'';
const types=['밥·이유식','수유','응가','체온','피부·보습','알레르기','복약','병원','예방접종','수면','편지','메모'];
const label=(t,k)=>t===0?['밥','이유식'][k]:types[t];
const tabs=['오늘','기록장','일정·알림','엄마의 방'];
const words=[
 "엄마, 오늘도 내 손 잡아 줘서 고마워. 내일은 내가 먼저 잡을게.",
 "엄마, 나 안아 주려고 팔 벌려 봐. 이번엔 내가 꼭 안아 줄게.",
 "엄마, 나 오늘 진짜 신났어. 엄마가 나랑 같이 뛰었잖아.",
 "엄마, 아까 내 볼에 뽀뽀했지? 나 자는 척했어.",
 "엄마, 여기 내 옆에 누워. 내가 이불 덮어 줄게.",
 "엄마, 오늘 제일 좋았던 거 알아? 엄마랑 눈 마주치고 웃은 거야.",
 "엄마, 내 얘기 끝까지 들어 줘서 고마워. 이번엔 엄마 얘기 해 줘.",
 "엄마, 내가 아끼는 노란 차야. 오늘은 엄마가 먼저 해.",
 "엄마, 귤 한 쪽 남겨 뒀어. 제일 달콤한 건 엄마 거야.",
 "엄마, 나 혼자 해냈어! 엄마한테 제일 먼저 보여 주고 싶었어.",
 "엄마, 나 울 때 토닥토닥해 줬지? 나도 엄마 등 토닥토닥해 줄게.",
 "엄마, 오늘도 힘내! 내가 뽀뽀로 힘을 보내 줄게.",
 "엄마, 내 이름 한 번만 더 불러 줘. 엄마가 부르면 자꾸 웃음이 나.",
 "엄마, 깜깜해도 엄마인 거 알아. 안아 주면 엄마 냄새가 나거든.",
 "엄마, 오늘은 내가 별을 셀게. 엄마는 눈 감고 들어 봐.",
 "엄마, 나 기다려 줘서 고마워. 이제 엄마랑 나란히 걸을 수 있어.",
 "엄마, 나 이만큼 컸어. 그래도 엄마 무릎이 제일 좋아.",
 "엄마, 우리 손가락 걸자. 내일도 같이 깔깔 웃자.",
 "엄마, 우리 둘이 양쪽에서 안아 줄게. 엄마는 가운데 쏙 들어와.",
 "엄마, 사랑해. 어제도 말했는데 또 말하고 싶어."
];
const R='dalbit-care-v1:'+new URL('./',location.href).pathname;
function fresh(){return {v:1,names:['',''],birth:[...birthDefault],photo:['',''],draw:[false,false],allergy:['',''],look:0,logs:[],plans:[],routines:[
 [0,'보습제',4],
 [1,'보습제',4]
].map(([k,name,t],i)=>({id:'r'+i,k,t,name,from:iso(),until:'',time:''}))}}
let db,disabled=false,raw;
try{raw=localStorage.getItem(R);db=raw?JSON.parse(raw):fresh()}catch{db=fresh();disabled=true}
db.birth??=[...birthDefault];
const query=new URLSearchParams(location.search);
let tab=[0,1,2,3].includes(+query.get('tab'))?+query.get('tab'):0,mini=query.get('mini')==='1'&&!tab;
let today=iso(),day=today,who=-1,range=1,kind=-1,quote=Math.floor(Math.random()*messages().length),timer;
function toast(str){clearTimeout(timer);$('toast').textContent=str;$('toast').className='show';timer=setTimeout(()=>$('toast').className='',3300)}
function save(change,msg='저장했어요'){
 try{
  if(disabled)throw Error();
  if(localStorage.getItem(R)!==raw){alert('다른 창에서 기록이 바뀌었어요. 새로고침한 뒤 다시 확인해 주세요.');return false}
  let next=structuredClone(db);change(next);let s=JSON.stringify(next);localStorage.setItem(R,s);db=next;raw=s;
 }catch(err){alert('저장하지 못했어요. 브라우저 저장 권한과 여유 공간을 확인해 주세요. 기존 기록은 설정에서 백업할 수 있어요.');return false}
 sheet.close();render();if(msg)toast(msg);return true
}
window.addEventListener('storage',e=>{if(e.key===R&&e.newValue){raw=e.newValue;db=JSON.parse(raw);db.birth??=[...birthDefault];sheet.close();render();toast('다른 창의 변경 사항을 반영했어요.')}else if(!e.key||e.key===R)location.reload()});
const paths={
 camera:'M3 7h4l2-3h6l2 3h4q1 0 1 2v10q0 1-2 1H4q-2 0-2-1V9q0-2 1-2Zm13 6a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 home:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
 book:'M12 6c-3-2-6-2-10-1v15c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1v15',
 cal:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18M7 14h1m4 0h1m4 0h.2M7 17h1m4 0h1',
 heart:'M12 21C9 18 2 14 2 8.5 2 3 9 1 12 7c3-6 10-4 10 1.5 0 5.5-7 9.5-10 12.5Z',
 bell:'M4 17h16c-2-2-2-3-2-8a6 6 0 0 0-12 0c0 5 0 6-2 8ZM10 20q2 3 4 0M12 2V1',
 gear:'M10 2h4l.6 2.5 2 .8 2.3-1.2 2.8 3-1.3 2 .9 2.2 1.2.4v3l-2.1.6-.9 2 1 1.9-2.8 2.4-1.9-1.4-2.2.8-.6 1.4H10L9.4 20l-2-.8-2.3 1.1-2.5-2.8 1.2-2-.8-2.1-1.6-.5V9.7l2.1-.5.9-1.9-1-2 2.9-2.2 1.8 1.4L10 4Z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0',
 mini:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 left:'m15 5-7 7 7 7',right:'m9 5 7 7-7 7',x:'M6 6l12 12M18 6 6 18',
 refresh:'M20 10a8 8 0 1 0-.7 6M20 4v6h-6',
 check:'m4 12 5 5L20 6',add:'M12 4v16M4 12h16',
 pen:'M3 21l1-5L17 3q1-1 2 0l2 2q1 1 0 2L8 20zM15 5l4 4',
 hand:'M8 12V5a1.6 1.6 0 0 1 3.2 0v6-2a1.6 1.6 0 0 1 3.2 0v2-1a1.6 1.6 0 0 1 3.2 0v2a1.6 1.6 0 0 1 3.2 0v3q0 7-7 7H12q-3 0-5-3l-4-5q-1-2 1-2t4 3ZM4 7a6 6 0 0 1 11-4',
 shield:'m12 2 9 4c0 7-2 12-9 16C5 18 3 13 3 6ZM12 8v4m0 4h.01',
 settings:'M3 7h4m5 0h9M3 17h9m5 0h4 M12 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0M17 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0',
 time:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3 2',
 down:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
};
const icon=s=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[s]+'"/></svg>';
const art=n=>'<i aria-hidden="true" class="art" style="background-position:'+(n%4*100/3)+'% '+(Math.floor(n/4)*50)+'%"></i>';
const btn=(text,act,cl='',tip='')=>'<button type="button" class="'+cl+'" data-do="'+act+'" '+(tip?'aria-label="'+esc(tip)+'" title="'+esc(tip)+'"':'')+'>'+text+'</button>';
const tool=(i,a,h,cl='')=>btn(icon(i),a,'tool '+cl,h);
const group=(arr,val,act,cls='tabs')=>'<div class="'+cls+'">'+arr.map(([v,s])=>btn(s,act+' '+v,(cls==='tabs'?'':'pick ')+(v===val?'sel':''))).join('')+'</div>';
const filter=()=>group([[-1,'함께'],[0,names[0]],[1,names[1]]],who,'who');
const tag=k=>'<span class="tag a'+k+'">'+names[k]+'</span>';
const avatar=k=>db.photo[k]&&!db.draw?.[k]?'<img alt="" class="avatar" src="'+esc(db.photo[k])+'">':'<i class="avatar a'+k+'"></i>';
function age(k){
 if(!db.birth[k])return storedName(k)?'생일 입력':'이름·생일 입력';
 const start=db.birth[k],a=dateObj(start),b=dateObj(today);
 const days=Math.round((Date.parse(today)-Date.parse(start))/86400000)+1;
 const last=new Date(b.getFullYear(),b.getMonth()+1,0).getDate();
 const n=(b.getFullYear()-a.getFullYear())*12+b.getMonth()-a.getMonth()-(b.getDate()<Math.min(a.getDate(),last)?1:0);
 return days<1?'태어나기 전':n+'개월 · +'+days.toLocaleString('ko-KR')+'일'
}
const active=(r,d)=>r.from<=d&&(!r.until||r.until>=d);
const routines=(d,k=-1)=>db.routines.filter(r=>(k<0||r.k===k)&&active(r,d));
const sorted=(a,b)=>(b.d+b.time).localeCompare(a.d+a.time);
const records=(a,b,k=-1,t=-1)=>db.logs.filter(l=>l.d>=a&&l.d<=b&&l.t<10&&(k<0||l.k===k)&&(t<0||l.t===t)).sort(sorted);
const repeats=r=>r.t===4;
const guidance=r=>r.hint??'';
const linkedTo=(l,r,d)=>l.d===d&&(l.ref===r.id||(!l.ref&&repeats(r)&&r.name==='보습제'&&l.k===r.k&&moisturized(l)));
const done=(r,d)=>db.logs.find(l=>linkedTo(l,r,d));
function careButton(r){
 const multi=repeats(r),items=db.logs.filter(l=>linkedTo(l,r,day)).sort(sorted),last=items[0],hint=guidance(r);
 const action=multi||!last?'tick '+r.id:'untick '+last.id;
 const caption=last?(multi?items.length+'회 · ':'')+last.time:r.time?'알림 '+r.time:'';
 const title=names[r.k]+' '+r.name+' '+hint+' '+caption+(multi?' 한 번 추가':last?' 체크 해제':' 체크');
 return btn('<i class="circle">'+(last?icon('check'):'')+'</i><span class="careText"><span>'+esc(r.name)+(hint?' <em>'+esc(hint)+'</em>':'')+'</span>'+(caption?'<small>'+caption+'</small>':'')+'</span>'+(multi?'<span class="moreCare">'+icon('add')+'</span>':''),action,'check'+(last?' checked':''),title)
}
const finished=p=>db.logs.find(l=>l.plan===p.id);
const openPlans=()=>db.plans.filter(p=>!finished(p)).sort((a,b)=>sorted(b,a));
const pending=(d=today)=>[...routines(d).filter(r=>r.time&&!done(r,d)).map(r=>({...r,d,daily:true})),...openPlans().filter(p=>p.d===d)].sort((a,b)=>a.time.localeCompare(b.time));
function modal(title,body,n=-1){
 sheet.innerHTML='<div class="sheetHead between"><div class="row">'+(n<0?'':art(n))+'<h2 id="sheetTitle">'+esc(title)+'</h2></div>'+tool('x','close','닫기')+'</div><div class="content">'+body+'</div>';
 if(!sheet.open)sheet.showModal();sheet.scrollTop=0;
}
sheet.addEventListener('click',e=>{if(e.target===sheet){const r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close()}});
const empty=s=>'<p class="empty">'+s+'</p>';
function render(){
 names=fallbackNames.map((d,i)=>storedName(i)||d);
 const now=clock(),rem=pending().some(p=>p.time<=now);
 document.body.className=mini?'mini':tab===0?'constellation':'inner';
 $('toolbar').innerHTML=btn(art(11)+'나의 별들에게','tab 0','logo')+
 '<nav>'+tabs.map((s,i)=>btn(icon(['home','book','cal','heart'][i])+s,'tab '+i,i===tab?'active':'')).join('')+'</nav><div class="row tools">'+btn(icon('mini')+(mini?'전체 보기':'간편 모드'),'mini','pill mini-btn')+tool('bell','alarms','알림함',rem?'dot':'')+tool('gear','settings','설정')+'</div>';
 app.innerHTML=(disabled?'<p class="notice">저장소에 접근할 수 없어요. 브라우저의 사이트 데이터 설정을 확인해 주세요.</p>':'')+[home,historyPage,schedule,mother][tab]();
}
function dateBar(){
 return '<div class="row date">'+tool('left','move -1','전날')+btn(icon('cal')+pretty(day,!day.startsWith(today.slice(0,4))),'date','datebtn')+tool('right','move 1','다음 날')+(day===today?'':btn('오늘','today','pill'))+'</div>'
}
function messages(source=db){
 return [...new Set([...words,...source.logs.filter(l=>l.t===11&&l.cheer===true&&typeof l.note==='string').map(l=>l.note.trim()).filter(Boolean)])]
}
function message(){const pool=messages();return pool[quote%pool.length]}
function stars(){return '<svg class="twinStars" aria-hidden="true" viewBox="0 0 42 38"><path fill="#ffda81" stroke="#b47839" d="M16 5Q17 2 19 5L23 12 31 13Q34 14 32 16L26 22 27 30Q27 33 24 32L17 28 9 32Q6 33 7 30L8 22 2 16Q0 13 4 13L12 12Z"/><path stroke="#8674b8" fill="#d6c6ff" d="M34 2Q35 9 41 10Q35 11 34 18Q33 11 27 10Q33 9 34 2Z"/><path stroke="#80574b" d="M12 18v1m10-1v1m-7 2q2 3 4 0"/></svg>'}
function say(){return btn(stars()+'<span>'+esc(message())+'</span>'+icon('refresh'),'say','quote',message()+' · 다른 한마디 보기')}
const kidsOnStage=()=>[0,1].filter(k=>who<0||who===k);
function stage(){
 const picture=k=>db.photo[k]&&!db.draw?.[k],kids=kidsOnStage(),photo=kids.some(picture);
 const spots=[[[3,15,35],[0,35,45],[4,45,55],[2,55,72]],[[3,22,40],[0,40,48],[4,48,58],[2,58,70]]];
 const people=photo?'<div class="portrait-pair">'+kids.map(k=>btn(avatar(k),'profile '+k,'portrait',names[k]+' 사진 수정')).join('')+'</div>':
 spots.map((zones,k)=>zones.map(([t,a,b])=>'<button type="button" class="bodyspot" style="left:'+(k?50:31)+'%;top:'+a+'%;height:'+(b-a)+'%" data-do="log '+t+' '+k+'" aria-label="'+names[k]+' '+label(t,k)+' 기록"></button>').join('')).join('');
 return '<section class="voyage"><div class="painting"><img alt="'+(photo?'소나무와 전각 사이 별빛 바다':'초록 공룡을 안은 형과 토끼를 안은 동생이 고래를 타고 건너는 별빛 바다')+'" src="'+(photo?'reef':'voyage')+'.webp">'+people+
 '<div class="meteors" aria-hidden="true"><i></i><i></i><i></i></div>'+tool('camera','pickPhoto','이름, 사진과 생년월일 변경','camera')+'</div>'+
 '<div class="siblings">'+btn('함께','focusKid -1','together '+(who===-1?'chosen':''))+names.map((n,k)=>btn('<span>'+n+'<small>'+age(k)+'</small></span>','focusKid '+k,who===k?'chosen':'',n)).join('')+'</div>'+
 btn(icon('hand')+(photo?'이름, 사진과 생년월일 바꾸기':'이마 · 입 · 몸 · 배를 눌러 기록해요')+icon('right'),photo?'pickPhoto':'guide','how')+'</section>'
}
function inventory(){
 const sections=[['일상',[0,1,2,9]],['몸 상태',[3,4,5]],['의료',[6,7,8]]];
 return '<section class="logbook"><div class="between"><h2>바로 기록</h2>'+(mini?filter():'<small>'+(who<0?'함께':names[who])+'</small>')+'</div>'+sections.map(([s,items],i)=>'<div class="logrow tint'+i+'"><h3>'+s+'</h3>'+items.map(t=>btn(art(t)+'<span>'+(who<0?types[t]:label(t,who))+'</span>','log '+t+' '+who,'record')).join('')+'</div>').join('')+'</section>'
}
function watch(){
 let rs=routines(day,who),n=rs.filter(r=>done(r,day)).length,ls=records(day,day,who);
 const temperatures=ls.find(l=>l.t===3&&l.value);
 const metrics=[['식사',ls.filter(l=>l.t===0).length+'회'],['응가',stools(ls)+'회'],['최근 체온',temperatures?esc(temperatures.value)+'°':'–']];
 return '<section class="watch inlay"><div class="between"><h2>'+(day===today?'오늘의':'하루')+' 돌봄</h2>'+btn(icon('settings')+'편집','routines','link')+'</div>'+
 '<div class="row progress"><div class="track grow"><i style="width:'+(rs.length?100*n/rs.length:0)+'%"></i></div><b>'+n+' / '+rs.length+'</b></div><div class="watch-kids">'+kidsOnStage().map(k=>
 '<div class="watch-kid"><div class="between kidhead">'+btn(avatar(k)+'<span><b>'+names[k]+'</b><small>'+age(k)+'</small></span>','profile '+k,'watch-profile',names[k]+' 정보와 사진')+btn(icon('shield')+'알레르기','profile '+k,'allergy-link',names[k]+' 알레르기 정보')+'</div><div class="menu-checks">'+
 (rs.filter(r=>r.k===k).map(careButton).join('')||btn(icon('add')+'항목 추가','routine new '+k,'small'))+'</div></div>').join('')+'</div>'+
 (who<0?'':'<div class="child-stats">'+metrics.map(([s,v])=>'<div><small>'+s+'</small><strong>'+v+'</strong></div>').join('')+'</div>'+btn(icon('add')+'일정 추가','plan new '+who,'add-plan'))+'</section>'
}
function checklist(){
 let rs=routines(day),n=rs.filter(r=>done(r,day)).length;
 return '<section class="card routines"><div class="cardtop"><h2>'+(day===today?'오늘의':'하루')+' 돌봄</h2><span class="count">'+n+' / '+rs.length+'</span>'+btn(icon('settings')+'편집','routines','link')+'</div><div class="track"><i style="width:'+(rs.length?n*100/rs.length:0)+'%"></i></div><div class="kids">'+names.map((name,k)=>'<div class="kid">'+btn(avatar(k)+'<span><b>'+name+'</b><small>'+age(k)+'</small></span>','profile '+k,'profile',name+' 정보와 사진')+'<div class="checks">'+(rs.filter(r=>r.k===k).map(careButton).join('')||btn(icon('add')+'항목 추가','routine new '+k,'small'))+'</div>'+btn(icon('shield')+'알레르기 '+(db.allergy[k]?'정보':'등록'),'profile '+k,'allerg',name+' 알레르기 정보')+'</div>').join('')+'</div></section>'
}
function describe(l){
 let main=l.name||label(l.t,l.k);
 let sub=[...(l.tags||[]),l.value,l.note].filter(Boolean).join(' · ');
 return '<b>'+esc(main)+'</b>'+(sub?'<small>'+esc(sub)+'</small>':'')
}
function entries(list,period=false){
 let block='';
 return list.map(l=>{
  const h=parseInt(l.time),part=h<6?'새벽':h<12?'아침':h<18?'낮':'저녁';
  let title=period&&block!==part?'<h3 class="subhead">'+part+'</h3>':'';
  block=part;return title+btn('<span class="tm">'+l.time+'</span>'+tag(l.k)+art(l.t)+'<span class="grow">'+describe(l)+'</span>'+icon('right'),'edit '+l.id,'entry')
 }).join('')
}
function home(){
 const list=records(day,day,who),plans=openPlans().filter(p=>p.d===day),due=pending(day).filter(r=>r.daily&&day===today&&r.time<=clock());
 return '<div class="between pagehead homehead">'+dateBar()+say()+'</div>'+
 (due.length?btn(icon('bell')+'확인할 알림 '+due.length+'개 · '+esc(names[due[0].k]+' '+due[0].name),'alarms','notice'):'')+
 (plans.length?'<div class="card" style="margin-bottom:15px">'+plans.map(planLine).join('')+'</div>':'')+
 (mini?checklist()+inventory():'<div class="constellations">'+stage()+watch()+inventory()+'</div>')+
 '<section class="card block"><div class="cardtop"><h2>'+(day===today?'오늘의 기록':'하루 기록')+'</h2>'+btn('기록장 보기'+icon('right'),'tab 1','link')+'</div>'+(list.length?entries(list.slice(0,8),true):empty('기록을 남기면 여기에 시간순으로 모여요.'))+'</section>'
}
const stools=ls=>ls.filter(l=>l.t===2&&!l.tags?.includes('못 봄')).length;
const moisturized=l=>l.t===4&&l.tags?.includes('보습제 바름');
function overview(all){
 return '<div class="overview">'+names.map((name,k)=>{
  if(who!==-1&&who!==k)return '';
  const ls=all.filter(l=>l.k===k),n=t=>ls.filter(l=>l.t===t).length;
  const temperatures=ls.filter(l=>l.t===3&&l.value).map(l=>parseFloat(l.value)).filter(Number.isFinite);
  const peak=temperatures.length?Math.max(...temperatures).toFixed(1)+'°':'–';
  const metrics=[[label(0,k),n(0)],['수유',n(1)],['응가',stools(ls)],['최고 체온',peak],['보습',ls.filter(moisturized).length],['알레르기',n(5)],['복약',n(6)],['진료·접종',n(7)+n(8)]];
  return '<article class="summary '+(k?'warm':'')+'"><div class="row">'+avatar(k)+'<b>'+name+'</b><small>'+ls.length+'건 기록</small></div><div class="metrics">'+metrics.map(([s,v])=>'<div><small>'+s+'</small><b>'+(typeof v==='string'?v:v+'회')+'</b></div>').join('')+'</div></article>'
 }).join('')+'</div>';
}
function timeBoard(days,list){
 const kids=kidsOnStage(),byDate=new Map();
 for(const l of list){
  if(!byDate.has(l.d))byDate.set(l.d,new Map());
  const slots=byDate.get(l.d);
  if(!slots.has(l.time))slots.set(l.time,[[],[]]);
  slots.get(l.time)[l.k].push(l)
 }
 const index=range===1?'':'<div class="daymap span'+range+'">'+days.slice().reverse().map(d=>{
  const slots=byDate.get(d),dt=dateObj(d);
  const marks=kids.filter(k=>slots&&Array.from(slots.values()).some(pair=>pair[k].length));
  const content='<strong>'+ (range===30?(dt.getDate()===1||d===days.at(-1)?(dt.getMonth()+1)+'/':'')+dt.getDate():dt.getDate()+'일')+'</strong><span>'+marks.map(k=>'<i class="dot'+k+'"></i>').join('')+'</span>';
  const hint=pretty(d)+' '+(marks.map(k=>names[k]).join(', ')||'기록 없음');
  return marks.length?btn(content,'seeDay '+d,'onDay',hint):'<span class="offDay" aria-label="'+hint+'">'+content+'</span>'
 }).join('')+'</div>';
 function tile(l){
  const heading=l.name||label(l.t,l.k);
  const detail=[l.value?l.value+(l.t===3?' °C':''):'',...(l.tags||[]),l.note].filter(Boolean).join(' · ');
  return btn('<span class="eventTitle">'+art(l.t)+'<b>'+esc(heading)+'</b></span>'+(detail?'<span class="eventDetail">'+esc(detail)+'</span>':''),'edit '+l.id,'eventCard tone'+l.k,names[l.k]+' '+l.time+' '+heading+' '+detail+' 수정')
 }
 const columns='<div class="timeGrid railhead"><span>시각</span>'+kids.map(k=>'<span class="laneName tone'+k+'">'+avatar(k)+names[k]+'</span>').join('')+'</div>';
 const board=days.map(d=>{
  const slots=byDate.get(d);
  if(!slots)return '';
  const title=range===1?'':'<h3 class="boardDate">'+pretty(d)+'</h3>';
  return '<section class="oneDay" id="board-'+d+'"><div class="boardTop">'+title+columns+'</div>'+
   Array.from(slots.keys()).sort().map(tm=>{
    const pair=slots.get(tm);
    return '<div class="timeGrid slotLine"><time datetime="'+d+'T'+tm+'">'+tm+'</time>'+kids.map(k=>'<div class="lane">'+pair[k].map(tile).join('')+'</div>').join('')+'</div>'
   }).join('')+'</section>'
 }).join('');
 return '<div class="clockBoard" style="--lane-count:'+kids.length+'">'+index+(board||empty(kind===-1?'이 기간에 남긴 기록이 없어요.':'이 종류로 남긴 기록이 없어요.'))+'</div>'
}
function historyPage(){
 let start=plus(day,1-range),list=records(start,day,who,kind),all=records(start,day,who);
 let days=Array.from({length:range},(_,i)=>plus(day,-i));
 const sum=days.map(d=>names.map((name,k)=>{
  if(who>=0&&who!==k)return '';
  let set=all.filter(l=>l.k===k&&l.d===d),rs=routines(d,k),vals=t=>set.filter(l=>l.t===t);
  const temp=vals(3).map(l=>parseFloat(l.value)).filter(Number.isFinite);
  let skin=vals(4).find(l=>l.tags?.some(s=>s.includes('건조')||s==='촉촉함'||s==='보통'));
  const txt=t=>vals(t)[0]?.tags?.[0]||'';
  return '<tr><td>'+btn(d.slice(5).replace('-','/'),'jump '+d)+'</td><td>'+tag(k)+'</td><td>'+(vals(0).length||'–')+'</td><td>'+(vals(2).length?stools(set):'–')+(txt(2)?'<br>'+esc(txt(2)):'')+'</td><td>'+(temp.length?Math.max(...temp).toFixed(1)+'°':esc(txt(3)||'–'))+'</td><td>'+esc(skin?.tags?.[0]||'–')+'<br>보습 '+set.filter(moisturized).length+'</td><td>'+rs.filter(r=>done(r,d)).length+'/'+rs.length+'</td></tr>'
 }).join('')).join('');
 return '<div class="between pagehead flex"><h1>기록장</h1>'+group([[1,'하루'],[3,'3일'],[7,'일주일'],[30,'한 달']],range,'range')+'</div>'+
 '<section class="card journal"><div class="between flex journalTools">'+dateBar()+'<div class="between journalFilter">'+filter()+'<select aria-label="기록 종류" id="kind">'+options([[-1,'모든 기록'],...types.slice(0,10).map((s,t)=>[t,s])],kind)+'</select></div></div>'+
 '<div class="between boardCaption"><h2>타임라인 <small>'+list.length+'건</small></h2>'+(range>1?'<small>'+start.slice(5).replace('-','/')+' – '+day.slice(5).replace('-','/')+'</small>':'')+'</div>'+
 timeBoard(days,list)+'</section>'+
 '<section class="card journalStats"><h2>'+(range===1?'하루':range+'일')+' 전체 요약</h2>'+overview(all)+
 '<details><summary style="cursor:pointer;font-weight:600">날짜별 요약</summary><div class="smTable"><table><thead><tr><th>날짜</th><th>아이</th><th>식사</th><th>응가</th><th>최고<br>체온</th><th>피부</th><th>돌봄</th></tr></thead><tbody>'+sum+'</tbody></table></div><p class="hint">식사와 응가는 횟수, 피부와 변 상태는 가장 최근 기록이에요. 돌봄은 체크한 항목 수예요. – 표시는 기록이 없다는 뜻이에요.</p></details></section>'
}
function schedule(){
 let plans=openPlans(),past=plans.filter(p=>p.d<today),future=plans.filter(p=>p.d>=today),rs=db.routines.filter(r=>r.time&&(!r.until||r.until>=today)).sort((a,b)=>a.time.localeCompare(b.time));
 return '<div class="pagehead between"><h1>일정과 알림</h1>'+btn(icon('add')+'일정 추가','plan new','prime')+'</div>'+
 '<div class="layout"><div class="stack"><section class="card"><div class="cardtop"><h2>다가오는 일정</h2></div>'+
 (future.map(planLine).join('')||empty('병원 예약, 예방접종, 약 먹을 시간을 등록해 보세요.'))+
 (past.length?'<h3 class="subhead">지난 일정 · 완료 미확인</h3>'+past.map(planLine).join(''):'')+'</section>'+
 '<section class="card"><div class="cardtop"><h2>반복 알림</h2>'+btn('돌봄 항목 편집','routines','link')+'</div>'+
 (rs.map(r=>routineLine(r)).join('')||empty('돌봄 항목에 알림 시각을 지정할 수 있어요.'))+btn(icon('add')+'매일 챙길 항목','routine new 0','secondary large')+'</section></div>'+
 '<div class="stack"><div class="card"><div class="cardtop"><h2>알림 받기</h2></div>'+alarmHelp()+'</div><section class="card"><h2>최근 병원 · 접종 · 복약</h2><div class="section">'+(entriesWithDate(records('0000-01-01',today).filter(l=>[6,7,8].includes(l.t)).slice(0,12))||empty('아직 기록이 없어요.'))+'</div></section></div></div>'
}
function entriesWithDate(ls){let d='';return ls.map(l=>{let head=d===l.d?'':'<h3 class="subhead">'+l.d+'</h3>';d=l.d;return head+entries([l])}).join('')}
function planLine(p){return '<div class="row">'+btn(art(p.t)+'<span class="grow"><b>'+esc(names[p.k]+' · '+p.name)+'</b><small>'+(p.d===today?'오늘':p.d)+' '+p.time+' · '+label(p.t,p.k)+'</small></span>'+icon('pen'),'plan '+p.id,'entry grow')+(p.d<=today?btn('완료 기록','finish '+p.id,'soft'):'')+'</div>'}
function routineLine(r){return btn(tag(r.k)+'<span class="grow">'+esc(r.name)+(guidance(r)?' · '+esc(guidance(r)):'')+'<small>'+(r.time?r.time+' 알림':'알림 없음')+(r.from>today?' · '+r.from+'부터':'')+(r.until?' · '+r.until+'까지':'')+'</small></span>'+icon('pen'),'routine '+r.id,'entry')}
function mother(){
 const notes=db.logs.filter(l=>l.t>=10).sort(sorted);
 return '<div class="pagehead between"><h1>엄마의 방</h1>'+btn(icon('pen')+'메모 쓰기','note 11','prime')+'</div><div class="layout"><div class="card"><div class="letter">'+stars()+'<h2>'+esc(message())+'</h2>'+btn(icon('refresh')+'다른 한마디','say','secondary')+'</div><div class="actions">'+btn(icon('add')+'응원 한마디 추가','cheer','soft')+btn('나에게 편지 쓰기','note 10','prime')+'</div></div><div class="notes">'+
 (notes.map(l=>'<section class="card"><div class="cardtop">'+art(l.t===10?10:9)+'<h2>'+(l.t===10?'나에게 쓴 편지':l.cheer?'응원 한마디':'메모')+'</h2>'+tool('pen','edit '+l.id,'글 수정')+'</div><small>'+l.d+' · '+l.time+'</small><p class="paper">'+esc(l.note)+'</p></section>').join('')||'<div class="card">'+empty('오늘 마음에 남은 한 장면을 적어 볼까요?')+'</div>')+'</div></div>'
}
const field=(label,html)=>'<label class="field"><span>'+label+'</span>'+html+'</label>';
const input=(id,v='',attrs='')=>'<input id="'+id+'" value="'+esc(v)+'" '+attrs+'>';
const area=(id,v='',ph='',rows=3,req=false)=>'<textarea id="'+id+'" rows="'+rows+'" maxlength="6000" placeholder="'+esc(ph)+'" '+(req?'required':'')+'>'+esc(v)+'</textarea>';
const options=(items,value)=>items.map(([n,s])=>'<option value="'+n+'" '+(n===value?'selected':'')+'>'+esc(s)+'</option>').join('');
const select=(id,items,value)=>'<select id="'+id+'">'+options(items,value)+'</select>';
const dateTime=(d,t,future=false)=>'<div class="fieldrow">'+field('날짜',input('dateValue',d,'type="date" required '+(future?'':'max="'+iso()+'"')))+field('시각',input('timeValue',t,'type="time" required'))+'</div>';
const form=(content,del='',submit='저장하기')=>'<form id="form">'+content+'<div class="actions">'+(del?btn('삭제',del,'danger'):'')+'<button class="prime" type="submit">'+submit+'</button></div></form>';
const onSave=fn=>{$('form').onsubmit=e=>{e.preventDefault();fn()}};
function removeItem(type,id){
 if(!confirm(type==='plans'?'이 일정을 삭제할까요?':'이 기록을 삭제할까요?'))return;
 save(q=>{q[type]=q[type].filter(v=>v.id!==id)},'삭제했어요.')
}
function chooseDate(){
 modal('날짜 선택',form(field('보고 싶은 날',input('newDay',day,'type="date" required')),'','선택한 날 보기'));
 onSave(()=>{day=$('newDay').value;sheet.close();render()})
}
function guide(){
 modal('별들에게 기록 남기기','<p class="hint">그림의 이마, 입, 몸, 배를 눌러 바로 기록할 수 있어요. 사진을 쓸 때는 바로 기록 버튼으로 기록해 주세요.</p>'+[3,0,4,2].map((t,i)=>'<div class="row line">'+art(t)+'<span class="grow">'+['이마 · 체온','입 · 식사','몸 · 피부','배 · 응가'][i]+'</span>'+names.map((s,k)=>btn(s,'log '+t+' '+k,'soft')).join('')+'</div>').join('')+'<div class="actions">'+names.map((s,k)=>btn(icon('camera')+s+' 사진','profile '+k,'secondary')).join('')+'</div>')
}
function chooseKid(t){modal(types[t]+' 기록','<div class="kids">'+names.map((s,k)=>btn(avatar(k)+'<b>'+s+'</b>','log '+t+' '+k,'small')).join('')+'</div><p class="hint" style="text-align:center;margin-top:22px">누구의 기록을 남길까요?</p>',t)}
const presets=[
 [['식사',['아침','점심','저녁','간식']],['반응',['잘 먹음','조금 먹음','거부']]],
 [['수유',['모유 왼쪽','모유 오른쪽','양쪽','분유','유축 모유']]],
 [['상태',['보통','무름','물변','단단함','토끼똥','못 봄']],['색',['노랑','갈색','초록','검정','빨강','회백색']]],
 [['느낌',['열감 없음','열감 있음']],['측정 부위',['귀','이마','겨드랑이','기타']]],
 [['건조함',['촉촉함','보통','약간 건조','많이 건조']],['부위',['얼굴','목','팔','다리','배','등','접히는 곳','전신'],true],['피부와 보습',['붉어짐','가려움','오돌토돌','갈라짐','보습제 바름'],true]],
 [['관찰한 반응',['특이사항 없음','발진','두드러기','가려움','부기','구토','기침','기타'],true]],
 [['구분',['처방약','해열제','영양제','기타']]],
 [['진료',['소아청소년과','이비인후과','피부과','응급실','기타']]],
 [['접종 후',['특이사항 없음','발열','붓기','기타']]],
 [['수면',['낮잠 시작','밤잠 시작','깼어요','다시 잠듦']]]
];
const prompts=['메뉴와 재료, 새로 먹인 음식','수유할 때 어땠나요?','양, 냄새, 불편해한 모습 등','컨디션과 함께 나타난 증상','어디가 어떻게 달라졌나요? 바른 제품도 적어 보세요.','먹은 음식이나 접촉한 것, 언제부터 어떻게 변했는지','먹인 양과 특이사항','병원 이름, 진료 내용과 다음 방문일','병원과 접종 후 상태','잠든 시간, 깬 이유 등'];
const valueLabels=['먹은 양 (예: 80 g, 반 공기)','수유량 또는 시간 (예: 100 mL, 10분)','', '측정한 체온 (°C)','','의심되는 음식이나 접촉 물질','약 이름 · 실제 복용량','진료 사유','백신 이름 · 차수',''];
function logForm(t,k,existing,plan,ref){
 if(k<0&&t<10)return chooseKid(t);
 let l=existing||{id:uid(),t,k,d:(tab===0&&!plan&&t<10?day:iso()),time:clock(),tags:[],note:plan?.note||'',name:plan?.name||ref?.name||'',plan:plan?.id||'',ref:ref?.id||''};
 let routine=db.routines.find(r=>r.id===l.ref);
 let tags=l.tags||[],isNote=t>=10;
 if(t===4&&ref&&!existing)tags=['보습제 바름'];
  if(!existing&&!isNote&&l.d>iso())return futurePrompt(t,k);
 let title=isNote?(t===10?'나에게 쓰는 편지':'나의 메모'):(names[k]+' · '+(l.name||label(t,k)));
 let content='';
 if(isNote)content=area('note',l.note,t===10?'해리야, 오늘은…':'기억하고 싶은 한 가지',8,true)+(t===11?'<label class="row cheerOption"><input type="checkbox" id="cheer" '+(l.cheer?'checked':'')+'>오늘 화면의 응원 문구에 섞기</label>':'');
 else{
  if([0,5].includes(t))content+='<div class="remind">'+names[k]+' 알레르기 메모<br><b>'+esc(db.allergy[k]||'등록한 항목이 없어요.')+'</b></div>';
  if(t===6&&!l.ref){
   let list=routines(l.d,k).filter(r=>r.t===6),recent=records(l.d,l.d,k,6).filter(a=>a.id!==l.id);
   if(recent.length)content+='<p class="remind">이날 복약 기록<br>'+recent.map(a=>esc(a.time+' '+(a.name||a.value||a.note||'복약'))).join('<br>')+'</p>';
   if(!existing&&!plan&&list.length)content+='<div class="chips">'+list.map(r=>btn(esc(r.name)+(done(r,l.d)?' ✓':''),'medref '+r.id,'pick')).join('')+'</div>';
  }
  if(valueLabels[t])content+=field(valueLabels[t],input('value',l.value||'',t===3?'type="number" inputmode="decimal" min="0" max="99" step="0.1" placeholder="예: 36.5"':'maxlength="160"'));
  content+=presets[t].map(([title,values,multi],i)=>'<div class="choices"><span class="lab">'+title+'</span><div class="chips" data-group="'+i+'" data-multi="'+(multi?'1':'0')+'">'+values.map((v,j)=>btn(v,'chip '+i+' '+j,'pick'+(tags.includes(v)?' sel':''))).join('')+'</div></div>').join('');
  content+=field(t===0?'메뉴와 재료':'상세 메모',area('note',l.note,prompts[t],2));
 }
 modal(title,form(dateTime(l.d,l.time)+content+'<p id="error" role="alert" style="color:#ad4837"></p>',existing?'delete logs '+l.id:'',existing?'수정하기':plan?'완료로 기록':'기록하기'),t===11?10:t);
 const error=s=>{$('error').textContent=s;$('error').scrollIntoView({block:'nearest'})};
 onSave(()=>{
  const d=$('dateValue').value,time=$('timeValue').value,note=$('note').value.trim(),tags=[...sheet.querySelectorAll('.choices .sel')].map(el=>el.textContent);
  let value=$('value')?.value.trim()||'';
  if(d+time>iso()+clock())return error('미래 시각은 일정과 알림에서 등록해 주세요.');
  if(!value&&!note&&!tags.length&&!l.name)return error('상태를 선택하거나 내용을 적어 주세요.');
  if(t===3&&value)value=Number(value).toFixed(1);
  if(t===6&&!value&&!l.name)return error('복용한 약 이름을 적어 주세요.');
  if(t===8&&!value&&!l.name)return error('백신 이름을 적어 주세요.');
  if(t===4&&l.ref&&!tags.includes('보습제 바름')&&!existing)tags.push('보습제 바름');
  if(routine&&!active(routine,d))return error('돌봄 항목이 활성화된 날짜를 골라 주세요.');
  if(routine&&!repeats(routine)&&db.logs.some(a=>a.id!==l.id&&a.ref===routine.id&&a.d===d))return error('같은 날짜에 이미 체크했어요.');
  let linked=l.ref||'';
  if(t===4&&linked&&!tags.includes('보습제 바름')){if(!tags.length&&!note)return error('기록 전체를 취소하려면 삭제를 눌러 주세요.');linked=''}
  if(t===4&&tags.includes('보습제 바름')&&!linked){
   let a=routines(d,k).find(r=>r.t===4&&r.name==='보습제');if(a)linked=a.id
  }
  if(t===6&&!l.ref&&value){
   let same=db.logs.find(a=>a.id!==l.id&&a.k===k&&a.t===6&&a.d===d&&(a.name||a.value)===value);
   if(same&&!confirm(same.time+'에 같은 이름의 기록이 있어요. 별도 기록을 추가할까요?'))return;
  }
  const data={...l,ref:linked,d,time,note,tags,value};if(l.ref&&!linked)data.name='';
  if(t===11){data.cheer=$('cheer').checked;if(data.cheer&&note.length>100)return error('응원 문구는 100자 이내로 적어 주세요.')}
  save(q=>{q.logs=q.logs.filter(a=>a.id!==data.id);q.logs.push(data);if(data.cheer)quote=messages(q).indexOf(note)},isNote?'엄마의 방에 남겼어요.':names[k]+' · '+time+' 기록했어요.')
 })
}
function futurePrompt(t,k){
 modal('앞으로의 일정','<p>선택한 날은 아직 오지 않았어요. 일정에 미리 등록할 수 있어요.</p><div class="actions">'+btn('오늘로 이동','today','secondary')+btn('일정 등록','plan new '+k+' '+t,'prime')+'</div>')
}
function untick(id){
 const l=db.logs.find(a=>a.id===id&&a.d===day&&a.ref);
 if(!l)return;
 const r=db.routines.find(a=>a.id===l.ref);
 if(!r)return;
 const tags=(l.tags||[]).filter(v=>l.t!==4||v!=='보습제 바름');
 const keep=l.plan||l.value||l.note||tags.length;
 const changed=save(q=>{
  if(keep){
   const entry=q.logs.find(a=>a.id===id);
   Object.assign(entry,{ref:'',tags});
   if(l.t===4&&!l.plan)entry.name='';
  }else q.logs=q.logs.filter(a=>a.id!==id)
 },'');
 if(!changed)return;
 const box=$('toast');
 toast(names[l.k]+' '+r.name+' 체크 해제'+(keep?' · 상세 기록 유지':''));
 clearTimeout(timer);
 const undo=document.createElement('button');
 undo.type='button';undo.textContent='되돌리기';
 undo.onclick=()=>{
  if(done(r,l.d))return toast('이미 체크한 항목이에요.');
  save(q=>{q.logs=q.logs.filter(a=>a.id!==id);q.logs.push(l)},l.time+' 기록을 되돌렸어요.')
 };
 box.append(undo);
 timer=setTimeout(()=>{box.className='';undo.remove()},8000)
}
function tick(id){
 let r=db.routines.find(v=>v.id===id);if(!r||!active(r,day))return;
 const found=done(r,day);if(found&&!repeats(r))return logForm(r.t,r.k,found);
 if(day>iso())return futurePrompt(r.t,r.k);
 if(day!==iso()||![4,6].includes(r.t))return logForm(r.t,r.k,null,null,r);
 if(r.t===6&&records(day,day,r.k,6).some(a=>(a.name||a.value||'').includes(r.name))&&!confirm('같은 이름의 복약 기록이 있어요. 별도로 체크할까요?'))return;
 let l={id:uid(),ref:id,k:r.k,t:r.t,d:day,time:clock(),name:r.name,tags:r.t===4?['보습제 바름']:[],note:''};
 if(!save(q=>q.logs.push(l),names[r.k]+' · '+r.name+' '+l.time+' 완료')||!repeats(r))return;
 const undo=document.createElement('button');undo.type='button';undo.textContent='방금 1회 취소';
 undo.onclick=()=>{if(db.logs.some(x=>x.id===l.id&&JSON.stringify(x)===JSON.stringify(l)))save(q=>q.logs=q.logs.filter(x=>x.id!==l.id),'방금 추가한 1회를 취소했어요.');else toast('기록장에서 변경 내역을 확인해 주세요.')};
 $('toast').append(undo);clearTimeout(timer);timer=setTimeout(()=>{$('toast').className='';undo.remove()},6000)
}
function routineList(){
 modal('매일 챙길 것',names.map((n,k)=>'<div class="between"><h3>'+n+'</h3>'+btn(icon('add')+'항목 추가','routine new '+k,'small')+'</div>'+db.routines.filter(r=>r.k===k&&(!r.until||r.until>=today)).map(routineLine).join('')).join('')+'<p class="hint">항목을 눌러 지침과 알림 시각, 반복 기간을 바꿀 수 있어요. 피부·보습은 누를 때마다 횟수가 추가돼요. 아침·저녁으로 나눌 때는 이름을 다르게 적어 주세요.</p>')
}
function taskForm(id,k=0,t=7,daily=false){
 const base=(daily?db.routines:db.plans).find(a=>a.id===id),v=base||{id:uid(),k,t:daily?6:t,from:day>today?day:today,d:day>today?day:today,time:daily?'':clock()};
 const fields=field('아이',select('kid',names.map((s,i)=>[i,s]),v.k))+field('종류',select('type',types.slice(0,10).map((s,i)=>[i,s]),v.t))+field(daily?'돌봄 항목 이름':'일정 이름',input('name',v.name,'required maxlength="52" placeholder="'+(daily?'예: 저녁 보습제':'예: 소아과 진료')+'"'));
 const extra=daily?field('내가 적어 둔 지침 (선택)',input('careHint',guidance(v),'maxlength="36" placeholder="진료 때 안내받은 내용을 적어 주세요"'))+'<div class="fieldrow">'+field('시작일',input('from',v.from,'type="date" required'))+field('종료일 (선택)',input('until',v.until,'type="date"'))+'</div>'+field('매일 알림 시각 (선택)',input('timeValue',v.time,'type="time"'))+btn('시각 지우기','clearTime','small')+'<p class="hint">시각을 비워 두면 체크리스트에만 표시돼요. 종료일을 비우면 계속 반복해요.</p>':dateTime(v.d,v.time,true)+field('메모',area('note',v.note,'장소, 준비물, 처방 내용 등',2));
 modal(daily?'반복 돌봄 편집':(base?'일정 편집':'새 일정'),form(fields+extra,base?(daily?'retire '+id:'delete plans '+id):''));
 if(base&&daily&&db.logs.some(a=>a.ref===id)){$('kid').disabled=true;$('type').disabled=true}
 onSave(()=>{
  const time=$('timeValue').value,name=$('name').value.trim(),k=+$('kid').value,t=+$('type').value;
  if(!name){$('name').focus();return}
  const a={...v,name,k,time,t};
  if(daily){
   a.hint=$('careHint').value.trim();a.from=$('from').value;a.until=$('until').value;
   if(a.until&&a.from>a.until)return alert('종료일은 시작일 이후로 정해 주세요.');
   if(db.routines.some(r=>r.id!==a.id&&r.k===k&&r.name===name&&r.from<=(a.until||'9999-12-31')&&(!r.until||r.until>=a.from)))return alert('같은 돌봄 항목이 있어요. 아침, 저녁 등으로 구분해 주세요.');
  }else{a.d=$('dateValue').value;a.note=$('note').value.trim()}
  let key=daily?'routines':'plans';
  save(q=>{let i=q[key].findIndex(r=>r.id===id);if(i<0)q[key].push(a);else q[key][i]=a},time?'저장했어요. 알림은 일정·알림에서 관리해요.':'돌봄 항목을 저장했어요.')
 })
}
function retire(id){
 if(!confirm('반복 목록에서 뺄까요? 지금까지 작성한 기록은 남아요.'))return;
 save(q=>{let r=q.routines.find(a=>a.id===id);if(r.from>=today)q.routines=q.routines.filter(a=>a.id!==id);else r.until=plus(today,-1)},'반복을 종료했어요.')
}
function profile(k){
 const current=db.photo[k];
 modal(names[k]+' 프로필',form('<div class="photo-work"><div class="photo-frame" id="frame"><div id="sprite" class="face-illustration face'+k+'"></div><canvas width="640" height="640" id="canvas" hidden></canvas></div>'+
 '<div id="zoom-box" hidden><label>사진 크기<input aria-label="사진 크기" type="range" min="1" max="5" value="1" step=".01" id="zoom"></label><p class="hint">사진을 끌어서 얼굴 위치를 맞춰 주세요.</p></div>'+
 '<div id="modes" class="mid"><label class="soft pickImage">'+icon('camera')+(current?'사진 바꾸기':'사진 선택')+'<input id="pic" type="file" accept="image/*"></label>'+btn('그림 보기','showart','soft')+btn('사진 보기','showphoto','soft')+'</div>'+
 '<div id="picStatus" role="status"></div><details class="photoHelp"><summary>사진 선택창이 안 열리나요?</summary><p>오른쪽 위 메뉴에서 외부 브라우저로 열거나 주소를 복사해 Chrome에서 열어 주세요. 사진과 기록은 브라우저마다 따로 저장돼요. 기존 기록이 있으면 설정에서 먼저 백업해 주세요.</p></details><div id="removePic">'+btn('저장한 사진 지우기','unphoto','link')+'</div></div>'+field('이름 또는 별명',input('nickname',storedName(k),'placeholder="'+fallbackNames[k]+' 이름 입력" autocomplete="off" maxlength="6"  pattern="[가-힣ㄱ-ㅎㅏ-ㅣA-Za-z0-9]{1,6}" title="한글, 영문, 숫자로 6자까지 입력해 주세요."'))+field('생년월일',input('birthday',db.birth[k],'type="date"  min="1900-01-01" max="'+iso()+'"'))+'<small id="ageNote">태어난 날을 +1일로 세어요.</small>'+
 field('알레르기 메모',area('allergy',db.allergy[k],'예시 · '+allergyExamples[k],3))+
 '<div class="sampleRow"><span>'+(db.allergy[k]?'저장한 메모를 식사와 알레르기 기록에 표시해요.':'직접 저장한 내용만 기록에 표시돼요.')+'</span><button type="button" class="link" id="useExample">예시 넣기</button></div>')+
 '<div class="actions">'+btn('알레르기 기록 보기','reactions '+k,'secondary')+btn('반응 기록','log 5 '+k,'soft')+'</div>');
 const sample=$('useExample'),memo=$('allergy');
 const syncSample=()=>{sample.hidden=!!memo.value.trim()};
 sample.onclick=()=>{if(!memo.value.trim()){memo.value=allergyExamples[k];syncSample();memo.focus()}};
 memo.oninput=syncSample;syncSample();
 const canvas=$('canvas'),ctx=canvas.getContext('2d'),zoom=$('zoom'),button=sheet.querySelector('[type=submit]');
 let photo=current,draw=!!db.draw?.[k]||!photo,source=null,version=0,cx=0,cy=0,drag=null,changed=false;
 function paint(){
  if(!source)return;
  const side=Math.min(source.naturalWidth,source.naturalHeight)/Number(zoom.value);
  cx=Math.max(side/2,Math.min(source.naturalWidth-side/2,cx));
  cy=Math.max(side/2,Math.min(source.naturalHeight-side/2,cy));
  ctx.fillStyle='#ffefcb';ctx.fillRect(0,0,640,640);
  ctx.drawImage(source,cx-side/2,cy-side/2,side,side,0,0,640,640)
 }
 function display(){
  const has=!!(source||photo);
  $('sprite').hidden=!draw;canvas.hidden=draw;$('zoom-box').hidden=draw||!source;
  $('removePic').hidden=!has;
  sheet.querySelector('[data-do=showart]').hidden=draw;
  sheet.querySelector('[data-do=showphoto]').hidden=!draw||!has;
 }
 async function loadPic(src,isNew){
  const seq=++version;button.disabled=true;if(isNew)$('picStatus').textContent='사진을 불러오는 중이에요.';
  try{
   const img=new Image();img.src=src;await img.decode();
   if(seq!==version||!button.isConnected)return;
   source=img;cx=img.naturalWidth/2;cy=img.naturalHeight/2;zoom.value=1;
   if(isNew){draw=false;changed=true;$('picStatus').textContent='위치를 맞춘 뒤 아래에서 저장해 주세요.'}
   paint();display()
  }catch{if(seq===version&&button.isConnected){$('picStatus').textContent='';draw=!source;display();alert('사진을 열 수 없어요. JPG나 PNG로 다시 선택해 주세요.')}}finally{if(seq===version)button.disabled=false;if(isNew)URL.revokeObjectURL(src)}
 }
 zoom.oninput=()=>{changed=true;paint()};
 canvas.onpointerdown=e=>{if(!source)return;canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,cx,cy,id:e.pointerId}};
 canvas.onpointermove=e=>{if(drag?.id!==e.pointerId)return;const scale=Math.min(source.naturalWidth,source.naturalHeight)/Number(zoom.value)/canvas.clientWidth;cx=drag.cx-(e.clientX-drag.x)*scale;cy=drag.cy-(e.clientY-drag.y)*scale;changed=true;paint()};
 canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
 sheet.querySelector('[data-do=showart]').onclick=()=>{draw=true;display()};
 sheet.querySelector('[data-do=showphoto]').onclick=()=>{draw=false;display()};
 sheet.querySelector('[data-do=unphoto]').onclick=()=>{version++;button.disabled=false;$('picStatus').textContent='';photo='';source=null;draw=true;changed=false;$('pic').value='';display()};
 $('pic').onchange=e=>{const f=e.target.files[0];if(f)loadPic(URL.createObjectURL(f),true);e.target.value=''};
 display();if(photo)loadPic(photo,false);
 onSave(()=>save(q=>{
   q.names=[storedName(0),storedName(1)];q.names[k]=$('nickname').value.trim();
   q.birth[k]=$('birthday').value;
   q.photo[k]=changed&&source?canvas.toDataURL('image/jpeg',.91):photo;
   q.draw??=[false,false];q.draw[k]=draw;q.allergy[k]=$('allergy').value.trim()
 },'사진과 정보를 저장했어요.'))
}
function noteAction(type){logForm(type,0)}
const worker='serviceWorker' in navigator?navigator.serviceWorker.register('./sw.js').catch(()=>null):Promise.resolve(null);
function alarmHelp(){
 return '<p class="hint">웹을 열어 두면 정한 시각에 알려 드려요. 화면을 끄거나 앱을 닫으면 알림이 늦거나 오지 않을 수 있어요.</p>'+
 btn(icon('bell')+('Notification' in window&&Notification.permission==='granted'?'브라우저 알림 테스트':'브라우저 알림 허용'),'permission','prime large')+
 '<p class="hint">앱을 닫아도 알림을 받으려면 일정 파일을 받아 휴대폰 캘린더에 추가하고 알림을 확인해 주세요. 캘린더에는 일정 이름이 복사되며 변경·완료 내용은 자동 반영되지 않아요.</p>'+
 btn(icon('down')+'캘린더 일정 받기 (.ics)','calendar','secondary large')
}
function alarms(){
 const ls=pending();
 modal('오늘의 알림',(ls.length?ls.map(r=>r.daily?btn(tag(r.k)+'<span class="grow">'+esc(r.name)+'<small>'+r.time+' · '+(r.time<=clock()?'확인 필요':'예정')+'</small></span>'+icon('right'),'goCheck '+r.id,'entry'):planLine(r)).join(''):empty('오늘 남은 알림이 없어요.'))+'<div class="actions">'+btn('일정·알림 관리','tab 2','prime')+'</div>')
}
async function notifyLocal(body){
 if(!('Notification' in window)||Notification.permission!=='granted')return false;
 try{let w=await worker;if(w?.active){await w.showNotification('나의 별들에게',{body,icon:'small.png'});return true}
 new Notification('나의 별들에게',{body,icon:'small.png'});return true}catch{return false}
}
async function permit(){
 try{
  if('Notification' in window&&await Notification.requestPermission()==='granted'&&await notifyLocal('돌봄 알림을 받을 준비가 되었어요.')){render();toast('테스트 알림을 보냈어요.');return}
 }catch{}
 alert('이 브라우저에서 알림을 보낼 수 없어요. 사이트 알림 권한을 확인하거나 캘린더 파일을 이용해 주세요.')
}
function tickClock(){
 let now=iso(),changed=now!==today;
 if(changed){if(day===today)day=now;today=now}
 let due=pending().filter(r=>r.time===clock());
 let key=today+clock()+due.map(r=>r.id).join();
 try{
  if(due.length&&localStorage.getItem('moon-notice')!==key){
   localStorage.setItem('moon-notice',key);changed=true;
   toast('돌봄 알림 · '+due.map(r=>names[r.k]+' '+r.name).join(', '));
   notifyLocal('확인할 일정이 '+due.length+'개 있어요. 기록을 확인해 주세요.')
  }
 }catch{}
 if(changed)render()
}
setInterval(tickClock,15000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){tickClock();if(!sheet.open&&tab===0)render()}});
navigator.serviceWorker?.addEventListener('message',e=>{if(e.data==='reminder'&&!sheet.open)alarms()});
function download(name,type,text){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function calendar(){
 const events=[...openPlans().filter(v=>v.d+v.time>=today+clock()),...db.routines.filter(r=>r.time).map(r=>({...r,repeat:true,d:r.from>today?r.from:r.time<clock()?plus(today,1):today})).filter(r=>!r.until||r.until>=r.d)];
 if(!events.length)return alert('앞으로의 일정이나 반복 알림 시각을 먼저 등록해 주세요.');
 const out=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Dalbit//Care//KO','CALSCALE:GREGORIAN'];
 for(let v of events){
  const start=v.d.replaceAll('-','')+'T'+v.time.replace(':','')+'00',stamp=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
  let summary=('나의 별들에게 · '+names[v.k]+' '+v.name).replace(/[\\;,]/g,s=>'\\'+s).replace(/[\n\r]/g,' ');
  out.push('BEGIN:VEVENT','UID:'+v.id+'@dalbit.local','DTSTAMP:'+stamp,'DTSTART:'+start,'DURATION:PT10M','SUMMARY:'+summary);
  if(v.repeat)out.push('RRULE:FREQ=DAILY'+(v.until?';UNTIL='+v.until.replaceAll('-','')+'T235959':''));
  out.push('BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:PT0S','DESCRIPTION:나의 별들에게','END:VALARM','END:VEVENT')
 }
 out.push('END:VCALENDAR','');
 const lines=out.map(line=>{let result='',len=0;for(let c of line){let n=new TextEncoder().encode(c).length;if(len+n>74){result+='\r\n ';len=1}result+=c;len+=n}return result});
 download('나의별들에게_일정_'+today+'.ics','text/calendar;charset=utf-8',lines.join('\r\n'))
}
function settings(){
 modal('나의 별들에게 설정','<h3>사진과 그림</h3><div class="actions">'+names.map((s,i)=>btn(avatar(i)+s,'profile '+i,'small')).join('')+'</div><p class="hint">아이를 누르면 이름과 생일을 입력하고 사진이나 그림을 고를 수 있어요. 사진을 바꿔도 기록은 그대로예요.</p><div class="line">'+btn(icon('settings')+'매일 챙길 항목과 알림','routines','secondary large')+'</div><div class="line"><h3>홈 화면에서 바로 열기</h3><p class="hint">휴대폰 브라우저 메뉴에서 ‘홈 화면에 추가’를 선택해 주세요. 간편 모드는 체크리스트와 기록 버튼을 먼저 보여줘요. 실시간 홈 화면 위젯은 지원하지 않아요.</p>'+btn(icon('mini')+'간편 모드 열기','compact','soft')+'</div><div class="line"><h3>기록 백업과 복원</h3><p class="hint">추가한 사진과 기록은 이 브라우저에만 저장돼요. 앱 삭제나 사이트 데이터 삭제, 기기 변경 전에 백업하세요. 파일에는 사진과 개인 건강 기록이 포함돼요. 안전한 곳에 보관해 주세요.</p><div class="actions">'+btn('백업 받기','backup','prime')+'<label class="secondary pickImage">파일로 복원<input type="file" accept=".json,application/json" id="backupFile"></label>'+'</div></div><small>나의 별들에게 · 가족용 관찰 기록장</small>');
 $('backupFile').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  try{
   const obj=JSON.parse(await file.text());
   if(!valid(obj))throw Error();
   if(confirm('백업한 기록 '+obj.logs.length+'건을 가져올까요? 현재 기기의 기록과 사진이 파일 내용으로 교체돼요.'))save(q=>{for(let key of Object.keys(fresh()))q[key]=obj[key]??fresh()[key]},'복원했어요.')
  }catch{alert('돌봄 기록 백업 파일인지 확인해 주세요.')}
 }
}
function valid(o){
 const date=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&iso(dateObj(d))===d;
 const time=t=>typeof t==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t);
 const str=s=>typeof s==='string',id=s=>str(s)&&/^[a-zA-Z0-9-]+$/.test(s);
 const common=(v,n)=>id(v.id)&&[0,1].includes(v.k)&&Number.isInteger(v.t)&&v.t>=0&&v.t<n&&(v.tags===undefined||Array.isArray(v.tags)&&v.tags.every(str));
 const pair=(a,fn)=>Array.isArray(a)&&a.length===2&&a.every(fn);
 return o.v===1&&(!o.names||pair(o.names,x=>x===''||safeName(x)))&&(!o.birth||pair(o.birth,x=>x===''||date(x)))&&(!o.draw||pair(o.draw,x=>typeof x==='boolean'))&&[0,1].includes(o.look)&&pair(o.allergy,str)&&pair(o.photo,p=>p===''||/^data:image\/jpeg;base64,[\da-zA-Z+/=]+$/.test(p))&&
 [o.logs,o.routines,o.plans].every(Array.isArray)&&o.logs.every(l=>common(l,12)&&date(l.d)&&time(l.time))&&
 o.routines.every(r=>common(r,10)&&str(r.name)&&date(r.from)&&(!r.until||date(r.until))&&(!r.time||time(r.time)))&&
 o.plans.every(p=>common(p,10)&&str(p.name)&&date(p.d)&&time(p.time))
}
function navigate(t,compact=false){
 sheet.close();tab=t;mini=compact;
 if(t===0){day=iso();who=-1}
 history.replaceState(null,'',location.pathname+(mini?'?mini=1':t?'?tab='+t:''));
 render();window.scrollTo(0,0)
}
document.addEventListener('change',e=>{if(e.target.id==='kind'){kind=+e.target.value;render()}});
document.addEventListener('click',e=>{
 const el=e.target.closest('button[data-do]');if(!el)return;
 let [a,b,c,d]=el.dataset.do.split(' ');
 switch(a){
 case 'close':sheet.close();break;
 case 'tab':navigate(+b);break;
 case 'mini':navigate(0,!mini);break;
 case 'compact':navigate(0,true);break;
 case 'guide':guide();break;

 case 'today':sheet.close();day=iso();render();break;
 case 'move':day=plus(day,+b);render();break;
 case 'date':chooseDate();break;
 case 'say':{const n=messages().length;quote=(quote+1+Math.floor(Math.random()*(n-1)))%n;render();break}
 case 'focusKid':who=+b;kind=-1;render();if(who>=0&&!storedName(who)&&!db.birth[who]&&!db.photo[who]&&!db.allergy[who])profile(who);break;
 case 'who':who=+b;render();break;
 case 'range':range=+b;render();break;
 case 'seeDay':$('board-'+b)?.scrollIntoView({block:'start'});break;
 case 'jump':day=b;range=1;kind=-1;render();window.scrollTo(0,0);break;
 case 'reactions':who=+b;range=30;day=iso();kind=5;navigate(1);break;
 case 'log':logForm(+b,+c);break;
 case 'cheer':logForm(11,0);$('cheer').checked=true;$('sheetTitle').textContent='응원 한마디 추가';$('note').placeholder='엄마, 오늘도 나랑 있어 줘서 고마워.';break;
 case 'note':noteAction(+b);break;
 case 'untick':untick(b);break;
 case 'tick':tick(b);break;
 case 'goCheck':day=iso();tick(b);break;
 case 'edit':{let l=db.logs.find(l=>l.id===b);if(l)logForm(l.t,l.k,l);break}
 case 'medref':{let r=db.routines.find(r=>r.id===b);if(r)logForm(r.t,r.k,done(r,day),null,r);break}
 case 'delete':removeItem(b,c);break;
 case 'routines':routineList();break;
 case 'routine':taskForm(b,+c||0,6,true);break;
 case 'retire':retire(b);break;
 case 'plan':taskForm(b,+c||0,d===undefined?7:+d);break;
 case 'clearTime':$('timeValue').value='';break;
 case 'finish':{let p=db.plans.find(p=>p.id===b);if(p&&!finished(p))logForm(p.t,p.k,null,p);break}
 case 'chip':{
  let parent=el.parentElement,on=el.classList.contains('sel');
  if(parent.dataset.multi==='0'||el.textContent==='특이사항 없음')parent.querySelectorAll('button').forEach(x=>x.classList.remove('sel'));
  else parent.querySelectorAll('button').forEach(x=>{if(x.textContent==='특이사항 없음')x.classList.remove('sel')});
  el.classList.toggle('sel',!on);break}
 case 'pickPhoto':if(who>=0)profile(who);else modal('아이 프로필','<div class="kids">'+names.map((s,k)=>btn(avatar(k)+s,'profile '+k,'small')).join('')+'</div><p class="hint">이름과 생일, 사진을 등록할 아이를 골라 주세요.</p>');break;
 case 'profile':profile(+b);break;

 case 'settings':settings();break;
 case 'backup':download('나의별들에게_'+today+'.json','application/json',JSON.stringify({...db,names:[storedName(0),storedName(1)]}));break;

 case 'alarms':alarms();break;
 case 'permission':permit();break;
 case 'calendar':calendar();break;
 }
});
render();tickClock();
