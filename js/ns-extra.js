// NS Foggy extras
const DB='https://foggy-ns-default-rtdb.asia-southeast1.firebasedatabase.app'; // Firebase Realtime Database URL
const LS=(k,v)=>{try{return v===undefined?localStorage.getItem(k):localStorage.setItem(k,v)}catch{return null}};
const LINES=['কি রে, পারলি না?','আইছস খেলতে!','মাইরটা দেখছস?','আরেকবার দে দেহি!','বাপরে বাপ!','ভালাই খেলছস','চা কিন্তু তুই খাওয়াবি','অহন দেখ!','আসসালামু আলাইকুম','আরেক গেম অইবো?'];
STR.bn.chats=LINES; chatDraw();

// extra grounds
function crowdLine(g){for(let i=-6;i<=6;i+=1.5){place(randPerson(),-5.4,i,Math.PI/2,'stand',0,g);place(randPerson(),5.4,i,-Math.PI/2,'stand',0,g)}}
function box(g,w,h,d,c,x,y,z){return mesh(B(w,h,d),lam(c),x,y,z,g)}
const flat=c=>tex(8,8,x=>{x.fillStyle=c;x.fillRect(0,0,8,8)});
const corp=ARENAS[1], nat=ARENAS[2];
corp.build=g=>{box(g,16,4,3,0xd8c9a3,0,2,-14);box(g,17,.5,3.4,0x9b3d2f,0,4.2,-14);for(let x=-6;x<=6;x+=2.4){box(g,1,1.3,.1,0x3a5a70,x,2.3,-12.45)}
 for(const x of[-9,9,-11,11]){box(g,.35,2.4,.35,0x5b3f28,x,1.2,x*.3-6);mesh(new THREE.SphereGeometry(1.4,10,8),lam(0x2f6b35),x,3.2,x*.3-6,g)}crowdLine(g);return{ground:flat('#3f6b35'),fog:[0x1d2a33,.03]}};
nat.build=g=>{const w=mesh(new THREE.PlaneGeometry(90,30),lam(0x14415c,0x06141f),0,.02,-27,g);w.rotation.x=-Math.PI/2;
 box(g,60,.5,1.2,0x8d8d8d,0,3,-28);for(let x=-24;x<=24;x+=8){box(g,.8,3,.8,0x6f6f6f,x,1.5,-28);mesh(new THREE.SphereGeometry(.18,8,6),new THREE.MeshBasicMaterial({color:0xffd98a}),x,3.7,-28,g)}
 for(const[x,z]of[[-7,-16],[6,-19]]){box(g,3,.4,.9,0x4a2c17,x,.25,z);box(g,1.2,.7,.9,0xa8763e,x,.75,z)}crowdLine(g);return{ground:flat('#8a7a58'),fog:[0x17273a,.022]}};
Object.assign(STR.bn,{arena_corp:'স্কুল মাঠ',arena_corpTag:'তালশহরের খোলা মাঠে',arena_national:'মেঘনার পাড়',arena_nationalTag:'আশুগঞ্জ, ব্রিজের পাশে'});
Object.assign(STR.en,{arena_corp:'School field',arena_corpTag:'Talshahar open ground',arena_national:'Meghna bank',arena_nationalTag:'Ashuganj, by the bridge'});
renderArenas();

// jersey and racket colours, unlocked by wins against the AI
const KITS=[[0,0xc6402e],[1,0x1f7a4d],[3,0x2456c9],[5,0x7b2fa8],[10,0xe0a800]];
function kit(i){if(wins<KITS[i][0])return toast('🔒',KITS[i][0]+'টা ম্যাচ জিতলে খুলবে');LS('ns.kit',i);PLAYERS.forEach(p=>{p.look.shirt=p.look.racket=KITS[i][1]});const id=E.P.player.id;E.P.player=null;selectPlayer(id)}

// panel in the menu
let practice=false;
const box2=document.createElement('div');box2.id='ns';
box2.innerHTML=`<input id="nsName" maxlength="14" placeholder="তোমার নাম লেখো">
<div><input id="nsCode" maxlength="4" placeholder="রুম কোড"><button type="button" id="nsJoin">যোগ দাও</button></div>
<div><button type="button" id="nsPr">অনুশীলন</button><button type="button" id="nsRank">🏆 র‍্যাঙ্কিং</button></div>
<div>${KITS.map((k,i)=>`<button type="button" data-k="${i}" aria-label="রং ${i+1}" style="background:#${k[1].toString(16).padStart(6,'0')}">${k[0]||''}</button>`).join('')}</div><ol id="nsList"></ol>`;
$('friendBtn').after(box2);
box2.addEventListener('keydown',e=>e.stopPropagation());
$('nsName').value=LS('ns.name')||'';
$('nsName').oninput=e=>LS('ns.name',e.target.value.replace(/[.#$\[\]\/]/g,'').trim());
$('nsJoin').onclick=()=>{const c=$('nsCode').value.trim().toUpperCase();if(c.length!==4)return toast('রুম কোড','৪ অক্ষর লেখো');audioInit();net.code=c;$('online').hidden=false;netOpen({t:'join',code:c})};
$('nsPr').onclick=()=>{practice=true;$('play').click();toast('অনুশীলন','নীল বৃত্তে যাও, শাটল কাছে এলে শট দাও',3000)};
$('quit').addEventListener('click',()=>practice=false);
box2.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>kit(+b.dataset.k));
if(LS('ns.kit'))kit(+LS('ns.kit'));
$('nsRank').onclick=async()=>{const l=$('nsList');l.textContent='লোড হচ্ছে…';try{const r=await fetch(DB+'/rank.json');if(!r.ok)throw 0;const d=await r.json()||{};l.textContent='';Object.entries(d).sort((a,b)=>b[1].wins-a[1].wins).slice(0,10).forEach(([n,v])=>{const li=document.createElement('li');li.textContent=`${n}: ${v.wins} জয়, ${v.losses} হার`;l.append(li)});if(!l.children.length)l.textContent='এখনো কেউ নেই'}catch{l.textContent='র‍্যাঙ্কিং আনা গেল না'}};

// spoken and shown lines after a point; practice keeps the score at zero
const point=endRally;
endRally=(w,why)=>{point(w,why);if(practice&&!G.online){G.score={P:0,A:0};G.over=null;G.server='P';updBoard()}
 if(G.live&&Math.random()<.5){const s=LINES[w==='P'?pick([2,4,5]):pick([0,1,7])];pop(s,w==='P'?'good':'meh');const v=window.speechSynthesis&&speechSynthesis.getVoices().find(v=>v.lang.startsWith('bn'));if(v&&!muted){const u=new SpeechSynthesisUtterance(s);u.voice=v;speechSynthesis.speak(u)}}};

// friends ranking: each phone records its own online result
const over=onlineOver;let saved=0;
onlineOver=left=>{over(left);if(saved===net.n)return;saved=net.n;const n=LS('ns.name');if(!n)return toast('র‍্যাঙ্কিং','নাম লিখলে রেকর্ড থাকবে');const w=G.over==='P'?1:0;
 fetch(`${DB}/rank/${encodeURIComponent(n)}.json`,{method:'PATCH',body:JSON.stringify({wins:{'.sv':{increment:w}},losses:{'.sv':{increment:1-w}}})}).catch(()=>{})};
