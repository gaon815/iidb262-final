{
const $=q=>document.querySelector(q), stage=$('#stage'), cv=$('#gl'), still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), mix=(a,b,t)=>a+(b-a)*t, ease=t=>t*t*(3-2*t);
/* 띄어쓰기 폭을 실제 글꼴에서 재기 */
function measure(){const t=document.createElement('span');t.style.cssText='position:absolute;visibility:hidden;white-space:pre;font-size:100px;line-height:1';document.body.append(t);t.textContent='가 가';const a=t.getBoundingClientRect().width;t.textContent='가가';const sp=(a-t.getBoundingClientRect().width)/100;t.remove();if(sp>.1&&sp<.6)document.documentElement.style.setProperty('--sp',sp.toFixed(4))}
measure();document.fonts?.ready.then(measure);document.fonts?.addEventListener?.('loadingdone',measure);
let seed=11; const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};

/* ---------- 창 폭 손잡이 ---------- */
const phone=Math.min(screen.width,screen.height)<=500&&matchMedia('(pointer:coarse)').matches;
let pull=1; const grip=$('#pull');
function setPull(k){const D=document.documentElement.clientWidth;pull=clamp(k,(phone?108:170)/D,1);stage.style.width=pull*100+'%';place();grip.setAttribute('aria-valuenow',Math.round(pull*100))}
function place(){if(pull<1){const D=document.documentElement.clientWidth;if(pull*D<(phone?108:170)-1)return setPull(pull)}grip.style.left=Math.round(document.documentElement.clientWidth*pull-grip.offsetWidth)+'px'}
grip.onpointerdown=e=>{grip.setPointerCapture(e.pointerId);$('#tip').style.opacity=0};
grip.onpointermove=e=>{if(grip.hasPointerCapture(e.pointerId))setPull((e.clientX+22)/document.documentElement.clientWidth)};
grip.onkeydown=e=>{const d={ArrowLeft:-.03,ArrowRight:.03,Home:-1,End:1}[e.key];if(d){e.preventDefault();setPull(pull+d);$('#tip').style.opacity=0}};
place();setTimeout(()=>$('#tip').style.opacity=0,7000);
const menu=$('#menu'),links=$('#links');function openMenu(o){links.classList.toggle('open',o);menu.setAttribute('aria-expanded',o);menu.textContent=o?'닫기':'메뉴'}
menu.onclick=()=>openMenu(!links.classList.contains('open'));links.addEventListener('click',()=>openMenu(false));addEventListener('keydown',e=>{if(e.key==='Escape')openMenu(false)});

/* ---------- 도자기 사진: The Cleveland Museum of Art Open Access, CC0. 배경만 지웠다 ---------- */
const INFO=[['도기','쇠뿔모양 손잡이 항아리','신라, 200–\u2060400년대','1991.137'],['청자','청자 죽순모양 주전자','고려, 1100년대','1928.179'],['백자','백자호(달항아리)','조선, 1700년대','1983.28'],['분청','분청사기 조화 물고기무늬 병','조선, 1400–\u20601500년대','1962.153'],['기타','철채 상감 초화무늬 매병','고려, 1100–\u20601200년대','1961.270']];
const SRC=window.PHOTOS; // photos.js
const sheet=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return[c,c.getContext('2d')]};
// 사진 한 장을 보로노이 다각형으로 나눈다. 실루엣 안에서만 씨앗을 고른다
function crack(alpha,w,h,n){
  const inside=(x,y)=>alpha[(Math.min(h-1,y|0)*w+Math.min(w-1,x|0))*4+3]>128,pts=[];
  while(pts.length<n){let best=null,bd=-1;for(let i=0;i<9;i++){let p,t=0;do p=[rnd()*w,rnd()*h];while(!inside(...p)&&t++<60);const d=Math.min(1e9,...pts.map(s=>Math.hypot(p[0]-s[0],p[1]-s[1])));if(d>bd){bd=d;best=p}}pts.push(best)}
  const jag=p=>[p[0]+7*Math.sin(p[1]*.045+p[0]*.013)+3*Math.sin(p[1]*.13),p[1]+7*Math.sin(p[0]*.05-p[1]*.011)+3*Math.sin(p[0]*.14)];
  return pts.map(s=>{let poly=[[-40,-40],[w+40,-40],[w+40,h+40],[-40,h+40]];
    for(const o of pts){if(o===s)continue;const nx=o[0]-s[0],ny=o[1]-s[1],m=(o[0]**2+o[1]**2-s[0]**2-s[1]**2)/2,out=[];
      poly.forEach((a,i)=>{const b=poly[(i+1)%poly.length],da=a[0]*nx+a[1]*ny-m,db=b[0]*nx+b[1]*ny-m;if(da<=0)out.push(a);if(da*db<0){const t=da/(da-db);out.push([mix(a[0],b[0],t),mix(a[1],b[1],t)])}});poly=out}
    const rim=[];poly.forEach((a,i)=>{const b=poly[(i+1)%poly.length],k=Math.max(1,Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/14));for(let j=0;j<k;j++)rim.push(jag([mix(a[0],b[0],j/k),mix(a[1],b[1],j/k)]))});return{s,rim}})}
const trace=(x,rim)=>{x.beginPath();rim.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath()};
const pots=SRC.map(()=>null);
SRC.forEach((src,n)=>{const im=new Image();im.onload=()=>{
  const w=im.naturalWidth,h=im.naturalHeight,[c,x]=sheet(w,h);x.drawImage(im,0,0);const alpha=x.getImageData(0,0,w,h).data;
  // 굽(바닥에 닿는 곳)의 자리
  let l=w,r=0;for(let y=h-26;y<h-10;y++)for(let i=0;i<w;i++)if(alpha[(y*w+i)*4+3]>128){l=Math.min(l,i);r=Math.max(r,i)}
  // 바닥 그림자: 작게 줄였다 늘려서 부드럽게
  const [s1,q1]=sheet(w/22+6,h/22+6);q1.imageSmoothingQuality='high';q1.drawImage(c,3,3,w/22,h/22);q1.globalCompositeOperation='source-in';q1.fillStyle='#000';q1.fillRect(0,0,99,99);
  const tint=(src,col)=>{const[a,b]=sheet(src.width,src.height);b.drawImage(src,0,0);b.globalCompositeOperation='source-in';b.fillStyle=col;b.fillRect(0,0,a.width,a.height);return a};
  const bits=crack(alpha,w,h,26).map(({s,rim})=>{const xs=rim.map(p=>p[0]),ys=rim.map(p=>p[1]),x0=Math.max(0,Math.floor(Math.min(...xs))),y0=Math.max(0,Math.floor(Math.min(...ys))),x1=Math.min(w,Math.ceil(Math.max(...xs))),y1=Math.min(h,Math.ceil(Math.max(...ys)));
    const[b,q]=sheet(x1-x0,y1-y0);q.translate(-x0,-y0);trace(q,rim);q.fill();q.globalCompositeOperation='source-in';q.drawImage(c,0,0);return{c:b,edge:tint(b,'#b9ab93'),x:x0,y:y0,sx:s[0],sy:s[1],r:[rnd(),rnd(),rnd(),rnd()]}});
  // 금으로 이은 자리
  const[gold,y]=sheet(w,h);y.lineJoin='round';const seams=crack(alpha,w,h,8),gr=y.createLinearGradient(0,0,w,h);[['0','#8a5a0c'],['.3','#f6d572'],['.5','#b57a14'],['.72','#ffe9a0'],['1','#94620f']].forEach(a=>gr.addColorStop(...a));
  for(const[col,lw]of[['#5a3a08',11],[gr,8]]){y.strokeStyle=col;y.lineWidth=lw;seams.forEach(o=>{trace(y,o.rim);y.stroke()})}y.globalCompositeOperation='destination-in';y.drawImage(c,0,0);
  pots[n]={c,w,h,foot:(l+r)/2/w,fw:(r-l)/w,sh:s1,bits,gold}};im.src=src});
const g2=cv.getContext('2d');

/* ---------- 진열장의 짜임: 장면마다 다섯 칸의 자리를 정한다 ---------- */
const view=$('#view'),hero=$('#hero'),h1=$('h1').children,tag=$('#tag'),brand=$('#brand'),labs=[...document.querySelectorAll('.lab')],txts=[0,1,2,3,4].map(i=>$('#t'+i)),tabs=[...document.querySelectorAll('#links a')],stops=[...document.querySelectorAll('#stage>i')];
const NAMES=5,STEP=1.15,R=(x,y,w,h)=>({x,y,w,h});
let W=0,H=0,TX=[],head={},hover=-1,em=[3.8,3.8];
// 다섯 칸은 바람개비처럼 맞물린다. 선 네 개(x1,x2,y1,y2)만 움직이므로 어느 순간에도 겹치거나 비지 않는다
const weave=(a,[x1,x2,y1,y2],g)=>[R(a.x,a.y,x2,y1),R(a.x+x2+g,a.y,a.w-x2-g,y2),R(a.x+x1+g,a.y+y1+g,x2-x1-g,y2-y1-g),R(a.x+x1+g,a.y+y2+g,a.w-x1-g,a.h-y2-g),R(a.x,a.y+y1+g,x1,a.h-y1-g)];
// 첫 화면은 폭에 따라 선의 자리가 달라진다 [폭, x1, x2, y1, y2]
const open0=[[200,.34,.64,.28,.66],[390,.3,.63,.3,.68],[600,.4,.71,.4,.74],[800,.23,.6,.27,.63],[1050,.34,.72,.36,.7],[1440,.24,.65,.3,.69],[2000,.3,.7,.34,.7]];
const lines0=w=>{let i=0;while(i<open0.length-2&&w>open0[i+1][0])i++;const a=open0[i],b=open0[i+1],t=ease(clamp((w-a[0])/(b[0]-a[0])));return[1,2,3,4].map(j=>mix(a[j],b[j],t))};
let G=15,P=[];
function plan(){
  W=view.clientWidth;H=view.clientHeight;
  const m=parseFloat(getComputedStyle(hero).left)||24,N=W<=600?56:64,sp=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sp')),g=Math.round(17*sp*3.5*(W<=330?.6:1)),mb=W<=600?20:32;G=g;
  const A=R(m,N,W-2*m,H-N-mb),tall=W<H*.9||W<430,pad=Math.round(Math.min(A.w,A.h)*(tall?.055:.06));
  // 0 첫 화면: 그림과 제목 사이를 넉넉히 띄운다
  const two=W<=900,fs=two?Math.min(A.w/Math.max(...em),H*.118):Math.min(A.w/(em[0]+em[1]+.3),H*.2),th=fs*(two?2.02:1.02),hh=hero.offsetHeight,air=W<=600?Math.max(22,H*.042):Math.max(36,Math.min(68,H*.07)),c0=R(A.x,A.y,A.w,Math.max(130,H-mb-hh-th-N-air-(W<=600?10:16)));
  [...h1].forEach(e=>e.style.fontSize=fs.toFixed(1)+'px');head={fs,two,x:m,y:c0.y+c0.h+air,N};
  const t=tall?Math.max(W<330?22:32,Math.min(64,A.w*.105)):Math.max(52,Math.min(88,A.h*.12)),q=Math.max(38,t*.82),w=A.w,h=A.h,l0=lines0(W);
  const open=[null,[w*(tall?.3:.2),w-t-g,h-2*q-2*g,h-q-g],[t,t+g+t*(tall?1:1.5),h*.3,h-t*1.05-g],[t,w-t-g,t,h-t-g],[t*(tall?1:1.35),w*.6,q,2*q+g]];
  P=[{a:c0,l:[l0[0]*w,l0[1]*w,l0[2]*c0.h,l0[3]*c0.h]}];
  if(hover>=0){const o=hover===4?[w*.5,w*.78,h*.2,h*.6]:open[hover+1];P[0].l=P[0].l.map((v,j)=>mix(v,o[j]*(j>1?c0.h/h:1),.3))}
  for(let i=1;i<5;i++)P[i]={a:A,l:open[i]};
  const out=P.map(p=>weave(p.a,p.l,g));
  // 글 상자: 펼쳐진 칸 안에서 그림과 자리를 나눈다
  TX=[];[1,2,3,4].forEach(s=>{const k=s-1,r=out[s][k],el=txts[k],n=[...el.children[0].textContent].length,side=r.w>r.h*(k===3?.7:1.05)&&r.w>380,w=side?r.w*(k===3?.38:.45):r.w-2*pad;
    el.style.width=w+'px';el.children[0].style.fontSize=Math.min(w/(n*.98),side?190:H*.13)+'px';if(k===1)$('#date').style.fontSize=Math.min(w/7.4,76)+'px';const h0=el.offsetHeight,z=Math.min(1,(r.h-28)/h0),h=h0*z;
    TX[s]={z,x:r.x+pad,y:side?r.y+(r.h-h)/2:r.y+r.h-pad-h,w,h,side,left:w+pad*1.4,bottom:h+pad*1.5,fw:(w+pad*1.4)/r.w,fh:(h+pad*1.5)/r.h}});
  // 5 안내: 다시 한 줄로 서고, 아래에 목록이 놓인다
  const v=txts[4];v.style.width=A.w+'px';v.children[0].style.fontSize=Math.min(A.w/6.9,H*.1,96)+'px';const vh=v.offsetHeight,top5=R(A.x,A.y,A.w,Math.max(130,A.h-vh-g*2));
  P[5]={a:top5,l:[.25*A.w,.66*A.w,.33*top5.h,.69*top5.h]};TX[5]={x:A.x,y:A.y+top5.h+g*2,w:A.w,h:vh};
  tag.style.left=m+'px';stops.forEach((e,i)=>e.style.top=Math.round(i*STEP*H)+'px');$('#stage').style.height=Math.round((5*STEP+1)*H)+'px';
}

/* ---------- 칸과 사진 ---------- */
const works=[[238,177,147],[255,66,22],[33,48,245],[255,199,31],[220,215,204]].map((c,k)=>({c,n:k,from:k,t:1}));
const GREY=[[221,216,205],[212,207,196],[226,222,212],[208,203,192],[218,212,201]];
// 첫 칸에 세울 도자기를 고르면 그 자리에 있던 것과 맞바꾼다
const btns=INFO.map((o,n)=>{const b=document.createElement('button');b.textContent=o[0];b.onclick=()=>pick(n);$('#shapes').append(b);return b}),caps=[...document.querySelectorAll('.cap')];
function credits(){btns.forEach((b,n)=>b.setAttribute('aria-pressed',works[0].n===n));caps.forEach((p,k)=>{const o=INFO[works[k].n];p.textContent=`사진: ${o[1]}, ${o[2]}. 클리블랜드 미술관 ${o[3]}, CC0`});const z=INFO[works[4].n];$('#c5').textContent=`‘안내’ 칸: ${z[1]}, ${z[3]}.`}
function pick(n){const k=works.findIndex(o=>o.n===n);if(!k)return;const a=works[0],b=works[k];for(const[o,v]of[[b,a.n],[a,n]]){o.from=o.n;o.n=v;o.t=still?1:0}credits();dirty=true}
const cells=works.map(()=>({x:0,y:0,w:0,h:0,vx:0})),rail=Array.from({length:8},(_,i)=>({p:0,v:0,st:[230,230,230,230,200,300,250,180][i]}));
let T=0,last=0,sp=null,vel=0,lastY=0,burst=0,bv=0,mx=0,my=0,born=false,tabNow=-2,dirty=true;credits();
$('#hit').onclick=()=>{if(!still)bv+=5};
labs.forEach((b,i)=>{b.onclick=()=>scrollTo({top:(i+1)*STEP*H,behavior:still?'auto':'smooth'});b.onpointerenter=e=>{if(e.pointerType==='mouse'){hover=i;dirty=true}};b.onpointerleave=()=>{hover=-1;dirty=true}});
view.addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;if(e.pointerType!=='mouse'||!cells[0].w)return;const r=view.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,h=sp<.3?cells.findIndex(c=>x>c.x&&x<c.x+c.w&&y>c.y&&y<c.y+c.h):-1;if(h!==hover){hover=h;dirty=true}},{passive:true});
view.addEventListener('click',e=>{if(e.target.closest('a,button'))return;const x=e.clientX-view.getBoundingClientRect().left,y=e.clientY-view.getBoundingClientRect().top,i=cells.findIndex((c,k)=>k!==Math.round(sp)-1&&x>c.x&&x<c.x+c.w&&y>c.y&&y<c.y+c.h);if(i>=0)labs[i].onclick()});
new ResizeObserver(()=>dirty=true).observe(view);addEventListener('resize',()=>{place();dirty=true});
document.fonts?.ready.then(()=>{fit();dirty=true});document.fonts?.addEventListener?.('loadingdone',()=>{fit();dirty=true});
function fit(){measure();em=[...h1].map(e=>e.getBoundingClientRect().width/parseFloat(getComputedStyle(e).fontSize))}fit();
const rgb=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t)/255);

function frame(now){
  const dt=Math.min(.033,(now-last)/1000||.016);last=now;if(!still)T+=dt;
  if(dirty||view.clientWidth!==W||view.clientHeight!==H){plan();dirty=false}
  // 스크롤: 살짝 뒤따라오고, 장면 사이에서만 짜임이 바뀐다
  const raw=clamp(scrollY/(STEP*H),0,5);if(sp===null||still)sp=raw;else sp+=(raw-sp)*(1-Math.exp(-dt*9));
  vel+=((scrollY-lastY)-vel)*.2;lastY=scrollY;const i=Math.min(4,Math.floor(sp)),f=ease(clamp((sp-i-.2)/.6)),q=i+f;
  bv+=(-burst*26-bv*6.5)*dt;burst=clamp(burst+bv*dt,0,.5);
  // 선마다 조금씩 다른 때에 다른 탄성으로 움직인다. 순서만 지키면 칸은 늘 맞물린다
  const A0=P[i],B0=P[i+1],val=(p,j)=>j<4?[p.a.x,p.a.y,p.a.w,p.a.h][j]:p.l[j-4];
  rail.forEach((c,j)=>{const late=j<4?0:[.05,0,.09,.04][j-4],to=mix(val(A0,j),val(B0,j),ease(clamp((sp-i-.2-late)/.5)));if(!born||still){c.p=to;c.v=0;if(!born&&!still&&sp<.2&&!window.__hold&&j>3)c.p=to*(j%2?1.25:.4)}else{c.v+=((to-c.p)*c.st-c.v*1.72*Math.sqrt(c.st))*dt;c.p+=c.v*dt}});born=true;
  {const [x,y,w,h,a,b,c,d]=rail.map(o=>o.p),lo=Math.min(20,w*.06),y0=Math.min(18,h*.1),x1=clamp(a,lo,w-2*(G+lo)),x2=clamp(b,x1+G+lo,w-G-lo),y1=clamp(c,y0,h-2*(G+y0)),y2=clamp(d,y1+G+y0,h-G-y0);
    weave(R(x,y,w,h),[x1,x2,y1,y2],G).forEach((r,k)=>{const c=cells[k];c.vx=mix(c.vx,(r.x+r.w/2-c.x-c.w/2)/Math.max(dt,.008),.2);Object.assign(c,r)})}
  const act=works.map((_,k)=>clamp(1-Math.abs(q-k-1)));
  works.forEach(o=>o.t=Math.min(1,o.t+dt/.7));
  // 칸이 아래로 자라면서 큰 제목을 화면 밖으로 밀어내고, 메뉴에 작은 제목이 남는다
  const d=ease(clamp((sp-.16)/.34)),push=d*(H-head.y+30);
  [0,1].forEach(j=>{const x=head.two||!j?head.x:head.x+(em[0]+.28)*head.fs,y=head.y+(head.two&&j?head.fs:0)+push*(j?1:.94);h1[j].style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`});
  hero.style.transform=`translateY(${(push*1.04).toFixed(1)}px)`;hero.style.visibility=$('h1').style.visibility=d<1?'visible':'hidden';if(view.scrollTop)view.scrollTop=0;
  const bd=ease(clamp((sp-.34)/.2));brand.style.opacity=bd;$('#note').style.opacity=1-clamp(sp/.15);brand.style.transform=`translateY(${((1-bd)*16).toFixed(1)}px)`;tag.style.transform=`translateX(${(ease(clamp((sp-.18)/.16))*(brand.offsetWidth+17)).toFixed(1)}px)`;
  // 글은 한 줄씩 늦게 따라 들어온다
  txts.forEach((el,k)=>{const s=k+1,o=clamp(1.25-Math.abs(q-s)*3.6),t=TX[s];el.style.visibility=o>0?'visible':'hidden';if(o<=0)return;el.style.transform=`translate(${t.x}px,${t.y}px) scale(${t.z||1})`;
    const kids=k===3?[el.children[0],...el.children[1].children,el.children[2]]:k===4?[el.children[0],...el.children[1].children,el.children[2]]:[...el.children],dir=q<s?1:-1;
    kids.forEach((c,n)=>{const z=ease(clamp(o*1.5-n*.5/kids.length));c.style.opacity=z;c.style.transform=`translate(${(clamp(vel*.12,-5,5)*n*(still?0:1)).toFixed(1)}px,${((1-z)*34*dir).toFixed(1)}px)`})});
  const now_=Math.round(q);if(now_!==tabNow){tabNow=now_;tabs.forEach((a,j)=>j===now_-1?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))}
  labs.forEach((b,k)=>{const c=cells[k],o=clamp(1-act[k]*(k===4?0:2.5)),v=c.w<86&&c.h>170;b.classList.toggle('v',v);b.style.width=c.w+'px';b.style.height=c.h+'px';b.style.transform=`translate(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px)`;b.style.color=`rgba(18,17,16,${o})`;b.style.pointerEvents=o>.5?'auto':'none';b.style.fontSize=c.w<86?'12px':'';b.style.padding=c.w<86?'7px 6px':''});

  const x=g2,dpr=Math.min(devicePixelRatio||1,2),cw=Math.round(W*dpr),ch=Math.round(H*dpr);if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch}
  x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);x.imageSmoothingQuality='high';
  const snap=v=>Math.round(v*dpr)/dpr;
  cells.forEach((c,k)=>{
    const o=works[k],a=act[k],on=k<4?a:0,t=k<4?TX[k+1]:null,lit=ease(clamp(on*1.4)),wall=GREY[k].map((v,i)=>mix(v,o.c[i],lit)),css=e=>`rgb(${wall.map(v=>Math.round(v*e))})`;
    const E=k===2?clamp(ease(clamp(a*1.5-.5))*.8+burst,0,1.15):k===3?Math.sin(clamp(a)*Math.PI)*.2:0,open=1-clamp(E*3);
    // 그림이 설 자리: 칸에서 글 자리를 뺀 나머지
    const strip=c.w<86&&c.h>170,res=on>0?lit:0,lw=[...labs[k].textContent].length*(W<=600?14:16)+(W<=600?20:30),fk=ease(clamp((c.w/c.h-1.9)/.7)),sk=strip?0:ease(clamp((108-c.h)/24)),flat=Math.max(fk,sk)>.5,L0=t&&t.side?Math.min(t.left,c.w*t.fw)*res:0,B0=t&&!t.side?Math.min(t.bottom,c.h*t.fh)*res:0,top=(1-res)*(strip?0:(1-Math.max(fk,sk))*Math.min(34,c.h*.3));
    const half=strip?0:Math.max(fk*Math.max(c.w*.5,lw),sk*lw)*(1-res),v=R(c.x+L0+half,c.y+top,c.w-L0-half,c.h-B0-top),x0=snap(c.x),y0=snap(c.y),x1=snap(c.x+c.w),y1=snap(c.y+c.h),p=pots[o.t<.5?o.from:o.n];
    x.save();x.beginPath();x.rect(x0,y0,x1-x0,y1-y0);x.clip();x.fillStyle=css(1);x.fillRect(x0,y0,x1-x0,y1-y0);if(!p||v.w<16||v.h<16){x.restore();return}
    // 칸이 좁게 눌리면 사진을 줄이지 않고, 틈으로 들여다보듯 유약의 표면을 가까이 보여준다
    const slim=(1-ease(clamp((Math.min(c.w,c.h)-64)/44)))*(1-res),asp=p.w/p.h,fit=Math.min(v.h*(flat?.8:.82),v.w*.84/asp,H*.74),near=flat?Math.min(c.h*2.9,v.w*.9/asp):Math.min(c.h*.6,c.w*3.4/asp),S=mix(fit,Math.max(fit,near),slim);
    const fl0=v.y+v.h*(v.h>S*1.12?.5+Math.min(.42,S/v.h*.5+.02):.94),fl=mix(fl0,flat?c.y+c.h/2+S*.52:c.y+c.h-Math.max(10,c.h*.04),slim),cx=v.x+v.w/2,k0=S/p.h,hz=fl-Math.min(S*.16,v.h*.14);
    if(open*(1-lit)>0){x.globalAlpha=open*(1-lit);x.fillStyle=css(.92);x.fillRect(x0,hz,x1-x0,y1-hz);x.globalAlpha=1}
    if(L0||B0){x.beginPath();x.rect(v.x,c.y,c.x+c.w-v.x,v.y+v.h-c.y);x.clip()}
    const fx=(p.foot-.5)*p.w*k0,sw=1-.92*Math.sin(o.t*Math.PI)*(o.t<1?1:0),roll=(clamp(c.vx*.00016,-.1,.1)+(hover===k?.035*Math.sin(T*2.2):0))*open;
    if(open>0){ // 바닥 그림자
      x.save();x.translate(cx+fx,fl-S*.012);x.globalAlpha=.28*open;x.transform(1,0,-.8,.2,0,0);x.scale(sw,1);x.drawImage(p.sh,-(p.foot*p.w+66)*k0,-(p.h+66)*k0,p.sh.width*22*k0,p.sh.height*22*k0);x.restore();
      const rw=p.fw*p.w*k0*.62*sw,g=x.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(.6,'rgba(0,0,0,.28)');g.addColorStop(1,'rgba(0,0,0,0)');x.save();x.globalAlpha=open;x.translate(cx+fx,fl-S*.006);x.scale(Math.max(1,rw),Math.max(1,S*.028));x.fillStyle=g;x.beginPath();x.arc(0,0,1,0,7);x.fill();x.restore()}
    x.save();x.translate(cx+fx,fl);x.rotate(roll);x.scale(k0*sw,k0);x.translate(-p.foot*p.w,-p.h);
    if(E<.012){
      const z=still?0:4*a*(1-a)*(k<2?1:0);
      if(z<.02)x.drawImage(p.c,0,0);
      else if(k===0){const n=9,s=p.h/n;for(let i=0;i<n;i++)x.drawImage(p.c,0,i*s,p.w,s+.8,Math.sin(i*1.9+q*9)*z*p.w*.1,i*s,p.w,s+.8)} // 물레: 층층이 엇갈렸다 맞춰진다
      else{const n=60,s=p.h/n;for(let i=0;i<n;i++)x.drawImage(p.c,0,i*s,p.w,s+.8,Math.sin(i*.34-T*7)*z*p.w*.022*(1-i/n*.6),i*s,p.w,s+.8)} // 불: 열기에 일렁인다
    }else{const kx=v.w*.43/k0/(p.w/2),ky=v.h*.42/k0/(p.h/2),my0=(v.y+v.h/2-fl)/k0+p.h;
      p.bits.forEach(b=>{const e=E*(.8+.4*b.r[0]),ux=(b.sx-p.w/2),uy=(b.sy-p.h/2),px=mix(b.sx,p.w/2+ux*kx+(b.r[1]-.5)*p.w*.12,Math.min(1,e)),py=mix(b.sy,my0+uy*ky+(b.r[2]-.5)*p.h*.1+Math.sin(T*.8+b.r[3]*6)*p.h*.012,Math.min(1,e)),rot=(b.r[3]-.5)*2.4*e+Math.sin(T*.5+b.r[1]*6)*.06*e,f=1-Math.min(.45,e*.5*b.r[2]);
        x.save();x.translate(px,py);x.rotate(rot);x.scale(f,1);const h=Math.min(1,e*3)*9;x.drawImage(b.edge,b.x-b.sx+h*.6,b.y-b.sy+h);x.drawImage(b.c,b.x-b.sx,b.y-b.sy);x.restore()})}
    if(k===3&&a>0){x.globalAlpha=ease(clamp(a*2.2-1.2));x.drawImage(p.gold,0,0)}
    x.restore();x.restore()});
}
window.__frame=frame;
if(!window.__hold){const loop=t=>{frame(t);requestAnimationFrame(loop)};requestAnimationFrame(loop)}
}
