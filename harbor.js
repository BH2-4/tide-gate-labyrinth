'use strict';
// 港湾的岸线不随拍子改变。画面只读这一拍，不保存第二份航线。
const harborArt=(()=>{
 const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const random=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const place=(x,y,k,shape)=>`<g transform="translate(${x},${y})scale(${k})">${shape}</g>`;
 const boat=`<ellipse cx="-1" cy="19" rx="58" ry="6" fill="#142835" opacity=".62"/>
   <path d="M-65 17q12 6 26 2m-7 8q23 6 52 1m13-5q25 3 51-8" fill="none" stroke="#fffadc" stroke-width="3" stroke-linecap="round"/>
   <path fill="#372936" stroke="#1a3340" stroke-width="2" d="M-47 0Q2 8 58-11L43 11 33 18-30 19Z"/>
   <path d="M-48-3L-20 1Q29-1 58-13L53-2Q-7 14-41 7Z" fill="#ff6a3d"/>
   <path d="M-47-6Q-5 2 60-16L59-11Q-3 6-47-2Z" fill="#fff8d0"/>
   <path d="M-40-5V-19H-27V-5H-13V-27H13V-6L-7-2Z" fill="#512c39"/>
   <path d="M-16-7V-29Q-2-35 20-32L25-7 4-3Z" fill="#ffe8a6"/>
   <path d="M-20-30l7-5h34l5 5-10 2h-36Z" fill="#de5539"/>
   <path d="M-8-24H2V-12H-8ZM6-24H17L19-14 6-12Z" fill="#135169"/>
   <path d="M-38-20v-3h13v4h-13zm1 7h9v4h-9Z" fill="#f27d38"/>
   <path d="M4-34V-61M-27-32l29-17M23-16l26-7V-12" stroke="#322938" stroke-width="2.8" fill="none"/>
   <path d="M4-62l-24 1 5 5-9 6 28-4Z" fill="#fc5c35"/>
   <circle cx="-23" cy="6" r="7" stroke="#211e2f" stroke-width="3" fill="#de5539"/><circle cx="-23" cy="6" r="3" fill="#fffccf"/>
   <path d="M-20 1l-6 10m-2-8 10 6" stroke="#fffcd8" stroke-width="2"/>
   <circle cx="48" cy="-24" r="4" fill="#fffab4"/><circle cx="48" cy="-24" r="13" fill="url(#lamp)"/>`;
 function hill(y,wav,phase,fill){
   const r=random(62+phase);let line='';
   for(let i=-2;i<104;i++){
     const x=i*12;
     const top=y-wav*(.38*Math.sin(x/110+phase)+.178*Math.sin(x/49)+.17*Math.cos(x/17+phase)+r()*.135);
     line+=(i===-2?'M':'L')+x+' '+top;
   }
   return `<path d="${line}V${y+120}H-10Z" fill="${fill}"/>`;
 }
 function harbor(h,night,wide){
   const sky=night?['#113056','#3d5f8f','#9fb1bf']:['#47899e','#b9d4ba','#ffd59b'];
   const sea=night?['#355b77','#14455e','#0e273d']:['#57b5ae','#227583','#0c4257'];
   const rim=night?'#fff3c9':'#ffe898',glint=night?'#91ced4':'#ffe1a3';
   const horizon=h*(wide?.405:.292),r=random(238),s=horizon*.8;
   const sunX=902,sunY=horizon*.51,sunR=Math.min(51,horizon*.26);
   return `<defs>
    <linearGradient id="dusk" x2="0" y2="1"><stop stop-color="${sky[0]}"/><stop offset=".68" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[2]}"/></linearGradient>
    <linearGradient id="bay" x2=".06" y2="1"><stop stop-color="${sea[0]}"/><stop offset=".29" stop-color="${sea[1]}"/><stop offset="1" stop-color="${sea[2]}"/></linearGradient>
    <linearGradient id="shade" x2="1" y2=".1"><stop stop-color="#0a2436" stop-opacity=".74"/><stop offset=".45" stop-color="#19303d" stop-opacity="0"/></linearGradient>
    <radialGradient id="lamp"><stop stop-color="#ffe595" stop-opacity=".65"/><stop offset="1" stop-color="#ffab45" stop-opacity="0"/></radialGradient>
    <path id="cloud" d="M-111 16q13-9 34-7 8-18 36-9 8-17 17-15 6-26 36-30 39-5 58 41 14-3 23 11l51 5-126 4h-129ZM-40 23H78L-6 27Z"/>
    <path id="crest" d="M-22 0Q-9-6 3-1T25-2M-8 5L7 5" stroke-linecap="round" fill="none"/>
    <pattern id="paper" patternUnits="userSpaceOnUse" width="79" height="79">
      ${seq(126,i=>`<path d="M${(i*31)%79} ${i*17%79}l${i%4+1} -.5" stroke="${i%2?'#fffad0':'#173244'}" stroke-width="1" opacity=".052"/>`)}
    </pattern>
   </defs>
   <rect width="1200" height="${horizon+5}" fill="url(#dusk)"/>
   <circle cx="${sunX}" cy="${sunY}" r="${sunR*3.7}" fill="url(#lamp)" opacity=".6"/>
   <circle cx="${sunX}" cy="${sunY}" r="${sunR}" fill="${rim}"/>
   ${night?`<circle cx="${sunX+sunR*.38}" cy="${sunY-sunR*.29}" r="${sunR*.88}" fill="#354f7d"/>`+
   seq(89,i=>`<circle cx="${i*373%1201}" cy="${(i*281%553)*horizon/770}" r="${i%4===1?1.3:.7}" fill="#f6eecc" opacity=".68"/>`):''}
   <g opacity="${night?.26:.67}" fill="${night?'#778da8':'#fff2cb'}">
     ${[[178,.34,1.1],[320,.42,.66],[606,.52,.58],[1043,.42,1.25],[545,.29,.35],[800,.56,.61]].map(([x,y,k])=>place(x,horizon*y,k*Math.min(1,s/120),'<use href="#cloud"/>')).join('')}
     ${seq(23,i=>`<path opacity=".5" d="M${r()*1310-80} ${horizon*(.14+.62*r())}h${r()*86+9}l-39 2h-29Z"/>`)}
   </g>
   ${hill(horizon*.76,s*.45,7,night?'#3b5475':'#799e98')}
   ${hill(horizon*.88,s*.4,3,night?'#22445d':'#4a8380')}
   ${seq(29,i=>{
       const x=i<20?i*22+3:700+i*15;
       const k=.42+r()*.86;
       return place(x,horizon-3,k,`<rect x="-16" y="-20" width="32" height="23" fill="${night?'#253f52':i%2?'#ceb78c':'#f5d3a7'}"/><path fill="${night?'#182c42':'#955647'}" d="M-19-19l10-10H9l11 10Z"/><path fill="${night?'#ffbc60':'#496577'}" d="M-10-13h5v7h-5Zm12 0h8v7H2Z"/>`);
   })}
   <path fill="${night?'#1a3448':'#325e61'}" d="M0 ${horizon-22}q92 20 232 12l190 4 53 5H899l89-8 128 1 84-28v53H0Z"/>
   ${place(1120,horizon-12,Math.min(1,s*.006),`<path fill="${night?'#253347':'#385763'}" d="M-170-9V-53l26 20h98v28Z"/>
       <path d="M-165-42L-80-98-9-51M-79-98V-19M-84-96V-11M-32-63V-29" stroke="${night?'#233755':'#2f555e'}" stroke-width="4" fill="none"/>
       <path d="M-94-93h26v24h-26Z" fill="${night?'#243f54':'#c58753'}"/><path d="M-85-87h9v7h-9Z" fill="#ffdd85"/>`)}
   <g stroke="${night?'#101f3a':'#284856'}" stroke-width="2.2" fill="none">
     ${[[673,.32,.95],[715,.21,.5],[638,.41,.6],[753,.4,.75]].map(([x,y,k])=>place(x,horizon*y,k,'<path d="M-13-4Q-4-6 0 1 5-6 15-7"/>')).join('')}
   </g>
   <rect y="${horizon}" width="1200" height="${h-horizon+1}" fill="url(#bay)"/>
   <path d="M0 ${horizon}H1200" stroke="${rim}" stroke-width="1" opacity=".68"/>
   <g opacity=".77" fill="${glint}">
    ${seq(85,i=>`<rect x="${sunX-42+(r()-.5)*(42+i*1.1)}" y="${horizon+.25*i+i*(h-horizon)*.0082}" width="${r()*61+3}" height="${r()*3+.4}" rx="1" opacity="${r()*.59+.14}"/>`)}
   </g>
   <g stroke="${night?'#89b9be':'#adecda'}">
    ${seq(145,i=>place(r()*1200,horizon+r()*(h-horizon),.35+r()*.88,`<use href="#crest" opacity="${r()*.26+.15}" stroke-width="${1+r()*1.5}"/>`))}
   </g>
   ${seq(8,i=>place(78+i*151,horizon+r()*18,.32+r()*.45,`<path d="M-20-4H18L10 2H-13Z" fill="#153243"/><path d="M0-4v-26l-15 23h14M2-26V-7h11Z" fill="${rim}"/>`))}
   <rect width="1200" height="${horizon*.9}" fill="url(#shade)"/>`;
 }
 return {harbor,place,boat,seq,random};
})();
const dockArt=(()=>{
 const {seq,place}=harborArt;
 function pier(width){
   return `<g>
    <path d="M${-width/2} 3h${width}v9h-${width}Z" fill="#1c3841"/>
    <path d="M${-width/2} 3h${width}v5h-${width}Z" fill="#763f30"/>
    ${seq(Math.ceil(width/15),i=>`<path d="M${i*15-width/2}-8h14l1 12h-14Z" fill="${i%2?'#cd8752':'#de9c62'}"/>`)}
    ${[-1,1].map(j=>`<g transform="translate(${j*(width/2-8)},0)"><path d="M-4-22h9V23H-4Z" fill="#573f39"/><path d="M-4-20h9v7h-9ZM-4-7h9v3h-9Z" fill="#f8d1a3"/><ellipse cy="-21" rx="5" ry="2.5" fill="#ffc68b"/></g>`).join('')}
   </g>`;
 }
 const tower=`<path d="M-28 0L-17-85H18L30 0Z" fill="#fff5c9"/>
     <path d="M-18-70H19L22-48H-21ZM-26-24H26L28-12H-28Z" fill="#ea5237"/>
     <path d="M-26 0l11-85h12L-7 0Z" fill="#382f45" opacity=".42"/>
     <path d="M-26-87h52v8h-52ZM-15-89v-22h30v22Z" fill="#24394c"/>
     <path d="M-8-108H9V-92H-8Z" fill="#ffe972"/>
     <path d="M-21-110L0-124 21-110ZM-30-84H30v-5H-30Z" fill="#c74731"/>
     <path d="M0-118V-135M-24-87v-11h48v11" stroke="#40384a" stroke-width="2" fill="none"/>
     <path d="M1-136l23 5-23 4Z" fill="#ef4831"/>
     <path d="M-8 0v-12a8 8 0 0 1 16 0V0ZM0-36v-8h8v8Z" fill="#294055"/>
     <circle cy="-99" r="34" fill="url(#lamp)"/>
     <path d="M-6-99L-91-111 -123-94Z" fill="#ffefa6" opacity=".25"/>`;
 function sign(x,y,text,fill,font=15){
   const width=(text.replace(/[0-9 ·]/g,'a').length-.4*(text.match(/[0-9 ·]/g)||[]).length)*font+26;
   return `<g transform="translate(${x} ${y})">
     <rect x="${-width/2}" y="${-font-5}" width="${width}" height="${font+16}" rx="5" fill="#102a37" stroke="${fill}" stroke-width="1.45"/>
     <text y="2" text-anchor="middle" font-weight="700" font-size="${font}" fill="${fill}">${text}</text>
   </g>`;
 }
 // 大闸的桥板卷到横梁下。立柱固定，开门后航道中线才是通的。
 function lift(x,y,size,gate,beat,inside){
   const open=(beat+1)%2===Number(gate)%2,signal=open?'#bdfa8d':'#ff9772',stripe=open?'#137e67':'#cc4936';
   const h=open||inside?19:122;
   const title=(gate==='2'?'偶拍门':'奇拍门')+' · 第 '+(beat+1)+' 拍'+(open?'开':'关');
   const panel=`<g transform="translate(0 -96)">
     <path d="M-24 0h48v${h}h-48Z" fill="#324d52" stroke="#183d4b" stroke-width="4"/>
     ${seq(Math.floor(h/16),i=>`<path d="M-19 ${i*16+2}h38v13h-38Z" fill="${i%2?'#617879':'#4c676e'}"/><path d="M-18 ${i*16+3}h36" stroke="#849696" stroke-width="2"/>`)}
     <rect x="-28" y="${h-9}" width="56" height="16" fill="${stripe}" stroke="#273a4e" stroke-width="2"/>
     <path d="M-26 ${h+5}l9-12m6 12 9-12m6 12 9-12m6 12 6-9" stroke="#ffe2af" stroke-width="5"/>
     <path d="M-21 0v${h-11}M21 0v${h-11}" stroke="#a9ad91" stroke-width="3"/>
   </g>`;
   return place(x,y,size,`<path fill="#112d36" opacity=".39" d="M-39-103L29-103 47 43 2 48-39 42Z"/>
     <path d="M-36-120H-25V38H-36ZM25-120H36V38H25Z" fill="#163544" stroke="#d78946" stroke-width="3"/>
     <path d="M-29-106V29M29-106V29" stroke="#ffbd55" stroke-width="3"/>
     <path d="M-46-134h90l9 14-4 19h-98l-4-19Z" fill="#234252" stroke="#463741" stroke-width="2.8"/>
     <path d="M-53-121h106v6h-106Z" fill="#b73b33"/>
     <path d="M-50-125l15-16H35L50-125Z" fill="#ef8344"/>
     <path d="M-36-139H33M-42-133H41" stroke="#fdb667" stroke-width="3"/>
     <path d="M-50-116h18v12h-18ZM31-116h18v12H31Z" fill="#ffd37d"/>
     <path d="M-47-106h94M-50-98h100" stroke="#8ba49b" stroke-width="4"/>
     ${panel}
     <path d="M-42 23h21v17h-21ZM21 23h21v17H21Z" fill="#877e69" stroke="#243645" stroke-width="3"/>
     <path d="M-42 23h21m42 0h21" stroke="#fae2a0" stroke-width="3"/>
     <path d="M-36 44q11 5 19 0m36-2q8 6 23 1" stroke="#83ccbe" fill="none" stroke-width="3"/>
     <circle cx="0" cy="-114" r="15" fill="#152637" stroke="${signal}" stroke-width="3"/>
     <circle cx="0" cy="-114" r="8" fill="${signal}"/>
     <g transform="translate(49 -34)"><path d="M-16 6h8" stroke="#e1aa62" stroke-width="6"/>
     <circle r="15" fill="#112b39" stroke="${signal}" stroke-width="2"/>
     <text y="8" fill="${signal}" font-size="23" font-weight="700" text-anchor="middle">${gate}</text></g>`)
    +sign(x,y-165*size,title,signal,16);
 }
 function smallGate(x,y,size,c,beat,occupied,vertical){
   const open=(beat+1)%2===Number(c)%2;
   const signal=open?'#ceffa3':'#ff9e73';
   const arm=open||occupied?'M-9-18l-9-2m27 38 9 2':'M0-19v38';
   return place(x,y,size,`<g transform="rotate(${vertical?90:0})">
      <path d="M-16-21H16 M-16 21H16" stroke="#1c333c" stroke-width="9"/>
      <path d="M-15-22H15 M-15 20H15" stroke="#ffd397" stroke-width="3"/>
      <path d="${arm}" fill="none" stroke="#12313a" stroke-width="13"/><path d="${arm}" fill="none" stroke="${open?'#218667':'#ce4226'}" stroke-width="9"/>
      <path d="${arm}" fill="none" stroke="#ffe7a3" stroke-dasharray="5 6" stroke-width="7"/>
    </g>`)+sign(x+(vertical?-26*size:0),y-(occupied?54:27)*size,(c==='1'?'①':'②')+' '+(open?'开':'关'),signal,Math.max(11,Math.min(14,13*size)));
 }
 return {pier,tower,lift,smallGate,sign};
})();
function paintHarbor(svg,rows,origin,boatAt,beat,steps,interactive,other=null){
 const {harbor,boat,place,random,seq}=harborArt;
 const {pier,tower,lift,smallGate,sign}=dockArt;
 const width=Math.max(...rows.map(r=>r.length)),height=rows.length;
 const broad=height===1&&width<=6;
 const rawH=svg.clientHeight*1200/Math.max(1,svg.clientWidth);
 const h=Math.round(Math.min(1020,Math.max(390,rawH)));
 svg.setAttribute('viewBox',`0 0 1200 ${h}`);
 svg.setAttribute('preserveAspectRatio',rawH>1020?'xMidYMid meet':'none');
 const night=beat%2===1;
 const r=random(771);const cell=(x,y)=>rows[y]?.[x];
 const water=(x,y)=>!!cell(x,y)&&cell(x,y)!=='#';
 const ox=600,centerY=broad?h*.66:h*.555;
 const cw=Math.min(broad?266:150,(broad?1080:1088)/width);
 const ch=Math.min(broad?189:110, h*(broad?.4:.7)/height);
 const u=Math.min(ch,cw),k=broad?Math.min(u/158,1.28):u/64;
 const screen=(x,y)=>[ox+cw*(x-(width-1)/2),centerY+ch*(y-(height-1)/2)];
 const xy=p=>screen(p.x,p.y).join(',');
 const [shipX,shipY]=screen(boatAt.x,boatAt.y);
 const sail=other&&(other.at(-1)||origin);
 const inPort=cell(boatAt.x,boatAt.y)==='E';
 const waiting=steps.at(-1)?.k==='W';
 const wakeColor=night?'#90ddcf':'#e1ffce';
 const warm=night?'#f8e994':'#ffebad';
 const shore=night?'#475e6c':'#857665';
 const face=steps.findLast(p=>p.k==='L'||p.k==='R')?.k==='L'?-1:1;
 let s=harbor(h,night,broad);
 let canals='',islands='',ports='',gates='',nodes='';
 function rock(x,y,w,h){
   const b=r(),top=night?(b>.5?'#546a71':'#4f6471'):(b>.52?'#928266':'#a9946d');
   return `<g transform="translate(${x} ${y})scale(${w/80} ${h/50})">
    <path d="M-39-6L-27-18 2-21 26-17 42-4 38 14 20 23-24 23-41 7Z" fill="${night?'#183947':'#354e4d'}"/>
    <path d="M-39-8L-29-21 0-25 29-16 41-6 34 6 20 13-26 13-41 2Z" fill="${top}"/>
    <path d="M-31-13L-8-21 15-17 32-8 13-7 6 5-26 6Z" fill="${night?'#355c55':'#62845c'}"/>
    <path d="M-37 1L-26-15-12-17M30 14l7-8m-31 4 8-6" stroke="${night?'#78958b':'#c5b889'}" fill="none" stroke-width="2.3"/>
    ${b<.42?'<path d="M-8-7l-6-13 9 10 2-16 4 16 12-12-6 14Z" fill="#a6ba6b"/>':''}
    ${b>.76?'<path d="M-7 5v-21m14 17v-24" stroke="#54433c" stroke-width="6"/><path d="M-7-11l14-5" stroke="#dcc58d" stroke-width="3"/>':''}
   </g>`;
 }
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const c=cell(x,y),[X,Y]=screen(x,y);
    if(!water(x,y)){
      if(c==='#'){
        islands+=rock(X-cw*.16,Y+ch*.03,cw*.72,ch*(.45+r()*.36));
        islands+=rock(X+cw*.27,Y+ch*(r()*.26-.13),cw*.54,ch*(.45+r()*.34));
      }
      continue;
    }
    const at=`M${X} ${Y}`;
    canals+=at+'h'+(water(x+1,y)?cw:.01)+at+'v'+(water(x,y+1)?ch:.01);
    const here=boatAt.x===x&&boatAt.y===y;
    if(c==='S')ports+=place(X,Y+(broad?52:19)*k,broad?k:k*.55,pier(broad?151:118));
    if(c==='E'){
      if(broad){
       ports+=place(X+17*k,Y+14*k,k,'<path d="M-40 0h76l11 37H-53Z" fill="#1f3743"/><path d="M-48 4h86M-40 14h62M-29 25h62" fill="none" stroke="#41605d" stroke-width="5"/>'+tower)+place(X,Y+51*k,k,pier(153));
       ports+=sign(X+17*k,Y-144*k,'灯港',warm,16);
      }else ports+=place(X+(here?21:0)*k,Y+14*k,.44*k,tower)+place(X,Y+19*k,.48*k,pier(128));
    }
    if(c==='1'||c==='2'){
       const occupied=here||(sail?.x===x&&sail.y===y);
       gates+=broad?lift(X,Y,k,c,beat,here):smallGate(X,Y,k,c,beat,occupied,!(water(x-1,y)||water(x+1,y)));
    }
    if(c==='.'&&!here){
       nodes+=`<ellipse cx="${X}" cy="${Y+4*k}" rx="${(broad?7:3.2)*k}" ry="${(broad?4:2.5)*k}" fill="${wakeColor}" opacity=".66"/>`;
       if(broad)nodes+=place(X,Y+10*k,k,`<path d="M-9 1H9L5-9H-5Z" fill="#ff7941" stroke="#814638"/><path d="M0-8V-29" stroke="#53403e" stroke-width="3"/><circle cy="-26" r="4" fill="#ffda76"/><path d="M-14 5q16 4 29 0" stroke="#a9e5d7" stroke-width="2" fill="none"/>`);
    }
 }
 if(broad){
   for(const j of [-1,1]){
     const y=centerY+j*75*k;
     const jetty=`M-10 ${y}h${120+cw*.2}M${1090-cw*.2} ${y}H1224`;
     s+=`<path d="${jetty}" stroke="#233945" stroke-width="${28*k}"/><path d="${jetty}" stroke="${shore}" stroke-width="${21*k}" transform="translate(0 -6)"/><path d="${jetty}" stroke="#d5ae72" stroke-dasharray="22 4" stroke-width="${9*k}" transform="translate(0 -13)"/>`;
     s+=seq(14,i=>rock((i<7?0:1045)+(i%7)*25,y+4+11*r(),24+36*r(),15+r()*19));
   }
   s+=seq(6,i=>place(100+i*200,centerY+64*k,.68,`<path d="M-5 1L-2-14H2L6 1Z" fill="#ffbd62"/><path d="M-8 3h17" stroke="#ffdf9f" stroke-width="2"/>`));
 }else{
   // 一次画出相连的堤岸与水道，多格间不会露出底图的缝。
   s+=`<g stroke-linecap="round" stroke-linejoin="round" fill="none">
    <path d="${canals}" stroke="#142f40" stroke-width="${u+15}" opacity=".72" transform="translate(0 8)"/>
    <path d="${canals}" stroke="${shore}" stroke-width="${u+11}"/>
    <path d="${canals}" stroke="${night?'#68888d':'#c5b381'}" stroke-width="${u+3}"/>
    <path d="${canals}" stroke="${night?'#19405a':'#185568'}" stroke-width="${u*.88}"/>
    <path d="${canals}" stroke="${night?'#23617d':'#318c94'}" stroke-width="${u*.74}"/>
    </g>${islands}`;
 }
 if(other?.length){
   const points=[origin,...other].map(xy).join(' ');
   s+=`<polyline points="${points}" stroke="#d7faff" stroke-opacity=".96" stroke-width="3.5" stroke-dasharray="1 7" stroke-linecap="round" fill="none"/>`;
 }
 if(steps.length){
    const route=[origin,...steps].map(xy).join(' ');
    s+=`<polyline points="${route}" stroke="#1b3943" stroke-opacity=".39" stroke-width="7" fill="none" stroke-linejoin="round"/>
        <polyline points="${route}" stroke="${warm}" stroke-width="${broad?4:3}" fill="none" stroke-dasharray="8 6" stroke-linejoin="round"/>`;
    for(const st of steps.filter(p=>p.k==='W')){
       const [x,y]=screen(st.x,st.y);
       s+=`<circle cx="${x}" cy="${y}" r="${u*.29}" fill="none" stroke="${warm}" stroke-width="2" opacity=".7"/>`;
    }
 }
 s+=nodes+ports+gates;
 // 白帆只重放另一张实走票，两船同格时共用红船的标记。
 if(sail&&(sail.x!==boatAt.x||sail.y!==boatAt.y)){
   const [x,y]=screen(sail.x,sail.y);
   s+=place(x,y,k,`<g stroke-linejoin="round">
     <ellipse cy="14" rx="25" ry="4" fill="#12394e" opacity=".65"/>
     <path d="M-23 6H23L14 15H-14Z" stroke="#17354e" stroke-width="2" fill="#e3faff"/>
     <path d="M-4-25V6M-4-24L-21 3H-4ZM-1-20L17 2H-1Z" fill="#fffcee" stroke="#174056" stroke-width="2"/>
     <path d="M-4-26L7-23L-4-19Z" fill="#ffbd4a"/>
     <path d="M-30 15Q-25 19-13 18T10 18M15 17h9" fill="none" stroke="#c9fcff" stroke-width="2"/>
   </g>`);
   if(sail.k==='W')s+=`<circle cx="${x}" cy="${y}" r="${u*.45}" stroke="#d7faff" stroke-width="2" stroke-dasharray="4 4" fill="none"/>`;
 }
 if(waiting){
   s+=place(shipX,shipY,broad?k:k*.47,`<g fill="none" stroke="${warm}" stroke-width="2.25">
    <circle r="63" stroke-dasharray="5 6"/><circle class="ring" r="75" stroke-opacity=".8"/></g>`);
 }
 const size=broad?k*.97:Math.min(cw*.0067,u*.00985);
 s+=place(shipX+(inPort&&broad?-38*k:0),shipY+5*k,size,`<g transform="scale(${face} 1)"><g class="hull">${boat}</g></g>`);
 if(inPort)s+=place(shipX+3,shipY+u*.26,.91,`<path d="M-40 0h80l-6 14 6 14H-40l6-14Z" fill="#f3c362"/><text y="20" text-anchor="middle" font-weight="700" font-size="15" fill="#182f42">靠岸</text>`);
 s+='<rect width="1200" height="100%" fill="url(#paper)" pointer-events="none"/>';
 if(interactive){
    for(const [x,y,dir,label] of [[0,0,'W','等一拍'],[1,0,'R','右移'],[-1,0,'L','左移'],[0,-1,'U','上移'],[0,1,'D','下移']]){
      if(!water(boatAt.x+x,boatAt.y+y))continue;
      const [a,b]=screen(boatAt.x+x,boatAt.y+y);
      s+=`<rect class="wet" data-move="${dir}" x="${a-cw*.48}" y="${b-ch*.5}" width="${cw*.96}" height="${ch}" rx="${u*.22}"><title>${label}</title></rect>`;
    }
 }
 svg.innerHTML=s;
}
