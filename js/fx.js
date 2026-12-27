// js/fx.js  战斗特效：只管画，不碰任何胜负。
// 三条规矩：1. 不改角色、子弹、场地的任何数值；2. 不用 Math.random（联机靠它的顺序对得上两边），这里有自己的随机数；
// 3. 时间跟着 battleT 走，所以暂停、倍速、极速录制里特效的快慢都和战斗一致。
// 按机制（skill.type）取特效，自制角色用哪个模板就有哪个模板的特效。
const FX=(function(){
  const TAU=6.283185, PI=Math.PI, cos=Math.cos, sin=Math.sin, min=Math.min, max=Math.max;
  let last=-1, parts=[], strikes=[], seen=new WeakMap(), exSeen=new WeakMap(), seed=1;
  const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
  const hs=(a,b)=>{ const v=sin(a*127.1+b*311.7)*43758.5453; return v-Math.floor(v); };   // 固定的伪随机：同一道特效每一帧形状一致
  const T=()=>battleT+tailT;          // tailT：对局结束后定格那一会儿，特效接着走（engine.js）
  const rgba=(c,a)=>'rgba('+c+','+max(0,min(1,a)).toFixed(3)+')';
  const hexRgb=h=>{ const n=parseInt(String(h||'#c8c8ff').slice(1),16); return ((n>>16)&255)+','+((n>>8)&255)+','+(n&255); };
  const PMAX=260;

  // 亮色主题下白刃会融进背景，换成深一点的钢色和深色描边
  const lit=()=>curTheme==='light', steel=()=>lit()?'196,208,226':'240,247,255', edge=col=>lit()?'52,62,86':col;
  /* ---------- 基本图形 ---------- */
  const line=(c,x0,y0,x1,y1,col,w)=>{ c.strokeStyle=col; c.lineWidth=w; c.beginPath(); c.moveTo(x0,y0); c.lineTo(x1,y1); c.stroke(); };
  const ring=(c,x,y,r,col,w,a0,a1)=>{ if(r<=0) return; c.strokeStyle=col; c.lineWidth=w; c.beginPath(); c.arc(x,y,r,a0===undefined?0:a0,a1===undefined?TAU:a1); c.stroke(); };
  const disc=(c,x,y,r,col)=>{ if(r<=0) return; c.fillStyle=col; c.beginPath(); c.arc(x,y,r,0,TAU); c.fill(); };
  const poly=(c,pts,fill,stroke,w)=>{ c.beginPath(); pts.forEach((p,i)=> i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])); c.closePath(); if(fill){ c.fillStyle=fill; c.fill(); } if(stroke){ c.strokeStyle=stroke; c.lineWidth=w||1.5; c.stroke(); } };
  const at=(c,x,y,a,fn)=>{ c.save(); c.translate(x,y); c.rotate(a); fn(); c.restore(); };
  // 剑：剑尖朝 a 方向，(x,y) 是剑身中点
  function sword(c,x,y,a,len,col,al,blade){ al=al===undefined?1:al; at(c,x,y,a,()=>{ const h=len/2, w=max(1.6,len*0.075);
    poly(c,[[h,0],[h-w*2,-w],[-h*0.55,-w],[-h*0.55,w],[h-w*2,w]],rgba(blade||steel(),al),rgba(edge(col),al),1.2);
    line(c,-h*0.55,-w*2.4,-h*0.55,w*2.4,rgba(col,al),2.2); line(c,-h*0.55,0,-h,0,rgba('120,90,60',al),2.4); }); }
  function spear(c,x,y,a,len,col,al){ al=al===undefined?1:al; at(c,x,y,a,()=>{ const h=len/2; line(c,-h,0,h-8,0,rgba('150,130,110',al),2.4); poly(c,[[h+4,0],[h-8,-4],[h-5,0],[h-8,4]],rgba(steel(),al),rgba(edge(col),al),1.2); line(c,h-10,0,h-13,5,rgba(col,al),2); }); }
  /* ---------- 每个人自己的兵器：原点在兵器中点，尖端朝右，L 是全长 ---------- */
  const DK='rgba(16,20,28,.95)', q2=(c,p,col,w)=>{ c.strokeStyle=col; c.lineWidth=w; c.beginPath(); c.moveTo(p[0],p[1]); c.quadraticCurveTo(p[2],p[3],p[4],p[5]); c.stroke(); };
  const ARM={
    // 易辰：黑刀，刀身直而窄，只有刀口一线冷光，刀柄缠着铁链
    deadBlade(c,L){ const h=L/2, w=max(2,L*0.06); poly(c,[[h,-w*0.4],[h*0.8,w*1.1],[-h*0.42,w*1.1],[-h*0.42,-w]],'rgb(15,17,26)','rgb(120,136,166)',1.2); line(c,-h*0.4,w*0.95,h*0.8,w*0.95,'rgb(222,234,250)',1.5); line(c,-h*0.45,-w*1.9,-h*0.45,w*1.9,'rgb(84,96,122)',2.6); line(c,-h*0.45,0,-h,0,'rgb(24,26,36)',4); chain(c,-h*0.5,0,-h-6,7+sin(T()*4)*2,'170,182,204',.95,2); },
    // 林铭：银白长枪，枪杆笔直，只有枪尖带一点高频的颤，枪头是宽叶形，缠着紫电
    thunderSpear(c,L){ const h=L/2; line(c,-h,0,h-13,0,DK,5.4); line(c,-h,0,h-13,0,'rgb(206,213,230)',3.4); line(c,-h+2,-0.9,h-14,-0.9,'rgb(255,255,255)',1); poly(c,[[-h-6,0],[-h,-2.6],[-h+4,0],[-h,2.6]],'rgb(178,130,255)',DK,1); for(const u of [-0.5,-0.36,0.3]) line(c,h*u,0,h*u+4,0,'rgb(120,70,200)',4.2);
      c.translate(h-14,0); c.rotate(sin(T()*38)*0.022); c.translate(14-h,0);
      for(let i=0;i<4;i++) q2(c,[h-16,0,h-21,4+i*1.5,h-25-i*2,5+i*2+sin(T()*8+i)*2],'rgb(190,60,210)',1.6);
      poly(c,[[h+7,0],[h-3,-6],[h-12,-4],[h-16,0],[h-12,4],[h-3,6]],'rgb(178,130,255)',DK,1.4); line(c,h-14,0,h+4,0,'rgb(255,240,190)',1.6);
      const k=Math.floor(T()*12); bolt(c,h-24,-7,h+8,-3,'205,160,255',.95,k,1.3); bolt(c,h-22,7,h+7,4,'205,160,255',.8,k+5,1.1); },
    // 东伯雪鹰：冰晶长枪，枪杆结着霜节，枪头是六棱冰锥带两片冰刃，身后飘雪
    snowSpear(c,L){ const h=L/2; line(c,-h,0,h-12,0,'rgb(40,74,116)',5); line(c,-h,0,h-12,0,'rgb(150,200,240)',2.6); for(let i=0;i<4;i++){ const x=-h*0.75+i*h*0.42; poly(c,[[x-3,0],[x,-4],[x+3,0],[x,4]],'rgb(236,250,255)','rgb(70,120,170)',1); }
      for(const k of [-1,1]) poly(c,[[h-14,0],[h-9,k*3],[h-17,k*11],[h-20,k*4]],'rgb(196,232,255)','rgb(50,96,148)',1.2);
      poly(c,[[h+10,0],[h-2,-4.5],[h-15,-3],[h-18,0],[h-15,3],[h-2,4.5]],'rgb(228,247,255)','rgb(50,96,148)',1.3); line(c,h-15,0,h+8,0,'rgb(110,175,230)',1.2); line(c,h-2,-4.5,h-6,0,'rgb(110,175,230)',1);
      for(let i=0;i<3;i++){ const u=(T()*0.6+i/3)%1; snow(c,h-6-u*26,(i-1)*7+u*6,3,'190,226,255',1-u,T()*2+i); } },
    // 韩立：青竹重剑，剑身一节一节，竹叶做剑格，跳着金色的辟邪神雷
    bamboo(c,L){ const h=L/2, w=max(3.4,L*0.085); poly(c,[[h,0],[h-w*1.6,-w],[-h*0.52,-w],[-h*0.52,w],[h-w*1.6,w]],'rgb(104,190,92)','rgb(24,74,34)',1.5); line(c,-h*0.5,-w*0.35,h-w*1.7,-w*0.35,'rgba(214,250,180,.85)',1.5);
      for(let i=0;i<4;i++){ const x=-h*0.3+i*(h*1.06)/4; line(c,x,-w-0.8,x,w+0.8,'rgb(30,92,42)',2); line(c,x+1.8,-w*0.8,x+1.8,w*0.8,'rgba(210,245,170,.8)',1); }
      for(const k of [-1,1]){ c.fillStyle='rgb(58,150,66)'; c.beginPath(); c.moveTo(-h*0.52,0); c.quadraticCurveTo(-h*0.42,k*w*2.6,-h*0.7,k*w*3.2); c.quadraticCurveTo(-h*0.68,k*w*1.4,-h*0.52,0); c.fill(); } line(c,-h*0.55,0,-h,0,'rgb(126,98,48)',3.2); line(c,-h*0.78,-2,-h*0.78,2,'rgb(60,44,20)',1.4);
      const k=Math.floor(T()*10); bolt(c,-h*0.2,-w*1.4,h*0.8,-w*1.2,'255,214,70',k%3?.95:.2,k,1.2); },
    // 周元：天元笔。斑驳的青铜黑笔，笔身九道源纹依次亮起，雪白的笔毛鼓肚收尖，笔锋是软的，蘸着金墨
    tianyuan(c,L){ const h=L/2, w=max(2.6,L*0.066), x0=h*0.18, b=sin(T()*3.2)*w*0.9, tx=h*1.16, ty=w*1.3+b;
      line(c,-h-w*1.6,0,-h,0,DK,2); ring(c,-h-w*2,0,w*0.75,'rgb(196,150,70)',1.6);                                                       // 笔尾的挂环
      poly(c,[[-h,-w*0.8],[x0-w*1.4,-w],[x0-w*1.4,w],[-h,w*0.8]],'rgb(34,35,41)','rgb(140,128,102)',1.2);
      for(let i=0;i<5;i++){ c.fillStyle='rgba(90,130,112,.42)'; c.beginPath(); c.ellipse(-h*0.92+i*h*0.23,(hs(i,3)-0.5)*w,w*0.6,w*0.3,0.4,0,TAU); c.fill(); }      // 铜锈
      for(let i=0;i<9;i++){ const x=-h*0.94+i*h*0.108, g=0.16+0.84*Math.pow(max(0,sin(T()*2.4-i*0.6)),3); line(c,x,-w*0.8,x+w*0.35,w*0.8,rgba('255,212,120',g),1.3); }
      poly(c,[[x0-w*1.5,-w*1.25],[x0,-w*1.6],[x0,w*1.6],[x0-w*1.5,w*1.25]],'rgb(206,160,76)',DK,1);                                      // 笔斗
      const hair=()=>{ c.beginPath(); c.moveTo(x0,-w*1.4); c.bezierCurveTo(x0+h*0.22,-w*2.9,x0+h*0.6,-w*1.5+b*0.4,tx,ty); c.bezierCurveTo(x0+h*0.55,w*2.1+b*0.4,x0+h*0.2,w*2.7,x0,w*1.4); c.closePath(); };
      hair(); c.fillStyle='rgb(250,250,246)'; c.fill(); c.save(); hair(); c.clip(); const G=c.createLinearGradient(x0+h*0.5,0,tx,ty); G.addColorStop(0,'rgba(255,190,80,0)'); G.addColorStop(0.55,'rgba(236,150,50,.9)'); G.addColorStop(1,'rgb(120,60,20)'); c.fillStyle=G; c.fillRect(x0,-w*4,h*1.2,w*8);
      for(const k of [-0.9,-0.3,0.35,0.95]) q2(c,[x0,k*w*1.2,x0+h*0.42,k*w*2.1,tx,ty],'rgba(110,116,134,.55)',0.9); c.restore(); hair(); c.strokeStyle='rgb(70,72,84)'; c.lineWidth=1.2; c.stroke(); },
    // 陈平安：细长的素剑，剑柄缠布
    plainSword(c,L){ const h=L/2, w=max(1.5,L*0.045); poly(c,[[h,0],[h-w*4,-w],[-h*0.5,-w*1.15],[-h*0.5,w*1.15],[h-w*4,w]],'rgb(246,238,214)','rgb(112,84,36)',1.2); line(c,-h*0.46,0,h-w*4,0,'rgba(150,118,60,.8)',1);
      poly(c,[[-h*0.5,-w*2.6],[-h*0.44,-w*1.8],[-h*0.44,w*1.8],[-h*0.5,w*2.6],[-h*0.55,w*1.5],[-h*0.55,-w*1.5]],'rgb(126,92,50)',DK,1); line(c,-h*0.54,0,-h,0,'rgb(222,214,196)',3.4); for(let i=0;i<4;i++) line(c,-h*0.6-i*h*0.1,-1.8,-h*0.64-i*h*0.1,1.8,'rgb(120,104,80)',1); q2(c,[-h,0,-h-6,3,-h-9,9+sin(T()*5)*3],'rgb(222,214,196)',2); },
    // 陈长生：短而宽的金剑，叶形剑身，圆剑格，红穗
    goldSword(c,L){ const h=L/2, w=max(2.6,L*0.09); c.beginPath(); c.moveTo(h,0); c.quadraticCurveTo(h*0.45,-w*1.7,-h*0.1,-w*0.8); c.lineTo(-h*0.5,-w*0.95); c.lineTo(-h*0.5,w*0.95); c.lineTo(-h*0.1,w*0.8); c.quadraticCurveTo(h*0.45,w*1.7,h,0); c.closePath(); c.fillStyle='rgb(255,214,92)'; c.fill(); c.strokeStyle='rgb(140,86,10)'; c.lineWidth=1.3; c.stroke();
      line(c,-h*0.45,0,h*0.72,0,'rgb(255,248,214)',1.6); disc(c,-h*0.54,0,w*1.35,'rgb(205,140,20)'); disc(c,-h*0.54,0,w*0.6,'rgb(255,240,190)'); line(c,-h*0.62,0,-h*0.94,0,'rgb(110,60,24)',3); disc(c,-h*0.96,0,2,'rgb(205,140,20)'); },
    // 纪宁：没有剑柄的水晶飞剑，两头尖，剑身半透明，尾上一弯月牙
    crystalSword(c,L){ const h=L/2, w=max(2,L*0.095); poly(c,[[h,0],[h*0.35,-w],[-h*0.75,-w*0.45],[-h,0],[-h*0.75,w*0.45],[h*0.35,w]],'rgba(120,214,255,.82)','rgb(20,92,150)',1.2); poly(c,[[h,0],[h*0.35,-w],[-h*0.6,0]],'rgba(235,252,255,.9)'); c.strokeStyle='rgb(48,140,205)'; c.lineWidth=2; c.beginPath(); c.arc(-h*0.42,0,w*2,2.0,TAU-2.0); c.stroke(); },
    // 许七安：太平刀，像长剑一样直的黑金长刀
    taiping(c,L){ const h=L/2, w=max(2,L*0.062); c.beginPath(); c.moveTo(h,-w*0.9); c.quadraticCurveTo(h*0.75,w*0.9,h*0.4,w); c.lineTo(-h*0.48,w*0.9); c.lineTo(-h*0.48,-w*0.9); c.closePath(); c.fillStyle='rgb(34,32,40)'; c.fill(); c.strokeStyle='rgb(226,178,70)'; c.lineWidth=1.2; c.stroke();
      c.strokeStyle='rgb(255,216,110)'; c.lineWidth=2; c.beginPath(); c.moveTo(-h*0.46,w*0.75); c.lineTo(h*0.4,w*0.85); c.quadraticCurveTo(h*0.72,w*0.75,h*0.96,-w*0.6); c.stroke();
      poly(c,[[-h*0.48,-w*2],[-h*0.43,-w*2],[-h*0.43,w*2],[-h*0.48,w*2]],'rgb(226,178,70)',DK,1); line(c,-h*0.5,0,-h*0.94,0,'rgb(30,26,30)',4); for(let i=0;i<4;i++) line(c,-h*0.56-i*h*0.1,-1.9,-h*0.6-i*h*0.1,1.9,'rgb(226,178,70)',1.2); disc(c,-h*0.96,0,2.3,'rgb(226,178,70)'); },
    // 宋书航：宽背大环刀，刀背挂环，刀身有裂纹透着光
    ringSaber(c,L){ const h=L/2, w=max(3.6,L*0.12); c.beginPath(); c.moveTo(h,-w*1.5); c.quadraticCurveTo(h*0.92,w*0.9,h*0.3,w*1.15); c.lineTo(-h*0.45,w*0.6); c.lineTo(-h*0.45,-w*0.7); c.lineTo(h*0.6,-w*0.95); c.closePath(); c.fillStyle='rgb(150,172,200)'; c.fill(); c.strokeStyle='rgb(34,48,72)'; c.lineWidth=1.4; c.stroke();
      c.strokeStyle='rgb(238,246,255)'; c.lineWidth=2; c.beginPath(); c.moveTo(-h*0.4,w*0.45); c.lineTo(h*0.3,w*0.95); c.quadraticCurveTo(h*0.84,w*0.75,h*0.95,-w*1.1); c.stroke();
      line(c,h*0.42,-w*0.5,h*0.26,0,'rgb(255,150,70)',1.5); line(c,h*0.26,0,h*0.36,w*0.5,'rgb(255,150,70)',1.5); for(let i=0;i<3;i++) ring(c,-h*0.16+i*h*0.26,-w*1.25,2.6,'rgb(222,170,70)',1.5);
      line(c,-h*0.45,-w*1.1,-h*0.45,w*1.1,'rgb(176,120,50)',3); line(c,-h*0.48,0,-h*0.9,0,'rgb(170,50,45)',3.6); ring(c,-h*0.97,0,3,'rgb(222,170,70)',1.6); } };
  function arm(c,k,x,y,a,L,al,sg){ at(c,x,y,a,()=>{ if(al!==undefined && al<1) c.globalAlpha*=max(0,al); if(sg===undefined ? (k==='taiping'||k==='ringSaber') && cos(a)<0 : sg<0) c.scale(1,-1); ARM[k](c,L); }); }

  // 月牙刀光
  function crescent(c,x,y,a,r,spread,thick,col,al){ if(r<=0||al<=0) return; at(c,x,y,a,()=>{
    c.beginPath(); c.arc(0,0,r,-spread/2,spread/2); c.arc(-thick,0,max(1,r-thick*0.35),spread/2*0.96,-spread/2*0.96,true); c.closePath(); c.fillStyle=rgba(col,al*0.75); c.fill();
    c.strokeStyle=rgba('255,255,255',al); c.lineWidth=1.8; c.beginPath(); c.arc(0,0,r,-spread/2*0.92,spread/2*0.92); c.stroke(); }); }
  // 闪电折线
  function bolt(c,x0,y0,x1,y1,col,al,sd,w){ const dx=x1-x0, dy=y1-y0, d=Math.hypot(dx,dy)||1, n=max(3,Math.round(d/22)), nx=-dy/d, ny=dx/d, fr=Math.floor(T()*30), P=[];
    for(let i=0;i<=n;i++){ const u=i/n, j=(i===0||i===n)?0:(hs(sd+fr,i)-0.5)*min(26,d*0.2); P.push([x0+dx*u+nx*j,y0+dy*u+ny*j]); }
    const go=(cc,ww)=>{ c.strokeStyle=cc; c.lineWidth=ww; c.lineJoin='round'; c.beginPath(); P.forEach((p,i)=> i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])); c.stroke(); };
    go(rgba(col,al*0.35),w*3); go(rgba(col,al),w*1.4); go(rgba('255,255,255',al),w*0.55);
    for(let i=1;i<n;i+=2){ const p=P[i], g=hs(sd+fr,i+50)*TAU; line(c,p[0],p[1],p[0]+cos(g)*11,p[1]+sin(g)*11,rgba(col,al*0.8),1.3); } }
  // 光束：外晕、主体、白芯三层
  function beam(c,x0,y0,x1,y1,col,al,w){ c.lineCap='round'; line(c,x0,y0,x1,y1,rgba(col,al*0.22),w*3); line(c,x0,y0,x1,y1,rgba(col,al*0.8),w*1.25); line(c,x0,y0,x1,y1,rgba('255,255,255',al*0.95),max(1,w*0.42)); c.lineCap='butt'; }
  // 铁链：一环横一环竖
  function chain(c,x0,y0,x1,y1,col,al,sag){ const dx=x1-x0, dy=y1-y0, d=Math.hypot(dx,dy)||1, n=max(2,Math.round(d/9)), a=Math.atan2(dy,dx);
    for(let i=0;i<n;i++){ const u=(i+0.5)/n, s=(sag||0)*sin(u*PI); at(c,x0+dx*u-dy/d*s,y0+dy*u+dx/d*s,a,()=>{ c.strokeStyle=rgba(col,al); c.lineWidth=2; c.beginPath(); if(i%2) { c.moveTo(-5,0); c.lineTo(5,0); } else c.ellipse(0,0,5.5,3.2,0,0,TAU); c.stroke(); }); } }
  // 火苗：底在 (x,y)，朝 a 方向窜
  function flame(c,x,y,a,h,w,col,al){ at(c,x,y,a,()=>{ const f=(cc,k)=>{ c.fillStyle=cc; c.beginPath(); c.moveTo(0,-w*k); c.quadraticCurveTo(h*0.45*k,-w*k,h*k,0); c.quadraticCurveTo(h*0.45*k,w*k,0,w*k); c.closePath(); c.fill(); }; f(rgba(col,al*0.7),1); f(rgba('255,245,205',al*0.7),0.5); }); }
  function star(c,x,y,r,col,al,rot,n){ n=n||4; const P=[]; for(let i=0;i<n*2;i++){ const a=(rot||0)+i*PI/n, q=i%2?r*0.32:r; P.push([x+cos(a)*q,y+sin(a)*q]); } poly(c,P,rgba(col,al)); }
  // 法阵
  function rune(c,x,y,r,col,al,rot,k){ ring(c,x,y,r,rgba(col,al),2); ring(c,x,y,r*0.72,rgba(col,al*0.7),1.2); k=k||6; const P=[]; for(let i=0;i<k;i++){ const a=rot+i*TAU/k; P.push([x+cos(a)*r*0.72,y+sin(a)*r*0.72]); }
    c.strokeStyle=rgba(col,al*0.85); c.lineWidth=1.3; c.beginPath(); const st=k>4?2:1; for(let i=0;i<k;i++){ c.moveTo(P[i][0],P[i][1]); c.lineTo(P[(i+st)%k][0],P[(i+st)%k][1]); } c.stroke();
    for(let i=0;i<k*2;i++){ const a=-rot*0.7+i*PI/k; line(c,x+cos(a)*r*0.88,y+sin(a)*r*0.88,x+cos(a)*r,y+sin(a)*r,rgba(col,al*0.8),1.3); } }
  function tentacle(c,x0,y0,x1,y1,col,al,sd,w){ const dx=x1-x0, dy=y1-y0, d=Math.hypot(dx,dy)||1, n=14; c.lineCap='round';
    let px=x0, py=y0; for(let i=1;i<=n;i++){ const u=i/n, j=sin(u*7+T()*14+sd)*min(12,d*0.12)*sin(u*PI); const x=x0+dx*u-dy/d*j, y=y0+dy*u+dx/d*j; line(c,px,py,x,y,rgba(col,al),max(1.2,w*(1-u*0.75))); px=x; py=y; } c.lineCap='butt'; }
  function snow(c,x,y,r,col,al,rot){ c.strokeStyle=rgba(col,al); c.lineWidth=1.3; c.beginPath(); for(let i=0;i<3;i++){ const a=rot+i*PI/3; c.moveTo(x-cos(a)*r,y-sin(a)*r); c.lineTo(x+cos(a)*r,y+sin(a)*r); } c.stroke(); }
  function slip(c,x,y,a,w,h,al,col){ at(c,x,y,a,()=>{ c.fillStyle=rgba('250,240,205',al); c.fillRect(-w/2,-h/2,w,h); c.strokeStyle=rgba(col||'200,60,40',al); c.lineWidth=1; c.beginPath(); c.moveTo(0,-h*0.34); c.lineTo(0,h*0.34); c.moveTo(-w*0.25,-h*0.12); c.lineTo(w*0.25,-h*0.12); c.moveTo(-w*0.25,h*0.14); c.lineTo(w*0.25,h*0.14); c.stroke(); }); }
  /* 地火水风（林雷）。orb：一小团元素；element：一道从 1 打到 2 的元素冲击，前三分之一时间冲过去，之后在落点散开 */
  const ELC=['196,142,84','255,104,46','70,160,255','150,240,205'];
  function orb(c,k,x,y,r,al){ const col=ELC[k], t=T();
    if(k===0){ at(c,x,y,t*1.5,()=>poly(c,[[r,0],[r*0.35,r*0.85],[-r*0.7,r*0.6],[-r,-r*0.2],[-r*0.2,-r*0.95],[r*0.7,-r*0.6]],rgba(col,al),rgba('92,62,34',al),1.2)); }
    else if(k===1){ flame(c,x,y+r*0.7,-PI/2+sin(t*9)*0.2,r*2.5,r*0.85,col,al); }
    else if(k===2){ disc(c,x,y,r*0.95,rgba(col,al*0.85)); disc(c,x-r*0.3,y-r*0.3,r*0.32,rgba('255,255,255',al*0.9)); ring(c,x,y,r*(1.15+0.15*sin(t*8)),rgba(col,al*0.5),1.2); }
    else for(let i=0;i<3;i++) ring(c,x,y,r*(0.45+i*0.33),rgba(col,al*(1-i*0.22)),1.7,t*9+i*1.9,t*9+i*1.9+3.6); }
  function element(c,b){ const p=1-b.t/b.d, q=min(1,p*3), al=p<0.4?1:1-(p-0.4)/0.6, k=b.el, col=ELC[k], dx=b.x2-b.x1, dy=b.y2-b.y1, d=Math.hypot(dx,dy)||1, a=Math.atan2(dy,dx), nx=-dy/d, ny=dx/d, sd=(b.x2+b.y2)|0, hx=b.x1+dx*q, hy=b.y1+dy*q, n=max(3,Math.round(d/15));
    if(k===0){                                             // 地：一排石刺顺着地面顶过去
      for(let i=0;i<=n;i++){ const u=i/n; if(u>q) break; const s=(i%2?1:-1), h=15+hs(sd,i)*14, w=5.5+hs(sd,i+9)*3, x=b.x1+dx*u+nx*s*4, y=b.y1+dy*u+ny*s*4, g=a+s*(0.9+hs(sd,i+20)*0.5); at(c,x,y,g,()=>poly(c,[[h,0],[-2,-w],[-2,w]],rgba(col,al),rgba('92,62,34',al),1.2)); } }
    else if(k===1){                                        // 火：一条火龙卷过去
      c.lineCap='round'; line(c,b.x1,b.y1,hx,hy,rgba(col,al*0.28),13); line(c,b.x1,b.y1,hx,hy,rgba('255,190,90',al*0.75),4.5); c.lineCap='butt';
      for(let i=0;i<=n;i++){ const u=i/n; if(u>q) break; const s=(i%2?1:-1); flame(c,b.x1+dx*u,b.y1+dy*u,a+s*(0.7+0.3*sin(T()*20+i)),15+hs(sd,i)*10,4.5,col,al); } }
    else if(k===2){                                        // 水：两股水流绞在一起
      for(const s of [1,-1]){ c.strokeStyle=rgba(s>0?col:'165,220,255',al); c.lineWidth=s>0?5:2.6; c.lineCap='round'; c.beginPath(); for(let i=0;i<=n*2;i++){ const u=i/(n*2)*q, w=sin(u*d*0.075-T()*18)*8*s*sin(min(1,u*1.0)*PI*0.94+0.1); const x=b.x1+dx*u+nx*w, y=b.y1+dy*u+ny*w; i?c.lineTo(x,y):c.moveTo(x,y); } c.stroke(); c.lineCap='butt'; } }
    else for(let i=0;i<3;i++){                             // 风：三道风刃一前一后切过去
      const u=max(0,min(1,q-i*0.13)); crescent(c,b.x1+dx*u,b.y1+dy*u,a,17-i*2.5,2.1,8,col,al*(1-i*0.24)); line(c,b.x1+nx*(i-1)*6,b.y1+ny*(i-1)*6,hx+nx*(i-1)*6,hy+ny*(i-1)*6,rgba(col,al*0.4),1.2); }
    if(q>=1){ const u=(p-0.333)/0.667, r=30+24*u;            // 落点散开（从球边开始，不被球挡住）
      ring(c,b.x2,b.y2,r,rgba(col,(1-u)*0.9),4*(1-u)+0.6); for(let i=0;i<5;i++){ const g=hs(sd,i+40)*TAU; orb(c,k,b.x2+cos(g)*r,b.y2+sin(g)*r,7*(1-u)+1,1-u); }
      if(b.all){ ring(c,b.x2,b.y2,34+46*u,rgba('176,120,255',1-u),6*(1-u)+1); for(let i=0;i<4;i++){ const g=i*PI/2+u*2; orb(c,i,b.x2+cos(g)*(34+40*u),b.y2+sin(g)*(34+40*u),11*(1-u)+1,1-u); } } } }      // 四系齐了：鸿蒙紫气
  function lotus(c,x,y,r,rot,al){ for(let k=0;k<2;k++) for(let i=0;i<8;i++) flame(c,x,y,rot*(k?-1:1)+i*TAU/8+k*0.39,r*(k?0.75:1.15),r*0.26,k?'255,205,90':'255,90,45',al); disc(c,x,y,r*0.28,rgba('255,250,215',al)); }

  /* ---------- 粒子 ---------- */
  function puff(x,y,vx,vy,life,size,col,kind){ if(parts.length>=PMAX) parts.shift(); parts.push({x,y,vx,vy,t:0,life,size,col,kind:kind||0}); }
  function burst(x,y,n,sp,col,size,life,kind){ for(let i=0;i<n;i++){ const a=rnd()*TAU, v=sp*(0.35+rnd()*0.65); puff(x,y,cos(a)*v,sin(a)*v,(life||0.4)*(0.6+rnd()*0.5),size||2.4,col,kind); } }
  function drawPart(c,p){ const u=p.t/p.life, al=1-u;
    if(p.kind===1){ const m=Math.hypot(p.vx,p.vy)||1; line(c,p.x,p.y,p.x-p.vx/m*p.size*3*al,p.y-p.vy/m*p.size*3*al,rgba(p.col,al),max(1,p.size*0.6)); }     // 火星：带拖尾
    else if(p.kind===2) disc(c,p.x,p.y,p.size*(1+u*1.6),rgba(p.col,al*0.28));                                                               // 烟
    else if(p.kind===3){ c.fillStyle=rgba(p.col,al); c.fillRect(p.x-p.size*0.3,p.y-p.size,p.size*0.6,p.size*2); c.fillRect(p.x-p.size,p.y-p.size*0.3,p.size*2,p.size*0.6); }   // 加号
    else if(p.kind===4) at(c,p.x,p.y,p.t*9+p.life*30,()=>{ c.fillStyle=rgba(p.col,al); c.fillRect(-p.size,-p.size*0.6,p.size*2,p.size*1.2); });    // 碎片
    else if(p.kind===5) ring(c,p.x,p.y,p.size*(0.6+u*0.7),rgba(p.col,al),1.3);                                                                // 泡
    else disc(c,p.x,p.y,p.size*(1-u*0.6),rgba(p.col,al)); }

  /* ---------- 出手特效：k 是样式，p 从 0 走到 1 ---------- */
  const WPN={ thunderSpear:1, snowSpear:1, taiping:1, ringSaber:1, axe:1 };
  const DUR={ thunderSpear:0.34, snowSpear:0.34, taiping:0.44, ringSaber:0.44, axe:0.44, muzzle:0.12, nuke:0.55, rift:0.42, rune:0.42, drain:0.4, chain:0.3, sky:0.45, dash:0.35, bigslash:0.38 };
  const ease=p=>1-(1-p)*(1-p);
  const LIVE={ ghostEye:1, timeFlow:1, deadCut:1, guillotine:1, clash:1, brokenChain:1, innerForce:1, addPoint:1, beadShot:1, bellToll:1, goldPalm:1, lotusSeal:1, demonBlade:1, mirrorRay:1, originStar:1, trigram:1, candleLit:1, blackSun:1, phoenixDive:1, dragonClaw:1, jarDevour:1, moonBlade:1, cellSwarm:1, starFall:1, chipLock:1 };        // 这些特效跟着两个人走，时长都是半秒左右
  const follow=s=>{ if(s.e){ s.x0=s.f.x; s.y0=s.f.y; s.x1=s.e.x; s.y1=s.e.y; s.a=Math.atan2(s.y1-s.y0,s.x1-s.x0); } };        // 特效跟着两个人走
  const STRIKE={
    muzzle(c,s,p,al){ for(let i=-1;i<=1;i++) flame(c,s.x0,s.y0,s.a+i*0.55,(i?9:16)*(1-p),3.5*(1-p),'255,190,90',al); },
    slash(c,s,p,al){ const q=ease(p); crescent(c,s.x1-cos(s.a)*20,s.y1-sin(s.a)*20,s.a+(s.flip?-1:1)*(0.55-q*1.1),30+q*6,2.1,13*(1-p*0.6),s.col,al); line(c,s.x1-cos(s.a+1.2)*26*q,s.y1-sin(s.a+1.2)*26*q,s.x1+cos(s.a+1.2)*26*q,s.y1+sin(s.a+1.2)*26*q,rgba('255,255,255',al*0.8),1.6); },
    bigslash(c,s,p,al){ const q=ease(p), m=0.25+q*0.75, x=s.x0+(s.x1-s.x0)*m, y=s.y0+(s.y1-s.y0)*m; beam(c,s.x0,s.y0,x,y,s.col,al*0.45,7); crescent(c,x-cos(s.a)*34,y-sin(s.a)*34,s.a,48,2.3,24*(1-p*0.4),s.col,al); crescent(c,x-cos(s.a)*50,y-sin(s.a)*50,s.a,42,1.8,14,s.col,al*0.5); },
    knife(c,s,p,al){ const q=ease(min(1,p*1.8)); for(const g of [0.75,-0.75]){ const L=24*q; line(c,s.x1-cos(s.a+g)*L,s.y1-sin(s.a+g)*L,s.x1+cos(s.a+g)*L,s.y1+sin(s.a+g)*L,rgba(s.col,al*0.45),6); line(c,s.x1-cos(s.a+g)*L,s.y1-sin(s.a+g)*L,s.x1+cos(s.a+g)*L,s.y1+sin(s.a+g)*L,rgba('255,255,255',al),2); } },
    deathline(c,s,p,al){ const q=ease(min(1,p*2)), a=s.a+0.9; line(c,s.x0,s.y0,s.x1,s.y1,rgba(s.col,al*0.35),1.5); for(let i=0;i<3;i++){ const g=a+(i-1)*0.5, L=(34-i*5)*q; line(c,s.x1-cos(g)*L,s.y1-sin(g)*L,s.x1+cos(g)*L,s.y1+sin(g)*L,rgba(s.col,al),2.6-i*0.6); } },
    claw(c,s,p,al){ const q=ease(min(1,p*1.6)); for(let i=-1;i<=1;i++){ const nx=-sin(s.a)*i*9, ny=cos(s.a)*i*9, x=s.x1+nx, y=s.y1+ny, L=25-Math.abs(i)*5, ex=x-cos(s.a+0.6)*L+cos(s.a+0.6)*L*2*q, ey=y-sin(s.a+0.6)*L+sin(s.a+0.6)*L*2*q;
      c.lineCap='round'; line(c,x-cos(s.a+0.6)*L,y-sin(s.a+0.6)*L,ex,ey,rgba(s.col,al*0.8),6*(1-p)+1); line(c,x-cos(s.a+0.6)*L,y-sin(s.a+0.6)*L,ex,ey,rgba('255,255,255',al*0.8),1.6); c.lineCap='butt'; } },
    // 杨戬：鬼眼。额头那只射出血光，敌人身上睁开一只大鬼眼，竖瞳猛地一缩，血纹从眼眶裂开，再合上
    ghostEye(c,s,p,al){ follow(s); const op=p<0.22?ease(p/0.22):p<0.72?1:max(0,1-(p-0.72)/0.28), g=1-min(1,p/0.4), nx=-sin(s.a), ny=cos(s.a), R=27, H=17*op, x=s.x1, y=s.y1, ey=s.y0-13;
      if(g>0){ poly(c,[[s.x0,ey],[x+nx*13,y+ny*13],[x-nx*13,y-ny*13]],rgba('200,16,26',g*0.34)); line(c,s.x0,ey,x,y,rgba('255,70,60',g*0.9),2.2); }
      if(p>0.3){ const q=ease(min(1,(p-0.3)/0.3)), f=1-max(0,(p-0.6)/0.4); for(let i=0;i<9;i++){ const h=i*TAU/9+(hs(s.sd,i)-0.5)*0.5, L=(15+hs(s.sd,i+20)*17)*q, r0=1/Math.hypot(cos(h)/R,sin(h)/17), m=h+(hs(s.sd,i+40)-0.5)*0.9; const ax=x+cos(h)*r0, ay=y+sin(h)*r0, bx=ax+cos(h)*L*0.5, by=ay+sin(h)*L*0.5; line(c,ax,ay,bx,by,rgba('190,14,24',f),2.6); line(c,bx,by,bx+cos(m)*L*0.5,by+sin(m)*L*0.5,rgba('190,14,24',f*0.85),1.5); } }
      const lid=()=>{ c.beginPath(); c.moveTo(x-R,y); c.quadraticCurveTo(x,y-H*2,x+R,y); c.quadraticCurveTo(x,y+H*2,x-R,y); c.closePath(); };
      disc(c,x,y,R+8,rgba('90,0,8',op*0.22)); lid(); c.fillStyle=rgba('22,2,5',0.94*min(1,op*2)); c.fill();
      c.save(); lid(); c.clip(); disc(c,x,y,14,rgba('150,10,18',1)); disc(c,x,y,11.5,rgba('232,34,38',1)); for(let i=0;i<12;i++){ const h=i*TAU/12; line(c,x+cos(h)*5,y+sin(h)*5,x+cos(h)*11,y+sin(h)*11,rgba('110,4,12',.8),1.1); }
      const w=p<0.3?5.5:1.9+0.5*sin(p*40); c.fillStyle='rgb(10,1,3)'; c.beginPath(); c.ellipse(x,y,w,12,0,0,TAU); c.fill(); disc(c,x-4.5,y-4.5,1.9,'rgba(255,220,215,.9)'); c.restore();
      lid(); c.strokeStyle=rgba('236,40,44',min(1,op*2)); c.lineWidth=2.2; c.stroke(); },
    // 易辰：黑刀。横着一道极细的刀口掠过脖子，刀口上往下淌黑水
    deadCut(c,s,p,al){ follow(s); const q=ease(min(1,p/0.22)), f=p<0.45?1:1-(p-0.45)/0.55, k=s.flip?-1:1, g=k*0.16, L=44, x0=s.x1-k*L, y=s.y1-5; if(p<0.3) for(let i=0;i<3;i++) line(c,s.x0,s.y0+(i-1)*5,s.x0+(s.x1-s.x0)*q,s.y0+(s.y1-s.y0)*q+(i-1)*5,rgba('24,28,40',0.5*(1-p/0.3)),3);
      at(c,s.x1,y,g,()=>{ const e=-k*L+k*2*L*q; poly(c,[[-k*L,0],[(-k*L+e)/2,-5.5*f],[e,0],[(-k*L+e)/2,4*f]],rgba('10,12,20',f),rgba('206,222,244',f),1.7); line(c,-k*L,-0.6,e,-0.6,rgba('240,247,255',f*0.9),1); });
      if(p>0.2) for(let i=0;i<7;i++){ const u=(i+0.5)/7*2-1, v=(p-0.2)/0.8, d=(8+hs(s.sd,i)*26)*ease(v); line(c,s.x1+u*30,y+u*30*g,s.x1+u*30,y+u*30*g+d,rgba(lit()?'16,20,32':'58,70,98',f),2.4); disc(c,s.x1+u*30,y+u*30*g+d,2.5,rgba(lit()?'16,20,32':'58,70,98',f)); } },
    // 易辰·斩首：断头台在敌人身上立起来，黑色的铡刀落下
    guillotine(c,s,p,al){ follow(s); const up=ease(min(1,p/0.2)), dn=p<0.3?0:min(1,Math.pow((p-0.3)/0.16,2)), f=p<0.7?1:1-(p-0.7)/0.3, x=s.x1, y=s.y1, W2=27, top=y-62*up, bot=y+27, st=lit()?'52,60,80':'150,166,194';
      disc(c,x,y,38*up,rgba('6,8,16',0.4*f)); for(const k of [-1,1]){ line(c,x+k*W2,bot,x+k*W2,top,rgba('12,14,22',f),7); line(c,x+k*W2,bot,x+k*W2,top,rgba(st,f),2); } line(c,x-W2-6,top,x+W2+6,top,rgba('12,14,22',f),7); line(c,x-W2-6,top,x+W2+6,top,rgba(st,f),2);
      const by=top+30*up+(y+2-top-30)*dn; poly(c,[[x-W2+4,by-24],[x+W2-4,by-24],[x+W2-4,by-9],[x-W2+4,by+3]],rgba('16,18,28',f),rgba('206,222,244',f),1.8); line(c,x-W2+5,by+2,x+W2-5,by-9.5,rgba('244,250,255',f),2.2);
      if(dn>=1){ const v=(p-0.46)/0.54, w=ease(min(1,v*2.4)); line(c,x-60*w,y,x+60*w,y,rgba('240,247,255',1-v),3*(1-v)+0.6); for(let i=0;i<10;i++){ const g=PI*(1.08+0.84*i/9), d=10+ease(v)*(24+hs(s.sd,i)*20); disc(c,x+cos(g)*d*1.3,y+sin(g)*d*0.7+v*v*26,3.6*(1-v)+0.6,rgba(lit()?'16,20,32':'70,84,116',1-v)); } } },
    // 李越：时空乱流。几股拧在一起的时间流卷着钟面上的数字冲过去，在敌人身上搅成倒着转的漩涡，碎片先炸开，再倒流回原处
    timeFlow(c,s,p,al){ follow(s); const D=Math.hypot(s.x1-s.x0,s.y1-s.y0)||1, q=ease(min(1,p/0.3)), tail=max(0,(p-0.35)/0.4), nx=-sin(s.a), ny=cos(s.a), NUM=['XII','III','VI','IX','I','V'];
      const pt=(u,k)=>{ const j=(sin(u*D*0.055-p*22+k*2.1)*9+sin(u*D*0.021+p*9+k*4+s.sd)*6)*sin(min(1,u*1.15)*PI)+k*1.5; return [s.x0+(s.x1-s.x0)*u+nx*j,s.y0+(s.y1-s.y0)*u+ny*j]; };
      if(tail<q){ const n=max(6,Math.round(D/9)); for(let k=-1;k<=1;k++) for(const [w,col,v] of [[k?6:9,s.col,0.28],[k?1.6:2.4,k?s.col:'235,255,255',0.95]]){ c.strokeStyle=rgba(col,v*(1-tail)); c.lineWidth=w; c.beginPath(); for(let i=0;i<=n;i++){ const [x,y]=pt(tail+(q-tail)*i/n,k); i?c.lineTo(x,y):c.moveTo(x,y); } c.stroke(); }
        c.save(); c.font='bold 12px Georgia,serif'; c.textAlign='center'; c.textBaseline='middle'; for(let i=0;i<4;i++){ const u=q*(0.3+i*0.2); if(u<tail) continue; const [x,y]=pt(u,(i%2?1:-1)*1.6); at(c,x+nx*(i%2?10:-10),y+ny*(i%2?10:-10),(hs(s.sd,i)-0.5)*2-p*7,()=>{ c.fillStyle=rgba(lit()?'0,120,150':'225,255,255',1-tail); c.fillText(NUM[(s.sd+i)%6],0,0); }); } c.restore(); }
      if(p>0.24){ const v=(p-0.24)/0.76, f=v<0.75?1:(1-v)/0.25, o=sin(v*PI), R=30*min(1,v*4);
        for(let k=0;k<3;k++){ c.strokeStyle=rgba(k?s.col:'235,255,255',f*0.9); c.lineWidth=k?2.4:1.7; c.beginPath(); for(let i=0;i<=16;i++){ const w=i/16, g=k*TAU/3-v*9+w*3.6, d=5+(R-5)*w; i?c.lineTo(s.x1+cos(g)*d,s.y1+sin(g)*d):c.moveTo(s.x1+cos(g)*d,s.y1+sin(g)*d); } c.stroke(); }
        for(let i=0;i<10;i++){ const g=i*TAU/10+(hs(s.sd,i)-0.5)*0.6-o*0.5, d=14+o*(18+hs(s.sd,i+30)*20), z=3+hs(s.sd,i+60)*3.5; at(c,s.x1+cos(g)*d,s.y1+sin(g)*d,g+o*4,()=>poly(c,[[z*1.5,0],[-z*0.5,z*0.75],[-z,-z*0.55]],rgba(i%3?s.col:'235,255,255',f*0.75),rgba(lit()?'0,110,140':'235,255,255',f),1)); } } },
    /* ---------- 每个人自己的出手（原来好几个人共用一种）。p 0 到 0.3 是出手，后面是落点 ---------- */
    // 郑吒：血族能量（红）和内力（金）从两只手涌出来，绞在一起撞进敌人身体里。没解锁是一记红炎拳，三阶起是「爆炸」，四阶是「毁灭」：连着好几拳，外面套一圈音障
    clash(c,s,p,al){ follow(s); const n=(s.f&&s.f.sk.stage)||0, D=Math.hypot(s.x1-s.x0,s.y1-s.y0)||1, q=ease(min(1,p/0.26)), nx=-sin(s.a), ny=cos(s.a), R='255,60,44', J='255,208,84', big=1+n*0.2;
      if(p<0.5) for(const k of [-1,1]){ const col=k<0?R:J, v=1-p/0.5; for(const [w,cc,a] of [[8+n*1.4,col,0.3],[3.4,col,0.95],[1.2,'255,250,235',0.9]]){ c.strokeStyle=rgba(cc,a*v); c.lineWidth=w; c.beginPath(); for(let i=0;i<=18;i++){ const u=i/18*q, j=k*cos(u*PI*2.5)*13*(1-u*0.7); const x=s.x0+(s.x1-s.x0)*u+nx*j, y=s.y0+(s.y1-s.y0)*u+ny*j; i?c.lineTo(x,y):c.moveTo(x,y); } c.stroke(); } }
      if(p>0.2){ const v=(p-0.2)/0.8, f=1-v, r=(15+26*ease(v))*big; for(let i=0;i<8+n*2;i++) flame(c,s.x1,s.y1,i*TAU/(8+n*2)+s.sd,(r+hs(s.sd,i)*12)*(0.75+0.25*f),5.5*big*f+1,i%2?R:J,f); disc(c,s.x1,s.y1,12*big*f,rgba('255,246,214',f)); ring(c,s.x1,s.y1,r,rgba(R,f),5*f+1); ring(c,s.x1,s.y1,r*0.78,rgba(J,f),3*f+0.6);
        if(n>=3) for(let i=0;i<n;i++){ const g=s.a+(hs(s.sd,i+7)-0.5)*1.6, u=min(1,max(0,v*3.4-i*0.35)); if(u<=0||u>=1) continue; const x=s.x1-cos(g)*(34*(1-u)), y=s.y1-sin(g)*(34*(1-u)); line(c,x-cos(g)*26,y-sin(g)*26,x,y,rgba(i%2?J:R,0.8),7*(1-u)+2); star(c,x,y,11,'255,250,230',0.9,g,5); }
        if(n>=4) at(c,s.x1,s.y1,s.a,()=>{ c.strokeStyle=rgba('235,245,255',f); c.lineWidth=3*f+0.8; c.beginPath(); c.ellipse(0,0,14+v*26,30+v*44,0,0,TAU); c.stroke(); }); } },
    // 楚风：挣断的枷锁抡过去，打中的一下链环崩散
    brokenChain(c,s,p,al){ follow(s); const q=ease(min(1,p/0.3)), v=max(0,(p-0.28)/0.72); if(p<0.42) for(const k of [-1,1]) chain(c,s.x0,s.y0,s.x0+(s.x1-s.x0)*q,s.y0+(s.y1-s.y0)*q,'255,205,120',1-p/0.42,k*(24*(1-q)+4)); if(v>0){ ring(c,s.x1,s.y1,12+ease(v)*26,rgba(s.col,1-v),5*(1-v)+1); for(let i=0;i<9;i++){ const g=i*TAU/9+hs(s.sd,i), d=10+ease(v)*(24+hs(s.sd,i+9)*18); at(c,s.x1+cos(g)*d,s.y1+sin(g)*d+v*v*10,g+v*9*(i%2?1:-1),()=>{ c.strokeStyle=rgba(i%3?'205,212,225':'255,205,120',1-v); c.lineWidth=2.3; c.beginPath(); c.ellipse(0,0,6,3.6,0,0.5,TAU-0.4); c.stroke(); }); } } },
    // 滕青山：暗劲。拳贴上去没有声势，一圈圈劲力往身体里面收，最后在里头闷响一下
    innerForce(c,s,p,al){ follow(s); const q=ease(min(1,p/0.25)), v=max(0,(p-0.2)/0.8); if(p<0.4){ const x=s.x0+(s.x1-s.x0)*q-cos(s.a)*15, y=s.y0+(s.y1-s.y0)*q-sin(s.a)*15; for(let i=0;i<3;i++) disc(c,x-cos(s.a)*i*9,y-sin(s.a)*i*9,8-i*2,rgba(s.col,(1-p/0.4)*(0.75-i*0.2))); }
      if(v>0){ for(let i=0;i<4;i++){ const u=v*1.7-i*0.2; if(u<=0||u>=1) continue; const r=38*(1-u)+3; for(let k=0;k<3;k++) ring(c,s.x1,s.y1,r,rgba(k?s.col:'255,248,228',0.35+u*0.6),1.4+u*2.4,k*TAU/3+u*4+i,k*TAU/3+u*4+i+1.45); } if(v>0.45) disc(c,s.x1,s.y1,5+14*sin((v-0.45)/0.55*PI),rgba('150,92,44',0.55*(1-v))); } },
    // 路胜：深蓝。一拳砸出去全是蓝色的加号和方块
    addPoint(c,s,p,al){ follow(s); const q=ease(min(1,p/0.28)), v=max(0,(p-0.24)/0.76), plus=(x,y,z,a)=>{ c.fillStyle=rgba(s.col,a); c.fillRect(x-z,y-z*0.33,z*2,z*0.66); c.fillRect(x-z*0.33,y-z,z*0.66,z*2); }; if(p<0.45) for(let i=0;i<6;i++){ const u=q-i*0.09; if(u<0) continue; const z=9-i*1.1; plus(s.x0+(s.x1-s.x0)*u,s.y0+(s.y1-s.y0)*u,z,(1-p/0.45)*(1-i*0.13)); }
      if(v>0){ const r=14+ease(v)*22, f=1-v; c.strokeStyle=rgba(s.col,f); c.lineWidth=4*f+1; c.strokeRect(s.x1-r,s.y1-r,r*2,r*2); c.strokeStyle=rgba('225,240,255',f); c.lineWidth=1.5; c.strokeRect(s.x1-r*0.7,s.y1-r*0.7,r*1.4,r*1.4); for(let i=0;i<8;i++){ const g=i*TAU/8+hs(s.sd,i), d=12+ease(v)*34; plus(s.x1+cos(g)*d,s.y1+sin(g)*d-v*12,3.5+hs(s.sd,i+5)*3,f); } } },
    // 魏合：破境珠弹出去，在敌人身上裂开，里面的光炸出来
    beadShot(c,s,p,al){ follow(s); const q=ease(min(1,p/0.3)), v=max(0,(p-0.3)/0.7), x=s.x0+(s.x1-s.x0)*q, y=s.y0+(s.y1-s.y0)*q; if(v<=0){ beam(c,x-cos(s.a)*26*q,y-sin(s.a)*26*q,x,y,s.col,0.6,4); disc(c,x,y,8.5,'rgb(206,120,44)'); disc(c,x,y,6.8,'rgb(255,206,132)'); disc(c,x-2.4,y-2.4,2,'#fff'); }
      else { const f=1-v; for(let i=0;i<7;i++){ const g=i*TAU/7+s.sd, L=(20+hs(s.sd,i)*24)*ease(v); poly(c,[[s.x1+cos(g-0.13)*5,s.y1+sin(g-0.13)*5],[s.x1+cos(g)*(L+12),s.y1+sin(g)*(L+12)],[s.x1+cos(g+0.13)*5,s.y1+sin(g+0.13)*5]],rgba('255,226,160',f)); } for(let i=0;i<6;i++){ const g=i*TAU/6+0.4, d=6+ease(v)*28; at(c,s.x1+cos(g)*d,s.y1+sin(g)*d,g+v*5,()=>poly(c,[[5,0],[-3,4],[-4,-3]],rgba('255,190,110',f),rgba('150,80,24',f),1)); } ring(c,s.x1,s.y1,10+ease(v)*24,rgba(s.col,f),3*f+0.6); } },
    // 无始大帝：一口古钟扣在敌人头上，左右一晃，钟声一圈圈荡开
    bellToll(c,s,p,al){ follow(s); const q=ease(min(1,p/0.28)), f=p<0.65?1:1-(p-0.65)/0.35, v=max(0,(p-0.25)/0.75); for(let i=0;i<3;i++){ const u=v*1.5-i*0.22; if(u>0&&u<1) ring(c,s.x1,s.y1,16+u*36,rgba(s.col,1-u),4*(1-u)+0.8); } at(c,s.x1,s.y1-30*(1-q)-4,sin(v*22)*0.2*(1-v),()=>{ const r=19; c.beginPath(); c.moveTo(-r*1.1,r*0.95); c.quadraticCurveTo(-r*0.8,r*0.35,-r*0.76,-r*0.3); c.quadraticCurveTo(-r*0.6,-r*1.05,0,-r*1.1); c.quadraticCurveTo(r*0.6,-r*1.05,r*0.76,-r*0.3); c.quadraticCurveTo(r*0.8,r*0.35,r*1.1,r*0.95); c.closePath(); c.fillStyle=rgba('196,146,52',0.62*f*q); c.fill(); c.strokeStyle=rgba('255,226,140',f*q); c.lineWidth=2.2; c.stroke(); for(const y of [-r*0.35,r*0.4]) line(c,-r*0.78,y,r*0.78,y,rgba('255,226,140',f*q),1.5); ring(c,0,-r*1.25,3.2,rgba('255,226,140',f*q),2); }); },
    // 牧尘：金身的一掌，掌印比人还大
    goldPalm(c,s,p,al){ follow(s); const q=ease(min(1,p/0.3)), f=p<0.55?1:1-(p-0.55)/0.45, on=s.f&&s.f.sk.form>0, k=(on?1.5:1.05)*(1.5-0.5*q), x=s.x0+(s.x1-s.x0)*(0.3+0.7*q), y=s.y0+(s.y1-s.y0)*(0.3+0.7*q); at(c,x,y,s.a,()=>{ c.scale(k,k); c.beginPath(); c.moveTo(-14,-8); c.lineTo(-14,8); c.quadraticCurveTo(-14,11,2,11); for(const [o,L] of [[8,15],[3,19],[-2,20],[-7,16]]){ c.lineTo(4,o+2.2); c.lineTo(L-2,o+2.2); c.quadraticCurveTo(L+1.4,o,L-2,o-2.2); c.lineTo(4,o-2.2); } c.lineTo(2,-11); c.lineTo(6,-17); c.quadraticCurveTo(3.5,-20,0,-17.5); c.lineTo(-7,-11); c.closePath(); c.fillStyle=rgba('255,205,80',0.7*f); c.fill(); c.strokeStyle=rgba('255,248,205',f); c.lineWidth=1.6; c.stroke(); ring(c,-5,0,4.6,rgba('190,120,20',f),1.4); });
      if(p>0.26){ const v=(p-0.26)/0.74; ring(c,s.x1,s.y1,18+ease(v)*30*(on?1.25:1),rgba(s.col,1-v),5*(1-v)+1); for(let i=0;i<10;i++){ const g=i*TAU/10, d=20+ease(v)*22; line(c,s.x1+cos(g)*d,s.y1+sin(g)*d,s.x1+cos(g)*(d+9),s.y1+sin(g)*(d+9),rgba('255,236,160',1-v),2); } } },
    // 孟奇·佛：金莲在敌人身上一瓣瓣开
    lotusSeal(c,s,p,al){ follow(s); const q=ease(min(1,p/0.3)), v=max(0,(p-0.2)/0.8), f=v<0.6?1:1-(v-0.6)/0.4; if(p<0.4) beam(c,s.x0,s.y0,s.x0+(s.x1-s.x0)*q,s.y0+(s.y1-s.y0)*q,s.col,(1-p/0.4)*0.7,3); if(v>0) for(let k=1;k>=0;k--) for(let i=0;i<8;i++){ const g=i*TAU/8+k*0.39+v*0.5, L=(k?31:20)*ease(min(1,v*2.2)); at(c,s.x1,s.y1,g,()=>{ c.beginPath(); c.moveTo(3,0); c.quadraticCurveTo(L*0.55,-L*0.3,L,0); c.quadraticCurveTo(L*0.55,L*0.3,3,0); c.fillStyle=rgba(k?'255,196,70':'255,238,170',0.72*f); c.fill(); c.strokeStyle=rgba('190,120,20',f*0.9); c.lineWidth=1; c.stroke(); }); } },
    // 孟奇·魔：黑红的刀光交叉劈两下，刀口上烧着魔火
    demonBlade(c,s,p,al){ follow(s); for(const [k,t0] of [[1,0],[-1,0.18]]){ const u=(p-t0)/0.6; if(u<=0||u>=1) continue; const q=ease(min(1,u*2.2)), f=u<0.5?1:1-(u-0.5)/0.5, g=s.a+k*0.85, L=36*q; at(c,s.x1,s.y1,g,()=>{ poly(c,[[-L,0],[0,-7*f],[L,0],[0,5*f]],rgba('18,4,10',f),rgba('240,40,70',f),2); line(c,-L*0.8,-1,L*0.8,-1,rgba('255,150,160',f),1.2); }); for(let i=0;i<5;i++){ const w=(i/4*2-1)*L*0.8; flame(c,s.x1+cos(g)*w,s.y1+sin(g)*w,-PI/2+(hs(s.sd,i)-0.5),(13+hs(s.sd,i+4)*8)*f,3.6,'205,24,60',f*0.85); } } },
    // 张衍：几面玉镜立起来，光在镜子之间折着弹过去
    mirrorRay(c,s,p,al){ follow(s); const nx=-sin(s.a), ny=cos(s.a), P=[[s.x0,s.y0]]; for(let i=1;i<4;i++){ const u=i/4, k=i%2?1:-1; P.push([s.x0+(s.x1-s.x0)*u+nx*k*20,s.y0+(s.y1-s.y0)*u+ny*k*20]); } P.push([s.x1,s.y1]); const q=min(1,p/0.34)*4, f=p<0.45?1:1-(p-0.45)/0.55; for(let i=0;i<4;i++){ const u=min(1,q-i); if(u<=0) break; beam(c,P[i][0],P[i][1],P[i][0]+(P[i+1][0]-P[i][0])*u,P[i][1]+(P[i+1][1]-P[i][1])*u,s.col,f,3); }
      for(let i=1;i<4;i++) at(c,P[i][0],P[i][1],s.a,()=>{ poly(c,[[-11,-2.4],[11,-2.4],[8,2.4],[-8,2.4]],rgba('200,255,236',0.85*f),rgba('50,150,116',f),1.3); }); if(p>0.32){ const v=(p-0.32)/0.68; for(let i=0;i<8;i++){ const g=i*TAU/8+s.sd, d=9+ease(v)*30; at(c,s.x1+cos(g)*d,s.y1+sin(g)*d,g+v*4,()=>poly(c,[[6,0],[-2,4.5],[-4,-3]],rgba('205,255,238',1-v),rgba('50,150,116',1-v),1)); } } },
    // 原祖：三颗本源星绕着轨道收拢，砸在一点上
    originStar(c,s,p,al){ follow(s); const C=['255,200,110','150,200,255','255,150,140'], q=ease(min(1,p/0.42)), v=max(0,(p-0.4)/0.6); if(v<=0) for(let k=0;k<3;k++){ const at0=u=>{ const g=k*TAU/3+u*5.5, r=44*(1-u)+2; return [s.x0+(s.x1-s.x0)*u+cos(g)*r,s.y0+(s.y1-s.y0)*u+sin(g)*r*0.6]; }; for(let i=7;i>=0;i--){ const u=max(0,q-i*0.035), [x,y]=at0(u); disc(c,x,y,7-i*0.7,rgba(C[k],i?0.4*(1-i/8):1)); } const [x,y]=at0(q); disc(c,x-2,y-2,2.2,'rgba(255,255,255,.9)'); }
      else { const f=1-v; for(let k=0;k<3;k++) at(c,s.x1,s.y1,0.5+k*1.05,()=>{ c.strokeStyle=rgba(C[k],f); c.lineWidth=3*f+0.8; c.beginPath(); c.ellipse(0,0,14+ease(v)*34,6+ease(v)*15,0,0,TAU); c.stroke(); }); disc(c,s.x1,s.y1,15*f,rgba('255,246,220',f)); } },
    // 天衍：三个卦象一路算过去，正好堵在敌人身上
    trigram(c,s,p,al){ follow(s); const f=p<0.6?1:1-(p-0.6)/0.4, gua=(x,y,a,z,b,al)=>at(c,x,y,a,()=>{ for(let k=0;k<3;k++){ const yy=(k-1)*z*0.62; c.strokeStyle=rgba(lit()?'60,84,128':'232,242,255',al); c.lineWidth=z*0.26; c.beginPath(); if((b>>k)&1){ c.moveTo(-z,yy); c.lineTo(z,yy); } else { c.moveTo(-z,yy); c.lineTo(-z*0.25,yy); c.moveTo(z*0.25,yy); c.lineTo(z,yy); } c.stroke(); } }); for(let i=0;i<3;i++){ const u=(i+1)/4; if(p/0.3<u) break; gua(s.x0+(s.x1-s.x0)*u,s.y0+(s.y1-s.y0)*u,s.a+PI/2,7,(s.sd+i*3)%8,f*0.8); } if(p>0.26){ const v=(p-0.26)/0.74, r=34-10*ease(min(1,v*2)); for(let i=0;i<8;i++){ const g=i*TAU/8+(1-ease(min(1,v*2)))*2; gua(s.x1+cos(g)*r,s.y1+sin(g)*r,g+PI/2,5.4,i,f); } ring(c,s.x1,s.y1,r-8,rgba(s.col,f),1.6); } },
    // 苏铭：把命点成一支烛火，白烛立在敌人身上，火苗一跳
    candleLit(c,s,p,al){ follow(s); const q=ease(min(1,p/0.28)), f=p<0.7?1:1-(p-0.7)/0.3, x=s.x0+(s.x1-s.x0)*q, y=s.y0+(s.y1-s.y0)*q; if(p<0.28) flame(c,x,y,s.a+PI,22,5,'255,140,60',1); else { const v=(p-0.28)/0.72, h=20*(1-v*0.35); rune(c,s.x1,s.y1,27,'190,70,230',f*0.75,v*2,6); c.fillStyle=rgba('246,236,212',f); c.fillRect(s.x1-5,s.y1+12-h,10,h); c.strokeStyle=rgba('150,120,90',f); c.lineWidth=1; c.strokeRect(s.x1-5,s.y1+12-h,10,h); disc(c,s.x1+4.5,s.y1+15-h,2,rgba('246,236,212',f)); line(c,s.x1,s.y1+12-h,s.x1,s.y1+8-h,rgba('60,40,30',f),1.4); flame(c,s.x1,s.y1+9-h,-PI/2+0.2*sin(p*40),26+5*sin(p*55),7,'255,130,50',f); } },
    // 槐诗：一轮黑日从敌人身上升起来，边上全是日冕
    blackSun(c,s,p,al){ follow(s); const q=ease(min(1,p/0.35)), f=p<0.6?1:1-(p-0.6)/0.4, r=17*q; for(let i=0;i<14;i++){ const g=i*TAU/14+p*2; flame(c,s.x1+cos(g)*r*0.85,s.y1+sin(g)*r*0.85,g+0.3,(12+hs(s.sd,i)*13)*q,4.4,i%2?'255,150,40':'255,80,30',f); } disc(c,s.x1,s.y1,r,rgba('14,6,6',f)); ring(c,s.x1,s.y1,r,rgba('255,214,130',f),2); if(p<0.3) line(c,s.x0,s.y0,s.x1,s.y1,rgba('255,140,50',0.5*(1-p/0.3)),2); },
    // 乱古：一只火凤扑过去，撞上就散成火羽
    phoenixDive(c,s,p,al){ follow(s); const q=ease(min(1,p/0.4)), v=max(0,(p-0.38)/0.62), x=s.x0+(s.x1-s.x0)*q, y=s.y0+(s.y1-s.y0)*q; if(v<=0){ const fl=sin(p*42)*0.35; at(c,x,y,s.a,()=>{ for(const k of [-1,1]) for(let i=0;i<4;i++) at(c,-2,0,k*(1.25+i*0.36+fl),()=>poly(c,[[2,0],[17-i*2,-3.4],[31-i*4,0],[17-i*2,3.4]],rgba(i%2?'255,170,60':'240,80,34',0.95),'rgba(120,30,8,.8)',0.8)); for(let i=-1;i<=1;i++) flame(c,-8,0,PI+i*0.28,30,3.6,'255,150,50',0.9); poly(c,[[18,0],[7,-5],[-10,-3],[-10,3],[7,5]],'rgb(255,206,90)','rgba(130,40,8,.9)',1); disc(c,9,-1.6,1.3,'rgb(60,10,0)'); }); }
      else for(let i=0;i<12;i++){ const g=i*TAU/12+hs(s.sd,i)*0.4, d=10+ease(v)*(22+hs(s.sd,i+3)*18); at(c,s.x1+cos(g)*d,s.y1+sin(g)*d-v*10,g+v*2,()=>poly(c,[[11,0],[0,-3],[-7,0],[0,3]],rgba(i%2?'255,170,60':'240,80,34',1-v),rgba('120,30,8',1-v),0.8)); } },
    // 陆离：银龙爪。三根弯钩一样的龙爪合拢抓下去
    dragonClaw(c,s,p,al){ follow(s); const q=ease(min(1,p/0.35)), f=p<0.5?1:1-(p-0.5)/0.5; at(c,s.x1-cos(s.a)*4,s.y1-sin(s.a)*4,s.a,()=>{ for(let i=-1;i<=1;i++){ const o=i*(26-13*q), k=i||0.35, x0=-30+Math.abs(i)*7, L=x0+66*q; c.beginPath(); c.moveTo(x0,o-6); c.quadraticCurveTo(x0+(L-x0)*0.62,o-7+k*13,L,o*0.45); c.quadraticCurveTo(x0+(L-x0)*0.45,o+2+k*7,x0,o+5); c.quadraticCurveTo(x0-5,o,x0,o-6); c.closePath(); const G=c.createLinearGradient(x0,0,L,0); G.addColorStop(0,rgba('92,108,140',f)); G.addColorStop(0.45,rgba('206,218,238',f)); G.addColorStop(1,rgba('255,255,255',f)); c.fillStyle=G; c.fill(); c.strokeStyle=rgba('52,66,98',f); c.lineWidth=1.3; c.stroke(); } }); if(p>0.3){ const v=(p-0.3)/0.7; crescent(c,s.x1-cos(s.a)*12,s.y1-sin(s.a)*12,s.a,26+ease(v)*26,1.9,9*(1-v),'205,222,250',1-v); } },
    // 狠人：吞天魔罐。敌人身上开出一个黑漩涡，血肉精气被扯回她手里的罐子
    jarDevour(c,s,p,al){ follow(s); const f=p<0.7?1:1-(p-0.7)/0.3, o=sin(min(1,p*1.6)*PI/2); disc(c,s.x1,s.y1,15*o,rgba('16,4,28',0.85*f)); for(let k=0;k<4;k++){ c.strokeStyle=rgba(k%2?s.col:'120,50,200',f); c.lineWidth=2.4; c.beginPath(); for(let i=0;i<=12;i++){ const w=i/12, g=k*PI/2+p*12-w*3, d=(5+w*24)*o; i?c.lineTo(s.x1+cos(g)*d,s.y1+sin(g)*d):c.moveTo(s.x1+cos(g)*d,s.y1+sin(g)*d); } c.stroke(); } const jx=s.x0+cos(s.a)*25, jy=s.y0+sin(s.a)*25; for(let i=0;i<9;i++){ const u=p*1.9-i*0.09; if(u<=0||u>=1) continue; const j=sin(u*PI)*(hs(s.sd,i)-0.5)*44; disc(c,s.x1+(jx-s.x1)*u-sin(s.a)*j,s.y1+(jy-s.y1)*u+cos(s.a)*j,4.6*(1-u*0.6),rgba(i%2?'220,60,100':s.col,f)); }
      at(c,jx,jy,0,()=>{ c.beginPath(); c.moveTo(-5,-10); c.lineTo(5,-10); c.lineTo(4,-7); c.quadraticCurveTo(12,-2,8,7); c.quadraticCurveTo(0,12,-8,7); c.quadraticCurveTo(-12,-2,-4,-7); c.closePath(); c.fillStyle=rgba('46,30,58',f); c.fill(); c.strokeStyle=rgba('200,140,255',f); c.lineWidth=1.5; c.stroke(); line(c,-7,0,7,0,rgba('200,140,255',f),1.2); }); },
    // 方源：月光蛊，一片月刃飞过去切开
    moonBlade(c,s,p,al){ follow(s); const q=min(1,p/0.34), v=max(0,(p-0.32)/0.68); if(v<=0) for(let i=3;i>=0;i--){ const u=max(0,q-i*0.07); crescent(c,s.x0+(s.x1-s.x0)*u-cos(s.a)*12,s.y0+(s.y1-s.y0)*u-sin(s.a)*12,s.a,19,2.5,9,i?'120,225,190':'200,255,235',i?0.3:1); } else { const f=1-v, L=34*ease(min(1,v*3)), g=s.a+PI/2; line(c,s.x1-cos(g)*L,s.y1-sin(g)*L,s.x1+cos(g)*L,s.y1+sin(g)*L,rgba('130,240,200',f*0.5),9*f); line(c,s.x1-cos(g)*L,s.y1-sin(g)*L,s.x1+cos(g)*L,s.y1+sin(g)*L,rgba('240,255,250',f),2.2); for(let i=0;i<7;i++){ const h=i*0.9+s.sd, d=8+ease(v)*30; star(c,s.x1+cos(h)*d,s.y1+sin(h)*d,4.5*f+1,'170,255,215',f,h,4); } } },
    // 威廉：细胞扑上去，在敌人身上一个分两个地长
    cellSwarm(c,s,p,al){ follow(s); const q=ease(min(1,p/0.3)), v=max(0,(p-0.24)/0.76), f=p<0.7?1:1-(p-0.7)/0.3, cell=(x,y,r,a)=>{ disc(c,x,y,r,rgba('244,140,160',0.82*a)); ring(c,x,y,r,rgba('255,214,222',a),1.3); disc(c,x+r*0.2,y-r*0.1,r*0.38,rgba('140,36,66',a)); }; if(p<0.36) for(let i=0;i<5;i++){ const u=max(0,q-i*0.07), j=(hs(s.sd,i)-0.5)*18*sin(u*PI); cell(s.x0+(s.x1-s.x0)*u-sin(s.a)*j,s.y0+(s.y1-s.y0)*u+cos(s.a)*j,6-i*0.5,1); } if(v>0) for(let i=0;i<10;i++){ const b=hs(s.sd,i+20)*0.5, u=min(1,max(0,(v-b)*4)); if(u<=0) continue; const g=i*2.4+s.sd, d=6+i*2.3; cell(s.x1+cos(g)*d,s.y1+sin(g)*d,(4+hs(s.sd,i)*4.5)*u,f); } },
    // 秦羽：流星从天上斜着砸下来
    starFall(c,s,p,al){ follow(s); const q=min(1,p/0.38), v=max(0,(p-0.36)/0.64), k=s.flip?-1:1, x=s.x1+k*78*(1-q), y=s.y1-120*(1-q), g=Math.atan2(120,-k*78); if(v<=0){ poly(c,[[x-cos(g)*58,y-sin(g)*58],[x-sin(g)*8,y+cos(g)*8],[x+sin(g)*8,y-cos(g)*8]],rgba(s.col,0.5)); line(c,x-cos(g)*40,y-sin(g)*40,x,y,'rgba(240,255,250,.9)',2.6); disc(c,x,y,8.5,rgba(s.col,1)); disc(c,x,y,4.6,'rgba(245,255,252,1)'); } else { const f=1-v; ring(c,s.x1,s.y1,12+ease(v)*30,rgba(s.col,f),5*f+0.8); star(c,s.x1,s.y1,30*f+4,'235,255,248',f,s.sd,8); for(let i=0;i<7;i++){ const h=-PI*(0.08+0.84*i/6), d=12+ease(v)*32; disc(c,s.x1+cos(h)*d,s.y1+sin(h)*d+v*v*20,2.8*f+0.6,rgba(s.col,f)); } } },
    // 雷林：芯片锁定。四个角框咬住目标，扫描线走一遍，激光照着标出来的点打
    chipLock(c,s,p,al){ follow(s); const q=ease(min(1,p/0.3)), f=p<0.65?1:1-(p-0.65)/0.35, r=50-24*q; for(const i of [-1,1]) for(const k of [-1,1]){ c.strokeStyle=rgba(s.col,f); c.lineWidth=2.4; c.beginPath(); c.moveTo(s.x1+i*r,s.y1+k*(r-10)); c.lineTo(s.x1+i*r,s.y1+k*r); c.lineTo(s.x1+i*(r-10),s.y1+k*r); c.stroke(); } const sy=s.y1-r+((p*3)%1)*r*2; line(c,s.x1-r,sy,s.x1+r,sy,rgba(s.col,f*0.7),1.5); if(p>0.22) for(let i=0;i<3;i++){ const g=hs(s.sd,i)*TAU, d=hs(s.sd,i+5)*13, x=s.x1+cos(g)*d, y=s.y1+sin(g)*d, u=min(1,(p-0.22-i*0.07)/0.1); if(u<=0) continue; line(c,s.x0,s.y0,s.x0+(x-s.x0)*u,s.y0+(y-s.y0)*u,rgba('200,255,225',f*0.9),1.7); if(u>=1){ line(c,x-6,y,x+6,y,rgba('240,255,248',f),1.4); line(c,x,y-6,x,y+6,rgba('240,255,248',f),1.4); } } for(let i=0;i<6;i++){ c.fillStyle=rgba(s.col,f*(hs(i,Math.floor(p*20))>0.4?0.9:0.2)); c.fillRect(s.x1+r+5,s.y1-r+i*8,4+hs(s.sd,i)*9,3); } },
    punch(c,s,p,al){ const q=ease(p); for(let i=0;i<4;i++){ const u=0.35+i*0.17; disc(c,s.x0+(s.x1-s.x0)*u,s.y0+(s.y1-s.y0)*u,3+i*2,rgba(s.col,al*0.28)); } ring(c,s.x1,s.y1,8+q*24,rgba(s.col,al),5*(1-p)+1); star(c,s.x1,s.y1,24*(1-p*0.4),s.col,al*0.9,s.sd,6); star(c,s.x1,s.y1,12*(1-p),'255,255,255',al,s.sd,6); },
    thrust(c,s,p,al,k,z){ const f=s.f, u=p<0.35?ease(p/0.35):1-ease((p-0.35)/0.65), L=f.r*z, g=s.a+0.95, d=s.a+0.28, hx=f.x+cos(g)*(f.r+1)+cos(d)*L*0.32, hy=f.y+sin(g)*(f.r+1)+sin(d)*L*0.32, tx=s.x1-cos(s.a)*(L/2-10), ty=s.y1-sin(s.a)*(L/2-10), x=hx+(tx-hx)*u, y=hy+(ty-hy)*u, nx=-sin(s.a), ny=cos(s.a);
      if(p<0.6) poly(c,[[f.x+nx*3,f.y+ny*3],[x+cos(s.a)*L/2,y+sin(s.a)*L/2],[f.x-nx*3,f.y-ny*3]],rgba(s.col,al*0.45)); arm(c,k,x,y,d+(s.a-d)*u,L); if(p>0.25) at(c,s.x1,s.y1,s.a,()=>{ c.strokeStyle=rgba(s.col,al); c.lineWidth=2.5; c.beginPath(); c.ellipse(0,0,6+p*10,14+p*18,0,0,TAU); c.stroke(); }); },
    thunderSpear(c,s,p,al){ STRIKE.thrust(c,s,p,al,'thunderSpear',2.8); for(let i=0;i<3;i++) bolt(c,s.x1,s.y1,s.x1+cos(s.a+(i-1)*0.8)*34,s.y1+sin(s.a+(i-1)*0.8)*34,'205,160,255',al,s.sd+i,1.8); },
    snowSpear(c,s,p,al){ STRIKE.thrust(c,s,p,al,'snowSpear',2.7); for(let i=0;i<6;i++){ const g=i*TAU/6+s.sd, d=8+ease(p)*26; snow(c,s.x1+cos(g)*d,s.y1+sin(g)*d,5,'200,232,255',al,g+p*3); } },
    // 劈：刀柄一直握在手里，绕着自己的身体从上往下劈，再举回来。飞出去的只有刀光
    chop(c,s,p,al,k,n){ const f=s.f, L=wlen(f,k), sg=s.sg, w=wield(f,s.a,sg,p,L); let q=min(1,max(0,(p-0.12)/0.26)); const fa=p<0.38?1:max(0,1-(p-0.38)/0.3), R=f.r+L*0.94, sweep=2.05*q*q*(3-2*q);
      if(q>0 && fa>0){ crescent(c,f.x,f.y,s.a+sg*(-1.15+sweep/2),R,sweep,L*0.42,s.col,0.85*fa); const D=Math.hypot(s.x1-f.x,s.y1-f.y); if(D>R && q>=1){ const u=ease(min(1,(p-0.38)/0.2)), r=R+(D-R)*u; crescent(c,f.x+cos(s.a)*(r-n),f.y+sin(s.a)*(r-n),s.a,n,1.7,n*0.35,s.col,0.8*fa); } }
      wdraw(c,k,w,L,sg); },
    taiping(c,s,p,al){ STRIKE.chop(c,s,p,al,'taiping',40); if(p>0.3){ const q=ease(min(1,(p-0.3)/0.25)), g=s.a+s.sg*1.1; line(c,s.x1-cos(g)*36*q,s.y1-sin(g)*36*q,s.x1+cos(g)*36*q,s.y1+sin(g)*36*q,rgba('255,236,170',al),2.4*(1-p)+0.6); } },
    ringSaber(c,s,p,al){ STRIKE.chop(c,s,p,al,'ringSaber',36); if(p>0.3) for(let i=0;i<5;i++){ const g=s.a+(hs(s.sd,i)-0.5)*2.4, d=10+ease(p)*28; line(c,s.x1+cos(g)*d*0.6,s.y1+sin(g)*d*0.6,s.x1+cos(g)*d,s.y1+sin(g)*d,rgba('255,170,80',al),2.2); } },
    axe(c,s,p,al){ STRIKE.chop(c,s,p,al,'axe',30); },
    fruit(c,s,p,al){ const u=min(1,p*2.2), x=s.x0+(s.x1-s.x0)*u, y=s.y0+(s.y1-s.y0)*u-sin(u*PI)*16; if(u<1){ disc(c,x,y,6,rgba('255,110,150',al)); disc(c,x-2,y-2,1.8,rgba('255,235,240',al)); at(c,x,y-6,p*9,()=>{ c.fillStyle=rgba('110,200,110',al); c.beginPath(); c.ellipse(4,0,5,2.2,0,0,TAU); c.fill(); }); } else { ring(c,s.x1,s.y1,6+p*22,rgba('255,120,160',al),3*(1-p)+1); for(let i=0;i<7;i++){ const g=i*0.9+s.sd, d=(p-0.4)*50; disc(c,s.x1+cos(g)*d,s.y1+sin(g)*d,3.4*(1-p)+0.8,rgba(i%2?'255,130,165':'130,210,120',al)); } } },
    beam(c,s,p,al){ beam(c,s.x0,s.y0,s.x1,s.y1,s.col,al,6*(1-p*0.6)); star(c,s.x1,s.y1,20*(1-p*0.5),s.col,al*0.8,p*2,4); disc(c,s.x0,s.y0,6*(1-p),rgba('255,255,255',al)); },
    nuke(c,s,p,al){ beam(c,s.x0,s.y0,s.x1,s.y1,s.col,al,18*(1-p*0.7)); const q=ease(p); ring(c,s.x1,s.y1,q*80,rgba(s.col,al),8*(1-p)+1); ring(c,s.x1,s.y1,q*48,rgba('255,255,255',al*0.8),4*(1-p)+1); star(c,s.x1,s.y1,70*(1-p),s.col,al*0.8,0.4+p,8); star(c,s.x0,s.y0,26*(1-p),'255,255,255',al,p*3,4); },
    bolt(c,s,p,al){ bolt(c,s.x0,s.y0,s.x1,s.y1,s.col,al,s.sd,3.2); star(c,s.x1,s.y1,18*(1-p*0.5),s.col,al*0.7,s.sd,5); },
    flame(c,s,p,al){ const d=Math.hypot(s.x1-s.x0,s.y1-s.y0), n=max(4,Math.round(d/15)), h=min(1,p*2.4); for(let i=0;i<n;i++){ const u=(i+0.5)/n; if(u>h) break; const j=(hs(s.sd,i)-0.5)*14; flame(c,s.x0+(s.x1-s.x0)*u-sin(s.a)*j,s.y0+(s.y1-s.y0)*u+cos(s.a)*j,s.a+(hs(s.sd,i+9)-0.5),15+u*10,4+u*3,s.col,al); }
      if(h>=1) for(let i=0;i<7;i++) flame(c,s.x1,s.y1,i*0.9+s.sd,12+p*16,5,s.col,al); },
    ice(c,s,p,al){ const q=ease(min(1,p*2)); for(let i=0;i<5;i++){ const u=q*(0.5+i*0.125), j=(hs(s.sd,i)-0.5)*16; star(c,s.x0+(s.x1-s.x0)*u-sin(s.a)*j,s.y0+(s.y1-s.y0)*u+cos(s.a)*j,8,s.col,al,s.a,2); } if(q>=1) for(let i=0;i<7;i++){ const g=i*0.9+s.sd, L=13+hs(s.sd,i)*14; poly(c,[[s.x1+cos(g+0.35)*5,s.y1+sin(g+0.35)*5],[s.x1+cos(g)*L,s.y1+sin(g)*L],[s.x1+cos(g-0.35)*5,s.y1+sin(g-0.35)*5]],rgba(s.col,al*0.85),rgba('255,255,255',al*0.8),1); } },
    chain(c,s,p,al){ const q=ease(min(1,p*2.5)); chain(c,s.x0,s.y0,s.x0+(s.x1-s.x0)*q,s.y0+(s.y1-s.y0)*q,s.col,al,16*(1-q)+6*sin(p*20)*(1-p)); if(q>=1) star(c,s.x1,s.y1,18*(1-p*0.5),'255,255,255',al*0.8,s.sd,5); },
    rune(c,s,p,al){ const q=ease(min(1,p*2.2)); line(c,s.x0,s.y0,s.x1,s.y1,rgba(s.col,al*0.35),2); rune(c,s.x1,s.y1,44-q*18,s.col,al,p*3,6); if(q>=1) ring(c,s.x1,s.y1,26+p*22,rgba(s.col,al*0.7),2); },
    drain(c,s,p,al){ const nx=-sin(s.a), ny=cos(s.a); for(let k=-1;k<=1;k++){ c.strokeStyle=rgba(s.col,al*(k?0.5:0.85)); c.lineWidth=k?2:3.4; c.beginPath(); for(let i=0;i<=12;i++){ const u=i/12, j=sin(u*PI)*(k*14)+sin(u*9+p*12+k)*3, x=s.x1+(s.x0-s.x1)*u+nx*j, y=s.y1+(s.y0-s.y1)*u+ny*j; i?c.lineTo(x,y):c.moveTo(x,y); } c.stroke(); }
      for(let i=0;i<5;i++){ const u=min(1,p*1.5+i*0.09); disc(c,s.x1+(s.x0-s.x1)*u,s.y1+(s.y0-s.y1)*u,4.5*(1-u*0.5),rgba(s.col,al)); } },
    ghost(c,s,p,al){ for(let i=0;i<5;i++){ const u=min(1,p*2.2+i*0.06), j=sin(u*PI)*(i-2)*13, x=s.x0+(s.x1-s.x0)*u-sin(s.a)*j, y=s.y0+(s.y1-s.y0)*u+cos(s.a)*j; flame(c,x,y,s.a+PI,18,4.5,s.col,al); disc(c,x,y,4,rgba('255,255,255',al*0.7)); } },
    star(c,s,p,al){ for(let i=0;i<4;i++){ const u=min(1,p*2.2)-i*0.09; if(u<0) continue; star(c,s.x0+(s.x1-s.x0)*u,s.y0+(s.y1-s.y0)*u,10-i*2,s.col,al*(1-i*0.2),p*6+i,5); } if(p>0.4) for(let i=0;i<5;i++){ const g=i*1.257+s.sd, d=(p-0.4)*46; star(c,s.x1+cos(g)*d,s.y1+sin(g)*d,6*(1-p)+2,s.col,al,p*5,5); } },
    paper(c,s,p,al){ for(let i=0;i<4;i++){ const u=min(1,p*2+i*0.08), j=sin(u*PI)*(i-1.5)*12; slip(c,s.x0+(s.x1-s.x0)*u-sin(s.a)*j,s.y0+(s.y1-s.y0)*u+cos(s.a)*j,s.a+PI/2+p*2*(i-1.5),8,17,al,s.col); } if(p>0.45) ring(c,s.x1,s.y1,p*30,rgba(s.col,al),3); },
    dart(c,s,p,al){ const u=min(1,p*2.4); for(let i=-1;i<=1;i++){ const x=s.x0+(s.x1-s.x0)*u-sin(s.a)*i*7, y=s.y0+(s.y1-s.y0)*u+cos(s.a)*i*7; line(c,x-cos(s.a)*20,y-sin(s.a)*20,x,y,rgba(s.col,al*0.5),2); star(c,x,y,7,'235,245,235',al,p*14,4); } },
    stick(c,s,p,al){ const q=ease(p), g=s.a-1.1+2.2*q, L=min(70,Math.hypot(s.x1-s.x0,s.y1-s.y0)); crescent(c,s.x0,s.y0,s.a-1.1+1.1*q,L,2.2*q,16,s.col,al*0.7); line(c,s.x0,s.y0,s.x0+cos(g)*L,s.y0+sin(g)*L,rgba('50,35,40',al),5); disc(c,s.x0+cos(g)*L,s.y0+sin(g)*L,5,rgba(s.col,al)); },
    rift(c,s,p,al){ const q=sin(min(1,p*1.4)*PI/2)*(p>0.7?(1-p)/0.3:1); for(const [x,y] of [[s.x0+cos(s.a)*24,s.y0+sin(s.a)*24],[s.x1,s.y1]]) at(c,x,y,s.a,()=>{ c.fillStyle=rgba('10,14,30',al*0.9); c.strokeStyle=rgba(s.col,al); c.lineWidth=2.5; c.beginPath(); c.ellipse(0,0,7*q,25*q,0,0,TAU); c.fill(); c.stroke(); }); for(let i=0;i<12;i++){ const g=i*TAU/12; line(c,s.x1+cos(g)*26,s.y1+sin(g)*26,s.x1+cos(g)*(i%3?30:35),s.y1+sin(g)*(i%3?30:35),rgba(s.col,al),2); } const g=-PI/2+p*5; line(c,s.x1,s.y1,s.x1+cos(g)*22,s.y1+sin(g)*22,rgba('255,255,255',al),2); },
    ripple(c,s,p,al){ for(let i=0;i<3;i++){ const u=min(1,p*1.8-i*0.16); if(u<=0) continue; at(c,s.x0+(s.x1-s.x0)*u,s.y0+(s.y1-s.y0)*u,s.a,()=>{ c.strokeStyle=rgba(s.col,al*(1-i*0.25)); c.lineWidth=3-i*0.6; c.beginPath(); c.arc(-14,0,20+i*3,-0.85,0.85); c.stroke(); }); } if(p>0.5) ring(c,s.x1,s.y1,p*34,rgba(s.col,al),2.5); },
    tentacle(c,s,p,al){ const q=p<0.35?ease(p/0.35):1-(p-0.35)/0.65*0.8; for(let i=-1;i<=1;i++) tentacle(c,s.x0,s.y0,s.x0+(s.x1-s.x0)*q-sin(s.a)*i*9,s.y0+(s.y1-s.y0)*q+cos(s.a)*i*9,s.col,al,i*2+s.sd,7-Math.abs(i)*2); if(p<0.5) star(c,s.x1,s.y1,20*(1-p),'255,255,255',al*0.7,s.sd,5); },
    dash(c,s,p,al){ for(let i=0;i<5;i++){ const u=i/5; disc(c,s.x0+(s.x1-s.x0)*u,s.y0+(s.y1-s.y0)*u,17*(0.6+u*0.4),rgba(s.col,al*(0.12+u*0.25))); } ring(c,s.x0,s.y0,20+p*18,rgba(s.col,al*0.8),2.5); crescent(c,s.x1,s.y1,s.a,34,2,14,s.col,al); },
    tracer(c,s,p,al){ line(c,s.x0,s.y0,s.x1,s.y1,rgba('255,190,120',al*0.35),7*(1-p)); line(c,s.x0,s.y0,s.x1,s.y1,rgba('255,250,230',al),2.4); const mx=s.x0+cos(s.a)*34, my=s.y0+sin(s.a)*34; for(let i=-1;i<=1;i++) flame(c,mx,my,s.a+i*0.5,22*(1-p),6*(1-p),'255,170,70',al); star(c,s.x1,s.y1,24*(1-p*0.5),'255,210,140',al,s.sd,7); },
    cannon(c,s,p,al){ const nx=-sin(s.a)*13, ny=cos(s.a)*13; for(const k of [-1,1]){ beam(c,s.x0+nx*k+cos(s.a)*22,s.y0+ny*k+sin(s.a)*22,s.x1,s.y1,s.col,al,4.5*(1-p*0.5)); flame(c,s.x0+nx*k+cos(s.a)*22,s.y0+ny*k+sin(s.a)*22,s.a,20*(1-p),6*(1-p),'255,190,90',al); } ring(c,s.x1,s.y1,8+ease(p)*20,rgba(s.col,al),4*(1-p)+1); star(c,s.x1,s.y1,20*(1-p),'255,235,190',al,s.sd,6); },
    // 一剑贯穿全场：先是一道极亮的剑光，然后剑痕两侧裂开
    sky(c,s,p,al){ const w=s.w||30, q=ease(min(1,p*2.6)), ex=s.x0+(s.x1-s.x0)*q, ey=s.y0+(s.y1-s.y0)*q, nx=-sin(s.a), ny=cos(s.a), h=w*(1-p*0.75);
      poly(c,[[s.x0,s.y0],[s.x0+cos(s.a)*60+nx*h,s.y0+sin(s.a)*60+ny*h],[ex+nx*h,ey+ny*h],[ex-nx*h,ey-ny*h],[s.x0+cos(s.a)*60-nx*h,s.y0+sin(s.a)*60-ny*h]],rgba(s.col,al*0.4));
      line(c,s.x0,s.y0,ex,ey,rgba('255,245,205',al*0.9),h*0.55); line(c,s.x0,s.y0,ex,ey,rgba('255,255,255',al),max(2,h*0.2));
      for(let i=1;i<9;i++){ const d=i*85+p*60, x=s.x0+cos(s.a)*d, y=s.y0+sin(s.a)*d; for(const k of [-1,1]) line(c,x+nx*h*k,y+ny*h*k,x+nx*(h+22*(1-p))*k-cos(s.a)*20,y+ny*(h+22*(1-p))*k-sin(s.a)*20,rgba(s.col,al*0.75),2); }
      crescent(c,s.x0,s.y0,s.a-1.4+2.2*ease(min(1,p*2)),56,2.4,24,s.col,al); }
  };
  function strike(k,x0,y0,x1,y1,col,ex){ if(!STRIKE[k]) k='beam'; if(strikes.length>60) strikes.shift(); if(window.SFX) SFX.strike(k,x0/W,ex&&ex.snd); strikes.push(Object.assign({k,x0,y0,x1,y1,col,a:Math.atan2(y1-y0,x1-x0),t:0,dur:DUR[k]||(LIVE[k]?0.5:0.3),sd:Math.floor(rnd()*1000),flip:rnd()<0.5},ex||{})); }

  /* ---------- 每个机制用哪种出手特效（颜色默认取它的 beamColor）---------- */
  const HIT={ skyChain:'chain', shackles:'brokenChain', spiritFire:'flame', execute:'deathline', qixue:'punch', chronoCicada:'moonBlade', enshrine:'paper', prison:'tentacle', mecha:'cannon', devourHeaven:'jarDevour', abyssSun:'blackSun', spiritShock:'ripple',
    chipScan:'chipLock', paperman:'dart', painPower:'claw', spearThrust:'thunderSpear', crystalArmor:'ice', rewind:'timeFlow', defiant:'phoenixDive', berserk:'dragonClaw', chargeNuke:'nuke', deepBlue:'addPoint', grudge:'fruit', seal:'rune', gale:'ripple', goldenBody:'goldPalm',
    slasher:'knife', astralGuard:'star', meteorTear:'starFall', palace:'slash', groupChat:'ringSaber', mark:'candleLit', hiddenForce:'innerForce', deduce:'trigram', blink:'dash', breakBead:'beadShot', williamCells:'cellSwarm', wushiBell:'bellToll', heartDomain:'snowSpear',
    fortune:'taiping', lingeringPoison:'ghost', ghostRealm:'ghostEye', painChain:'axe', prophet:'beam', originWill:'originStar', spacetime:'rift', soulDevour:'stick', counter:'mirrorRay', drain:'drain', geneLock:'clash', beheading:'deadCut' };
  const HCOL={ chargeNuke:'190,120,255' };

  /* ---------- 身上的装束。back 画在球后面，front 画在球前面。t 时间，a 朝向，r 半径，o 这个角色的记录 ---------- */
  const orbit=(f,n,R,sp,fn,ph)=>{ for(let i=0;i<n;i++){ const g=T()*sp+(ph||0)+i*TAU/n; fn(f.x+cos(g)*R,f.y+sin(g)*R,g,i); } };
  // 握在手边的兵器：手在球边上，剑尖斜指对手；出手的那一下收起来，换成出手特效
  const out=f=>strikes.some(s=>s.f===f && WPN[s.k]);                 // 兵器正抡在外面：手里就不再画一把
  const hand=(f,a,len,fn)=>{ if(WPN[HIT[f.c.skill.type]] ? out(f) : f.sk.beam) return; const g=a+0.95, x=f.x+cos(g)*(f.r+1), y=f.y+sin(g)*(f.r+1), d=a+0.28+0.07*sin(T()*3); fn(x+cos(d)*len*0.32,y+sin(d)*len*0.32,d,len); };
  const upflame=(c,f,n,h,col,al)=>{ for(let i=0;i<n;i++){ const u=(i+0.5)/n*2-1, k=0.7+0.4*sin(T()*10+i*1.9); flame(c,f.x+u*f.r*0.95,f.y-Math.sqrt(max(0,1-u*u))*f.r*0.75,-PI/2+u*0.5,h*k*1.45,f.r*0.3,col,al); } };
  const wing=(c,f,col,al,span,flap)=>{ for(const k of [-1,1]) at(c,f.x+k*f.r*0.6,f.y-2,0,()=>{ for(let i=0;i<4;i++){ const g=(k>0?0:PI)+k*(-0.75+i*0.36+flap), L=span*(1-i*0.16); c.fillStyle=rgba(col,al*(1-i*0.12)); c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(cos(g-k*0.3)*L*0.6,sin(g-k*0.3)*L*0.6,cos(g)*L,sin(g)*L); c.quadraticCurveTo(cos(g+k*0.25)*L*0.5,sin(g+k*0.25)*L*0.5,0,0); c.fill(); } }); };
  const gourd=(c,f)=>{ const x=f.x-f.r*0.75, y=f.y+f.r*0.75; disc(c,x,y+4,5.4,'rgb(196,44,38)'); disc(c,x,y-3,3.7,'rgb(214,58,48)'); line(c,x,y-6,x,y-9,'rgb(120,78,34)',2.4); line(c,x-3,y,x+3,y,'rgb(255,214,120)',1.6); disc(c,x-1.8,y+2.4,1.4,'rgba(255,220,205,.9)');
    for(let i=0;i<2;i++){ const g=T()*2.3+i*PI, R=f.r+13, px=f.x+cos(g)*R, py=f.y+sin(g)*R*0.8, col=i?'96,214,150':'236,244,255'; at(c,px,py,g+PI/2,()=>{ line(c,-15,0,0,0,rgba(col,.4),2.4); poly(c,[[8,0],[2,-2.1],[-5,-1.4],[-5,1.4],[2,2.1]],rgba(col,1),DK,1); }); } };
  // 春秋蝉：前后两对薄翅，带翅脉
  const cicadaWing=(c,f,flap)=>{ for(const k of [-1,1]) for(const [g0,L,w] of [[-0.5,2.5,0.62],[0.25,1.7,0.5]]) at(c,f.x+k*f.r*0.45,f.y-f.r*0.2,0,()=>{ c.scale(k,1); c.rotate(g0-flap); const l=f.r*L, h=f.r*w; c.fillStyle='rgba(180,255,205,.34)'; c.strokeStyle='rgba(120,215,150,.95)'; c.lineWidth=1.4; c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(l*0.55,-h*1.5,l,-h*0.1); c.quadraticCurveTo(l*0.75,h*0.8,0,0); c.closePath(); c.fill(); c.stroke(); c.lineWidth=0.9; for(let i=0;i<4;i++){ c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(l*0.4,-h*(0.75-i*0.3),l*(0.9-i*0.1),-h*(0.4-i*0.24)); c.stroke(); } }); };
  // 乱古：一片一片的火羽，倒下的次数越多越密
  const featherWing=(c,f,n,span,flap)=>{ for(const k of [-1,1]) for(let i=0;i<n;i++){ const u=i/(n-1), g=-1.15+u*1.5-flap, L=span*(1-u*0.45); at(c,f.x+k*f.r*0.55,f.y-2,0,()=>{ c.scale(k,1); c.rotate(g); poly(c,[[f.r*0.2,0],[L*0.55,-f.r*0.17],[L*0.9,-f.r*0.1],[L,0],[L*0.55,f.r*0.13]],i%2?'rgba(255,140,50,.92)':'rgba(226,64,30,.92)','rgba(110,24,8,.85)',1); line(c,f.r*0.3,0,L*0.92,0,'rgba(255,226,140,.95)',1.2); }); } };
  // 赵千夜：原初之翼，介于实体和灵魂之间的枪魂。平时淡得快看不见，忽隐忽现；出手的那一下才整个显出来。
  // 三层黑羽，每片中间一道枪膛一样的光；翼骨上跳着血线，翼腕是一圈准星；后面拖着两层错开的残影，边缘化成黑羽飘散
  // 整只翅膀（一百多片羽毛）先画好存着，冷的紫边、热的血红边各一张，每帧只贴图；会动的光、准星和飘羽另外画
  const WS=150, WQ=[[9,0.98,0.52,0.105,-0.62,1.42,0.9,0.98],[8,0.66,0.4,0.095,-0.5,1.5,1,0.85],[6,0.36,0.26,0.085,-0.35,1.35,1,0.7]], WW=[0.34,-0.44], WE=[0.56,-0.3];         // 三层羽毛：[几片, 最长, 最短, 宽, 起始角, 终止角, 深浅, 长到骨头的哪里]；翼腕和翼尖
  const wbone=u=>u<0.6 ? [WW[0]*u/0.6,WW[1]*u/0.6] : [WW[0]+(WE[0]-WW[0])*(u-0.6)/0.4, WW[1]+(WE[1]-WW[1])*(u-0.6)/0.4];
  const feathers=[]; for(const [m,L0,L1,w,g0,g1,a0,u0] of WQ) for(let i=0;i<m;i++){ const u=i/(m-1), [x,y]=wbone(u0*(1-u*0.86)); feathers.push([x,y,g0+(g1-g0)*u,L0+(L1-L0)*u,w,a0]); }
  const wingPic={}; function wingOf(hot){ if(wingPic[hot]) return wingPic[hot]; const v=wingPic[hot]=document.createElement('canvas'), S=WS, rim=hot?'255,96,120':'196,120,255'; v.width=S*1.7; v.height=S*2.2; const c=v.getContext('2d'); c.translate(S*0.1,S*1.1);
    for(const [x,y,g,l,w0,al] of feathers) at(c,x*S,y*S,g,()=>{ const L=l*S, w=w0*S, G=c.createLinearGradient(0,0,L,0); G.addColorStop(0,rgba('10,6,18',al)); G.addColorStop(0.55,rgba('38,14,58',al*0.85)); G.addColorStop(1,'rgba(120,40,140,0)'); c.fillStyle=G; c.beginPath(); c.moveTo(0,-w*0.35); c.quadraticCurveTo(L*0.45,-w*1.15,L,0); c.quadraticCurveTo(L*0.5,w*0.8,0,w*0.35); c.closePath(); c.fill();
      const R=c.createLinearGradient(0,0,L,0); R.addColorStop(0,rgba(rim,al*0.95)); R.addColorStop(1,rgba(rim,0)); c.strokeStyle=R; c.lineWidth=2; c.beginPath(); c.moveTo(0,-w*0.35); c.quadraticCurveTo(L*0.45,-w*1.15,L,0); c.stroke(); line(c,L*0.12,0,L*0.72,0,rgba('235,200,255',al*0.35),1.6); });
    c.lineCap='round'; for(const [col,w] of [['rgb(14,8,22)',7],['rgb(230,40,70)',2.8]]){ c.strokeStyle=col; c.lineWidth=w; c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(WW[0]*0.35*S,WW[1]*0.85*S,WW[0]*S,WW[1]*S); c.lineTo(WE[0]*S,WE[1]*S); c.stroke(); } return v; }
  // 赵千夜：原初之翼，介于实体和灵魂之间的枪魂。平时淡得快看不见，忽隐忽现；出手的那一下才整个显出来。
  // 黑羽中间有枪膛一样的光往外跑，翼腕是一圈准星；后面拖着两层错开的残影，边缘化成黑羽飘散
  const soulWing=(c,f,o)=>{ const t=T(), S=f.r*3.3, on=f.sk.beam?1:0; o.wv=(o.wv||0)+(on-(o.wv||0))*(on?0.35:0.05);
    const n=0.5+0.5*sin(t*1.7+sin(t*0.9)*2), blink=hs(Math.floor(t*9),3)<0.12?0.62:1, vis=min(1,((lit()?0.56:0.74)+(lit()?0.3:0.24)*n)*blink+o.wv*0.6), hot=o.wv>0.3, flap=0.13*sin(t*2.6)-0.22*o.wv, rim=hot?'255,96,120':'196,120,255', pic=wingOf(hot), z=S/WS, wx=WW[0]*S, wy=WW[1]*S, q=S*0.085, m=c.globalAlpha;
    for(const k of [-1,1]) at(c,f.x+k*f.r*0.45,f.y-f.r*0.3,0,()=>{ c.scale(k,1); c.rotate(flap);
      for(const [al,g,dx,r] of [[0.2,1.16,S*0.06*sin(t*2.1),-0.05],[0.3,1.08,-S*0.05*sin(t*1.6),0.04],[1,1,0,0]]){ c.save(); c.translate(dx,0); c.rotate(r); c.scale(z*g,z*g*(1+0.04*sin(t*3+g*9))); c.globalAlpha=m*vis*al; c.drawImage(pic,-WS*0.1,-WS*1.1); c.restore(); }
      for(let i=0;i<feathers.length;i+=2){ const [x,y,g,l]=feathers[i], u=(t*1.4+i*0.137)%1, L=l*S, a=L*(0.1+u*0.55), b=L*(0.22+u*0.55); line(c,x*S+cos(g)*a,y*S+sin(g)*a,x*S+cos(g)*b,y*S+sin(g)*b,rgba(hot?'255,190,190':'225,235,255',vis*(1-u)),1.6); }
      ring(c,wx,wy,q,rgba(rim,vis),1.2); for(let i=0;i<4;i++){ const g=i*PI/2+t*0.8; line(c,wx+cos(g)*q*0.55,wy+sin(g)*q*0.55,wx+cos(g)*q*1.45,wy+sin(g)*q*1.45,rgba(rim,vis),1.1); } disc(c,wx,wy,1.5,rgba('255,70,95',vis));
      for(let i=0;i<5;i++){ const u=(t*0.35+hs(i,7))%1, g=-0.5+hs(i,2)*1.8, d=S*(0.55+u*0.6); c.save(); c.translate(wx*0.6+cos(g)*d,wy*0.5+sin(g)*d+u*8); c.rotate(g+u*3+i); c.fillStyle=rgba(i%2?'24,10,36':'110,40,150',vis*(1-u)*0.9); c.beginPath(); c.ellipse(0,0,5.5*(1-u*0.4),1.7,0,0,TAU); c.fill(); c.restore(); } }); };
  // 古尘沙：两头带轴的金色诏书；李长寿：剪出来的纸人
  const edict=(c,x,y,a)=>at(c,x,y,a,()=>{ c.fillStyle='rgb(250,208,92)'; c.fillRect(-5,-7,10,14); c.strokeStyle='rgb(150,84,10)'; c.lineWidth=1; c.strokeRect(-5,-7,10,14); for(const k of [-1,1]){ line(c,-7.5,k*7.5,7.5,k*7.5,'rgb(150,30,24)',3); disc(c,-7.5,k*7.5,1.7,'rgb(255,226,130)'); disc(c,7.5,k*7.5,1.7,'rgb(255,226,130)'); } c.fillStyle='rgb(196,40,30)'; c.fillRect(-2.6,-2.6,5.2,5.2); });
  const doll=(c,x,y,a,z)=>at(c,x,y,a,()=>{ c.scale(z,z); poly(c,[[-1.6,-3],[-7,-1],[-7,1.6],[-2.6,1.2],[-5,9],[-1.2,9],[0,4.5],[1.2,9],[5,9],[2.6,1.2],[7,1.6],[7,-1],[1.6,-3]],'rgb(250,248,238)','rgb(78,110,78)',1/z+0.3); disc(c,0,-6,3.4,'rgb(78,110,78)'); disc(c,0,-6,2.7,'rgb(250,248,238)'); disc(c,-1,-6.2,0.55,DK); disc(c,1,-6.2,0.55,DK); });
  const bloodEye=(c,x,y,r)=>{ for(let i=0;i<8;i++){ const g=i*TAU/8+0.2; line(c,x+cos(g)*r*0.8,y+sin(g)*r*0.8,x+cos(g+0.2)*r*1.75,y+sin(g+0.2)*r*1.75,'rgba(190,14,24,.85)',1.2); } disc(c,x,y,r,'rgb(120,4,12)'); disc(c,x,y,r*0.72,'rgb(222,24,32)'); disc(c,x,y,r*0.3,'rgb(12,2,4)'); disc(c,x-r*0.3,y-r*0.3,r*0.14,'#fff'); };
  const horns=(c,f,col,al,L)=>{ for(const k of [-1,1]){ c.fillStyle=rgba(col,al); c.beginPath(); c.moveTo(f.x+k*f.r*0.35,f.y-f.r*0.88); c.quadraticCurveTo(f.x+k*(f.r*0.95),f.y-f.r-L*0.3,f.x+k*f.r*0.75,f.y-f.r-L); c.quadraticCurveTo(f.x+k*f.r*1.25,f.y-f.r-L*0.1,f.x+k*f.r*0.78,f.y-f.r*0.6); c.closePath(); c.fill(); } };
  const ears=(c,f,col)=>{ for(const k of [-1,1]) poly(c,[[f.x+k*f.r*0.25,f.y-f.r*0.92],[f.x+k*f.r*0.8,f.y-f.r*1.5],[f.x+k*f.r*0.92,f.y-f.r*0.4]],col,'rgba(15,18,26,.7)',1.2); };
  const held=(f,a,d)=>[f.x+cos(a)*(f.r+d),f.y+sin(a)*(f.r+d)];
  const axe=(c,L)=>{ line(c,-L/2,0,L/2,0,'rgba(115,78,48,.98)',4); poly(c,[[L*0.2,2],[L*0.08,13],[L*0.62,12],[L*0.58,1]],'rgba(215,222,232,.98)','rgba(50,56,70,.95)',1.3); line(c,L*0.12,12.4,L*0.58,11.6,'#fff',1.4); };
  // 刀和斧：平时扛在前上方，刃朝前下。p 是出手的进度，不给就是平时的姿势。返回 [兵器中点 x, y, 角度]
  const wlen=(f,k)=>f.r*(k==='taiping'?2.1:k==='axe'?1.35:1.9), side=(f,a)=>{ const o=rec(f), k=cos(a); if(!o.sg || Math.abs(k)>0.3) o.sg=k<0?-1:1; return o.sg; };       // 对手在正上方或正下方时不换边，免得来回跳
  const wield=(f,a,sg,p,L)=>{ const mix=(u,v,q)=>u+(v-u)*q*q*(3-2*q), H=[-0.8,-0.55], U=[-1.15,-1.45], D=[0.75,1.0]; let h=H; if(p!==undefined){ if(p<0.12){ const q=p/0.12; h=[mix(H[0],U[0],q),mix(H[1],U[1],q)]; } else if(p<0.38){ const q=(p-0.12)/0.26; h=[mix(U[0],D[0],q),mix(U[1],D[1],q)]; } else if(p<0.56) h=D; else { const q=(p-0.56)/0.44; h=[mix(D[0],H[0],q),mix(D[1],H[1],q)]; } } else h=[H[0],H[1]+0.05*sin(T()*3)];
    const g=a+sg*h[0], d=a+sg*h[1]; return [f.x+cos(g)*(f.r+1)+cos(d)*L*0.36, f.y+sin(g)*(f.r+1)+sin(d)*L*0.36, d]; };
  const wdraw=(c,k,w,L,sg)=>{ if(k==='axe') at(c,w[0],w[1],w[2],()=>{ c.scale(1,sg); axe(c,L); }); else arm(c,k,w[0],w[1],w[2],L,1,sg); };
  const ready=(c,f,a,k)=>{ if(out(f)) return; const sg=side(f,a), L=wlen(f,k); wdraw(c,k,wield(f,a,sg,undefined,L),L,sg); };
  const eye=(c,x,y,r,col,al)=>{ c.fillStyle=rgba('255,255,255',al); c.beginPath(); c.moveTo(x-r,y); c.quadraticCurveTo(x,y-r*0.95,x+r,y); c.quadraticCurveTo(x,y+r*0.95,x-r,y); c.fill(); c.strokeStyle=rgba(col,al); c.lineWidth=1.3; c.stroke(); disc(c,x,y,r*0.42,rgba(col,al)); };
  const ghosts=(f,o,fn)=>{ for(let i=0;i<o.trail.length;i++) fn(o.trail[i][0],o.trail[i][1],(i+1)/o.trail.length); };

  // 机甲：两条腿、两条胳膊（左拳右炮）、肩甲、驾驶舱框、背后喷口。蓝图模式只画线
  function mech(c,f,a,o,al,wire,hp){ const r=f.r, st=sin(T()*9)*min(1,Math.hypot(f.vx,f.vy)/90)*4, L='70,78,96', H='120,130,150', G='255,190,95';
    const F=(p,col)=> wire ? poly(c,p,null,rgba('120,220,255',al),1.3) : poly(c,p,rgba(col,al),rgba('16,18,26',al),1.5);
    c.save(); c.translate(f.x,f.y);
    for(const k of [-1,1]){ const s=st*k; F([[k*r*0.3,r*0.75],[k*r*0.95,r*0.75],[k*r*1.0,r*1.35+s],[k*r*0.4,r*1.35+s]],H); F([[k*r*0.22,r*1.35+s],[k*r*1.18,r*1.35+s],[k*r*1.3,r*1.62+s],[k*r*0.2,r*1.62+s]],L); }
    if(!wire) for(const k of [-1,1]) flame(c,k*r*0.75,-r*0.2,PI/2+k*0.25,r*(0.9+0.3*sin(T()*30+k)),r*0.2,'255,150,60',al*0.8);
    F([[-r*1.05,-r*0.75],[-r*0.55,-r*1.2],[r*0.55,-r*1.2],[r*1.05,-r*0.75],[r*1.15,r*0.55],[r*0.6,r*1.0],[-r*0.6,r*1.0],[-r*1.15,r*0.55]],L);
    c.restore();
    return ()=>{ c.save(); c.translate(f.x,f.y);
      for(const k of [-1,1]){ F([[k*r*0.8,-r*1.1],[k*r*1.55,-r*0.95],[k*r*1.7,-r*0.3],[k*r*1.0,-r*0.15]],H); if(!wire) line(c,k*r*1.0,-r*0.82,k*r*1.5,-r*0.72,rgba(G,al),2.5);
        c.save(); c.translate(k*r*1.38,-r*0.25); c.rotate(a); if(k>0){ F([[-r*0.1,-r*0.24],[r*0.95,-r*0.24],[r*0.95,r*0.24],[-r*0.1,r*0.24]],L); F([[r*0.95,-r*0.32],[r*1.2,-r*0.32],[r*1.2,r*0.32],[r*0.95,r*0.32]],H); if(!wire) disc(c,r*1.2,0,r*0.14,rgba(G,al*(0.6+0.4*sin(T()*8)))); }
        else { F([[-r*0.1,-r*0.2],[r*0.65,-r*0.2],[r*0.65,r*0.2],[-r*0.1,r*0.2]],L); F([[r*0.6,-r*0.36],[r*1.08,-r*0.36],[r*1.18,0],[r*1.08,r*0.36],[r*0.6,r*0.36]],H); } c.restore(); }
      F([[-r*0.42,-r*1.16],[-r*0.3,-r*1.5],[r*0.3,-r*1.5],[r*0.42,-r*1.16]],H); if(!wire){ line(c,-r*0.26,-r*1.32,r*0.26,-r*1.32,rgba('120,235,255',al),3.2); line(c,r*0.24,-r*1.5,r*0.42,-r*1.85,rgba(H,al),1.6); }
      F([[-r*0.72,r*0.42],[r*0.72,r*0.42],[r*0.5,r*0.98],[-r*0.5,r*0.98]],H);
      if(!wire && hp<0.6){ const n=hp<0.3?3:2; for(let i=0;i<n;i++){ const x=(hs(3,i)-0.5)*r*1.6, y=(hs(5,i)-0.5)*r*1.4; c.strokeStyle=rgba('15,15,20',al); c.lineWidth=1.8; c.beginPath(); c.moveTo(x,y); c.lineTo(x+6,y+5); c.lineTo(x+3,y+10); c.lineTo(x+9,y+15); c.stroke(); } }
      c.restore(); }; }

  const G='255,215,120';
  const BACK={
    alchemy(c,f,s){ orbit(f,3,f.r+9,1.6,(x,y,g,i)=>{ disc(c,x,y,4,rgba(['130,230,150','120,210,255','255,110,90'][i],.95)); disc(c,x-1.2,y-1.2,1.2,'rgba(255,255,255,.8)'); }); if(f.sk.buffT>0) upflame(c,f,5,20,f.dmgMult>1?'255,90,70':'110,210,255',.75); },
    swordArray(c,f){ for(const k of [-1,1]) arm(c,'goldSword',f.x,f.y-3,-PI/2+k*0.7,f.r*4); },
    skyChain(c,f){ orbit(f,10,f.r+5,-0.9,(x,y,g,i)=>at(c,x,y,g+PI/2,()=>{ c.strokeStyle='rgba(205,208,222,.85)'; c.lineWidth=1.8; c.beginPath(); if(i%2){ c.moveTo(-4,0); c.lineTo(4,0); } else c.ellipse(0,0,4.5,2.6,0,0,TAU); c.stroke(); })); },
    shackles(c,f,s){ const b=f.sk.broken||0; if(b>0) upflame(c,f,3+b,10+b*5,'255,190,90',.35+b*0.09); },
    cellRanged(c,f){ c.strokeStyle='rgba(120,160,255,.75)'; c.lineWidth=2; for(let i=0;i<14;i++){ const g=i*TAU/14+0.12*sin(T()*4+i), q=f.r+7+2*sin(T()*6+i*1.7); c.beginPath(); c.moveTo(f.x+cos(g)*f.r,f.y+sin(g)*f.r); c.lineTo(f.x+cos(g+0.12)*q,f.y+sin(g+0.12)*q); c.stroke(); } },
    spiritFire(c,f){ upflame(c,f,6,22,'80,235,150',.75); },
    rapidCast(c,f,s){ rune(c,f.x,f.y,f.r+11+(f.sk.n||0)*2,'190,150,255',.35+0.18*(f.sk.n||0),T()*1.2,6); },
    eternal(c,f){ const g=min(1,T()*0.03); for(let k=0;k<3;k++) at(c,f.x,f.y,T()*0.5+k*PI/3,()=>{ c.strokeStyle=rgba('150,240,200',.35+0.35*g); c.lineWidth=1.8; c.beginPath(); c.ellipse(0,0,f.r+10+g*6,f.r*0.55,0,0,TAU); c.stroke(); }); },
    execute(c,f){ for(let i=0;i<5;i++){ const g=i*1.257+0.3, q=f.r+9+3*sin(T()*3+i); line(c,f.x+cos(g)*f.r,f.y+sin(g)*f.r,f.x+cos(g+0.25)*q,f.y+sin(g+0.25)*q,'rgba(255,70,90,.8)',1.6); } },
    qixue(c,f){ const k=min(1,f.maxHp/((f.sk.base||f.maxHp)*2)); upflame(c,f,6,10+k*18,'255,80,75',.6); },
    chronoCicada(c,f){ cicadaWing(c,f,0.14*sin(T()*22)); },
    homestead(c,f){ at(c,f.x,f.y,T()*0.5,()=>{ c.fillStyle='rgba(190,150,60,.85)'; for(let i=0;i<8;i++){ c.rotate(TAU/8); c.fillRect(f.r-1,-4,7,8); } }); },
    enshrine(c,f){ const n=min(8,3+(f.sk.stacks||0)); orbit(f,n,f.r+12,1.1,(x,y,g)=>edict(c,x,y,g+PI/2)); },
    prison(c,f){ for(let i=0;i<6;i++){ const g=i*TAU/6+T()*0.25; tentacle(c,f.x+cos(g)*f.r*0.8,f.y+sin(g)*f.r*0.8,f.x+cos(g+0.3)*(f.r+15),f.y+sin(g+0.3)*(f.r+15),'120,135,165',.9,i*1.7,5); } },
    meleeSwing(c,f){ if(f.fleeing) ghosts(f,rec(f),(x,y,u)=>disc(c,x,y,f.r*0.9,rgba('110,200,95',.16*u))); },
    devourHeaven(c,f,s){ const k=(f.sk.eaten||0)/s.cap; for(let i=0;i<5;i++){ const u=(T()*0.8+i*0.2)%1, g=i*1.257+u*2.4, q=f.r+34*(1-u); disc(c,f.x+cos(g)*q,f.y+sin(g)*q,3.2*u+1,rgba('185,110,255',.3+0.6*u)); } if(k>0) ring(c,f.x,f.y,f.r+7,rgba('150,80,230',.25+0.3*k),6); },
    abyssSun(c,f,s){ const up=min(1,(f.sk.age||0)/s.rise); for(let i=0;i<10;i++){ const g=i*TAU/10+T()*0.6; flame(c,f.x+cos(g)*f.r,f.y+sin(g)*f.r,g,6+12*up,4,i%2?'255,130,40':'60,20,10',.85); } },
    spiritShock(c,f){ for(let i=0;i<2;i++){ const u=(T()*0.7+i*0.5)%1; ring(c,f.x,f.y,f.r+2+u*18,rgba('150,210,255',.6*(1-u)),2); } },
    aura(c,f,s){ rune(c,f.x,f.y,s.radius,'110,200,255',.2,T()*0.25,8); ring(c,f.x,f.y,f.r+7,'rgba(130,215,255,.7)',2); const u=(T()*0.45)%1; ring(c,f.x,f.y,f.r+u*(s.radius-f.r),rgba('130,215,255',.35*(1-u)),2.5); },
    none(c,f){ ghosts(f,rec(f),(x,y,u)=>disc(c,x,y,f.r*(0.5+0.4*u),rgba('141,153,174',.17*u))); for(let i=0;i<7;i++){ const g=i*TAU/7, q=f.r+1; at(c,f.x+cos(g)*q,f.y+sin(g)*q,g,()=>poly(c,[[-5,-8],[5,-5],[6,5],[-5,8]],'rgba(105,115,134,.98)','rgba(30,34,44,.9)',1.3)); } },
    revolver(c,f){ orbit(f,4,f.r+13,0.8,(x,y,g,i)=>at(c,x,y,g+PI/2,()=>{ c.fillStyle='rgba(60,45,95,.95)'; c.fillRect(-4.5,-7,9,14); c.strokeStyle='rgba(225,200,255,.9)'; c.lineWidth=1.2; c.strokeRect(-4.5,-7,9,14); star(c,0,0,3,'235,215,255',.95,0,4); })); },
    chipScan(c,f){ const g=T()*2.2; ring(c,f.x,f.y,f.r+9,'rgba(110,255,190,.35)',1.2); ring(c,f.x,f.y,f.r+9,'rgba(120,255,200,.95)',2.5,g,g+0.9); for(let i=0;i<8;i++){ const q=i*PI/4; line(c,f.x+cos(q)*(f.r+5),f.y+sin(q)*(f.r+5),f.x+cos(q)*(f.r+8),f.y+sin(q)*(f.r+8),'rgba(110,255,190,.7)',1.6); } },
    paperman(c,f){ orbit(f,3,f.r+11,-0.9,(x,y,g,i)=>doll(c,x,y,0.25*sin(T()*4+i*2),0.95)); },
    painPower(c,f){ const k=1-f.hp/f.maxHp; for(let i=0;i<9;i++){ const g=i*TAU/9+0.2, L=6+k*15+2*sin(T()*8+i); poly(c,[[f.x+cos(g-0.16)*f.r,f.y+sin(g-0.16)*f.r],[f.x+cos(g)*(f.r+L),f.y+sin(g)*(f.r+L)],[f.x+cos(g+0.16)*f.r,f.y+sin(g+0.16)*f.r]],rgba('190,20,35',.6+0.35*k)); } },
    devour(c,f){ for(let k=0;k<3;k++){ c.strokeStyle='rgba(140,125,255,.75)'; c.lineWidth=2.4; c.beginPath(); for(let i=0;i<=10;i++){ const g=-T()*3+k*2.094+i*0.16, q=f.r+15-i*1.5; i?c.lineTo(f.x+cos(g)*q,f.y+sin(g)*q):c.moveTo(f.x+cos(g)*q,f.y+sin(g)*q); } c.stroke(); } },
    nineDragons(c,f){ for(let k=0;k<3;k++){ const g=T()*1.3+k*2.094; dragon(c,Array.from({length:7},(_,i)=>[f.x+cos(g-0.7+i*0.12)*(f.r+9+2*sin(i+T()*5)),f.y+sin(g-0.7+i*0.12)*(f.r+9+2*sin(i+T()*5))]),5,.85); } },
    chain(c,f){ for(let i=0;i<4;i++){ const g=T()*1.8+i*PI/2, R=f.r+12, on=(f.sk.el||0)===i, x=f.x+cos(g)*R, y=f.y+sin(g)*R; orb(c,i,x,y,on?7.5:5,on?1:0.72); } },      // 四系分身绕身，亮的那个是下一发
    spearThrust(c,f,s,a){  },
    pierce(c,f){ for(let i=0;i<7;i++){ const u=(T()*0.4+i/7)%1; disc(c,f.x+sin(i*2.1+T())*f.r,f.y+f.r-u*(f.r*2+20),5*(1-u)+2,rgba('60,60,78',.55*(1-u))); } ring(c,f.x,f.y,f.r+5,'rgba(235,220,160,.4)',1.6); },
    rewind(c,f){ ring(c,f.x,f.y,f.r+9,'rgba(110,245,255,.55)',1.6); for(let i=0;i<12;i++){ const g=i*TAU/12; line(c,f.x+cos(g)*(f.r+6),f.y+sin(g)*(f.r+6),f.x+cos(g)*(f.r+9),f.y+sin(g)*(f.r+9),'rgba(150,250,255,.9)',i%3?1.2:2.4); } for(const [v,L] of [[-3,8],[-0.5,5]]){ const g=T()*v; disc(c,f.x+cos(g)*(f.r+9),f.y+sin(g)*(f.r+9),L*0.45,'rgba(200,255,255,.95)'); } },
    defiant(c,f){ const n=f.sk.rises||0; featherWing(c,f,5+min(5,n),f.r*(1.7+min(1.1,n*0.25)),0.16*sin(T()*6)); },
    berserk(c,f){ const k=1-f.hp/f.maxHp; if(k>0.15) upflame(c,f,6,8+k*22,k>0.6?'255,120,60':'205,220,245',.3+0.5*k); horns(c,f,'225,232,245',.95,f.r*0.65); },
    chargeNuke(c,f,s){ const p=max(0,1-f.sk.t/s.chargeTime); for(let i=0;i<Math.round(5+p*13);i++){ const u=(T()*(0.7+p)+hs(i,2))%1, g=hs(i,7)*TAU+u*1.2, q=f.r+(26+44*p)*(1-u); star(c,f.x+cos(g)*q,f.y+sin(g)*q,1.5+2.6*u,'205,150,255',u,g,4); } disc(c,f.x,f.y,f.r+4+p*9,rgba('165,90,255',.12+0.25*p)); },
    deepBlue(c,f){ for(let i=0;i<5;i++){ const u=(T()*0.9+i*0.2)%1, x=f.x+(hs(i,4)-0.5)*f.r*2.8, y=f.y+f.r-u*f.r*3; c.fillStyle=rgba('110,170,255',.9*(1-u)); c.fillRect(x-4,y-1.2,8,2.4); c.fillRect(x-1.2,y-4,2.4,8); } },
    grudge(c,f){ orbit(f,6,f.r+8,0.7,(x,y,g,i)=>{ if(i%2) at(c,x,y,g,()=>{ c.fillStyle='rgba(120,205,120,.95)'; c.beginPath(); c.ellipse(0,0,6,3,0,0,TAU); c.fill(); }); else { disc(c,x,y,3.8,'rgba(255,120,160,.98)'); disc(c,x-1,y-1,1.1,'rgba(255,255,255,.85)'); } }); },
    thunderDash(c,f){ ghosts(f,rec(f),(x,y,u)=>disc(c,x,y,f.r*0.85*u,rgba('185,166,245',.2*u))); for(let i=0;i<2;i++){ const g=Math.floor(T()*14)*2.3+i*3; bolt(c,f.x+cos(g)*f.r,f.y+sin(g)*f.r,f.x+cos(g+0.6)*(f.r+17),f.y+sin(g+0.6)*(f.r+17),'190,170,255',.9,i+4,1.4); } },
    seal(c,f){ at(c,f.x,f.y,T()*0.4,()=>{ for(let i=0;i<4;i++){ c.rotate(PI/2); c.fillStyle='rgba(225,75,60,.9)'; c.fillRect(f.r+4,-5,10,10); c.strokeStyle='rgba(255,225,150,.95)'; c.lineWidth=1.3; c.strokeRect(f.r+6,-3,6,6); } }); },
    demonBuddha(c,f){ if(f.sk.demon){ upflame(c,f,7,24,'150,20,50',.8); horns(c,f,'70,10,25',.98,f.r*0.8); } else { ring(c,f.x,f.y-3,f.r+10,rgba(G,.75),3); for(let i=0;i<14;i++){ const g=i*TAU/14+T()*0.2; line(c,f.x+cos(g)*(f.r+13),f.y-3+sin(g)*(f.r+13),f.x+cos(g)*(f.r+(i%2?18:22)),f.y-3+sin(g)*(f.r+(i%2?18:22)),rgba(G,.7),2); } } },
    elements(c,f){ orbit(f,3,f.r+12,2,(x,y,g,i)=>{ const on=(f.sk.n||0)%3===i, z=on?1.35:0.8; if(i===0) flame(c,x,y+4,-PI/2,14*z,4*z,'255,110,50',.95); else if(i===1) bolt(c,x-5*z,y-6*z,x+5*z,y+6*z,'255,235,110',.95,3,1.2*z); else { disc(c,x,y,5*z,'rgba(75,35,140,.95)'); ring(c,x,y,5*z,'rgba(190,140,255,.95)',1.3); } }); },
    gale(c,f){ const k=min(1,f.speed/420); ghosts(f,rec(f),(x,y,u)=>disc(c,x,y,f.r*(0.4+0.5*u),rgba('190,235,245',.2*u*k))); for(let i=0;i<3;i++){ const g=T()*(4+k*10)+i*2.094; ring(c,f.x,f.y,f.r+6+i*4,rgba('200,240,250',.4+0.4*k),2,g,g+1.2+k); } },
    goldenBody(c,f){ if(f.sk.form>0){ for(let i=0;i<16;i++){ const g=i*TAU/16+T()*0.35; poly(c,[[f.x+cos(g-0.07)*f.r,f.y+sin(g-0.07)*f.r],[f.x+cos(g)*(f.r+(i%2?14:24)),f.y+sin(g)*(f.r+(i%2?14:24))],[f.x+cos(g+0.07)*f.r,f.y+sin(g+0.07)*f.r]],rgba('255,220,110',.8)); } } else ring(c,f.x,f.y,f.r+7,'rgba(245,208,107,.35)',2,T(),T()+4.2); },
    slasher(c,f){ ghosts(f,rec(f),(x,y,u)=>disc(c,x,y,f.r*0.8*u,rgba('30,32,44',.22*u))); if(f.revived) upflame(c,f,5,14,'170,20,30',.6); },
    shield(c,f){ orbit(f,6,f.r+13,0.45,(x,y,g,i)=>at(c,x,y,g+T()*0.4,()=>poly(c,[[-6,-3],[-1,-7],[6,-3],[5,5],[-3,6]],'rgba(140,100,55,.97)','rgba(50,34,16,.9)',1.3))); },
    summon(c,f){ rune(c,f.x,f.y,f.r+13,'70,225,200',.65,T()*0.7,5); },
    astralGuard(c,f){ orbit(f,7,f.r+18,0.3,(x,y,g,i)=>star(c,x,y,2+hs(i,1)*1.6,'190,205,255',.45+0.4*sin(T()*4+i),g,4)); },
    meteorTear(c,f){ for(let i=0;i<4;i++){ const u=(T()*0.55+i*0.25)%1, g=i*1.6, x=f.x+cos(g)*(f.r+12)+18*(1-u)-9, y=f.y+sin(g)*(f.r+12)-22*(1-u)+11, al=sin(u*PI); line(c,x+9,y-11,x,y,rgba('155,235,205',.7*al),1.8); disc(c,x,y,2.4,rgba('235,255,245',al)); } },
    palace(c,f){ const y=f.y-f.r*0.55, r=f.r; c.fillStyle='rgba(180,130,55,.9)'; c.beginPath(); c.moveTo(f.x-r*1.6,y+3); c.quadraticCurveTo(f.x-r*0.8,y-r*0.3,f.x,y-r*1.0); c.quadraticCurveTo(f.x+r*0.8,y-r*0.3,f.x+r*1.6,y+3); c.closePath(); c.fill(); for(const k of [-1,1]){ c.fillRect(f.x+k*r*1.2-2.5,y+2,5,r*1.5); } },
    otherSelf(c,f){ for(let i=0;i<3;i++) ring(c,f.x,f.y,f.r+4+i*4+2*sin(T()*6+i),rgba('255,225,140',.75-i*0.22),1.6,T()*(i%2?-3:3)+i,T()*(i%2?-3:3)+i+4.2); },
    selfDharma(c,f){ for(let i=0;i<12;i++){ const g=i*TAU/12+T()*0.5; flame(c,f.x+cos(g)*(f.r-1),f.y+sin(g)*(f.r-1),g,9+4*sin(T()*6+i*2),4.5,'255,190,60',.8); } },
    petEvolve(c,f){ const p=f.sk.pet; if(p&&p.alive()&&f.sk.cmdT>0) rune(c,p.x,p.y,p.r+12,'255,120,90',.7,T()*3,5); ring(c,f.x,f.y,f.r+6,'rgba(158,224,77,.55)',2,T()*1.5,T()*1.5+4); },
    mark(c,f){ rune(c,f.x,f.y,f.r+10,'190,70,230',.4,-T()*0.9,6); orbit(f,3,f.r+11,0.8,(x,y)=>{ c.fillStyle='rgba(245,232,205,.95)'; c.fillRect(x-2,y-2,4,8); flame(c,x,y-2,-PI/2+0.15*sin(T()*9+x),11,3.2,'255,130,55',.95); }); },
    entangle(c,f){ for(let i=0;i<6;i++){ const g=i*TAU/6+0.2*sin(T()*2+i); vine(c,f.x+cos(g)*f.r*0.8,f.y+sin(g)*f.r*0.8,f.x+cos(g+0.5)*(f.r+14),f.y+sin(g+0.5)*(f.r+14),.9,i); } },
    hiddenForce(c,f){ for(let i=0;i<3;i++){ const g=T()*1.8+i*2.094; ring(c,f.x,f.y,f.r+5+i*3,'rgba(230,195,150,.6)',2.2,g,g+1.3); } },
    deduce(c,f){ at(c,f.x,f.y,T()*0.35,()=>{ for(let i=0;i<8;i++){ c.rotate(TAU/8); for(let k=0;k<3;k++){ const y=f.r+5+k*3.6; c.strokeStyle='rgba(205,222,250,.85)'; c.lineWidth=1.7; c.beginPath(); if((i>>k)&1){ c.moveTo(-5,y); c.lineTo(5,y); } else { c.moveTo(-5,y); c.lineTo(-1.4,y); c.moveTo(1.4,y); c.lineTo(5,y); } c.stroke(); } } }); },
    blink(c,f){ ghosts(f,rec(f),(x,y,u)=>disc(c,x,y,f.r*0.9*u,rgba('150,100,225',.2*u))); for(let i=0;i<4;i++){ const g=i*1.571+T()*0.8; flame(c,f.x+cos(g)*f.r,f.y+sin(g)*f.r,g+0.8,15,4,'140,90,220',.65); } },
    breakBead(c,f,s){ const n=f.sk.breaks||0; if(n) upflame(c,f,3+n,8+n*5,'255,165,80',.35+n*0.1); const g=T()*2.4, x=f.x+cos(g)*(f.r+11), y=f.y+sin(g)*(f.r+11), q=min(1,(f.sk.charge||0)/s.fill); disc(c,x,y,4+q*3.5,rgba('255,150,60',.35)); disc(c,x,y,4,'rgba(255,215,150,.98)'); },
    williamCells(c,f){ for(let i=0;i<9;i++){ const g=i*TAU/9+T()*0.2, q=5+2*sin(T()*3+i*1.8); disc(c,f.x+cos(g)*(f.r+1),f.y+sin(g)*(f.r+1),q,'rgba(235,135,155,.95)'); disc(c,f.x+cos(g)*(f.r+2),f.y+sin(g)*(f.r+2),q*0.4,'rgba(150,45,75,.9)'); } },
    wushiBell(c,f){ const r=f.r, sw=(f.sk.ring>0?sin(T()*40)*0.12:0); at(c,f.x,f.y,sw,()=>{ c.fillStyle='rgba(200,155,60,.5)'; c.strokeStyle='rgba(255,215,120,.9)'; c.lineWidth=2.4; c.beginPath(); c.moveTo(-r*1.45,r*1.15); c.quadraticCurveTo(-r*1.15,r*0.4,-r*1.1,-r*0.45); c.quadraticCurveTo(-r*0.9,-r*1.5,0,-r*1.5); c.quadraticCurveTo(r*0.9,-r*1.5,r*1.1,-r*0.45); c.quadraticCurveTo(r*1.15,r*0.4,r*1.45,r*1.15); c.closePath(); c.fill(); c.stroke(); }); },
    projectileAoe(c,f){ upflame(c,f,7,24,'255,95,45',.85); },
    heartDomain(c,f,s,a){ const R=tier('range',s.domain); for(let i=0;i<12;i++){ const u=(T()*0.16+hs(i,3))%1, g=hs(i,8)*TAU+T()*0.25; snow(c,f.x+cos(g)*R*u,f.y+sin(g)*R*u,4,'200,228,255',.75*sin(u*PI),T()+i); } },
    fortune(c,f){ for(let i=0;i<6;i++){ const u=(T()*0.45+i/6)%1, x=f.x+sin(i*2.4+T()*1.5)*(f.r+6), y=f.y+f.r-u*(f.r*2+18); at(c,x,y,0,()=>{ c.fillStyle=rgba('255,210,90',.9*sin(u*PI)); c.beginPath(); c.ellipse(0,0,3.6*Math.abs(cos(T()*4+i))+0.6,3.8,0,0,TAU); c.fill(); }); } },
    lingeringPoison(c,f){ for(let i=0;i<6;i++){ const u=(T()*0.5+i/6)%1, x=f.x+sin(i*1.9+T())*(f.r+4), y=f.y+f.r*0.7-u*(f.r*2+12); ring(c,x,y,2+3.4*u,rgba('150,225,90',.9*sin(u*PI)),1.4); } },
    ghostRealm(c,f){ disc(c,f.x,f.y,f.r+15,'rgba(110,6,12,.32)'); ring(c,f.x,f.y,f.r+15,'rgba(170,16,24,.5)',1.2); orbit(f,6,f.r+13,-0.35,(x,y,g,i)=>{ const u=min(1,max(0,sin(T()*1.7+i*2.3)*2.4+1.3)); if(u<0.08){ line(c,x-5,y,x+5,y,'rgb(190,20,28)',1.6); return; } c.save(); c.translate(x,y); c.scale(1,u); c.fillStyle='rgb(26,2,5)'; c.strokeStyle='rgb(214,26,34)'; c.lineWidth=1.4; c.beginPath(); c.moveTo(-7,0); c.quadraticCurveTo(0,-7.5,7,0); c.quadraticCurveTo(0,7.5,-7,0); c.fill(); c.stroke(); disc(c,0,0,2.7,'rgb(236,36,40)'); disc(c,0,0,1.1,'rgb(12,2,4)'); c.restore(); }); const d=f.sk.dom; if(d) for(let i=0;i<9;i++){ const g=hs(i,3)*TAU, q=hs(i,6)*78, bl=hs(i+Math.floor(T()*1.5),9)<0.75; if(bl) eye(c,d.x+cos(g)*q,d.y+sin(g)*q,6+hs(i,5)*4,'205,20,30',.55); } },
    nova(c,f,s){ const k=max(0,min(1,f.dmgMult-1)), p=max(0,1-f.sk.t/s.cd); upflame(c,f,7,12+k*20,'255,190,95',.45+0.35*k); ring(c,f.x,f.y,f.r+4+(1-p)*24,rgba('235,165,90',.7*p),2.4); },
    painChain(c,f){ const k=(f.sk.pain||0)/100; orbit(f,3,f.r+7,-1.3,(x,y,g)=>chain(c,x,y,x+cos(g+0.7)*20,y+sin(g+0.7)*20,k>=1?'255,90,90':'195,200,212',.9)); },
    prophet(c,f){ rune(c,f.x,f.y,f.r+12,'150,235,255',f.blocks>0?.75:.3,T()*0.5,3); },
    lieyuan(c,f,s,a){ const n=f.sk.n||2; for(let i=0;i<n;i++){ const o=(i-(n-1)/2)*8; const x=f.x-cos(a)*(f.r+8)-sin(a)*o, y=f.y-sin(a)*(f.r+8)+cos(a)*o; line(c,x-cos(a)*9,y-sin(a)*9,x+cos(a)*7,y+sin(a)*7,'rgba(165,200,255,.95)',3); } },
    originWill(c,f){ for(let k=0;k<3;k++){ const R=f.r+9+k*6, tl=0.5+k*1.05; at(c,f.x,f.y,tl,()=>{ c.strokeStyle='rgba(255,225,150,.45)'; c.lineWidth=1.3; c.beginPath(); c.ellipse(0,0,R,R*0.5,0,0,TAU); c.stroke(); const g=T()*(1.8-k*0.4)+k; disc(c,cos(g)*R,sin(g)*R*0.5,3.6-k*0.5,['rgba(255,200,110,.98)','rgba(150,200,255,.98)','rgba(255,150,140,.98)'][k]); }); } },
    spacetime(c,f){ for(let k=0;k<2;k++) at(c,f.x,f.y,(k?-1:1)*T()*0.9+k,()=>{ c.strokeStyle='rgba(125,235,235,.7)'; c.lineWidth=1.8; c.beginPath(); c.ellipse(0,0,f.r+12,f.r*0.7,0,0,TAU); c.stroke(); }); for(let i=0;i<5;i++){ const u=(T()*0.6+i*0.2)%1; disc(c,f.x+sin(i*3)*4*(1-u),f.y-f.r-16+u*14,1.6,rgba('220,255,255',.9*(1-u))); } },
    soulDevour(c,f){ if(f.sk.got>0.08) upflame(c,f,5,12+40*f.sk.got,'175,35,70',.55); },
    counter(c,f){ orbit(f,6,f.r+11,f.counterT>0?3:0.8,(x,y,g)=>at(c,x,y,g,()=>{ poly(c,[[-2.5,-8],[3,-5],[3,5],[-2.5,8]],rgba('190,255,232',f.counterT>0?.95:.55),'rgba(70,180,140,.95)',1.2); })); },
    drain(c,f){ soulWing(c,f,rec(f)); },
    beheading(c,f){ const r=f.r, col=lit()?'22,26,40':'44,54,80', rim=lit()?'22,26,40':'108,126,162'; c.fillStyle=rgba(col,.6); c.beginPath(); c.ellipse(f.x,f.y+r*0.95,r*1.55,r*0.5,0,0,TAU); c.fill(); for(let i=0;i<2;i++){ const u=(T()*0.5+i*0.5)%1; c.strokeStyle=rgba(rim,.8*(1-u)); c.lineWidth=1.4; c.beginPath(); c.ellipse(f.x,f.y+r*0.95,r*(0.8+u*1.1),r*(0.26+u*0.36),0,0,TAU); c.stroke(); }
      for(let i=0;i<6;i++){ const k=i<3?-1:1, n=i%3, x=f.x+k*r*(0.75+n*0.28), h=r*(1.5-n*0.35)*(0.85+0.15*sin(T()*2.2+i*1.7)), y0=f.y+r*0.95, tx=x+k*(2+2*sin(T()*1.8+i)), ty=y0-h; line(c,x,y0,tx,ty,rgba(rim,.9),4.6); line(c,x,y0,tx,ty,rgba(col,1),2.8); for(let j=-1;j<=1;j++) line(c,tx,ty,tx+j*2.6-k*1.5,ty-5,rgba(rim,.9),1.5); } },      // 脚下是死海，死者的手从水里伸出来
    geneLock(c,f){ const n=f.sk.stage||0; if(n>=4){ wing(c,f,'150,40,30',.85,f.r*2.5,0.16*sin(T()*7)); horns(c,f,'240,214,170',.95,f.r*0.75); } if(n) for(const k of [-1,1]) for(let i=0;i<2+n;i++){ const u=(i+0.5)/(2+n), x=f.x+k*u*f.r*1.05; flame(c,x,f.y-Math.sqrt(max(0,1-u*u))*f.r*0.75,-PI/2+k*u*0.5,(9+n*6)*(0.75+0.35*sin(T()*10+i*1.9+k)),f.r*0.28,k<0?'255,60,44':'255,208,84',.35+n*0.13); } },
    thirdEye(c,f){ const h=f.sk.on?min(1,(f.sk.heat||0)/4.5):0; for(let i=0;i<10;i++){ const g=i*TAU/10+T()*0.4; line(c,f.x+cos(g)*(f.r+4),f.y+sin(g)*(f.r+4),f.x+cos(g)*(f.r+9+h*9),f.y+sin(g)*(f.r+9+h*9),rgba('255,225,130',.5+0.45*h),2); } },
    turretShot(c,f){ for(let i=0;i<4;i++){ const g=PI/4+i*PI/2; line(c,f.x+cos(g)*f.r*0.6,f.y+sin(g)*f.r*0.6,f.x+cos(g)*(f.r+7),f.y+sin(g)*(f.r+7),'rgba(130,110,70,.95)',5); } }
  };
  const FRONT={
    skySplit(c,f,s,a){ if(!f.sk.wind) hand(f,a,f.r*2,(x,y,d,L)=>arm(c,'plainSword',x,y,d,L*1.12)); gourd(c,f); },
    meleeSwing(c,f,s,a){ if(!f.sk.swinging) hand(f,a,f.r*2.3,(x,y,d,L)=>arm(c,'bamboo',x,y,d,L)); },
    groupChat(c,f,s,a){ ready(c,f,a,'ringSaber'); },
    fortune(c,f,s,a){ ready(c,f,a,'taiping'); },
    spearThrust(c,f,s,a){ hand(f,a,f.r*2.8,(x,y,d,L)=>arm(c,'thunderSpear',x,y,d,L)); },
    beheading(c,f,s,a){ hand(f,a,f.r*2.2,(x,y,d,L)=>arm(c,'deadBlade',x,y,d,L)); },
    heartDomain(c,f,s,a){ hand(f,a,f.r*2.7,(x,y,d,L)=>arm(c,'snowSpear',x,y,d,L)); },
    soulDevour(c,f,s,a){ hand(f,a,f.r*2,(x,y,d,L)=>at(c,x,y,d,()=>{ line(c,-L*0.4,0,L*0.45,0,'rgba(20,14,18,.95)',6); line(c,-L*0.4,0,L*0.45,0,'rgba(105,72,82,1)',3.5); disc(c,L*0.5,0,5.5,'rgba(215,60,95,1)'); disc(c,L*0.5-1,-1,2,'rgba(255,205,215,1)'); })); },
    runeMines(c,f,s,a){ const ms=f.sk.mines||[], m=ms[ms.length-1];
      if(m && !m.dead && m.age<0.32){ const u=m.age/0.32, g=a+0.95, x=f.x+cos(g)*(f.r+1)+cos(a+0.28)*f.r*1.3, y=f.y+sin(g)*(f.r+1)+sin(a+0.28)*f.r*1.3, mx=(x+m.x)/2-(m.y-y)*0.22, my=(y+m.y)/2+(m.x-x)*0.22;      // 落笔：一道金墨从笔锋甩到源纹上
        for(const [col,w] of [['40,26,20',6],['255,205,110',2.6]]){ c.lineCap='round'; q2(c,[x,y,mx,my,m.x,m.y],rgba(col,(1-u)*0.9),w*(1-u*0.5)); } }
      hand(f,a,f.r*2.1,(x,y,d,L)=>arm(c,'tianyuan',x,y,d,L)); },
    rapidCast(c,f,s,a){ hand(f,a,f.r*1.5,(x,y,d,L)=>at(c,x,y,d,()=>{ line(c,-L*0.45,0,L*0.45,0,'rgba(120,85,150,1)',3); star(c,L*0.5,0,6,'225,195,255',1,T()*3,4); })); },
    snipe(c,f,s,a){ const p=held(f,a+0.5,-2); rifle(c,p[0],p[1],a,f.r/27); }, revolver(c,f,s,a){ const p=held(f,a+0.45,6); revolver(c,p[0],p[1],a,f.r/21); }, turretShot(c,f,s,a){ gun(c,f,a,f.r*0.9,'150,120,60'); },
    slasher(c,f,s,a){ const p=held(f,a+0.7,4); at(c,p[0],p[1],a,()=>{ line(c,-9,0,0,0,'rgba(60,44,36,.98)',4.5); poly(c,[[0,-3],[16,-2],[21,2],[0,3]],'rgba(232,238,246,.98)','rgba(60,66,80,.95)',1.1); }); },
    thirteenArrows(c,f,s,a){ const p=held(f,a,3); at(c,p[0],p[1],a,()=>{ c.strokeStyle='rgba(165,120,70,.98)'; c.lineWidth=3; c.beginPath(); c.arc(-9,0,19,-1.15,1.15); c.stroke(); const x=-9+19*cos(1.15), y=19*sin(1.15); c.strokeStyle='rgba(240,240,230,.9)'; c.lineWidth=1.2; c.beginPath(); c.moveTo(x,-y); c.lineTo(x-6,0); c.lineTo(x,y); c.stroke(); if(f.sk.left>0) line(c,x-6,0,15,0,'rgba(245,238,210,.95)',2); }); },
    painChain(c,f,s,a){ ready(c,f,a,'axe'); },
    crystalArmor(c,f){ if(f.shield>0) for(let i=0;i<6;i++){ const g=-PI/2+i*PI/3, q=f.r+5; at(c,f.x+cos(g)*q,f.y+sin(g)*q,g,()=>poly(c,[[-4,-8],[3,-5],[8,0],[3,5],[-4,8]],rgba('140,215,255',.45+0.45*f.shield/f.maxShield),'rgba(235,250,255,.9)',1.2)); } },
    thirdEye(c,f){ at(c,f.x,f.y-f.r*0.72,PI/2,()=>eye(c,0,0,6.5,'235,150,40',1)); }, execute(c,f){ disc(c,f.x,f.y,2.6+sin(T()*5),'rgba(255,60,90,.95)'); },
    ghostRealm(c,f){ bloodEye(c,f.x,f.y-f.r*0.72,5.2); }, shield(c,f){ if(f.shield>0){ c.beginPath(); for(let i=0;i<6;i++){ const g=i*PI/3+PI/6; c[i?'lineTo':'moveTo'](f.x+cos(g)*(f.r+9),f.y+sin(g)*(f.r+9)); } c.closePath(); c.fillStyle=rgba('255,205,100',.14); c.fill(); } }
  };
  // 召唤物按角色 id 取
  const IDBACK={ pet(c,f){ ears(c,f,'rgba(110,180,50,.98)'); const g=T()*7; line(c,f.x-f.r*0.8,f.y+f.r*0.5,f.x-f.r*1.6,f.y+f.r*0.2+4*sin(g),'rgba(110,180,50,.95)',4); }, doudou(c,f){ ears(c,f,'rgba(240,235,225,.98)'); line(c,f.x-f.r*0.8,f.y+f.r*0.4,f.x-f.r*1.5,f.y-f.r*0.2+4*sin(T()*14),'rgba(240,235,225,.98)',5); },
    minion(c,f){ ring(c,f.x,f.y-f.r-4,f.r*0.6,'rgba(120,255,225,.85)',2); wing(c,f,'90,225,200',.5,f.r*1.6,0.15*sin(T()*9)); }, paperman(c,f){ slip(c,f.x,f.y,0.12*sin(T()*8),f.r*2.3,f.r*2.7,.9,'70,130,60'); } };

  function gun(c,f,a,L,col){ at(c,f.x,f.y,a,()=>{ poly(c,[[f.r*0.55,-3.6],[f.r+L,-2.6],[f.r+L,2.6],[f.r*0.55,3.6]],rgba(col,.98),'rgba(15,17,24,.95)',1.3); poly(c,[[f.r+L-5,-4.2],[f.r+L,-4.2],[f.r+L,4.2],[f.r+L-5,4.2]],rgba(col,.98),'rgba(15,17,24,.95)',1.2); }); }
  // 左轮：侧面画。枪口朝左时上下翻过来，握把永远朝下
  function revolver(c,x,y,a,k){ at(c,x,y,a,()=>{ c.scale(k,cos(a)<0?-k:k); const st='92,98,116', dk='rgba(18,20,28,.95)';
    poly(c,[[-6,0],[-1,1],[-3,12],[-10,11]],'rgba(122,78,46,1)',dk,1);                                   // 木握把
    c.strokeStyle=rgba(st,1); c.lineWidth=1.4; c.beginPath(); c.arc(1.5,3.2,2.8,0,PI); c.stroke();          // 扳机护圈
    poly(c,[[-7,-4],[8,-4],[8,1.5],[-6,1.5]],rgba(st,1),dk,1);                                             // 枪身
    poly(c,[[8,-4],[19,-4],[19,-1],[8,-1]],rgba('150,158,178',1),dk,1); line(c,17.5,-4,17.5,-5.8,rgba(st,1),1.4);     // 短枪管、准星
    c.fillStyle='rgba(168,176,196,1)'; c.strokeStyle=dk; c.lineWidth=1; c.beginPath(); c.ellipse(2.5,-1.2,4.2,3.9,0,0,TAU); c.fill(); c.stroke(); for(let i=-1;i<2;i++) line(c,-0.6,-1.2+i*2.2,5.6,-1.2+i*2.2,'rgba(60,64,80,.9)',0.9);    // 转轮
    line(c,-6,-4,-8.5,-7.5,rgba(st,1),2); }); }                                                          // 击锤
  // 狙击枪：枪托、瞄准镜、细长枪管
  function rifle(c,x,y,a,k){ at(c,x,y,a,()=>{ c.scale(k,cos(a)<0?-k:k); const dk='rgba(18,20,28,.95)', bd='rgba(74,82,70,1)';
    poly(c,[[-20,-2],[-8,-2.5],[-8,2],[-13,3],[-20,7]],bd,dk,1); poly(c,[[-8,-3],[14,-3],[16,1.5],[-8,2.5]],bd,dk,1); poly(c,[[-6,2],[-2,2],[-4,9],[-8,8]],bd,dk,1);
    poly(c,[[2,2],[6,2],[5.5,7.5],[2,7.5]],'rgba(45,48,58,1)',dk,0.9); line(c,14,-1.4,42,-1.4,'rgba(120,128,146,1)',2); line(c,40,-1.4,45,-1.4,'rgba(60,66,82,1)',3.4);
    poly(c,[[-4,-8],[9,-8],[9,-5],[-4,-5]],'rgba(38,42,54,1)',dk,1); disc(c,9,-6.5,1.8,'rgba(255,110,110,1)'); line(c,0,-5,0,-3,dk,1.4); line(c,6,-5,6,-3,dk,1.4); }); }
  function vine(c,x0,y0,x1,y1,al,sd){ const dx=x1-x0, dy=y1-y0, d=Math.hypot(dx,dy)||1, n=max(4,Math.round(d/9)); c.strokeStyle=rgba('70,135,225',al); c.lineWidth=3; c.beginPath(); const P=[]; for(let i=0;i<=n;i++){ const u=i/n, j=sin(u*8+T()*4+sd)*min(7,d*0.12)*sin(u*PI); P.push([x0+dx*u-dy/d*j,y0+dy*u+dx/d*j]); i?c.lineTo(P[i][0],P[i][1]):c.moveTo(P[i][0],P[i][1]); } c.stroke();
    const g=Math.atan2(dy,dx); for(let i=2;i<P.length;i+=3) at(c,P[i][0],P[i][1],g+(i%2?0.9:-0.9),()=>{ c.fillStyle=rgba('150,205,255',al); c.beginPath(); c.ellipse(5,0,5,2.3,0,0,TAU); c.fill(); }); }
  function dragon(c,P,w,al){ if(P.length<2) return; c.lineCap='round'; for(let i=1;i<P.length;i++){ const u=i/(P.length-1); line(c,P[i-1][0],P[i-1][1],P[i][0],P[i][1],rgba('70,25,110',al),w*(0.35+u*0.9)); line(c,P[i-1][0],P[i-1][1],P[i][0],P[i][1],rgba('185,110,240',al*0.8),w*(0.12+u*0.35)); } c.lineCap='butt';
    const h=P[P.length-1], b=P[P.length-2], a=Math.atan2(h[1]-b[1],h[0]-b[0]); at(c,h[0],h[1],a,()=>{ poly(c,[[w*1.7,0],[0,-w],[-w*0.6,0],[0,w]],rgba('60,20,95',al),rgba('205,140,255',al),1.1); for(const k of [-1,1]) line(c,0,k*w*0.7,-w*1.7,k*w*1.5,rgba('215,165,255',al),1.6); disc(c,w*0.35,-w*0.3,1.3,rgba('255,90,90',al)); }); }

  /* ---------- 每帧开头：对比上一帧，找出新发生的事 ---------- */
  const rec=f=>{ let o=seen.get(f); if(!o){ o={hp:f.hp+f.shield, alive:true, trail:[], a:f.team==='L'?0:PI, tt:0}; seen.set(f,o); } return o; };
  function reset(){ parts=[]; strikes=[]; seen=new WeakMap(); exSeen=new WeakMap(); seed=1; }
  const colOf=f=>HCOL[f.c.skill.type] || (SKILLS[f.c.skill.type]||{}).beamColor || hexRgb(f.c.color);
  function hitFx(f,o){ const k=f.sk, ty=f.c.skill.type, s=f.c.skill;
    if(k.beam && k.beam!==o.beam){ const b=k.beam; let kind=HIT[ty]||'beam', col=colOf(f), ex=null;
      if(ty==='elements'){ kind=['flame','bolt','ghost'][b.el||0]; col=['255,120,60','255,235,110','170,120,255'][b.el||0]; }
      else if(ty==='demonBuddha'){ kind=k.demon?'demonBlade':'lotusSeal'; col=k.demon?'220,50,70':'255,220,130'; }
      else if(ty==='fortune' && k.slash>0) kind='bigslash';
      else if(ty==='mecha' && !k.had) kind='punch';
      ex={snd: ty==='elements' ? ['fire','','shadow'][b.el||0] : ty==='demonBuddha' ? (k.demon?'demon':'buddha') : ty}; o.sung=T(); if(ty==='blink') strike(kind,b.x,b.y,f.x,f.y,col,ex); else strike(kind,f.x,f.y,b.x,b.y,col,WPN[kind]?Object.assign({f,sg:side(f,Math.atan2(b.y-f.y,b.x-f.x))},ex):LIVE[kind]?Object.assign({f,e:fighters.find(q=>q.team!==f.team && Math.hypot(q.x-b.x,q.y-b.y)<q.r+8)},ex):ex); }
    o.beam=k.beam;
    if(k.ray && k.ray!==o.ray) strike(ty==='groupChat'?'bigslash':'beam',f.x,f.y,k.ray.x,k.ray.y,ty==='groupChat'?'255,150,80':'255,235,170',{snd:ty==='groupChat'?'':ty}), o.sung=T(); o.ray=k.ray;
    if(ty==='revolver'){ if(o.kt!==undefined && k.t>o.kt+0.1){ const g=o.a+0.45, q=f.r/21, x=f.x+cos(g)*(f.r+5)+cos(o.a)*20*q, y=f.y+sin(g)*(f.r+5)+sin(o.a)*20*q; strike('muzzle',x,y,x+cos(o.a)*9,y+sin(o.a)*9,'255,190,90',{snd:ty}); o.sung=T(); } o.kt=k.t; }
    if(ty==='snipe'){ if(k.shot && k.shot!==o.shot){ strike('tracer',f.x,f.y,k.shot.x,k.shot.y,'255,235,200',{snd:ty}); o.sung=T(); } o.shot=k.shot; }
    if(ty==='beheading'){ if(k.cut && k.cut!==o.cut) strike('guillotine',f.x,f.y,k.cut.who.x,k.cut.who.y,'200,214,232',{f,e:k.cut.who,snd:'execute',dur:0.62}); o.cut=k.cut; }
    if(ty==='prophet'){ if(k.ctr && k.ctr!==o.ctr) strike('knife',f.x,f.y,k.ctr.x,k.ctr.y,'150,235,255',{snd:'slasher'}); o.ctr=k.ctr; }
    if(ty==='skySplit'){ if(k.flash && k.flash!==o.flash){ strike('sky',k.flash.x,k.flash.y,k.flash.x+cos(Math.atan2(k.flash.ey-k.flash.y,k.flash.ex-k.flash.x))*1100,k.flash.y+sin(Math.atan2(k.flash.ey-k.flash.y,k.flash.ex-k.flash.x))*1100,'255,228,150',{w:s.width,snd:ty}); o.sung=T(); } o.flash=k.flash; }
    if(ty==='mecha'){ if(o.had && !k.had) burst(f.x,f.y,16,190,'150,160,180',4,0.7,4); o.had=k.had; }
    if(ty==='thirdEye'){ if(k.on && !(T()-o.sung<1.3)){ o.sung=T(); if(window.SFX) SFX.cast(ty,f.x/W); } }
    // 没有出手画面的技能（召唤、布阵、光环、回溯……）：冷却从快好了跳回一大截，就是刚放过。刚响过的不再响一次
    if(window.SFX && !f.isSummon){ const c=skillCD(f), t=c ? c.t : 0; if(c && o.ct!==undefined && o.ct<0.12 && t>o.ct+0.3 && !(T()-o.sung<0.5)){ o.sung=T(); SFX.cast(ty==='demonBuddha'?(k.demon?'demon':'buddha'):ty,f.x/W); } o.ct=t; } }
  function sync(){
    const now=T(); let dt=now-last; if(last<0 || dt<0 || dt>1.5){ reset(); dt=0; } last=now; if(dt<=0) return;
    for(const p of parts){ p.t+=dt; p.x+=p.vx*dt; p.y+=p.vy*dt; const q=Math.pow(0.06,dt); p.vx*=q; p.vy*=q; } parts=parts.filter(p=>p.t<p.life);
    for(const s of strikes) s.t+=dt; strikes=strikes.filter(s=>s.t<s.dur);
    for(const f of fighters){ const o=rec(f), al=f.alive();
      if(o.alive && !al){ o.fell=now; if(window.SFX && !f.isSummon) SFX.play('down',0.8,f.x/W); burst(f.x,f.y,14,170,hexRgb(f.c.color),4,0.6,4); burst(f.x,f.y,8,60,'150,155,170',7,0.7,2); }
      if(!o.alive && al){ if(window.SFX && !f.isSummon) SFX.play('revive',0.6,f.x/W); } if(!o.alive && al) burst(f.x,f.y,14,130,G,2.6,0.6,1);
      o.alive=al; if(!al){ o.hp=f.hp+f.shield; continue; }
      let e=null, bd=1e9; for(const u of fighters) if(u.team!==f.team && u.alive()){ const d=(u.x-f.x)*(u.x-f.x)+(u.y-f.y)*(u.y-f.y); if(d<bd){ bd=d; e=u; } }
      if(e){ let d=Math.atan2(e.y-f.y,e.x-f.x)-o.a; while(d>PI) d-=TAU; while(d<-PI) d+=TAU; o.a+=d*min(1,dt*12); }       // 武器慢慢转向最近的敌人
      const h=f.hp+f.shield, lost=o.hp-h; o.hp=h;
      if(lost>0 && window.SFX){ o.hurt=(o.hurt||0)+lost; if(o.hurt>=Math.max(3,f.maxHp*0.015)){ const ram=e && !e.isSummon && ['none','gale','soulSword'].includes(e.c.skill.type) && Math.sqrt(bd)<e.r+f.r+10; if(!ram || !SFX.cast(e.c.skill.type,f.x/W)) SFX.hit(o.hurt/f.maxHp, f.shield>0, f.x/W); o.hurt=0; } }      // 灼烧这种一点点掉的，攒够一下再响
      if(lost>=3){ const n=min(9,3+Math.round(lost/7)), g=e?Math.atan2(f.y-e.y,f.x-e.x):0, col=f.shield>0?'255,215,130':'255,150,110'; for(let i=0;i<n;i++){ const q=g+(rnd()-0.5)*1.9, v=90+rnd()*150; puff(f.x+cos(q)*f.r*0.7,f.y+sin(q)*f.r*0.7,cos(q)*v,sin(q)*v,0.22+rnd()*0.22,2.4+min(2,lost/30),col,1); } }
      else if(lost<=-f.maxHp*0.05) for(let i=0;i<5;i++) puff(f.x+(rnd()-0.5)*f.r*1.8,f.y+(rnd()-0.3)*f.r,0,-45-rnd()*30,0.7,3,'120,235,150',3);
      if(f.isSummon && !o.came){ o.came=true; if(window.SFX && fighters.some(u=>!u.isSummon && u.team===f.team && u.c.skill.type==='summon')) SFX.cast('summon',f.x/W); }
      o.tt+=dt; if(o.tt>0.035){ o.tt=0; o.trail.push([f.x,f.y]); if(o.trail.length>7) o.trail.shift(); }
      hitFx(f,o); }
    for(const ex of explosions) if(!exSeen.has(ex)){ let col='255,150,70', lo=false; for(const f of fighters) if(Math.hypot(f.x-ex.x,f.y-ex.y)<5 && ['nova','eternal','alchemy','aura','mecha','enshrine'].includes(f.c.skill.type)) col=f.c.skill.type==='mecha'?'255,160,70':hexRgb(f.c.color);
      if(col==='255,150,70') lo=fighters.some(f=>f.c.skill.type==='projectileAoe'); exSeen.set(ex,{col,lo,sd:rnd()*100}); if(window.SFX) SFX.play('boom',min(1,0.35+ex.r/160),ex.x/W); burst(ex.x,ex.y,12,ex.r*3.2,col,3,0.45,1); burst(ex.x,ex.y,4,ex.r,'120,110,110',8,0.6,2); }
  }
  /* ---------- 给引擎调用的几个入口 ---------- */
  function back(c,f){ const ty=f.c.skill.type, o=rec(f), s=f.c.skill; if(f.downT>0) return; c.save();
    if(ty==='mecha' && f.sk.on!==undefined){ if(f.sk.had && f.shield>0) o.front=mech(c,f,o.a,o,1,false,f.shield/f.maxShield); else if(f.sk.on && !f.sk.had){ const p=1-max(0,f.sk.build)/s.rebuild; o.front=mech(c,f,o.a,o,0.12+0.5*p,true,1); } else o.front=null; }
    const fn=IDBACK[f.c.id]||BACK[ty]; if(fn) fn(c,f,s,o.a); c.restore(); }
  function front(c,f){ const o=rec(f); if(f.downT>0) return; c.save(); if(o.front){ o.front(); o.front=null; } const fn=FRONT[f.c.skill.type]; if(fn) fn(c,f,f.c.skill,o.a); c.restore(); }
  function over(c){ c.save(); for(const s of strikes){ const p=s.t/s.dur; STRIKE[s.k](c,s,p,p<0.35?1:1-(p-0.35)/0.65); } for(const p of parts) drawPart(c,p); c.restore(); }
  function explosion(c,ex){ const p=ex.t/ex.max, i=exSeen.get(ex)||{col:'255,150,70',sd:1}, q=ease(p), al=1-p; c.save(); disc(c,ex.x,ex.y,ex.r*q,rgba(i.col,.3*al)); ring(c,ex.x,ex.y,ex.r*q,rgba(i.col,.95*al),6*al+1); ring(c,ex.x,ex.y,ex.r*q*0.7,rgba('255,245,215',.8*al),3*al+0.5);
    if(i.lo) lotus(c,ex.x,ex.y,ex.r*0.62*q,i.sd+p,al); else for(let k=0;k<9;k++){ const g=i.sd+k*0.698; flame(c,ex.x+cos(g)*ex.r*q*0.35,ex.y+sin(g)*ex.r*q*0.35,g,ex.r*0.55*q,ex.r*0.09,i.col,al*0.9); } c.restore(); }
  function meteor(c,m){ if(m.warn>0){ const p=1-m.warn/0.9; ring(c,m.x,m.y,m.range,rgba('255,170,80',.35+0.4*p),2.4); ring(c,m.x,m.y,m.range*p,rgba('255,120,60',.5),2); disc(c,m.x,m.y,m.range*p,rgba('255,120,60',.07)); const x=m.x+(1-p)*90, y=m.y-(1-p)*260; for(let i=0;i<4;i++) flame(c,x+(i-1.5)*7,y,-PI/2+0.33,40+hs(i,Math.floor(T()*20))*18,8,'255,130,50',.8); at(c,x,y,T()*3,()=>poly(c,[[-17,-7],[-6,-18],[11,-15],[19,-1],[10,16],[-9,17],[-19,6]],'rgba(115,72,46,1)','rgba(255,180,100,.95)',2)); }
    else { const p=max(0,m.flash/0.3); disc(c,m.x,m.y,m.range*(1-0.12*p),rgba('255,150,70',.35*p)); ring(c,m.x,m.y,m.range*(1-0.12*p),rgba('255,225,140',p),5); for(let i=0;i<10;i++){ const g=i*TAU/10+0.2, L=m.range*(0.5+hs(i,1)*0.45); c.strokeStyle=rgba('70,40,25',p); c.lineWidth=3; c.beginPath(); c.moveTo(m.x,m.y); c.lineTo(m.x+cos(g+0.15)*L*0.5,m.y+sin(g+0.15)*L*0.5); c.lineTo(m.x+cos(g)*L,m.y+sin(g)*L); c.stroke(); } } }
  function bullet(c,b){ const m=Math.hypot(b.vx,b.vy)||1, ux=b.vx/m, uy=b.vy/m, own=fighters.find(f=>f.team===b.team && (f.c.skill.type==='cellRanged'||f.c.skill.type==='rapidCast'||f.c.skill.type==='revolver'||f.c.skill.type==='turretShot')), ty=own?own.c.skill.type:'';
    if(ty==='cellRanged'){ disc(c,b.x,b.y,6,'rgba(95,130,240,.75)'); ring(c,b.x,b.y,6,'rgba(180,200,255,.95)',1.3); disc(c,b.x+1,b.y,2.2,'rgba(30,40,110,.95)'); return; }
    if(ty==='rapidCast'){ line(c,b.x-ux*22,b.y-uy*22,b.x,b.y,'rgba(190,140,255,.45)',6); star(c,b.x,b.y,8,'215,185,255',1,T()*9,4); disc(c,b.x,b.y,3,'#fff'); return; }
    const col=ty==='turretShot'?'120,225,255':'255,205,90'; line(c,b.x-ux*18,b.y-uy*18,b.x,b.y,rgba(col,.4),4.5); line(c,b.x-ux*9,b.y-uy*9,b.x,b.y,rgba(col,.95),3); disc(c,b.x,b.y,2.8,'rgba(255,250,225,1)'); }
  // 从角度 a 往 b 转，k 是转了多少（0 到 1）
  function turn(a,b,k){ let d=b-a; while(d>PI) d-=TAU; while(d<-PI) d+=TAU; return a+d*k*k*(3-2*k); }
  // 飞剑：从环绕的位置出发并进真正的路线，剑尖一直对着敌人。身后拖着剑光，剑尖劈开两道气流
  function flyingSword(c,s){ const va=Math.atan2(s.vy,s.vx), age=1.8-s.life, k=s.ox===undefined?0:max(0,1-age/s.oT), e=k*k*(3-2*k), x=s.x+s.ox*e, y=s.y+s.oy*e;
    const tg=k>0?nearestEnemyPoint(s.x,s.y,s.team):null, a=tg?turn(va,Math.atan2(tg.y-y,tg.x-x),min(1,k*3)):va, L=min(1,age/0.1), T0=T();
    at(c,x,y,a,()=>{
      const g=c.createLinearGradient(-78*L-10,0,12,0); g.addColorStop(0,'rgba(95,180,240,0)'); g.addColorStop(0.65,'rgba(130,210,255,.38)'); g.addColorStop(1,'rgba(235,250,255,.9)');
      c.fillStyle=g; c.beginPath(); c.moveTo(14,-3.4); c.lineTo(-78*L-10,0); c.lineTo(14,3.4); c.closePath(); c.fill();                    // 剑光
      c.lineCap='round'; for(const d of [-1,1]){ c.strokeStyle='rgba(215,240,255,'+(0.75*L)+')'; c.lineWidth=1.7; c.beginPath(); c.moveTo(23,0); c.quadraticCurveTo(8,d*4,-14*L,d*11); c.stroke();      // 剑尖劈开的气流
        for(let i=0;i<2;i++){ const u=(T0*7+i*0.5+(d>0?0.25:0)+s.life)%1; c.strokeStyle='rgba(200,232,255,'+(0.55*(1-u)*L)+')'; c.lineWidth=1.2; c.beginPath(); c.moveTo(-10-u*46,d*(8+u*5)); c.lineTo(-26-u*46,d*(9+u*6)); c.stroke(); } }      // 往后飘的风丝
      c.lineCap='butt'; });
    arm(c,'crystalSword',x,y,a,34); }
  function swing(c,f,s){ const R=f.r+s.reach, a0=f.sk.aim-s.arc/2, p=f.sk.swingProg, cur=a0+s.arc*p, al=p<0.6?1:1-(p-0.6)/0.4*0.6; c.save(); c.fillStyle=rgba('140,225,120',.3*al); c.beginPath(); c.arc(f.x,f.y,R,a0,cur); c.arc(f.x,f.y,R*0.55,cur,a0,true); c.closePath(); c.fill(); ring(c,f.x,f.y,R,rgba('220,255,205',al),3,max(a0,cur-0.9),cur); arm(c,'bamboo',f.x+cos(cur)*(R*0.58),f.y+sin(cur)*(R*0.58),cur,R*0.95); c.restore(); }
  return { arm, element, sync, back, front, over, explosion, meteor, bullet, turn, flyingSword, swing, sword, chain, vine, bolt, beam, dragon, lotus, rune, star, spear, tentacle, reset, HIT, BACK, FRONT, fell:f=>{ const o=seen.get(f); return !o || o.alive ? 1e9 : (o.fell||0); }, count:()=>[strikes.length,parts.length] };
})();
