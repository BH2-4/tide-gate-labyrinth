'use strict';
// 同一套到达规则供实走和逐层搜索。只有进入另一格才验门。
function waterway(spec,initialBeat,waitAllowed){
 const grid=spec?.grid;
 if(!Array.isArray(grid)||!grid.length||!grid.every(r=>typeof r==='string'&&/^[#.12SE]+$/.test(r)))throw Error('请检查水道字符。');
 const rows=grid.map(r=>[...r]),all=grid.join('');
 if(all.split('S').length!==2||all.split('E').length!==2)throw Error('每张图只留一个起点和一个出口。');
 const y=grid.findIndex(row=>row.includes('S'));
 const start={y,x:grid[y].indexOf('S'),b:initialBeat};
 const tile=p=>rows[p.y]?.[p.x],arrived=p=>tile(p)==='E';
 const actions={U:[-1,0,'↑','向上'],R:[0,1,'→','向右'],D:[1,0,'↓','向下'],L:[0,-1,'←','向左'],W:[0,0,'◉','原地等']};
 function step(p,k){
    const [dy,dx]=actions[k],next={k,y:p.y+dy,x:p.x+dx,b:p.b+1};
    if(k==='W')return waitAllowed?next:{blocked:'这趟不能等。船和拍数都没动。'};
    const c=tile(next);
    if(!c||c==='#')return {blocked:`前面是岸，没法走。还在第 ${p.b} 拍。`};
    if((c==='1'||c==='2')&&next.b%2!==Number(c)%2){
      return {blocked:`第 ${next.b} 拍过不去。闸门只在${c==='1'?'奇':'偶'}数拍放行，仍是第 ${p.b} 拍。`};
    }
    return next;
 }
 const gateWait=p=>p.k==='W'&&['1','2'].includes(tile(p));
 function solve(from,aim=''){
   // 只在核对双潮输入和提示补票时，额外区分是否已在闸格等过。
   const needGateWait=aim==='gate';
   const key=p=>p.y+','+p.x+','+p.b%2+(p.rested?'*':'');
   const q=[from],before=new Map([[key(from),null]]);
   for(let i=0;i<q.length;i++){
     const p=q[i];
     if(arrived(p)){
       if(needGateWait&&!p.rested)continue;
       const route=[];
       for(let a=p;a!==from;a=before.get(key(a)))route.push(a);
       return route.reverse();
     }
     for(const k of ['U','R','D','L','W']){
        if(k==='W'&&(!waitAllowed||aim==='sail'))continue;
        const n=step(p,k);
        if(n.blocked)continue;
        if(needGateWait&&(p.rested||gateWait(n)))n.rested=true;
        if(before.has(key(n)))continue;
        before.set(key(n),p);
        q.push(n);
     }
   }
   return null;
 }
 return {rows,start,step,solve,arrived,tile,actions,gateWait,best:solve(start)};
}
(()=>{
 const $=id=>document.getElementById(id),input=window.TIDE_MAZE;
 const note=(s,kind='')=>{$('message').className='message '+kind;$('message').textContent=s};
 if(!input?.levels?.length||!Array.isArray(input.levels)||!Number.isSafeInteger(input.initialBeat)||input.initialBeat<0||typeof input.allowWait!=='boolean'){
   note('请检查 data.js 中的水路、初始拍和等待开关。','error');return;
 }
 const names=input.levels;
 let index=0,allow=input.allowWait,route=[],water=null,replay=null,playTimer=null;
 const painted=new Set();
 const sailingHelp=$('keyHelp').textContent;
 const history=()=>replay?.fast?water.best:route;
 const frame=()=>replay?.at??route.length;
 const here=()=>history()[frame()-1]||water.start;
 const won=()=>water.arrived(route.at(-1)||water.start);
 const label=key=>water.actions[key][2];
 const action=key=>water.actions[key][3];
 const current=()=>names[index];
 // 票只来自本页实走。换关保留，刷新时随新输入清空。
 const books=new Map(), types=['不停航','闸上等'];
 let book=null,stamp='',partner=null;
 const collected=()=>book?.size===types.length;
 const missing=()=>types.find(type=>!book.has(type));
 const isFastest=()=>route.length===water.best.length;
 function ticketBook(){
   const spec=current();
   if(spec.challenge!=='twin'||!water.best)return null;
   if(!books.has(spec)){
     const free=allow?water:waterway(spec,input.initialBeat,true);
     const length=free.best.length;
     const tied=free.solve(free.start,'sail')?.length===length&&free.solve(free.start,'gate')?.length===length;
     books.set(spec,tied?new Map():null);
   }
   return books.get(spec);
 }
 function showPlace(){
   const line=$('place');
   line.textContent=current()?.place||'港湾';
   if(!book)return;
   for(const type of types){
     const stub=document.createElement('span'),got=book.has(type);
     stub.className='stub'+(got?' punched':'');
     stub.textContent=(got?'✓ ':'○ ')+type;
     stub.setAttribute('aria-label',type+(got?'已收':'未收'));
     line.append(stub);
   }
 }
 function keepTicket(){
   if(!isFastest()){
     stamp='慢了 '+(route.length-water.best.length)+' 拍';
     return;
   }
   const type=route.some(water.gateWait)?types[1]:route.some(p=>p.k==='W')?null:types[0];
   if(!type){stamp='并列最快';return}
   const again=book.has(type);
   if(!again)book.set(type,route);
   stamp=(again?'已有此票':type)+' · '+book.size+'/2';
   if(collected()){
     painted.add(index);
     partner=book.get(types.find(t=>t!==type));
   }
   showPlace();
 }
 function twinGoal(){
   if(!allow&&!book.has(types[0]))return '这趟禁等。试着一拍不停，收下「不停航」。';
   if(!allow&&!collected())return '「不停航」已收。打开「允许等」，再去拿「闸上等」。';
   if(collected())return '两票已齐。换条水路，也能同一拍到吗？';
   if(book.size)return '还缺「'+missing()+'」。换条水路，再拿一张最快票。';
   return '试着收两张最快船票。一趟不停，一趟在闸里停过。';
 }
 // 只在上下两闸异相的岔口报下一拍。和实际开船一样，用抵达时刻判门。
 function forkSignal(p){
   if(!book)return '';
   const above=water.tile({x:p.x,y:p.y-1}),below=water.tile({x:p.x,y:p.y+1});
   if(!['12','21'].includes(above+below))return '';
   return water.step(p,'U').blocked?'下闸开，上闸关':'上闸开，下闸关';
 }
 const missed=p=>current().goal!=null&&p.b>current().goal;
 const outcome=p=>current().goal==null?'靠岸了。':missed(p)?'班船已经开走了。':'赶上班船了！';
 const ticketText=(name,line)=>{
   const waits=line.reduce((n,p)=>n+Number(p.k==='W'),0);
   return name+'　行 '+(line.length-waits)+' 拍　等 '+waits+' 拍';
 };
 function nextLevel(){
   if(missed(route.at(-1))||book&&(!collected()||!isFastest()))return index;
   return (index+1)%names.length;
 }
 function sailOn(){
   if(!water||replay||!won())return;
   index=nextLevel();newTrip();
 }
 const drawMap=()=>{
    if(!water)return;
    const p=here();
    const other=replay&&!replay.fast&&partner?partner.slice(0,frame()):null;
    const sail=other&&(other.at(-1)||water.start);
    paintHarbor($('scene'),water.rows,water.start,p,p.b,history().slice(0,frame()),!replay&&!won(),other);
    const marker=sail?`白帆在第 ${sail.y+1} 行第 ${sail.x+1} 格。`:'';
    $('scene').setAttribute('aria-label',`${$('place').textContent}。船在第 ${p.y+1} 行第 ${p.x+1} 格，第 ${p.b} 拍。${marker}`);
 };
 const finish=()=>{
   if(book){
     const summary=isFastest()?'并列最快，'+route.length+' 拍。':'实走 '+route.length+' 拍，最快 '+water.best.length+' 拍。';
     const more=partner?'两张票齐了！按 V 看红船和白帆同航。':!isFastest()?'点「看最快」对照岔口。':twinGoal();
     note(summary+more,'good');return;
   }
   const t=outcome(route.at(-1));
   const sequence=water.best.map(p=>label(p.k)).join(' ');
   note(`${t}实走 ${route.length} 拍，最快 ${water.best.length} 拍。${sequence}`,'good');
 };
 function newTrip(){
   clearTimeout(playTimer);
   route=[];replay=null;book=null;stamp='';partner=null;
   $('sailing').hidden=false;
   $('arrival').hidden=$('screening').hidden=true;
   $('keyHelp').textContent=sailingHelp;
   $('waitToggle').checked=allow;
   showPlace();
   $('mapTitle').textContent=current()?.title||'看下一拍闸门开不开';
   try{water=waterway(current(),input.initialBeat,allow)}
   catch(e){
     water=null;$('scene').replaceChildren();$('steps').replaceChildren();
     $('scene').setAttribute('aria-label','水路无效');
     $('shortest').textContent='输入无效';$('beat').textContent='—';$('phaseDetail').textContent='';
     $('optimal').hidden=true;$('sailing').hidden=true;
     $('replay').disabled=$('closeReplay').disabled=true;
     $('phaseName').textContent='水路无效';$('phaseGlyph').textContent='—';
     $('traceTitle').textContent='请换水路';note(e.message,'error');return;
   }
   book=ticketBook();
   if(book)showPlace();
   if(!water.best)note('当前无解。'+(!allow&&waterway(current(),input.initialBeat,true).best?'打开右下的等待开关再看这道闸。':'这张图没有能通到出口的水路。'),'error');
   else if(book)note(twinGoal());
   else if(current().goal&&water.best.at(-1)?.b>current().goal)note(`能靠岸，赶不上第 ${current().goal} 拍的班船。看看不停车要走多久。`);
   else if(!allow)note('这趟不停车。哪条水路能一直走？');
   else if(current().goal)note(`第 ${current().goal} 拍开船。直走、绕北岸，还是沿南渠？`);
   else if(current().id==='fork')note('从上面穿闸，或从下面绕过去。哪条路先到？');
   else note(index===0?'向右去灯港。点红船等一拍，点相邻水道走一格。':'红船去灯港。闸门只在写着的拍子放行。');
   render();
 }
 function act(k){
   if(!water)return;
   if(replay){note('正在回看。按左右键换拍，按 Esc 回到船上。');return}
   if(won()){finish();return}
   const next=water.step(here(),k);
   if(next.blocked){note(next.blocked,'error');return}
   route.push(next);
   const signal=forkSignal(next);
   if(won()){
     if(book)keepTicket();
     else if(!missed(next))painted.add(index);
     finish();
   }else if(signal)note(`第 ${next.b} 拍${k==='W'?'留在':'到达'}岔口。下一拍${signal}。`);
   else if(water.gateWait(next))note(`第 ${next.b} 拍。船留在闸里，出闸只看前面那一格。`);
   else if(k==='W')note(`第 ${next.b} 拍。水纹散开，船还在原处。`);
   else if('12'.includes(water.tile(next)))note(`第 ${next.b} 拍进闸。船已经在里面了，${allow?'可以停，也可以继续走。':'继续走。'}`);
   else note(`${action(k)}一格。下一步抵达时是第 ${next.b+1} 拍。`);
   render();
 }
 function hint(){
   if(!water)return;
   if(replay?.playing)rewind(frame(),replay.fast);
   const p=here();
   let best=water.solve(p),lead='';
   if(!best){note('当前无解。这条水路没有能到达出口的走法。','error');return}
   if(!best.length){
     if(replay)describeFrame();
     else finish();
     return;
   }
   if(book?.size===1&&!replay){
     const ticket=missing(),sail=ticket===types[0];
     const valid=sail?!route.some(q=>q.k==='W'):allow;
     const aim=sail?'sail':route.some(water.gateWait)?'':'gate';
     const guide=valid?water.solve(p,aim):null;
     if(guide&&route.length+guide.length===water.best.length){
       best=guide;
       lead='补「'+ticket+'」，';
     }else lead=!allow&&!sail?'要补票，请打开「允许等」。':'这趟无法补票，按 R 重来。若继续靠岸，';
   }
   const first=best[0];
   note(`${lead}下一步${action(first.k)}一${first.k==='W'?'拍':'格'}。第 ${first.b} 拍${first.k==='W'?'还在原处':'到达下一格'}，从这里到灯港共需 ${best.length} 拍。`);
 }
 function describeFrame(){
   const p=here(),tile=water.tile(p);
   const moved=!frame()?'从岸边出发。':p.k==='W'?'留在原处，等了一拍。':water.arrived(p)?outcome(p):
     '12'.includes(tile)?`进入${tile==='1'?'奇':'偶'}拍门。`:action(p.k)+'一格。';
   const red=forkSignal(p);
   if(!replay.fast&&partner){
     const sail=partner[frame()-1]||water.start;
     const same=sail.x===p.x&&sail.y===p.y;
     const white=forkSignal(sail);
     const where=same?'两船同格。':`白帆在第 ${sail.y+1} 行第 ${sail.x+1} 格。`;
     if(red||white){
       const at=red?p:sail;
       note(`第 ${p.b} 拍，${same?'两船':red?'红船':'白帆'}在第 ${at.y+1} 行第 ${at.x+1} 格的岔口。下一拍${red||white}。`);
     }else if(water.arrived(p))note(`第 ${p.b} 拍，两船同时靠岸。红船是这趟，白帆是另一张票。`);
     else note(`第 ${p.b} 拍，红船${moved}第 ${p.y+1} 行第 ${p.x+1} 格。${where}`);
   }else note(`${replay.fast?'最快水路':'我的水路'}　第 ${p.b} 拍，${moved}第 ${p.y+1} 行第 ${p.x+1} 格。${red?'下一拍'+red+'。':''}`);
 }
 function rewind(at,fast=false,playing=false){
   if(!water||!route.length||fast&&!won())return;
   clearTimeout(playTimer);
   const all=fast?water.best:route;
   if(at===null){replay=null;render();if(won())finish();else note('回到船上，继续往灯港开。');return}
   const i=Math.max(0,Math.min(at,all.length));
   replay={at:i,fast,playing:playing&&i<all.length};
   render();describeFrame();
   if(replay.playing)playTimer=setTimeout(()=>rewind(i+1,fast,true),850);
 }
 function roll(){
   if(!water||!route.length)return;
   const from=!replay||frame()===history().length?0:frame();
   rewind(from,!!replay?.fast,!replay?.playing);
 }
 function controls(full,p){
   $('sailing').hidden=!!replay||full;
   $('arrival').hidden=!!replay||!full;
   $('screening').hidden=!replay;
   if(replay){
     $('roll').textContent=replay.playing?'Ⅱ 暂停':frame()===history().length?'↺ 重播':'▶ 连播';
     $('keyHelp').textContent='← → 逐拍看　·　空格 连播或暂停　·　Esc 回现在';
   }else if(full){
     const to=nextLevel(),next=names[to];
     $('receipt').textContent=stamp||(missed(p)?'晚了 '+(p.b-current().goal)+' 拍':current().goal!=null?'赶上班船':'灯港　已靠岸');
     $('myBeats').textContent=ticketText('实走',route);
     $('fastBeats').textContent=ticketText('最快',water.best);
     $('continue').textContent=to===index?(missed(p)?'再赶一次 ↻':'再开一次 ↻'):'下一程 →\n'+(next?.navTitle||next?.title||'水路 '+(to+1));
     if(book?.size===1)$('continue').textContent='补另一张 ↻\n'+missing();
     $('keyHelp').textContent=(partner?'V 双船同航':'V 回看这一程')+'　·　N '+(to===index?'再开一次':'去下一程')+'　·　R 回到岸边';
   }else $('keyHelp').textContent=sailingHelp;
 }
 function render(){
   const p=here(),night=p.b%2===1,best=water.best,full=won();
   controls(full,p);
   $('beat').textContent=p.b;
   $('phaseName').textContent=night?'夜潮 · 奇拍':'日潮 · 偶拍';
   $('phaseDetail').textContent=water.arrived(p)?'已到灯港':`下一拍 ${p.b+1} / ${night?'日潮':'夜潮'}`;
   $('phaseGlyph').textContent=night?'☾':'☼';
   $('phaseGlyph').classList.toggle('night',night);
   $('waitToggle').checked=allow;
   $('waitLabel').textContent=allow?'允许等':'禁等';
   $('replay').textContent=replay?'看实走':partner?'看双船':'看水路';
   $('replay').disabled=!route.length;
   $('optimal').hidden=!full;
   $('optimal').classList.toggle('chosen',!!replay?.fast);
   $('replay').classList.toggle('chosen',!!replay&&!replay.fast);
   $('waitToggle').setAttribute('aria-label','允许等待，切换将重新出发');
   $('shortest').textContent=!best?'当前无解':full?`实走 ${route.length} 拍　最短 ${best.length} 拍`:
     (frame()?`还需 ${water.solve(p)?.length??'—'} 拍　`:'')+`最短 ${best.length} 拍`;
   const all=history(),i=frame();
   $('steps').replaceChildren();
   for(let a=0;a<=all.length;a++){
      const st=all[a-1]||water.start;
      const b=document.createElement('button');
      b.type='button';
      b.className='step'+(st.k==='W'?' waitstep':'')+(a===i?' current':'');
      b.disabled=!all.length;
      b.textContent=a?label(st.k):'起';
      const time=document.createElement('small');
      time.textContent=st.b;b.append(time);
      b.setAttribute('aria-label',`回看第 ${st.b} 拍${a?action(st.k):'起点'}`);
      b.addEventListener('click',()=>rewind(a,!!replay?.fast));
      $('steps').append(b);
   }
   const frameButton=$('steps').children[i];
   const rail=$('steps');
   if(rail.scrollWidth>rail.clientWidth)rail.scrollLeft=frameButton.offsetLeft-rail.clientWidth/2;
   $('traceTitle').textContent=replay?`${replay.fast?'最快':partner?'红船':'实走'} ${i}/${all.length}`:'走过的路';
   $('prev').disabled=!replay||i===0;
   $('next').disabled=!replay||i===all.length;
   $('closeReplay').disabled=!replay;
   document.querySelectorAll('.level').forEach((b,n)=>{
     b.classList.toggle('active',index===n);
     b.classList.toggle('passed',painted.has(n));b.setAttribute('aria-pressed',String(index===n));
   });
   drawMap();
 }
 names.forEach((s,n)=>{
   const b=document.createElement('button');b.type='button';b.className='level';b.dataset.level=n;
   const num=document.createElement('em');num.textContent=String(n+1).padStart(2,'0');
   b.append(num,document.createTextNode(s?.navTitle||s?.title||'水路 '+(n+1)));
   b.onclick=()=>{index=n;newTrip()};
   $('levelNav').append(b);
 });
 document.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>act(b.dataset.action));
 $('scene').onclick=e=>{
   const k=e.target.closest('[data-move]')?.dataset.move;
   if(k&&!replay&&!won())act(k);
 };
 $('waitToggle').onclick=e=>{if(e.detail)e.currentTarget.blur()};
 $('hint').onclick=hint;
 $('waitToggle').onchange=e=>{allow=e.target.checked;newTrip()};
 $('reset').onclick=newTrip;
 $('replay').onclick=()=>rewind(replay?.at??0);
 $('optimal').onclick=()=>rewind(replay?.at??0,true);
 $('prev').onclick=()=>rewind(frame()-1,!!replay?.fast);
 $('next').onclick=()=>rewind(frame()+1,!!replay?.fast);
 $('closeReplay').onclick=()=>rewind(null);
 $('roll').onclick=roll;
 $('continue').onclick=sailOn;
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden&&replay?.playing)rewind(frame(),replay.fast);
 });
 document.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing||e.defaultPrevented)return;
   if(e.key===' '&&e.target.tagName==='INPUT'&&e.target.matches(':focus-visible'))return;
   const k=e.key.toLowerCase();
   const move=({arrowup:'U',arrowright:'R',arrowdown:'D',arrowleft:'L',w:'U',d:'R',s:'D',a:'L',' ':'W'})[k];
   const select=/^[1-9]$/.test(k)&&Number(k)<=names.length;
   if(!move&&!select&&!['r','h','v','n','escape'].includes(k))return;
   e.preventDefault();if(e.repeat)return;
   if(k==='n'){sailOn();return}
   if(k==='v'||(replay&&k===' ')){roll();return}
   if(k==='r'){newTrip();return}
   if(k==='h'){hint();return}
   if(k==='escape'&&replay){rewind(null);return}
   if(select){index=Number(k)-1;newTrip();return}
   if(replay&&(move==='L'||move==='R'))rewind(frame()+(move==='L'?-1:1),replay.fast);
   else if(move)act(move);
 });
 newTrip();
 new ResizeObserver(drawMap).observe($('scene'));
})();
