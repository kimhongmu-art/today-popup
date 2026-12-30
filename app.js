{
const D=window.POPUPS||{updated:'',popups:[]},$=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url=u=>/^https:\/\//.test(u)?esc(u):'#';
const day=s=>{const[a,b,c]=s.split('-').map(Number);return Math.round(Date.UTC(a,b-1,c)/864e5)};
const n=new Date(),T=Math.round(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/864e5);
const md=s=>{const d=new Date(day(s)*864e5);return `${d.getUTCMonth()+1}/${d.getUTCDate()}(${'일월화수목금토'[d.getUTCDay()]})`};
const load=(k,v)=>{try{return JSON.parse(localStorage.getItem('popup-'+k))??v}catch{return v}},save=(k,v)=>{try{localStorage.setItem('popup-'+k,JSON.stringify(v));return true}catch{return false}};
const P=D.popups.filter(p=>day(p.end)>=T).map(p=>({...p,left:day(p.end)-T,soon:p.start&&day(p.start)>T}));
// claude.ai에서 연 화면은 다른 사이트의 사진을 막으므로 사진이 보이는 공개 사이트로 안내한다
const SITE='https://kimhongmu-art.github.io/today-popup/',AWAY=!/(^|\.)github\.io$|^localhost$|^127\./.test(location.hostname);
if(AWAY){document.body.classList.add('away');$('stale').insertAdjacentHTML('beforebegin',`<p id="pics"><span>claude.ai 링크에서는 사진이 막혀 보이지 않습니다.</span><a href="${SITE}" target="_blank" rel="noopener noreferrer">사진이 나오는 화면 열기</a></p>`)}
// 현장에 가지 않고 확인된 조사 항목 8가지
const ITEMS=[['운영 시간',p=>p.hours],['입장 방법',p=>p.admission],['매장 콘셉트',p=>p.concept],['상품 구성',p=>p.products.length],['가격',p=>p.prices.length],['혜택',p=>p.promos.length],['체험 요소',p=>p.experience.length],['사진',p=>p.photos.some(x=>!x.k)]];
const known=p=>ITEMS.filter(i=>i[1](p)).length;
const G=D.groupOrder||[],B=D.best||{items:[]},AREA=['성수','홍대','명동','여의도','강남','잠실','용산','경기','인천','부산','기타'];
// 분류마다 붙는 이모티콘
const EM={list:'🛍️',food:'🍩',view:'👀',best:'🏆',cal:'📅',cmp:'⚖️',saved:'💖',live:'🎉',today:'🎈',last:'⏰',soon:'🚀',성수:'👟',홍대:'🎸',명동:'🌃',여의도:'🏙️',강남:'💎',잠실:'🎡',용산:'🚄',경기:'🏡',인천:'✈️',부산:'🌊',기타:'🗺️',식품:'🍓',여성패션:'👗',남성패션:'👔',아동:'🧸',스포츠:'⚽',아웃도어:'⛺',가전:'📺',리빙:'🛋️',뷰티:'💄',잡화:'👜','캐릭터·굿즈':'🐰',반려동물:'🐶',자동차:'🚗','시즌·체험':'🎄','떡·찹쌀떡':'🍡','빵·베이커리':'🥐','케이크·디저트':'🍰',맛집:'🍜','인스타그램 릴스':'📸',틱톡:'🎵','유튜브 영상':'▶️','유튜브 쇼츠':'🎬'};
const em=k=>EM[k]?`<i class="em" aria-hidden="true">${EM[k]}</i>`:'',ico=x=>`<i class="em" aria-hidden="true">${x}</i>`;
const S={tab:'list',stat:'',area:'',group:'',month:0,kind:'',ch:'',saved:load('saved',[]),cmp:load('cmp',[]).filter(i=>P.some(p=>p.id===i))};
const STAT={live:['진행 중',p=>!p.soon],today:['오늘 시작',p=>p.start&&day(p.start)===T],last:['3일 안에 종료',p=>!p.soon&&p.left<=3],soon:['시작 예정',p=>p.soon]};
const when=p=>p.soon?`${day(p.start)-T}일 뒤 시작`:p.left===0?'오늘 종료':p.left===1?'내일 종료':`${p.left}일 남음`;
const span=p=>`${p.start?md(p.start):'시작일 미확인'} ~ ${md(p.end)}`;
const place=p=>[p.venue,p.floor].filter(Boolean).join(' ');
let tt;const toast=m=>{const h=$('detail').open?$('detail'):document.body;h.append($('toast'));$('toast').textContent=m;$('toast').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('toast').classList.remove('on'),2200)};
const uniq=k=>[...new Set(P.map(p=>p[k]))];
$('channel').innerHTML='<option value="">유통 형태</option>'+uniq('channel').map(x=>`<option>${esc(x)}</option>`).join('');
$('by').value=load('by','area');
const age=D.updated?T-day(D.updated):0;
$('stamp').textContent=D.updated?`${md(D.updated)} 조사 기준`:'데이터가 없습니다';
if(age>0||!D.updated){$('stale').hidden=false;$('stale').textContent=D.updated?`마지막 조사 후 ${age}일이 지났습니다. 새로 열린 팝업이 빠져 있을 수 있습니다.`:'data/data.js 파일이 없습니다. update.py를 실행하세요.'}
const act=p=>`<div class="act"><button data-save="${esc(p.id)}" aria-pressed="${S.saved.includes(p.id)}">${S.saved.includes(p.id)?'저장됨':'저장'}</button><button data-cmp="${esc(p.id)}" aria-pressed="${S.cmp.includes(p.id)}">${S.cmp.includes(p.id)?'비교 담김':'비교'}</button></div>`;
const hot=p=>p.left<=3&&!p.soon;
const card=p=>`<article class="card"><div class="pic${p.photos.length?'':' blank'}" data-pic="${esc(p.id)}">${p.photos.length?'':em(p.groups[0])}<span>${esc(p.brand)}</span>${p.photos.length?`<img src="${url(p.photos[0].u)}" alt="${esc(p.name)}" loading="lazy" referrerpolicy="no-referrer">`:'<small>사진 미확인</small>'}${hot(p)||p.soon?`<em>${when(p)}</em>`:''}${p.photos[0]?.k?`<small>${esc(p.photos[0].k)}</small>`:''}</div><div class="txt"><h3><button data-open="${esc(p.id)}">${esc(p.name)}</button></h3><p class="sum">${esc(p.summary)}</p><p class="when">${span(p)}</p><p>${esc(p.area)} ${esc(p.venue)}<br>${esc(p.groups.join(', '))}</p>${act(p)}</div></article>`;
// 검색: 띄어 쓴 낱말은 모두 들어간 것, /로 나눈 낱말은 하나라도 들어간 것을 찾는다
const Q=()=>$('q').value.trim().toLowerCase(),has=a=>{const k=Q().split('/').map(x=>x.trim()).filter(Boolean),t=JSON.stringify(a).toLowerCase();return !k.length||k.some(x=>x.split(/\s+/).every(w=>t.includes(w)))};
const ptext=p=>[p.name,p.brand,p.area,p.venue,p.category,p.groups,p.summary,p.concept,p.products,p.promos,p.experience];
const list=()=>P.filter(p=>(!S.stat||STAT[S.stat][1](p))&&(!S.area||p.area===S.area)&&(!$('channel').value||p.channel===$('channel').value)&&(!S.group||p.groups.includes(S.group))&&(S.tab!=='saved'||S.saved.includes(p.id))&&has(ptext(p))).sort({end:(a,b)=>a.soon-b.soon||a.left-b.left,start:(a,b)=>(b.start||'').localeCompare(a.start||''),info:(a,b)=>known(b)-known(a)}[$('sort').value]);
const gantt=L=>{const a=T-14,b=T+45,x=v=>Math.max(0,Math.min(100,(v-a)/(b-a)*100)),f=v=>{const d=new Date(v*864e5);return `${d.getUTCMonth()+1}/${d.getUTCDate()}`};return `<div class="scale"><span>${f(a)}</span><span style="position:absolute;left:${x(T)}%;transform:translateX(-50%)">오늘 ${f(T)}</span><span>${f(b)}</span></div><p class="key">진한 분홍은 3일 안에 종료, 빗금은 시작일 미확인</p><div class="gantt">`+L.map(p=>{const l=x(p.start?day(p.start):a),r=x(day(p.end)+1);return `<button class="row" data-open="${esc(p.id)}"><b>${esc(p.name)}<small>${esc(place(p))}, ${span(p)}</small></b><span class="track"><i class="${p.left<=3&&!p.soon?'last':''} ${p.start?'':'unk'}" style="left:${l}%;width:${r-l}%"></i><em style="left:${x(T)}%"></em></span></button>`}).join('')+'</div>'};
// 근거가 강한 순서: 발표 방문객 수, 매출, 완판·예약 마감, 언론 화제
const LV=['방문객','매출','완판·예약 마감','화제'],LT={방문객:'방문객 발표',매출:'매출 발표','완판·예약 마감':'완판·예약 마감',화제:'언론 화제'};
const RANK=[...B.items].sort((a,b)=>LV.indexOf(a.level)-LV.indexOf(b.level)||(b.n||0)-(a.n||0));
const num=n=>n>=1e4?`${(n/1e4).toFixed(n%1e4<1e3?0:1).replace(/\.0$/,'')}만 명`:`${n.toLocaleString('ko-KR')}명`;
const term=o=>o.start&&o.end?`${md(o.start)} ~ ${md(o.end)}`:o.when;
const bestOf=(month=S.month)=>RANK.filter(o=>(!month||o.months.includes(month))&&(!S.area||o.area===S.area)&&(!S.group||o.groups.includes(S.group))&&has([o.name,o.brand,o.area,o.venue,o.groups,o.ev]));
const best=L=>`${Q()?'':`<div class="why"><h2>${em("best")}${S.month?`2026년 ${S.month}월 인기 팝업`:`2026 인기 팝업 ${B.items.length}선`}</h2><div><p>공식 순위가 없어 기사와 주최 측 발표로 확인한 국내 팝업만 모았습니다. 100선이 목표이며 지금은 ${B.items.length}곳이 확인됐습니다.</p><p>순서는 발표된 방문객 수, 매출, 완판·예약 마감, 언론 화제 순입니다. 운영 기간과 집계 방식이 달라 숫자를 그대로 견주기는 어렵습니다.</p></div></div>`}<ol class="rank">${L.map((o,i)=>`<li data-b="${esc(o.brand)}"${i<3&&o.n&&L.length>3&&!Q()?' class="top"':''}><b class="no">${Q()?RANK.indexOf(o)+1:i+1}</b><div><h3>${esc(o.name)}</h3><p>${esc(o.brand)}, ${esc(o.groups.join(', '))}</p><p>${esc(o.area)} ${esc(o.venue)}<br>${esc(term(o))}</p><p class="ev">${esc(o.ev)}</p><a href="${url(o.u)}" target="_blank" rel="noopener noreferrer">출처: ${esc(o.p)}</a></div><span class="fig">${o.n?`<b>${num(o.n)}</b>`:''}${LT[o.level]}</span></li>`).join('')}</ol>`;
const group=a=>M.matches?names(a):`<div><div class="grid${a.length===1?' solo':''}">${[...a].sort((x,y)=>!x.photos.length-!y.photos.length).map(card).join('')}</div></div>`;
// 조회수 인기: 채널마다 공개된 조회수가 높은 팝업
const V=D.views||{channels:[],ref:{items:[]}},cnt=n=>n>=1e4?`${(n/1e4).toFixed(1).replace(/\.0$/,'')}만`:n.toLocaleString('ko-KR');
const VA=V.channels.flatMap(c=>c.items.map(o=>({...o,ch:c.name}))),live=o=>o.end&&day(o.end)>=T&&(!o.start||day(o.start)<=T);
const seen=o=>`<a href="${url(o.u)}" target="_blank" rel="noopener noreferrer">${esc(o.by)}, ${o.posted.slice(0,4)===V.updated.slice(0,4)?'':o.posted.slice(0,4)+'년 '}${md(o.posted)} 게시</a>`;
const fig=o=>`<span class="fig"><b>${cnt(o.n)}</b>조회${o.like?`<br>좋아요 ${cnt(o.like)}`:''}</span>`;
const spot=o=>`<p>${esc([o.area,o.venue].filter((x,i,a)=>x&&a.indexOf(x)===i).join(' '))}<br>${esc(term(o))}${live(o)?', <strong class="on">진행 중</strong>':''}</p>`;
const viewsOf=()=>{const hit=o=>(!S.area||o.area===S.area)&&has([o.k,o.area,o.venue,o.by]);return V.channels.filter(c=>!S.ch||c.name===S.ch).map(c=>({...c,L:c.items.map((o,i)=>({...o,no:i+1})).filter(hit)})).filter(c=>c.L.length)};
const refs=()=>Q()&&!S.area&&!S.ch&&has([V.ref.name])?V.ref.items:[];
const views=C=>{const all=!S.ch&&!S.area&&!$('q').value.trim(),m=all?[...new Set(VA.map(o=>o.k))].map(k=>VA.filter(o=>o.k===k).sort((a,b)=>b.n-a.n)).filter(a=>a.length>1).sort((a,b)=>b.length-a.length||b[0].n-a[0].n):[];
return `${Q()?'':`<div class="why"><h2>${em('view')}조회수 인기 팝업</h2><div><p>인스타그램, 틱톡, 유튜브에서 공개된 조회수가 높은, 2026년 이후 열린 국내 팝업입니다. 팝업마다 채널에서 확인한 가장 높은 게시물 하나를 셉니다.</p><p>${md(V.updated)}에 본 숫자이며 계속 바뀝니다. 채널이 발표한 공식 순위는 아니고, 검색으로 확인한 게시물 안에서의 순서입니다.</p></div></div>`}${m.length?`<section class="sec"><h2>${ico('🔥')}두 채널 이상에서 인기 <small>${m.length}곳</small></h2><ol class="rank multi">${m.map(a=>`<li><div><h3>${esc(a[0].k)}</h3>${a.map(o=>`<p>${esc(o.ch)} <b>${cnt(o.n)}</b> 조회</p>`).join('')}</div></li>`).join('')}</ol></section>`:''}${C.map(c=>`<section class="sec"><h2>${em(c.name)}${esc(c.name)} <small>${c.L.length}곳</small></h2><div><ol class="rank">${c.L.map(o=>`<li><b class="no">${o.no}</b><div><h3>${esc(o.k)}</h3>${spot(o)}${seen(o)}</div>${fig(o)}</li>`).join('')}</ol><p class="vnote">${esc(c.note)}</p></div></section>`).join('')}${(all&&V.ref.items.length)||refs().length?`<section class="sec ref"><h2>${em("떡·찹쌀떡")}${esc(V.ref.name)} <small>상설 매장</small></h2><div><ol class="rank multi">${V.ref.items.map(o=>`<li><div><h3>${esc(o.ch)}</h3>${seen(o)}</div>${fig(o)}</li>`).join('')}</ol><p class="vnote">${esc(V.ref.note)}</p></div></section>`:''}<p class="vnote">${esc(V.missing)}</p>`};
// 식품·베이커리: 지금 열리는 식품 팝업과 계속 운영하는 인기 매장
const F=D.food||{items:[],kinds:[]};
const stext=o=>[o.name,o.kind,'식품',o.areas,o.summary,o.menu,o.prices,o.stores,o.buzz,o.note];
const foodOf=(kind=S.kind)=>({pop:kind?[]:P.filter(p=>p.groups.includes('식품')&&(!S.area||p.area===S.area)&&has(ptext(p))),shop:F.items.filter(o=>(!kind||o.kind===kind)&&(!S.area||o.areas.includes(S.area))&&has(stext(o)))});
const shop=(o,i)=>`<article class="shop${i===0&&o===F.items[0]?' lead1':''}${o.photos.length?'':' nopic'}">${o.photos.length?`<figure><img src="${url(o.photos[0].u)}" alt="${esc(o.name)}" loading="lazy" referrerpolicy="no-referrer"><figcaption>사진 <a href="${url(o.photos[0].l)}" target="_blank" rel="noopener noreferrer">${esc(o.photos[0].c)}</a></figcaption></figure>`:''}<div class="stxt"><h3>${esc(o.name)}</h3><p class="ssum">${esc(o.summary)}</p>${o.buzz.length?`<ul class="buzz">${o.buzz.map(b=>`<li><b>${esc(b[0])}</b>${esc(b[1])}</li>`).join('')}</ul>`:''}<dl><dt>대표 메뉴</dt><dd>${o.menu.map(esc).join(', ')}</dd>${o.prices.length?`<dt>가격</dt><dd>${o.prices.map(r=>`${esc(r[0])} <b>${esc(r[1])}</b>`).join('<br>')}</dd>`:''}<dt>조사 메모</dt><dd>${esc(o.note)}</dd></dl><details${i===0&&o===F.items[0]?' open':''}><summary>매장 ${o.stores.length}곳</summary><ul>${o.stores.map(s=>`<li><b>${esc(s[0])}</b> ${esc(s[1])}${s[2]?`<small>${esc(s[2])}</small>`:''}</li>`).join('')}</ul></details><details><summary>출처 ${o.sources.length}건</summary><ul>${o.sources.map(s=>`<li><a href="${url(s.u)}" target="_blank" rel="noopener noreferrer">${esc(s.t)}</a><small>${esc(s.p)}${s.d?`, ${esc(s.d)}`:''}</small></li>`).join('')}</ul></details></div></article>`;
const food=({pop,shop:L})=>`${Q()?'':`<div class="why"><h2>${em('food')}식품·베이커리·맛집</h2><div><p>줄 서는 떡집과 빵집, 디저트 매장, 인스타그램과 틱톡에서 화제가 된 맛집을 모았습니다. 맛집은 광고라고 밝힌 게시물을 빼고, 매장 정보를 다른 자료로 한 번 더 확인했습니다.</p><p>인기 매장 정보는 ${md(F.updated)} 조사 기준이며, 메뉴와 가격은 매장에서 바뀔 수 있습니다.</p></div></div>`}${F.kinds.map((k,i)=>[k,L.filter(o=>o.kind===k),i]).map(([k,a,i])=>(a.length?`<section class="sec shops"><h2>${em(k)}${esc(k)} <small>${a.length}곳</small></h2><div>${a.map(shop).join('')}</div></section>`:'')+(i===0&&pop.length?`<section class="sec"><h2>${em('식품')}지금 열리는 식품 팝업 <small>${pop.length}곳</small></h2>${group(pop)}</section>`:'')).join('')}`;
const cards=L=>{const k=$('by').value,g=group;if(!k)return `<div class="all">${g(L)}</div>`;return (k==='area'?AREA:G).map(x=>[x,L.filter(p=>k==='area'?p.area===x:p.groups.includes(x))]).filter(([x,a])=>a.length&&(k==='area'||!S.group||x===S.group)).map(([x,a])=>`<section class="sec"><h2>${em(x)}${esc(x)} <small>${a.length}곳</small></h2>${g(a)}</section>`).join('')};
// 검색어가 있으면 지금 메뉴의 결과 아래에 다른 메뉴의 결과도 바로 보여 준다
const sec=(k,name,n,h,u='곳')=>`<section class="sec"><h2>${em(k)}${name} <small>${n}${u}</small></h2>${h}</section>`;
const more=()=>{const t=S.tab;if(!Q()||t==='saved')return{n:0,h:''};
const g=['food','view'].includes(t)?'':S.group,out=[],add=(n,h)=>{if(n)out.push([n,h])};
if(t!=='list'&&t!=='cal'){const own=t==='food'?foodOf().pop:[],L=P.filter(p=>!own.includes(p)&&(!S.area||p.area===S.area)&&(!g||p.groups.includes(g))&&has(ptext(p)));add(L.length,sec('list','팝업 목록',L.length,group(L)))}
if(t!=='food'&&(!g||g==='식품')){const L=foodOf('').shop;add(L.length,food({pop:[],shop:L}))}
if(t!=='view'&&!g){const L=VA.filter(o=>(!S.area||o.area===S.area)&&has([o.k,o.area,o.venue,o.by])).sort((a,b)=>b.n-a.n);L.push(...refs().map(o=>({...o,k:V.ref.name})));add(L.length,sec('view','조회수 인기',L.length,`<ol class="rank multi">${L.map(o=>`<li><div><h3>${esc(o.k)}<small> ${esc(o.ch)}</small></h3>${o.venue?spot(o):''}${seen(o)}</div>${fig(o)}</li>`).join('')}</ol>`,'건'))}
if(t!=='best'){const L=bestOf(0).filter(o=>!g||o.groups.includes(g));add(L.length,sec('best','2026 인기',L.length,best(L)))}
return{n:out.reduce((a,x)=>a+x[0],0),h:out.map(x=>x[1]).join('')}};
// 첫 화면: 정보가 많고 사진이 크게 써도 선명한 가로형인 팝업을 고른다
const size=u=>new Promise(r=>{const i=new Image;i.referrerPolicy='no-referrer';i.onload=()=>r([i.naturalWidth,i.naturalHeight]);i.onerror=()=>r([0,1]);i.src=u});
const hero=async()=>{const C=P.filter(p=>!p.soon&&p.left>0&&p.photos.length).sort((a,b)=>known(b)-known(a)).flatMap(p=>p.photos.filter(x=>!x.k).map(x=>[p,x]));const Z=C.map(c=>size(c[1].u));
for(const min of [1000,600])for(let i=0;i<C.length;i++){const[w,h]=await Z[i];if(w<min||w/h<1.2)continue;const[p,x]=C[i];$('hero').innerHTML=`<div class="htext"><small>${em('live')}지금 가장 자세히 볼 수 있는 팝업</small><h2>${esc(p.name)}</h2><p>${esc(p.summary)}</p><p class="hmeta">${span(p)}<br>${esc(place(p))}</p><button data-open="${esc(p.id)}">자세히 보기</button></div><div class="hpic"><img src="${url(x.u)}" alt="${esc(p.name)} 매장" referrerpolicy="no-referrer"><a href="${url(x.l)}" target="_blank" rel="noopener noreferrer">사진 ${esc(x.c)}</a></div>`;return}
$('hero').remove()};
const no='<span class="none">미확인</span>',li=a=>a.length?`<ul>${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:no;
const price=p=>p.prices.length?`<table class="price">${p.prices.map(r=>`<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('')}</table>`:no;
const compare=()=>{const L=S.cmp.map(i=>P.find(p=>p.id===i));if(!L.length)return '<p class="empty">목록에서 비교 버튼을 눌러 최대 3곳을 담으세요.</p>';const R=[['기간',p=>esc(span(p))],['장소',p=>esc(place(p))],['입장',p=>esc(p.admission)||no],['콘셉트',p=>esc(p.concept)||no],['상품',p=>li(p.products)],['가격',price],['혜택',p=>li(p.promos)],['체험',p=>li(p.experience)],['해석',p=>li(p.insight)]];return `<div class="scroll"><table class="cmp"><thead><tr><th></th>${L.map(p=>`<th><button class="btn" data-open="${esc(p.id)}">${esc(p.name)}</button></th>`).join('')}</tr></thead><tbody>${R.map(r=>`<tr><th>${r[0]}</th>${L.map(p=>`<td>${r[1](p)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p><button class="btn" id="clear">비교 비우기</button></p>`};
// 휴대폰: 이름만 줄로 보여 주고, 누르면 설명이 펼쳐진다
const M=matchMedia('(max-width:700px)');
const names=a=>`<div class="names">${a.map(p=>`<button data-open="${esc(p.id)}">${em(p.groups[0])}<span>${esc(p.brand)}</span></button>`).join('')}</div>`;
const fold=()=>{if(!M.matches)return;const wrap=(el,label)=>{const d=document.createElement('details'),s=document.createElement('summary'),f=el.querySelector(':scope>.fig');d.className='fold';s.append(...label);d.append(s,...(f?[f]:[]),...[...el.childNodes].filter(x=>x!==f));el.classList.remove('top','lead1');el.classList.add('folded');el.replaceChildren(d)};
const all=q=>$('view').querySelectorAll(q);
const L=[...all('.rank li,.shop')].filter(e=>!e.closest('.ref')),same=b=>L.filter(e=>e.dataset.b===b).length>1;
L.forEach(e=>{let h=e.querySelector('h3');const b=e.dataset.b;if(b){const n=h.textContent;h=document.createElement('h3');h.textContent=b;if(same(b)){const s=document.createElement('small');s.textContent=n;h.append(s)}}wrap(e,[...e.querySelectorAll(':scope>.no'),h])});all('.ref').forEach(e=>wrap(e,[e.querySelector('h2')]));
all('.why,.vnote').forEach(e=>{const h=e.querySelector('h2'),b=document.createElement('div');b.append(...[...e.childNodes].filter(x=>x!==h));const t=document.createElement('div');t.append(b);wrap(t,['조사 기준']);e.replaceChildren(...(h?[h]:[]),t)})};
const draw=()=>{paint();fold()};
const paint=()=>{if($('hero'))$('hero').hidden=S.tab!=='list';
$('stats').innerHTML=Object.entries(STAT).map(([k,[t,f]])=>`<button data-stat="${k}" aria-pressed="${S.stat===k}"><b>${P.filter(f).length}</b><span>${em(k)}${t}</span></button>`).join('');
$('tabs').innerHTML=[['list','팝업 목록'],['food','식품·베이커리·맛집'],['view','조회수 인기'],['best','2026 인기'],['cal','일정표'],['cmp',`비교 ${S.cmp.length}`],['saved',`저장 ${P.filter(p=>S.saved.includes(p.id)).length}`]].map(([k,t])=>`<button data-tab="${k}" ${S.tab===k?'aria-current="page"':''}>${em(k)}${t}</button>`).join('');
const R=S.tab==='best',E=S.tab==='food',W=S.tab==='view',pool=W?VA.filter(o=>!S.ch||o.ch===S.ch):E?[...P.filter(p=>p.groups.includes('식품')).map(p=>({at:[p.area]})),...F.items.map(o=>({at:o.areas}))]:R?RANK.filter(o=>!S.month||o.months.includes(S.month)):P,chip=(k,v,t,n,on)=>`<button data-${k}="${esc(v)}" aria-pressed="${on}" ${n===0&&!on?'class="zero"':''}>${em(v)}${esc(t)}${n===undefined?'':` <small>${n}</small>`}</button>`;
$('areas').innerHTML=chip('area','','전체',undefined,!S.area)+AREA.map(a=>[a,pool.filter(p=>(p.at||[p.area]).includes(a)).length]).filter(x=>x[1]||x[0]===S.area).map(([a,n])=>chip('area',a,a,n,S.area===a)).join('');
$('kindrow').firstElementChild.textContent=W?'채널':'종류';$('kinds').innerHTML=W?chip('ch','','전체',undefined,!S.ch)+V.channels.map(c=>chip('ch',c.name,c.name,c.items.length,S.ch===c.name)).join(''):chip('kind','','전체',undefined,!S.kind)+F.kinds.map(k=>chip('kind',k,k,F.items.filter(o=>o.kind===k).length,S.kind===k)).join('');
if(!E&&!W)$('groups').innerHTML=chip('group','','전체',undefined,!S.group)+G.map(g=>chip('group',g,g,pool.filter(p=>p.groups.includes(g)).length,S.group===g)).join('');
$('months').innerHTML=chip('month',0,'연간 전체',undefined,!S.month)+Array.from({length:12},(_,i)=>chip('month',i+1,`${i+1}월`,RANK.filter(o=>o.months.includes(i+1)).length,S.month===i+1)).join('');
$('monthrow').hidden=!R;$('kindrow').hidden=!E&&!W;$('grouprow').hidden=E||W;$('channel').hidden=$('sort').hidden=R||E||W;$('by').hidden=S.tab==='cal'||R||E||W;$('filters').classList.toggle('one',R||E||W);
const c=S.tab==='cmp';$('filters').hidden=$('count').hidden=c;if(c){$('view').innerHTML=compare();return}
const X=more(),tell=(n,unit,h,none)=>{$('count').textContent=(Q()?`검색 결과 ${n+X.n}건`:`${n}곳`)+unit;$('view').innerHTML=(n||!X.n?h:'')+(n||X.n?'':`<p class="empty">${Q()?'검색 결과가 없습니다. 다른 낱말로 찾거나 필터를 줄여 보세요.':none}</p>`)+X.h};
if(W){const C=viewsOf();return tell(Q()?C.reduce((a,c)=>a+c.L.length,refs().length):new Set(C.flatMap(c=>c.L.map(o=>o.k))).size,'',views(C),'조건에 맞는 팝업이 없습니다. 지역이나 채널을 바꿔 보세요.')}
if(E){const L=foodOf();return tell(L.pop.length+L.shop.length,'',food(L),'조건에 맞는 매장이 없습니다. 지역이나 종류를 바꿔 보세요.')}
if(R){const L=bestOf();return tell(L.length,'',Q()?sec('best','2026 인기',L.length,best(L)):best(L),'조건에 맞는 팝업이 없습니다. 지역이나 상품군을 바꿔 보세요.')}
const L=list();tell(L.length,S.stat&&!Q()?`, ${STAT[S.stat][0]}`:'',!L.length?'':S.tab==='cal'?gantt(L):cards(L),S.tab==='saved'&&!S.saved.length?'저장한 팝업이 없습니다. 목록에서 저장을 눌러 보세요.':'조건에 맞는 팝업이 없습니다. 필터를 줄여 보세요.')};
const report=p=>{const b=(t,a)=>`\n[${t}]\n${a.length?a.map(x=>'- '+x).join('\n'):'- 미확인'}`;return `팝업 시장조사: ${p.name}\n조사 기준일 ${D.updated}\n\n기간: ${span(p)}\n장소: ${place(p)} (${p.address})\n운영 시간: ${p.hours||'미확인'}\n입장: ${p.admission||'미확인'}\n\n${p.summary}\n`+b('매장 콘셉트',p.concept?[p.concept]:[])+b('상품',p.products)+b('가격',p.prices.map(r=>r.join(': ')))+b('혜택',p.promos)+b('체험',p.experience)+b('해석(AI 작성)',p.insight)+(memo()[p.id]?b('내 메모',[memo()[p.id]]):'')+b('출처',p.sources.map(s=>`${s.p}, ${s.t} ${s.u}`))};
const memo=()=>load('memo',{});
const show=id=>{const p=P.find(x=>x.id===id),d=$('detail');if(!p){if(d.open)d.close();return}
const q=encodeURIComponent(`${p.name} ${p.venue}`),miss=ITEMS.filter(i=>!i[1](p)).map(i=>i[0]),blog=p.sources.filter(s=>s.k==='블로그').map(s=>({...s})).concat(p.blogs||[]),src=p.sources.filter(s=>s.k!=='블로그');
const dt=s=>s?(s.length===8?`${s.slice(0,4)}-${s.slice(4,6)}-${s.slice(6)}`:s):'날짜 미표기';
const S1=a=>`<ul class="src">${a.map(s=>`<li><a href="${url(s.u)}" target="_blank" rel="noopener noreferrer">${esc(s.t)}</a><small>${esc(s.p)}${s.k?`, ${esc(s.k)}`:''}, ${dt(s.d)}</small>${s.x?`<small>${esc(s.x)}</small>`:''}</li>`).join('')}</ul>`;
d.innerHTML=`<div class="dh"><button class="btn" data-close>닫기</button><div><button class="btn" data-save="${esc(id)}" aria-pressed="${S.saved.includes(id)}">${S.saved.includes(id)?'저장됨':'저장'}</button><button class="btn" data-cmp="${esc(id)}" aria-pressed="${S.cmp.includes(id)}">비교</button><button class="btn main" data-copy="${esc(id)}">보고서 복사</button></div></div><div class="db"><h2 id="dname">${esc(p.name)}</h2><p class="lead">${esc(p.summary)}</p>
${p.photos.length?`<div class="shots" tabindex="0" aria-label="매장 사진">${p.photos.map(x=>`<figure><img src="${url(x.u)}" alt="${esc(p.name)} 관련 사진" referrerpolicy="no-referrer"><figcaption>${x.k?esc(x.k)+', ':''}출처 <a href="${url(x.l)}" target="_blank" rel="noopener noreferrer">${esc(x.c)}</a></figcaption></figure>`).join('')}</div>`:''}
<dl class="facts"><dt>기간</dt><dd><b class="${p.left<=3&&!p.soon?'hot':''}">${when(p)}</b>, ${span(p)}</dd><dt>장소</dt><dd>${esc(place(p))}<br>${esc(p.address)}</dd><dt>운영 시간</dt><dd>${esc(p.hours)||no}</dd><dt>입장</dt><dd>${esc(p.admission)||no}</dd><dt>조사 범위</dt><dd>8개 항목 중 ${known(p)}개 확인${miss.length?`<br><span class="none">미확인: ${miss.join(', ')}</span>`:''}</dd></dl>
<h3>${ico('🎨')}매장 콘셉트</h3><p>${esc(p.concept)||no}</p><div class="cols"><div><h3>${ico('🛒')}상품 구성</h3>${li(p.products)}</div><div><h3>${ico('💰')}가격</h3>${price(p)}</div><div><h3>${ico('🎁')}혜택과 행사</h3>${li(p.promos)}</div><div><h3>${ico('🎮')}체험 요소</h3>${li(p.experience)}</div></div>
<div class="read"><h3>${ico('💡')}시장조사 포인트 <small>AI가 자료를 읽고 쓴 해석</small></h3>${li(p.insight)}</div>
<h3>${ico('✍️')}블로그와 방문 후기</h3>${blog.length?S1(blog):''}<div class="links"><a class="btn" target="_blank" rel="noopener noreferrer" href="https://search.naver.com/search.naver?ssc=tab.blog.all&query=${q}">네이버 블로그 최신 글</a><a class="btn" target="_blank" rel="noopener noreferrer" href="https://search.naver.com/search.naver?ssc=tab.image.all&query=${q}">현장 사진 더 보기</a><a class="btn" target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/results?search_query=${q}">유튜브 영상</a><a class="btn" target="_blank" rel="noopener noreferrer" href="https://map.naver.com/p/search/${encodeURIComponent(p.venue)}">지도</a></div>
<h3>${ico('📰')}기사와 공식 자료</h3>${src.length?S1(src):no}
<div class="memo"><h3><label for="memo">${ico('📝')}내 메모</label></h3><textarea id="memo" data-id="${esc(id)}" placeholder="이 기기에만 저장되며 보고서 복사에 함께 들어갑니다">${esc(memo()[id]||'')}</textarea></div></div>`;
if(!d.open)d.showModal();d.scrollTop=0};
const route=()=>show(location.hash.slice(1));
const copy=async t=>{try{await navigator.clipboard.writeText(t)}catch{const a=document.createElement('textarea');a.value=t;$('detail').append(a);a.select();const ok=document.execCommand('copy');a.remove();if(!ok)return toast('복사하지 못했습니다')}toast('보고서를 복사했습니다')};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const x=b.dataset;
if('open'in x)location.hash=x.open;
else if('close'in x)$('detail').close();
else if('copy'in x)copy(report(P.find(p=>p.id===x.copy)));
else if('save'in x){const on=S.saved.includes(x.save);S.saved=on?S.saved.filter(i=>i!==x.save):[...S.saved,x.save];save('saved',S.saved);draw();if($('detail').open){b.setAttribute('aria-pressed',!on);b.textContent=on?'저장':'저장됨'}}
else if('cmp'in x){if(S.cmp.includes(x.cmp))S.cmp=S.cmp.filter(i=>i!==x.cmp);else if(S.cmp.length>=3)return toast('비교는 3곳까지 가능합니다');else S.cmp.push(x.cmp);save('cmp',S.cmp);draw();if($('detail').open)b.setAttribute('aria-pressed',S.cmp.includes(x.cmp))}
else if('stat'in x){S.stat=S.stat===x.stat?'':x.stat;if(['cmp','food','view'].includes(S.tab))S.tab='list';draw()}
else if('tab'in x){S.tab=x.tab;S.kind='';draw()}else if('area'in x||'group'in x||'month'in x||'kind'in x||'ch'in x){const k=['area','group','month','kind','ch'].find(k=>k in x),v=k==='month'?+x.month:x[k];const box=b.parentElement,left=box.scrollLeft;S[k]=v;draw();box.scrollLeft=left;[...box.children].find(c=>c.dataset[k]===x[k])?.focus({preventScroll:true})}
else if(b.id==='more'){const on=document.body.classList.toggle('more');b.setAttribute('aria-expanded',on);b.textContent=on?'검색 접기':'검색·정렬'}
else if(b.id==='clear'){S.cmp=[];save('cmp',[]);draw()}});
document.addEventListener('input',e=>{if(e.target.id==='memo'){const m=memo();m[e.target.dataset.id]=e.target.value;if(!save('memo',m))toast('메모를 저장하지 못했습니다')}else if(e.target.closest('#filters')){if(e.target.id==='by')save('by',e.target.value);draw()}});
document.addEventListener('error',e=>{if(e.target.tagName!=='IMG')return;
// 사진을 못 불러오면 그 자리에 출처 버튼을 둔다
const c=e.target.closest('.pic');if(c){const p=P.find(p=>p.id===c.dataset.pic);e.target.remove();c.classList.add('blank');c.insertAdjacentHTML('afterbegin',em(p.groups[0]));c.querySelector('small')?.remove();c.insertAdjacentHTML('beforeend',`<a href="${AWAY?SITE+'#'+esc(p.id):url(p.photos[0].l)}" target="_blank" rel="noopener noreferrer">사진 보기</a>`);return}
const f=e.target.closest('figure');if(!f)return e.target.remove();const a=f.querySelector('a');if(a&&!f.parentElement.querySelector(`.btn[href="${CSS.escape(a.getAttribute('href'))}"]`)){a.className='btn';a.textContent+='에서 사진 보기';f.replaceWith(a)}else f.remove()},true);
// 세로 포스터는 한 장만 있을 때도 세로로 둔다
document.addEventListener('load',e=>{const i=e.target;if(i.tagName==='IMG'&&i.naturalHeight>i.naturalWidth)i.closest('.card')?.classList.add('tall')},true);
$('detail').addEventListener('close',()=>{document.body.append($('toast'));if(location.hash)history.pushState(null,'',location.pathname+location.search)});
addEventListener('hashchange',route);addEventListener('popstate',route);let heroed=0;const lead=()=>{if(!M.matches&&!heroed++)hero()};M.addEventListener('change',()=>{draw();lead()});draw();route();lead();
}
