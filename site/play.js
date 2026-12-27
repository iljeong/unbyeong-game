{
const $=s=>document.querySelector(s),app=$('#app'),dlg=$('#dlg');
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const name=id=>SUBJECTS.find(s=>s.id===id).name;
/* 게임방 기록. 저장할 때 최신 기록을 다시 읽고 바뀐 부분만 고친다. 학습 기록은 learning.js가 맡는다 */
const KEY='unbyeong-play-v1',norm=r=>{r=r&&typeof r==='object'?r:{};r.nono||={};return r};let R=norm();
const fresh=()=>{try{const v=localStorage.getItem(KEY);if(v)R=norm(JSON.parse(v))}catch(e){}return R};fresh();
const put=f=>{f(fresh());try{localStorage.setItem(KEY,JSON.stringify(R))}catch(e){}};
const keep=k=>{const p=R.nono[k];put(r=>{if(p)r.nono[k]=p;else delete r.nono[k]})};
/* 놓친 개념은 복습에 넣고, 아직 덜 외운 개념은 다음 판에 먼저 나오게 한다 */
const miss=id=>{Learn.grade(id,false);(S.lost||=new Set()).add(id);Learn.lost([...S.lost])};
const weak=()=>{const c=Learn.read().c;return id=>Learn.weak(c[id])};
const lost=()=>S.lost?.size?`<p style="margin:0 0 12px">놓친 개념 ${S.lost.size}개를 <b>오늘 복습</b>에 넣었어요. 다음 판에도 먼저 나와요.</p><a class="go s" style="margin-bottom:8px" href="./#review">지금 복습하기</a>`:'';
let S={v:'hub'};
const head=(t,r='',back='hub')=>`<div class="top"><button class="x" data-a="${back}" aria-label="뒤로">←</button><h1>${t}</h1><span class="r">${r}</span></div>`;
const thumb={
 nono:`<rect width="92" height="92" fill="#eef0fd"/>${['..........','.###..###.','##########','##########','##########','.########.','..######..','...####...','....##....','..........'].map((r,i)=>[...r].map((c,j)=>c==='#'?`<rect x="${6+j*8}" y="${6+i*8}" width="7.500" height="7.500" fill="#1d659c"/>`:'').join('')).join('')}`,
 tiles:`<rect width="92" height="92" fill="#2f3a8f"/>${[['ㄱ','#0e6654'],['ㅋ','#0e6654'],['ㅈ','#0e6654']].map(([t,c],i)=>`<g transform="translate(${9+i*26} 28)"><rect width="22" height="36" rx="5" fill="#fffaf0"/><text x="11" y="23" text-anchor="middle" font-size="17" font-weight="700" fill="${c}">${t}</text></g>`).join('')}`,
 one:`<rect width="92" height="92" fill="#ffd44d"/>${[['#8fd0f5',-18],['#ff9274',0],['#7fd8c0',18]].map(([c,r])=>`<rect x="28" y="16" width="38" height="56" rx="7" fill="${c}" stroke="#fff" stroke-width="4" transform="rotate(${r} 47 92)"/>`).join('')}`};
const G=[['nono','노노그램','문제를 맞혀 숫자 힌트를 열고 그림을 완성해요'],['tiles','타일 모으기','같은 묶음이나 이어지는 순서로 타일을 털어요'],['one','한 장!','가운데 카드와 과목이나 종류가 같은 카드를 내서 먼저 비워요']];
const best=k=>k==='nono'?`완성 ${NONO.filter(n=>R.nono[n[0]]?.done).length}/${NONO.length}`:k==='tiles'&&R.tiles?`성공 ${R.tiles}판`:k==='one'&&R.one?`${R.one[0]}승 ${R.one[1]}패`:'';
const hub=()=>`<div class="top"><a class="x" href="./" aria-label="과목 목록으로">←</a></div><div class="hero"><div><h1>게임방</h1><p>놀면서 외우는 세 가지 게임</p></div>${sprite('game','ok')}</div>
<div class="pickg">${G.map(([k,t,d])=>`<button data-a="open" data-k="${k}"><svg viewBox="0 0 92 92" aria-hidden="true">${thumb[k]}</svg><span><h2>${t}</h2><p>${d}</p>${best(k)?`<p class="dim">${best(k)}</p>`:''}</span></button>`).join('')}</div>`;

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
 if(p.c.every((v,m)=>(v===1)===on(m/10|0,m%10))){p.done=1;S.to=null;draw()}keep(k)};
app.addEventListener('pointerdown',e=>{const c=e.target.closest('.c');if(!c||S.v!=='nono'||e.button||nstate(NONO[S.i][0]).done)return;e.preventDefault();if(c.hasPointerCapture?.(e.pointerId))c.releasePointerCapture(e.pointerId);const n=+c.dataset.n,v=nstate(NONO[S.i][0]).c[n];S.to=v===S.mode?0:S.mode;S.from=v;S.at=n;paint(n)});
addEventListener('pointermove',e=>{if(S.v!=='nono'||S.to==null||!e.buttons)return;const c=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('.c');if(!c)return;const n=+c.dataset.n;if(n===S.at)return;
 // 빠르게 끌어도 사이 칸을 건너뛰지 않게 잇는다
 const a=[S.at/10|0,S.at%10],b=[n/10|0,n%10],L=Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]));S.at=n;
 for(let i=1;i<=L&&S.to!=null;i++){const m=Math.round(a[0]+(b[0]-a[0])*i/L)*10+Math.round(a[1]+(b[1]-a[1])*i/L);if(nstate(NONO[S.i][0]).c[m]===S.from)paint(m)}});
for(const x of['pointerup','pointercancel'])addEventListener(x,()=>{if(S.v==='nono')S.to=null});

/* ───── 타일 모으기 ───── */
const setWeak=(t,w)=>t[2].some(x=>w(REVIEW.tile(t,x)))||(t[3]&&w(REVIEW.run(t)));
const newTiles=()=>{const w=weak(),pick=(l,n,m)=>{l=shuf(l);const a=l.filter(t=>setWeak(t,w)).slice(0,m);return[...a,...l.filter(t=>!a.includes(t))].slice(0,n)};
 const sets=[...pick(TILES.filter(t=>!t[3]),4,3),...pick(TILES.filter(t=>t[3]),2,1)];
 const all=sets.flatMap((t,k)=>(t[3]?t[2]:shuf(t[2]).sort((a,b)=>w(REVIEW.tile(t,b))-w(REVIEW.tile(t,a))).slice(0,4)).map((x,i)=>({x,k,i:t[3]?i:-1,s:t[0]})));all.forEach((t,i)=>t.id=i);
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
${win?`<div class="card"><h2 style="font-size:28px">타일을 다 털었어요!</h2><p class="msg">더미에서 ${S.drawn}장을 뽑았고, 실수는 ${S.bad}번이에요. ${S.bad?'':'실수가 하나도 없어요.'}</p>${lost()}<button class="go" data-a="open" data-k="tiles">한 판 더</button></div>`
:`<div class="card"><div class="msg" role="status" style="margin-top:0">${S.msg||'글자 색은 과목 색이에요.'}</div><div class="ts">${S.rack.map(i=>tile(i,'tsel')).join('')}</div>
<div class="two" style="margin-top:16px"><button class="go" data-a="lay">내려놓기${S.sel.length?` (${S.sel.length})`:''}</button><button class="go s" data-a="tdraw" ${S.pile.length?'':'disabled'}>한 장 뽑기</button></div>
<details ${S.open?'open':''}><summary data-a="topen">이번 판에 숨은 묶음 보기</summary><ul>${S.sets.map(t=>`<li>${t[1]}${t[3]?' (순서대로 이어서)':''}</li>`).join('')}</ul></details>
<p class="dim">남은 한두 장은 타일을 고른 뒤, 이미 내려놓은 묶음을 누르면 붙일 수 있어요.</p></div>`}`};

/* ───── 한 장! ───── */
const WILD=[['과목 바꾸기','w','내가 과목을 골라요'],['쉬어 가기','skip','상대가 한 번 쉬어요'],['두 장 받기','two','상대가 두 장 받아요']];
const newOne=easy=>{const w=weak(),d=shuf([...TERMS.map(t=>({x:t[0],s:t[1],k:t[2],y:t[3],r:REVIEW.term(t)})),...[...WILD,...WILD].map(w=>({x:w[0],w:w[1],y:w[2]}))]).map((c,i)=>({...c,id:i}));
 const hard=d.filter(c=>c.r&&w(c.r)).slice(0,3);for(const c of hard)d.splice(d.indexOf(c),1);const fi=d.findIndex(c=>!c.w),top=d.splice(fi,1)[0];S={v:'one',deck:d,me:shuf([...hard,...d.splice(0,6-hard.length)]),bot:d.splice(0,6),old:[],top,s:top.s,k:top.k,turn:'me',call:0,msg:`첫 카드는 ‘${top.x}’. 먼저 내세요.`,wrong:[],log:''};S.easy=S.tried=easy===true||!R.how;if(!R.how)how()};
/* 하는 법. 처음 한 번은 저절로 열리고, 답이 보이는 연습 판으로 시작한다. 연습 판은 승패와 복습에 남기지 않는다 */
const how=()=>{const ex=(s,x,k,why,ok)=>`<div class="ex"><div class="hc k" data-s="${s}">${x}<small>${name(s)}<br>${KIND[k]}</small></div><p>${ok===undefined?'':`<b>${ok?'낼 수 있어요':'낼 수 없어요'}</b><br>`}${why}</p></div>`;
 delete dlg.dataset.s;dlg.innerHTML=`<h2 style="font-size:24px">한 장! 하는 법</h2><p style="margin:6px 0 10px">연필이보다 먼저 카드를 다 내면 이겨요. 가운데 카드와 <b>과목</b>이나 <b>종류</b> 중 하나만 같으면 낼 수 있어요.</p>
${ex('n','브로카 실어증',2,'가운데에 이 카드가 있다면')}${ex('n','VAT',1,'과목이 같아요.',1)}${ex('f','속화',2,'종류가 같아요.',1)}${ex('f','리드콤',1,'과목도 종류도 달라요.',0)}
<ul style="margin:12px 0;padding-left:20px"><li>낼 카드가 없으면 한 장 뽑아요.</li><li>검은 카드는 언제나 낼 수 있어요.</li><li>두 장 남으면 노란 ‘한 장!’을 누르고 내요. 잊으면 한 장 받아요.</li></ul>
<button class="go" data-a="oset" data-m="1">답 보면서 연습하기</button><button class="go s" style="margin-top:8px" data-a="oset" data-m="0">용어만 보고 하기</button><p class="dim" style="margin-top:8px">용어만 보고 할 때는 과목과 종류를 떠올려야 해요. 틀리면 한 장 받고 복습에 들어가요.</p>`;
 put(r=>{r.how=1});if(!dlg.open)dlg.showModal();dlg.scrollTop=0};
const guide=()=>`<p class="now"><b>낼 수 있는 카드</b><br>${name(S.s)}${S.k===null?'':` 또는 ${KIND[S.k]}`}, 검은 카드${S.me.length===2&&!S.call?'<br><b>두 장 남았어요. ‘한 장!’을 먼저 누르세요.</b>':''}</p>`;
const fitsTop=c=>c.w||c.s===S.s||c.k===S.k;
const take=(who,n)=>{const got=[];while(n--){if(!S.deck.length){S.deck=shuf(S.old);S.old=[]}if(!S.deck.length)break;const c=S.deck.pop();delete c.seen;S[who].push(c);got.push(c)}return got};
const lay=(who,c)=>{S[who]=S[who].filter(x=>x!==c);if(!c.w){S.old.push(S.top);S.top=c;S.s=c.s;S.k=c.k}else S.old.push(c)};
const desc=c=>c.w?`<b>${c.x}</b>: ${c.y}.`:`<b>${c.x}</b>: ${name(c.s)}, ${KIND[c.k]}. ${c.y}.`;
const over=who=>{S.win=who;if(!S.tried)put(r=>{r.one||=[0,0];r.one[who==='me'?0:1]++})};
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
${S.win?`${S.wrong.length?`<h3 style="font-size:18px;margin:8px 0">헷갈린 카드</h3><ul style="margin:0 0 14px;padding-left:20px">${[...new Set(S.wrong)].map(c=>`<li>${desc(c)}</li>`).join('')}</ul>`:''}${lost()}${S.easy?'<button class="go" data-a="open" data-k="one">이제 용어만 보고 하기</button><button class="go s" style="margin-top:8px" data-a="oeasy">한 번 더 연습하기</button>':'<button class="go" data-a="open" data-k="one">한 판 더</button>'}`
:S.choose?`<p style="margin-bottom:8px">어느 과목으로 바꿀까요?</p><div class="hand">${SUBJECTS.map(s=>`<button class="hc k" data-s="${s.id}" data-a="choose">${s.name}</button>`).join('')}</div>`
:`${my?guide():''}<div class="hand">${S.me.map(c=>`<button class="hc ${c.w?'w':c.seen||S.easy?'k':''}" ${!c.w&&(c.seen||S.easy)?`data-s="${c.s}"`:''} data-a="put" data-i="${c.id}" ${my?'':'disabled'}>${c.x}${c.w?`<small>${c.y}</small>`:c.seen||S.easy?`<small>${name(c.s)}<br>${KIND[c.k]}</small>`:''}</button>`).join('')}</div>
<div class="two" style="margin-top:14px"><button class="go s" data-a="odraw" ${my?'':'disabled'}>한 장 뽑기</button><button class="go call" data-a="call" aria-pressed="${!!S.call}" ${my&&S.me.length===2?'':'disabled'}>한 장!</button></div>
<button class="how" data-a="ohow">하는 법${S.easy?', 답 숨기기':', 답 보며 연습'}</button>`}</div>`};
const after=c=>{if(!S.me.length){over('me');S.msg=desc(c);return draw()}
 if(S.me.length===1&&!S.call){take('me',1);S.msg+=' “한 장!”을 잊어서 한 장 받았어요.'}
 if(c.w==='skip'){S.call=0;S.msg+=' 한 번 더 내요.';return draw()}
 if(c.w==='two')take('bot',2);pass();draw()};

const VIEW={hub,levels:lv,nono,tiles,one};
const draw=()=>{const f=document.activeElement?.closest?.('[data-a]'),d=f&&{a:f.dataset.a,i:f.dataset.i},v=S.v;app.innerHTML=VIEW[v]();
 if(d&&f.isConnected===false){const e=app.querySelector(`[data-a="${d.a}"]${d.i!==undefined?`[data-i="${d.i}"]`:''}`);if(e&&!e.disabled)e.focus({preventScroll:true})}};
const show=()=>{draw();scrollTo(0,0)};
const act={
 hub(){fresh();S={v:'hub'};show()},levels(){S={v:'levels'};show()},
 open(e){({nono:()=>S={v:'levels'},tiles:newTiles,one:()=>newOne()})[e.dataset.k]();show()},
 nopen(e){S={v:'nono',i:+e.dataset.i,mode:1};show()},nmode(e){S.mode=+e.dataset.i;draw()},unlock(e){ask(+e.dataset.i)},
 ans(e){const p=S.Q.opt[e.dataset.i];Learn.grade(S.Q.c.id,p===S.Q.right);question(p)},
 qok(){const p=nstate(NONO[S.i][0]);if(!p.u.includes(S.Q.row))p.u.push(S.Q.row);keep(NONO[S.i][0]);dlg.close();S.msg=`${S.Q.row+1}번째 줄 힌트가 열렸어요.`;draw()},qmore(){ask(S.Q.row)},qx(){dlg.close()},
 ncheck(){const[k,,pic]=NONO[S.i],p=nstate(k);S.err=p.c.map((v,n)=>v&&(v===1)!==(pic[n/10|0][n%10]==='#')?n:-1).filter(n=>n>=0);S.msg=S.err.length?`틀린 칸 ${S.err.length}개를 빨간색으로 표시했어요.`:'지금까지 틀린 칸이 없어요.';draw()},
 nreset(){const k=NONO[S.i][0];if(!nstate(k).done&&!S.ask){S.ask=1;S.msg='칠한 칸과 연 힌트가 모두 지워져요.';return draw()}delete R.nono[k];keep(k);S={v:'nono',i:S.i,mode:1};draw()},
 tsel(e){const i=+e.dataset.i;S.sel=S.sel.includes(i)?S.sel.filter(x=>x!==i):[...S.sel,i];S.fresh=[];draw()},
 topen(){S.open=!S.open},
 lay(){const m=meld(S.sel);S.fresh=[];if(m){S.msg=m;if(S.sel.length>2){S.bad++;tileMisses(S.sel.map(i=>S.all[i]),S.sets).forEach(miss)}}else{const k=S.all[S.sel[0]].k,ids=[...S.sel].sort((a,b)=>S.all[a].i-S.all[b].i);S.table.push({k,ids});S.rack=S.rack.filter(x=>!ids.includes(x));S.fresh=ids;S.msg=`<b>${S.sets[k][1]}</b> 완성!`;tdone()}S.sel=[];draw()},
 attach(e){const m=S.table[e.dataset.i],id=S.sel[0],w=canAdd(m,id);S.fresh=[];if(w){S.msg=w;S.bad++;const t=S.all[id];miss(t.k===m.k?REVIEW.run(S.sets[t.k]):REVIEW.tile(S.sets[t.k],t.x))}else{m.ids.push(id);m.ids.sort((a,b)=>S.all[a].i-S.all[b].i);S.rack=S.rack.filter(x=>x!==id);S.fresh=[id];S.msg=`‘${S.all[id].x}’을(를) 붙였어요.`;tdone()}S.sel=[];draw()},
 tdraw(){const id=S.pile.pop();S.rack.push(id);S.drawn++;S.fresh=[id];S.msg=`‘${S.all[id].x}’을(를) 뽑았어요.`;draw()},
 call(){S.call=!S.call;draw()},
 put(e){const c=S.me.find(x=>x.id===+e.dataset.i);if(!c||S.turn!=='me')return;S.log='';
  if(!fitsTop(c)&&S.easy){S.msg=`<b>${c.x}</b>은(는) 과목도 종류도 달라서 낼 수 없어요. 다른 카드를 골라요.`;return draw()}
  if(!fitsTop(c)){c.seen=1;S.wrong.push(c);miss(c.r);take('me',1);S.msg=`낼 수 없어요. ${desc(c)} 한 장 받았어요.`;pass();return draw()}
  lay('me',c);S.msg='좋아요. '+desc(c);if(c.w==='w'&&S.me.length){S.choose=c;return draw()}after(c)},
 choose(e){const c=S.choose;S.choose=null;S.s=e.dataset.s;S.k=null;S.msg=`${name(S.s)}(으)로 바꿨어요.`;after(c)},
 ohow(){how()},oeasy(){newOne(true);show()},oset(e){S.easy=e.dataset.m==='1';if(S.easy)S.tried=true;else if(!S.log&&S.me.length===6)S.tried=false;dlg.close();draw()},
 odraw(){const had=S.me.filter(c=>!c.w&&fitsTop(c))[0];S.log='';const[c]=take('me',1);S.msg=c?`‘${c.x}’을(를) 뽑았어요.`:'더 뽑을 카드가 없어요.';if(had){S.msg+=` 사실 낼 수 있는 카드가 있었어요. ${desc(had)}`;if(!S.easy){had.seen=1;S.wrong.push(had);miss(had.r)}}pass();draw()}};
const tdone=()=>{if(!S.rack.length)put(r=>{r.tiles=(r.tiles||0)+1})};
const click=e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)act[b.dataset.a](b)};
app.addEventListener('click',click);dlg.addEventListener('click',click);
addEventListener('storage',e=>{if(e.key===KEY&&(S.v==='hub'||S.v==='levels')){fresh();draw()}});
const k=location.hash.slice(1);if(G.some(g=>g[0]===k))act.open({dataset:{k}});else draw();
}
