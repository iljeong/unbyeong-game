/* 학습 기록과 간격 반복. 과목 화면과 게임방이 함께 쓴다.
 카드 기록은 [단계, 다음 복습일, 마지막으로 푼 시각]. 저장할 때마다 최신 기록을 다시 읽고 바뀐 카드만 고쳐서,
 탭을 여러 개 열어 두어도 다른 탭의 기록을 덮어쓰지 않는다 */
const Learn=(()=>{
 const KEY='unbyeong-v2',LOST='unbyeong-lost',GAP=[0,1,3,7,14];let mem={r:0,c:{},x:{}};
 const day=(t=Date.now())=>{const d=new Date(t);return Math.floor((t-d.getTimezoneOffset()*6e4)/864e5)};
 const clean=p=>{const c={},x={};for(const[k,v]of Object.entries(p?.c||{}))if(Array.isArray(v)&&v.length===3&&v.every(Number.isFinite))c[k]=v;for(const[k,v]of Object.entries(p?.x||{}))if(+v>0)x[k]=+v;return{r:+p?.r||0,c,x}};
 const read=()=>{try{const v=localStorage.getItem(KEY);if(v)mem=clean(JSON.parse(v))}catch(e){}return mem};
 const update=f=>{const p=read();f(p);mem=p;try{localStorage.setItem(KEY,JSON.stringify(p))}catch(e){}return p};
 /* 맞히면 다음 단계로, 틀리면 처음으로. 복습일이 되기 전에 또 맞힌 것은 단계를 올리지 않는다 */
 const next=(r,ok,now=Date.now())=>{if(!ok)return[0,day(now),now];if(r&&r[1]>day(now))return r;const b=Math.min((r?r[0]:0)+1,GAP.length-1);return[b,day(now)+GAP[b],now]};
 return{KEY,GAP,day,read,update,next,
  has(){try{return!!localStorage.getItem(KEY)}catch(e){return false}},
  due:r=>!!r&&r[1]<=day(),weak:r=>!!r&&r[0]<2,
  grade:(id,ok)=>update(p=>{p.c[id]=next(p.c[id],ok)}),
  /* 같은 판에서 다시 맞힌 카드는 내일 복습 */
  again:id=>update(p=>{const n=Date.now();p.c[id]=[0,day(n)+1,n]}),
  confuse:k=>update(p=>{p.x[k]=(p.x[k]||0)+1}),
  wipe:()=>update(p=>{p.r=Date.now();p.c={};p.x={}}),
  /* 방금 게임에서 놓친 카드: 이 탭에서만 기억한다 */
  lost(ids){try{if(ids)sessionStorage.setItem(LOST,JSON.stringify(ids));else return JSON.parse(sessionStorage.getItem(LOST))||[]}catch(e){return[]}},
  /* 방금 놓친 카드를 모두(최대 10장) 먼저 담고, 자리가 남으면 복습할 카드로 채운다 */
  queue:(lost,due,n)=>{const a=[...new Set(lost)].slice(0,10);return[...new Set([...a,...due])].slice(0,Math.max(n,a.length))}}
})();
