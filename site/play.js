{
const $=s=>document.querySelector(s),app=$('#app'),dlg=$('#dlg');
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const name=id=>SUBJECTS.find(s=>s.id===id).name,time=ms=>{const s=Math.round(ms/1000);return s<60?s+'초':(s/60|0)+'분 '+s%60+'초'};
/* 기록: 게임방 기록은 따로, 문제를 푼 결과는 과목 카드 기록(unbyeong-v2)에 함께 남긴다 */
const load=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch(e){return{}}},store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const KEY='unbyeong-play-v1';let R=load(KEY);if(typeof R!=='object')R={};R.nono||={};
const day=()=>{const d=new Date();return Math.floor((d-d.getTimezoneOffset()*6e4)/864e5)};
const learn=(id,ok)=>{const P=load('unbyeong-v2');P.r||=0;P.c||={};P.x||={};const r=P.c[id],now=Date.now();
 if(!ok)P.c[id]=[0,day(),now];else if(!r||r[1]<=day()){const b=Math.min((r?r[0]:0)+1,4);P.c[id]=[b,day()+[0,1,3,7,14][b],now]}
 store('unbyeong-v2',P)};
let S={v:'hub'},tick=0;
const head=(t,r='',back='hub')=>`<div class="top"><button class="x" data-a="${back}" aria-label="뒤로">←</button><h1>${t}</h1><span class="r">${r}</span></div>`;
const icon=k=>HIDE.find(h=>h[0]===k)[5];
const thumb={
 hidden:`<rect width="92" height="92" fill="#fdf1d3"/><g fill="none" stroke="#6a5140" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"><g transform="translate(30 30)">${icon('snail')}</g><g transform="translate(66 62) rotate(14)">${icon('cup')}</g></g><circle cx="29" cy="31" r="25" fill="none" stroke="#b0261d" stroke-width="4"/>`,
 nono:`<rect width="92" height="92" fill="#eef0fd"/>${['..........','.###..###.','##########','##########','##########','.########.','..######..','...####...','....##....','..........'].map((r,i)=>[...r].map((c,j)=>c==='#'?`<rect x="${6+j*8}" y="${6+i*8}" width="7.500" height="7.500" fill="#1d659c"/>`:'').join('')).join('')}`,
 tiles:`<rect width="92" height="92" fill="#2f3a8f"/>${[['ㄱ','#0e6654'],['ㅋ','#0e6654'],['ㅈ','#0e6654']].map(([t,c],i)=>`<g transform="translate(${9+i*26} 28)"><rect width="22" height="36" rx="5" fill="#fffaf0"/><text x="11" y="23" text-anchor="middle" font-size="17" font-weight="700" fill="${c}">${t}</text></g>`).join('')}`,
 one:`<rect width="92" height="92" fill="#ffd44d"/>${[['#8fd0f5',-18],['#ff9274',0],['#7fd8c0',18]].map(([c,r])=>`<rect x="28" y="16" width="38" height="56" rx="7" fill="${c}" stroke="#fff" stroke-width="4" transform="rotate(${r} 47 92)"/>`).join('')}`};
const G=[['hidden','숨은 그림 찾기','단서가 가리키는 그림을 치료실에서 찾아요'],['nono','노노그램','문제를 맞혀 숫자 힌트를 열고 그림을 완성해요'],['tiles','타일 모으기','같은 묶음이나 이어지는 순서로 타일을 털어요'],['one','한 장!','과목이나 종류가 같은 카드를 내서 먼저 비워요']];
const best=k=>k==='hidden'&&R.hidden?`최고 기록 ${time(R.hidden)}`:k==='nono'?`완성 ${NONO.filter(n=>R.nono[n[0]]?.done).length}/${NONO.length}`:k==='tiles'&&R.tiles?`성공 ${R.tiles}판`:k==='one'&&R.one?`${R.one[0]}승 ${R.one[1]}패`:'';
const hub=()=>`<div class="top"><a class="x" href="./" aria-label="과목 목록으로">←</a></div><div class="hero"><div><h1>게임방</h1><p>놀면서 외우는 네 가지 게임</p></div>${sprite('game','ok')}</div>
<div class="pickg">${G.map(([k,t,d])=>`<button data-a="open" data-k="${k}"><svg viewBox="0 0 92 92" aria-hidden="true">${thumb[k]}</svg><span><h2>${t}</h2><p>${d}</p>${best(k)?`<p class="dim">${best(k)}</p>`:''}</span></button>`).join('')}</div>`;

/* ───── 숨은 그림 ───── */
const SLOT=[[42,62],[112,66],[76,124],[206,52],[262,50],[320,54],[212,122],[268,124],[322,120],[208,194],[262,196],[320,192],[48,272],[106,306],[164,274],[238,318],[322,322],[262,374],[74,432],[130,478],[190,430],[240,474],[322,430],[318,494],[36,508],[34,376]];
const room=(()=>{let b='';const L=(d,f='none')=>b+=`<path d="${d}" fill="${f}"/>`;
 for(let y=18;y<335;y+=26)for(let x=(y/26|0)%2?14:27;x<360;x+=26)L(`M${x-4} ${y}q4-7 8 0q-4 7-8 0`);
 L('M0 340H360V540H0z','#f5dfb0');for(let y=360;y<540;y+=24)L(`M0 ${y}H360M${(y*7)%90} ${y}v24M${(y*7)%90+120} ${y}v24M${(y*7)%90+240} ${y}v24`);
 L('M14 22H142V172H14z','#fff8e4');L('M78 22V172M14 96H142');for(let i=0;i<6;i++){L(`M${16+i*8} 20q6 40 0 76t0 78`);L(`M${100+i*8} 20q-6 40 0 76t0 78`)}L('M6 18H150');
 L('M180 18H348V236H180z','#f3d9a2');L('M180 88H348M180 160H348');for(let r=0;r<3;r++)for(let x=184,i=0;x<340;i++){const w=8+(i*7+r*5)%9,h=44+(i*11+r*7)%20;L(`M${x} ${88+r*72}v-${h}h${w}v${h}M${x+2} ${88+r*72-h+8}h${w-4}M${x+2} ${88+r*72-10}h${w-4}`);x+=w+1}
 L('M12 262q0-26 24-26H178q24 0 24 26V338H12z','#f0d3a0');L('M12 290H202M107 238V338');for(let x=22;x<200;x+=12)L(`M${x} 242v46M${x+4} 296l6 6l-6 6l6 6l-6 6l6 6`);L('M4 282q14-6 16 8v52H4zM194 290q2-14 16-8v60h-16z','#f7e2b8');
 L('M214 296H350V306H214zM222 306V402M342 306V402M222 346H342V398H222z','#f3d9a2');L('M222 372H342M276 356h12M276 384h12M228 290l26-6l4 10M300 294q14-20 34-2');for(let x=228;x<340;x+=9)L(`M${x} 312l5 28`);
 L('M20 456a138 66 0 0 0 276 0a138 66 0 0 0-276 0z','#f9e8bf');L('M36 456a122 54 0 0 0 244 0a122 54 0 0 0-244 0zM58 456a100 42 0 0 0 200 0a100 42 0 0 0-200 0z');for(let i=0;i<26;i++){const a=i/26*6.283,c=Math.cos(a),s=Math.sin(a);L(`M${158+c*122} ${456+s*54}l${c*16} ${s*12}M${158+c*108-4} ${456+s*47}l4-4l4 4l-4 4z`)}
 L('M300 470H352L344 536H308z','#efcf96');L('M300 484H352');for(let i=0;i<9;i++)L(`M326 470q${-50+i*12.5} ${-20-i%3*14} ${-34+i*8.5} ${-70+Math.abs(i-4)*7}q${18-i*3} 24 ${34-i*8.5} ${70-Math.abs(i-4)*7}`);
 L('M8 486h52v46H8z','#f3d9a2');L('M8 498h52M20 486v46M34 486v46M48 486v46');return`<g stroke="#8b6f58" stroke-width="1.300" stroke-linejoin="round">${b}</g>`})();
const newHidden=()=>{const sl=shuf(SLOT),put=(o,i)=>({...o,x:sl[i][0],y:sl[i][1],r:Math.random()*50-25,z:.86+Math.random()*.2});
 S={v:'hidden',obj:[...HIDE.map(h=>({id:h[0],nm:h[1],svg:h[5]})),...DECOY.map((d,i)=>({id:'d'+i,nm:d[0],svg:d[1],decoy:1}))].map(put),q:shuf(HIDE).slice(0,8),i:0,got:[],miss:0,hint:0,t:Date.now(),msg:''}};
const hidden=()=>{const h=S.q[S.i],last=S.last&&HIDE.find(x=>x[0]===S.last);
 return head('숨은 그림 찾기',`${S.got.length}/${S.q.length}`)+
`<svg id="scene" viewBox="0 0 360 540" role="img" aria-label="물건이 숨어 있는 언어치료실 그림">${room}${S.obj.map(o=>`<g class="o ${S.got.includes(o.id)?'got':''} ${S.hint===2&&h&&h[0]===o.id?'blink':''}" data-a="spot" data-k="${o.id}" transform="translate(${o.x} ${o.y}) rotate(${o.r.toFixed(1)}) scale(${o.z.toFixed(2)})">${o.svg}<circle class="hit" r="25"/>${S.got.includes(o.id)?'<circle class="ring" r="25"/>':''}</g>`).join('')}</svg>
<div class="card stick">${h?`<p class="clue">${h[2]}</p><div class="msg" role="status">${S.msg||'<span class="dim">단서가 가리키는 물건을 그림에서 눌러요.</span>'}</div>
<button class="go s" data-a="hhint" ${S.hint===2?'disabled':''}>${S.hint===0?'무슨 그림인지 보기':'위치 깜빡이기'}</button>`
:`<h2 style="font-size:26px">다 찾았어요! ${time(S.end)}</h2><p class="msg">${S.msg}<br>${S.used||S.miss?`힌트 ${S.used||0}번, 잘못 누름 ${S.miss}번`:'힌트 없이 한 번에 다 찾았어요.'}</p><button class="go" data-a="open" data-k="hidden">새 그림으로 한 판 더</button>
<details><summary>이번에 찾은 것 보기</summary><ul>${S.q.map(x=>`<li><b>${x[1]}</b>: ${x[3]}. ${x[2]}</li>`).join('')}</ul></details>`}</div>`};

/* ───── 노노그램 ───── */
const C=[];for(const s of SUBJECTS)for(const g of s.g)if(['ox','num','pick'].includes(g.m))for(const it of g.i)C.push({id:cardId(s.id,g,it),s:s.id,g,it,m:g.m});
const nstate=k=>{const p=R.nono[k];return p&&Array.isArray(p.c)&&p.c.length===100?p:(R.nono[k]={c:Array(100).fill(0),u:[],done:0})};
const lv=()=>head('노노그램')+`<div class="card"><p>숫자는 그 줄에서 이어 칠할 칸 수예요. 세로 숫자는 보이지만 <b>가로 숫자는 잠겨 있어요.</b> 문제를 맞히면 한 줄씩 열려요.</p></div><div class="lv">${NONO.map((n,i)=>{const p=R.nono[n[0]];return`<button data-a="nopen" data-i="${i}" data-s="${n[0]}"><h2 style="font-size:20px">${name(n[0])}</h2><p style="font-size:14px">${p?.done?`완성: ${n[1]}`:p?.c?.some(Boolean)||p?.u?.length?`하는 중, 힌트 ${p.u.length}/10`:'새 퍼즐'}</p></button>`}).join('')}</div>`;
const nono=()=>{const[k,nm,pic]=NONO[S.i],p=nstate(k),sol=i=>+(pic[i/10|0][i%10]==='#'),eq=(a,b)=>a.join()===b.join(),line=f=>Array.from({length:10},(_,j)=>f(j));
 const ch=j=>{const h=runs(line(i=>sol(i*10+j)));return`<div data-ch="${j}" class="ch ${eq(h,runs(line(i=>+(p.c[i*10+j]===1))))?'fit':''}">${h.map(x=>`<b>${x}</b>`).join('<br>')}</div>`};
 const rh=i=>{const h=runs(line(j=>sol(i*10+j)));return p.u.includes(i)||p.done?`<div data-rh="${i}" class="rh ${eq(h,runs(line(j=>+(p.c[i*10+j]===1))))?'fit':''}">${h.map(x=>`<b>${x}</b>`).join('')}</div>`:`<button class="rh lock" data-a="unlock" data-i="${i}" aria-label="${i+1}번째 줄 힌트 열기">열기</button>`};
 return`<div data-s="${k}">`+head(name(k),p.done?'완성':`힌트 ${p.u.length}/10`,'levels')+`<div class="card"><div id="board" class="${p.done?'done':''}" style="grid-template-columns:58px repeat(10,minmax(0,1fr))"><div></div>${line(ch).join('')}${line(i=>rh(i)+line(j=>{const n=i*10+j,v=p.c[n];return`<div class="c ${v===1?'f':''} ${S.err?.includes(n)?'e':''} ${i&&i%5===0?'bt':''} ${j&&j%5===0?'bl':''}" data-n="${n}">${v===2&&!p.done?'×':''}</div>`}).join('')).join('')}</div>
${p.done?`<h2 style="font-size:28px;margin-top:14px">${nm} 완성!</h2><p class="msg">힌트를 여느라 ${name(k)} 문제를 ${p.u.length}개 맞혔어요.</p><div class="two"><button class="go s" data-a="nreset">다시 하기</button><button class="go" data-a="levels">다른 퍼즐</button></div>`
:`<div class="seg" role="group" aria-label="칸에 표시할 것"><button data-a="nmode" data-i="1" aria-pressed="${S.mode===1}">■ 칠하기</button><button data-a="nmode" data-i="2" aria-pressed="${S.mode===2}">× 빈칸 표시</button></div><p class="msg" role="status">${S.msg||'손가락으로 끌면 여러 칸을 한 번에 칠해요.'}</p><div class="two"><button class="go s" data-a="ncheck">틀린 칸 확인</button><button class="go s" data-a="nreset">${S.ask?'정말 지우기':'처음부터'}</button></div>`}</div></div>`};
const ask=row=>{const k=NONO[S.i][0],used=S.asked||=[];let pool=C.filter(c=>c.s===k&&!used.includes(c.id));if(!pool.length){S.asked=[];pool=C.filter(c=>c.s===k)}
 const c=shuf(pool)[0];S.asked.push(c.id);const w=c.m==='pick'?c.g.b.filter((_,i)=>i!==c.it[1]):0;
 const right=c.m==='ox'?(c.it[1]?'O':'X'):c.m==='num'?c.it[1]:c.g.b[c.it[1]],opt=c.m==='ox'?['O','X']:shuf([right,...(c.m==='num'?c.it[2]:shuf(w).slice(0,3))]);
 S.Q={c,row,right,opt};dlg.dataset.s=k;question()};
const question=pick=>{const{c,right,opt}=S.Q,ok=pick===right;
 dlg.innerHTML=`<p class="dim">${S.Q.row+1}번째 줄 힌트</p><h2 style="font-size:20px;margin:4px 0 8px">${c.g.t}</h2><p style="font-weight:600;font-size:18px">${c.it[0]}</p>${opt.map((o,i)=>`<button class="o ${pick?(o===right?'y':o===pick?'n':''):''}" data-a="ans" data-i="${i}" ${pick?'disabled':''}>${o}</button>`).join('')}
 ${pick?`<p class="msg" role="status"><b>${ok?'맞았어요.':'아쉬워요. 정답은 '+right+'.'}</b> ${c.it[c.m==='num'?3:2]}</p><button class="go" data-a="${ok?'qok':'qmore'}">${ok?'힌트 열기':'다른 문제 풀기'}</button>`:''}<button class="go s" style="margin-top:8px" data-a="qx">닫기</button>`;
 if(!dlg.open)dlg.showModal();if(pick)dlg.querySelector('.go').focus()};
/* 끄는 동안에는 바뀐 칸만 고친다. 누르고 있는 칸을 다시 만들면 휴대폰에서 끌기가 끊긴다 */
const paint=n=>{const[k,,pic]=NONO[S.i],p=nstate(k),on=(i,j)=>pic[i][j]==='#';if(p.done||p.c[n]===S.to)return;p.c[n]=S.to;S.ask=0;
 if(S.err){S.err=null;app.querySelectorAll('.c.e').forEach(e=>e.classList.remove('e'))}
 const e=app.querySelector(`[data-n="${n}"]`),r=n/10|0,q=n%10,T=[0,1,2,3,4,5,6,7,8,9];e.classList.toggle('f',S.to===1);e.textContent=S.to===2?'×':'';
 const same=(a,b)=>runs(a).join()===runs(b).join();
 app.querySelector(`[data-ch="${q}"]`).classList.toggle('fit',same(T.map(i=>+on(i,q)),T.map(i=>+(p.c[i*10+q]===1))));
 app.querySelector(`[data-rh="${r}"]`)?.classList.toggle('fit',same(T.map(j=>+on(r,j)),T.map(j=>+(p.c[r*10+j]===1))));
 if(p.c.every((v,m)=>(v===1)===on(m/10|0,m%10))){p.done=1;S.to=null;draw()}store(KEY,R)};
app.addEventListener('pointerdown',e=>{const c=e.target.closest('.c');if(!c||S.v!=='nono'||e.button||nstate(NONO[S.i][0]).done)return;e.preventDefault();if(c.hasPointerCapture?.(e.pointerId))c.releasePointerCapture(e.pointerId);const n=+c.dataset.n,v=nstate(NONO[S.i][0]).c[n];S.to=v===S.mode?0:S.mode;S.from=v;S.at=n;paint(n)});
addEventListener('pointermove',e=>{if(S.v!=='nono'||S.to==null||!e.buttons)return;const c=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('.c');if(!c)return;const n=+c.dataset.n;if(n===S.at)return;
 // 빠르게 끌어도 사이 칸을 건너뛰지 않게 잇는다
 const a=[S.at/10|0,S.at%10],b=[n/10|0,n%10],L=Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]));S.at=n;
 for(let i=1;i<=L&&S.to!=null;i++){const m=Math.round(a[0]+(b[0]-a[0])*i/L)*10+Math.round(a[1]+(b[1]-a[1])*i/L);if(nstate(NONO[S.i][0]).c[m]===S.from)paint(m)}});
for(const x of['pointerup','pointercancel'])addEventListener(x,()=>{if(S.v==='nono')S.to=null});

/* ───── 타일 모으기 ───── */
const newTiles=()=>{const g=shuf(TILES.filter(t=>!t[3])),o=shuf(TILES.filter(t=>t[3])),sets=[...g.slice(0,4),...o.slice(0,2)];
 const all=sets.flatMap((t,k)=>(t[3]?t[2]:shuf(t[2]).slice(0,4)).map((x,i)=>({x,k,i:t[3]?i:-1,s:t[0]})));all.forEach((t,i)=>t.id=i);
 // 처음 손패로 적어도 한 묶음은 만들 수 있게 한다
 const first=all.filter(t=>t.k===0).slice(0,3),rest=shuf(all.filter(t=>!first.includes(t)));
 S={v:'tiles',sets,all,rack:shuf([...first,...rest.slice(0,9)]).map(t=>t.id),pile:rest.slice(9).map(t=>t.id),table:[],sel:[],bad:0,drawn:0,msg:'',fresh:[]}};
const meld=ids=>{const ts=ids.map(i=>S.all[i]);if(ts.length<3)return'타일을 3장 이상 골라요.';const k=ts[0].k,ks=[...new Set(ts.map(t=>t.k))];
 if(ks.length>1)return`서로 다른 묶음이 섞였어요: ${ks.map(k=>`${S.sets[k][1]} ${ts.filter(t=>t.k===k).length}장`).join(', ')}`;
 if(S.sets[k][3]){const n=ts.map(t=>t.i).sort((a,b)=>a-b);if(n.some((v,i)=>i&&v!==n[i-1]+1))return`${S.sets[k][1]}은 맞지만 중간 단계가 빠졌어요. 이어지는 순서여야 해요.`}
 return''};
const canAdd=(m,id)=>{const t=S.all[id];if(t.k!==m.k)return`‘${t.x}’은(는) ${S.sets[t.k][1]}이에요.`;if(!S.sets[m.k][3])return'';const n=m.ids.map(i=>S.all[i].i);return t.i===Math.min(...n)-1||t.i===Math.max(...n)+1?'':`‘${t.x}’은(는) 이 순서에 바로 이어지지 않아요.`};
const tile=(id,a='')=>{const t=S.all[id];return`<${a?'button':'span'} class="t ${S.fresh.includes(id)?'new':''}" data-s="${t.s}" ${a?`data-a="${a}" data-i="${id}" aria-pressed="${S.sel.includes(id)}"`:''}>${t.x}</${a?'button':'span'}>`};
const tiles=()=>{const win=!S.rack.length;return head('타일 모으기',win?'':`남은 더미 ${S.pile.length}장`)+
`<div class="felt">${S.table.map((m,i)=>{const b=!win&&S.sel.length===1;return`<${b?'button':'div'} class="set ${b?'can':''}" ${b?`data-a="attach" data-i="${i}"`:''}><small>${S.sets[m.k][1]}</small><span class="ts">${m.ids.map(x=>tile(x)).join('')}</span></${b?'button':'div'}>`}).join('')||'<p>같은 묶음 3장, 또는 순서대로 이어지는 3장을 골라 여기에 내려놓아요.</p>'}</div>
${win?`<div class="card"><h2 style="font-size:28px">타일을 다 털었어요!</h2><p class="msg">더미에서 ${S.drawn}장을 뽑았고, 실수는 ${S.bad}번이에요. ${S.bad?'':'실수가 하나도 없어요.'}</p><button class="go" data-a="open" data-k="tiles">한 판 더</button></div>`
:`<div class="card"><div class="msg" role="status" style="margin-top:0">${S.msg||'글자 색은 과목 색이에요.'}</div><div class="ts">${S.rack.map(i=>tile(i,'tsel')).join('')}</div>
<div class="two" style="margin-top:16px"><button class="go" data-a="lay">내려놓기${S.sel.length?` (${S.sel.length})`:''}</button><button class="go s" data-a="tdraw" ${S.pile.length?'':'disabled'}>한 장 뽑기</button></div>
<details ${S.open?'open':''}><summary data-a="topen">이번 판에 숨은 묶음 보기</summary><ul>${S.sets.map(t=>`<li>${t[1]}${t[3]?' (순서대로 이어서)':''}</li>`).join('')}</ul></details>
<p class="dim">남은 한두 장은 타일을 고른 뒤, 이미 내려놓은 묶음을 누르면 붙일 수 있어요.</p></div>`}`};

/* ───── 한 장! ───── */
const WILD=[['과목 바꾸기','w','내가 과목을 골라요'],['쉬어 가기','skip','상대가 한 번 쉬어요'],['두 장 받기','two','상대가 두 장 받아요']];
const newOne=()=>{const d=shuf([...TERMS.map(t=>({x:t[0],s:t[1],k:t[2],y:t[3]})),...[...WILD,...WILD].map(w=>({x:w[0],w:w[1],y:w[2]}))]).map((c,i)=>({...c,id:i}));
 const fi=d.findIndex(c=>!c.w),top=d.splice(fi,1)[0];S={v:'one',deck:d,me:d.splice(0,6),bot:d.splice(0,6),old:[],top,s:top.s,k:top.k,turn:'me',call:0,msg:`첫 카드는 ${top.x}. ${name(top.s)}이거나 ${KIND[top.k]}인 카드를 내요.`,wrong:[],log:''}};
const fitsTop=c=>c.w||c.s===S.s||c.k===S.k;
const take=(who,n)=>{const got=[];while(n--){if(!S.deck.length){S.deck=shuf(S.old);S.old=[]}if(!S.deck.length)break;const c=S.deck.pop();delete c.seen;S[who].push(c);got.push(c)}return got};
const lay=(who,c)=>{S[who]=S[who].filter(x=>x!==c);if(!c.w){S.old.push(S.top);S.top=c;S.s=c.s;S.k=c.k}else S.old.push(c)};
const desc=c=>c.w?`<b>${c.x}</b>: ${c.y}.`:`<b>${c.x}</b>: ${name(c.s)}, ${KIND[c.k]}. ${c.y}.`;
const over=who=>{S.win=who;R.one||=[0,0];R.one[who==='me'?0:1]++;store(KEY,R)};
const pass=()=>{S.turn='bot';S.call=0;const me=S;setTimeout(()=>{if(S===me&&!S.win)botTurn()},1300)};
const botTurn=()=>{const ok=shuf(S.bot.filter(fitsTop)).sort((a,b)=>(a.w?1:0)-(b.w?1:0)),c=Math.random()<.6?ok[0]:null;
 if(!c){take('bot',1);S.log='연필이가 한 장 뽑았어요.';S.turn='me';return draw()}
 lay('bot',c);S.log='연필이: '+desc(c);if(!S.bot.length){over('bot');return draw()}
 if(c.w==='w'){const o=shuf(SUBJECTS)[0];S.s=o.id;S.k=null;S.log+=` 이제 ${o.name} 카드를 내요.`}
 if(c.w==='two'){take('me',2);S.log+=' 두 장을 받았어요.'}
 if(S.bot.length===1)S.log+=' <b>연필이 “한 장!”</b>';
 if(c.w==='skip'){S.log+=' 내 차례가 넘어갔어요.';draw();const me=S;return setTimeout(()=>{if(S===me&&!S.win)botTurn()},1600)}
 S.turn='me';S.msg='';draw()};
const one=()=>{const my=S.turn==='me'&&!S.win&&!S.choose;return head('한 장!',S.win?'':my?'내 차례':S.choose?'':'연필이 차례')+
`<div class="tbl"><div class="pc" data-s="${S.s}"><small>${S.k===null?'과목이 바뀌었어요':KIND[S.k]}</small><b>${S.k===null?name(S.s):S.top.x}</b><small>${S.k===null?'이 과목 카드를 내요':name(S.s)}</small></div><div><div class="op">${sprite('ex',S.win==='bot'?'ok':S.win?'no':'')}<span>연필이 ${S.bot.length}장</span></div><div class="op" aria-hidden="true" style="margin:6px 0 8px">${'<i></i>'.repeat(Math.min(S.bot.length,12))}</div><p style="font-size:15px">${S.log}</p></div></div>
<div class="card"><div class="msg" role="status" style="margin-top:0">${S.win?`<h2 style="font-size:28px">${S.win==='me'?'이겼어요!':'연필이가 이겼어요'}</h2>`:''}${S.msg}</div>
${S.win?`${S.wrong.length?`<h3 style="font-size:18px;margin:8px 0">헷갈린 카드</h3><ul style="margin:0 0 14px;padding-left:20px">${[...new Set(S.wrong)].map(c=>`<li>${desc(c)}</li>`).join('')}</ul>`:''}<button class="go" data-a="open" data-k="one">한 판 더</button>`
:S.choose?`<p style="margin-bottom:8px">어느 과목으로 바꿀까요?</p><div class="hand">${SUBJECTS.map(s=>`<button class="hc k" data-s="${s.id}" data-a="choose">${s.name}</button>`).join('')}</div>`
:`<div class="hand">${S.me.map(c=>`<button class="hc ${c.w?'w':c.seen?'k':''}" ${c.seen?`data-s="${c.s}"`:''} data-a="put" data-i="${c.id}" ${my?'':'disabled'}>${c.x}${c.w?`<small>${c.y}</small>`:c.seen?`<small>${KIND[c.k]}</small>`:''}</button>`).join('')}</div>
<div class="two" style="margin-top:14px"><button class="go s" data-a="odraw" ${my?'':'disabled'}>한 장 뽑기</button><button class="go call" data-a="call" aria-pressed="${!!S.call}" ${my&&S.me.length===2?'':'disabled'}>한 장!</button></div>
<details><summary>규칙 보기</summary><ul><li>가운데 카드와 과목이 같거나 종류(${KIND.join(', ')})가 같은 카드를 내요.</li><li>손에 든 카드에는 용어만 보여요. 틀리면 정답이 보이고 한 장을 받아요.</li><li>두 장 남았을 때는 “한 장!”을 누르고 내야 해요. 잊으면 한 장을 받아요.</li><li>검은 카드는 언제나 낼 수 있어요.</li></ul></details>`}</div>`};
const after=c=>{if(!S.me.length){over('me');S.msg=desc(c);return draw()}
 if(S.me.length===1&&!S.call){take('me',1);S.msg+=' “한 장!”을 잊어서 한 장 받았어요.'}
 if(c.w==='skip'){S.call=0;S.msg+=' 한 번 더 내요.';return draw()}
 if(c.w==='two')take('bot',2);pass();draw()};

const VIEW={hub,hidden,levels:lv,nono,tiles,one};
const draw=()=>{const f=document.activeElement?.closest?.('[data-a]'),d=f&&{a:f.dataset.a,i:f.dataset.i},v=S.v;app.innerHTML=VIEW[v]();
 if(d&&f.isConnected===false){const e=app.querySelector(`[data-a="${d.a}"]${d.i!==undefined?`[data-i="${d.i}"]`:''}`);if(e&&!e.disabled)e.focus({preventScroll:true})}};
const show=()=>{draw();scrollTo(0,0)};
const act={
 hub(){S={v:'hub'};show()},levels(){S={v:'levels'};show()},
 open(e){({hidden:newHidden,nono:()=>S={v:'levels'},tiles:newTiles,one:newOne})[e.dataset.k]();show()},
 spot(e){const id=e.dataset.k,h=S.q[S.i],o=S.obj.find(x=>x.id===id);if(!h||S.got.includes(id))return;
  if(id===h[0]){S.got.push(id);S.msg=`<b>${h[1]} 찾았어요.</b> 정답은 ${h[3]}.`;S.i++;S.hint=0;if(S.i>=S.q.length){S.end=Date.now()-S.t;if(!R.hidden||S.end<R.hidden){R.hidden=S.end;store(KEY,R)}}}
  else{S.miss++;const x=HIDE.find(y=>y[0]===id);S.msg=o.decoy?`그건 그냥 ${o.nm}이에요.`:`그건 <b>${o.nm}</b>, ${x[3]}의 단서예요.`}draw()},
 hhint(){S.hint++;S.used=(S.used||0)+1;S.msg=`<b>${S.q[S.i][1]}</b>을(를) 찾아요.`;draw()},
 nopen(e){S={v:'nono',i:+e.dataset.i,mode:1};show()},nmode(e){S.mode=+e.dataset.i;draw()},unlock(e){ask(+e.dataset.i)},
 ans(e){const p=S.Q.opt[e.dataset.i];learn(S.Q.c.id,p===S.Q.right);question(p)},
 qok(){const p=nstate(NONO[S.i][0]);if(!p.u.includes(S.Q.row))p.u.push(S.Q.row);store(KEY,R);dlg.close();S.msg=`${S.Q.row+1}번째 줄 힌트가 열렸어요.`;draw()},qmore(){ask(S.Q.row)},qx(){dlg.close()},
 ncheck(){const[k,,pic]=NONO[S.i],p=nstate(k);S.err=p.c.map((v,n)=>v&&(v===1)!==(pic[n/10|0][n%10]==='#')?n:-1).filter(n=>n>=0);S.msg=S.err.length?`틀린 칸 ${S.err.length}개를 빨간색으로 표시했어요.`:'지금까지 틀린 칸이 없어요.';draw()},
 nreset(){const k=NONO[S.i][0];if(!nstate(k).done&&!S.ask){S.ask=1;S.msg='칠한 칸과 연 힌트가 모두 지워져요.';return draw()}delete R.nono[k];store(KEY,R);S={v:'nono',i:S.i,mode:1};draw()},
 tsel(e){const i=+e.dataset.i;S.sel=S.sel.includes(i)?S.sel.filter(x=>x!==i):[...S.sel,i];S.fresh=[];draw()},
 topen(){S.open=!S.open},
 lay(){const m=meld(S.sel);S.fresh=[];if(m){S.msg=m;if(S.sel.length>2)S.bad++}else{const k=S.all[S.sel[0]].k,ids=[...S.sel].sort((a,b)=>S.all[a].i-S.all[b].i);S.table.push({k,ids});S.rack=S.rack.filter(x=>!ids.includes(x));S.fresh=ids;S.msg=`<b>${S.sets[k][1]}</b> 완성!`;tdone()}S.sel=[];draw()},
 attach(e){const m=S.table[e.dataset.i],id=S.sel[0],w=canAdd(m,id);S.fresh=[];if(w){S.msg=w;S.bad++}else{m.ids.push(id);m.ids.sort((a,b)=>S.all[a].i-S.all[b].i);S.rack=S.rack.filter(x=>x!==id);S.fresh=[id];S.msg=`‘${S.all[id].x}’을(를) 붙였어요.`;tdone()}S.sel=[];draw()},
 tdraw(){const id=S.pile.pop();S.rack.push(id);S.drawn++;S.fresh=[id];S.msg=`‘${S.all[id].x}’을(를) 뽑았어요.`;draw()},
 call(){S.call=!S.call;draw()},
 put(e){const c=S.me.find(x=>x.id===+e.dataset.i);if(!c||S.turn!=='me')return;S.log='';
  if(!fitsTop(c)){c.seen=1;S.wrong.push(c);take('me',1);S.msg=`낼 수 없어요. ${desc(c)} 한 장 받았어요.`;pass();return draw()}
  lay('me',c);S.msg='좋아요. '+desc(c);if(c.w==='w'&&S.me.length){S.choose=c;return draw()}after(c)},
 choose(e){const c=S.choose;S.choose=null;S.s=e.dataset.s;S.k=null;S.msg=`${name(S.s)}(으)로 바꿨어요.`;after(c)},
 odraw(){const had=S.me.filter(c=>!c.w&&fitsTop(c))[0];S.log='';const[c]=take('me',1);S.msg=c?`‘${c.x}’을(를) 뽑았어요.`:'더 뽑을 카드가 없어요.';if(had){S.msg+=` 사실 낼 수 있는 카드가 있었어요. ${desc(had)}`;had.seen=1}pass();draw()}};
const tdone=()=>{if(!S.rack.length){R.tiles=(R.tiles||0)+1;store(KEY,R)}};
const click=e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)act[b.dataset.a](b)};
app.addEventListener('click',click);dlg.addEventListener('click',click);
const k=location.hash.slice(1);if(G.some(g=>g[0]===k))act.open({dataset:{k}});else draw();
}
