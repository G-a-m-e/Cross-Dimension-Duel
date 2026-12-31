// characters/heihuang.js  黑皇《遮天》大黑狗：一边咬人一边扔阵旗，三面旗围起来就是困阵
registerSkill('flagArray', {
  ai:'chase', beamColor:'120,130,160', init:(s)=>s.cd*0.5, state:(s)=>({flags:[], w:s.gap, trap:null}),
  cd:(f,s)=>({t:f.sk.trap?0:Math.max(0,f.sk.w), total:s.gap}),
  badges:(s,L,T)=>[L('三面阵旗围困','Three-flag trap'), L('张嘴就咬','Bites')],
  tickAlways(f, dt, s){
    const k=f.sk, p=k.trap; for(const g of k.flags) g.t+=dt; if(!p) return; p.t-=dt; if(p.t<=0 || !f.alive()){ k.trap=null; k.flags=[]; return; }
    for(const e of f.enemies()){ const d=Math.hypot(e.x-p.x,e.y-p.y); if(!p.in.includes(e)){ if(d<s.size*0.72) p.in.push(e); else continue; } hurt(e, s.grind*outMul(f)*dmgK*dt); if(!e.c.unstoppable && d>s.size*0.5){ const m=d-s.size*0.5; clampPos(e.x+(p.x-e.x)/d*m,e.y+(p.y-e.y)/d*m,e.r); e.x=CLAMP[0]; e.y=CLAMP[1]; } }
  },
  tick(f, dt, s){
    const k=f.sk, e=f.nearestEnemy(); if(!k.trap){ k.w-=dt; if(k.w<=0 && e && Math.hypot(e.x-f.x,e.y-f.y)<s.toss && okCast(f)){ if(f.player) f.castQueued=false; k.w=s.gap;
        if(k.flags.length && Math.hypot(e.x-k.cx,e.y-k.cy)>s.size*1.1) k.flags=[]; if(!k.flags.length){ k.cx=e.x; k.cy=e.y; } const g=-1.571+k.flags.length*2.0944; k.flags.push({x:k.cx+Math.cos(g)*s.size,y:k.cy+Math.sin(g)*s.size,sx:f.x,sy:f.y,t:0});
        if(k.flags.length===3){ k.trap={x:k.cx,y:k.cy,t:s.last,in:[]}; k.w=s.gap*1.6; } } }
    basicAttack(f, dt, s);
  },
  // 本体：一条大黑狗，侧着身子跑，脸朝着对手。整身描一圈阵营色
  body(f, ctx, s){
    const k=f.sk, r=f.r, e=f.nearestEnemy(), t=battleT; if(e && Math.abs(e.x-f.x)>6) k.face=e.x<f.x?-1:1; const sg=k.face||(f.team==='L'?1:-1), sp=Math.min(1,Math.hypot(f.vx,f.vy)/90), g=t*(6+9*sp), hop=Math.abs(Math.sin(g))*r*0.1*sp, bite=k.beam?1:0, jaw=0.16+(bite?0.5*Math.abs(Math.sin(t*26)):0.05*Math.sin(t*3));
    ctx.save(); ctx.translate(f.x-sg*r*0.25,f.y+r*0.12-hop); ctx.scale(sg*r,r); ctx.lineJoin='round'; ctx.lineCap='round'; const lean=bite?0.1:0;
    const leg=(x,ph,far)=>{ const a=Math.sin(g+ph)*0.6*sp, kx=x+Math.sin(a)*0.34, ky=0.62; ctx.moveTo(x,0.28); ctx.lineTo(kx,ky); ctx.lineTo(kx+Math.sin(a-0.35)*0.26+0.05,1.0); ctx.lineTo(kx+Math.sin(a-0.35)*0.26+0.2,1.0); };
    const legs=(far)=>{ ctx.beginPath(); if(far){ leg(-0.52,2.6,1); leg(0.5,0.6,1); } else { leg(-0.68,0,0); leg(0.36,3.4,0); } };
    const tail=()=>{ const w=Math.sin(t*9)*0.16; ctx.beginPath(); ctx.moveTo(-0.82,-0.12); ctx.bezierCurveTo(-1.2,-0.2,-1.32+w,-0.7,-1.02+w,-1.02); };
    const torso=()=>{ ctx.beginPath(); ctx.moveTo(-0.9,0.08); ctx.bezierCurveTo(-0.95,-0.42,-0.35,-0.42,-0.02,-0.36); ctx.bezierCurveTo(0.2,-0.46,0.3,-0.72,0.5,-0.86); ctx.lineTo(1.02,-0.28); ctx.bezierCurveTo(0.86,0.02,0.86,0.4,0.52,0.5); ctx.bezierCurveTo(0.1,0.56,-0.1,0.3,-0.4,0.38); ctx.bezierCurveTo(-0.7,0.5,-0.9,0.42,-0.9,0.08); ctx.closePath(); };
    const ears=()=>{ ctx.beginPath(); ctx.moveTo(0.5,-0.88); ctx.lineTo(0.42,-1.5); ctx.lineTo(0.8,-1.04); ctx.closePath(); ctx.moveTo(0.74,-1.0); ctx.lineTo(0.86,-1.46); ctx.lineTo(1.0,-0.96); ctx.closePath(); };
    const skull=()=>{ ctx.beginPath(); ctx.moveTo(0.46,-0.8); ctx.bezierCurveTo(0.52,-1.14,0.94,-1.16,1.08,-0.94); ctx.lineTo(1.2,-0.8); ctx.lineTo(1.7,-0.68); ctx.quadraticCurveTo(1.82,-0.6,1.74,-0.46); ctx.lineTo(1.1,-0.4); ctx.quadraticCurveTo(0.8,-0.24,0.56,-0.4); ctx.closePath(); };
    const chin=()=>{ ctx.beginPath(); ctx.moveTo(0.76,-0.44); ctx.lineTo(1.12,-0.4); ctx.lineTo(1.58,-0.42+jaw); ctx.quadraticCurveTo(1.6,-0.3+jaw,1.46,-0.28+jaw); ctx.lineTo(0.98,-0.18+jaw*0.3); ctx.closePath(); };
    const S=(fn,col,w)=>{ fn(); ctx.strokeStyle=col; ctx.lineWidth=w; ctx.stroke(); }, F=(fn,col)=>{ fn(); ctx.fillStyle=col; ctx.fill(); }, ol=0.2, near=()=>legs(false), far=()=>legs(true), C=f.color, K='rgb(38,38,50)', D='rgb(26,26,36)';
    S(tail,C,0.2+ol); S(far,C,0.19+ol); S(near,C,0.21+ol); ctx.save(); ctx.translate(lean,0); for(const fn of [torso,ears,skull,chin]) S(fn,C,ol); ctx.restore();
    S(tail,K,0.2); S(far,D,0.19); S(near,K,0.21); ctx.save(); ctx.translate(lean,0); F(torso,K); ctx.beginPath(); ctx.moveTo(-0.8,-0.14); ctx.bezierCurveTo(-0.6,-0.34,-0.2,-0.32,0.06,-0.28); ctx.strokeStyle='rgba(150,158,200,.65)'; ctx.lineWidth=0.06; ctx.stroke();
    ctx.beginPath(); for(let i=0;i<5;i++){ ctx.moveTo(0.42+i*0.07,-0.6+i*0.13); ctx.lineTo(0.3+i*0.07,-0.38+i*0.15); } ctx.strokeStyle='rgba(120,126,160,.7)'; ctx.lineWidth=0.05; ctx.stroke();      // 颈毛
    F(chin,D); ctx.beginPath(); ctx.moveTo(1.02,-0.38); ctx.quadraticCurveTo(1.3,-0.36+jaw*0.5,1.5,-0.38+jaw*0.95); ctx.strokeStyle='rgb(236,96,112)'; ctx.lineWidth=0.1; ctx.stroke();      // 舌头
    F(ears,K); ctx.beginPath(); ctx.moveTo(0.54,-0.98); ctx.lineTo(0.5,-1.3); ctx.lineTo(0.68,-1.06); ctx.closePath(); ctx.fillStyle='rgb(110,74,92)'; ctx.fill(); F(skull,K);
    ctx.fillStyle='rgb(255,252,240)'; ctx.beginPath(); for(const x of [1.2,1.34,1.48,1.62]){ const h=x>1.55?0.17:0.1; ctx.moveTo(x-0.05,-0.45); ctx.lineTo(x+0.05,-0.46); ctx.lineTo(x,-0.45+h); } for(const x of [1.28,1.44]){ const y=-0.4+jaw*(x-0.9)/0.68; ctx.moveTo(x-0.045,y); ctx.lineTo(x+0.045,y); ctx.lineTo(x,y-0.11); } ctx.fill();
    ctx.beginPath(); ctx.ellipse(1.72,-0.63,0.09,0.075,0.2,0,6.283); ctx.fillStyle='rgb(10,10,14)'; ctx.fill(); ctx.beginPath(); ctx.arc(1.69,-0.66,0.025,0,6.283); ctx.fillStyle='rgba(255,255,255,.8)'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(0.9,-0.86); ctx.quadraticCurveTo(1.0,-0.95,1.12,-0.8); ctx.quadraticCurveTo(1.0,-0.76,0.9,-0.86); ctx.fillStyle='rgb(255,214,90)'; ctx.fill(); ctx.beginPath(); ctx.arc(1.02,-0.84,0.04,0,6.283); ctx.fillStyle='rgb(20,14,10)'; ctx.fill(); ctx.beginPath(); ctx.moveTo(0.84,-0.98); ctx.lineTo(1.12,-0.88); ctx.strokeStyle='rgb(14,14,20)'; ctx.lineWidth=0.07; ctx.stroke();      // 眼睛，眉头压着
    ctx.restore(); ctx.restore(); },
  draw(f, ctx, s){
    const k=f.sk, p=k.trap, F=k.flags; if(p){ ctx.beginPath(); F.forEach((g,i)=>ctx[i?'lineTo':'moveTo'](g.x,g.y)); ctx.closePath(); ctx.fillStyle='rgba(110,130,220,.2)'; ctx.fill(); ctx.strokeStyle='rgba(170,190,255,.95)'; ctx.lineWidth=2.6; ctx.stroke(); for(let j=1;j<4;j++){ ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(battleT*(j%2?1:-1)*0.9); ctx.beginPath(); for(let i=0;i<3;i++){ const g=i*2.0944-1.571, q=s.size*(0.85-j*0.2); ctx[i?'lineTo':'moveTo'](Math.cos(g)*q,Math.sin(g)*q); } ctx.closePath(); ctx.strokeStyle=`rgba(190,205,255,${0.8-j*0.15})`; ctx.lineWidth=1.6; ctx.stroke(); ctx.restore(); } }
    for(const g of F){ const u=Math.min(1,g.t/0.25), x=g.sx+(g.x-g.sx)*u, y=g.sy+(g.y-g.sy)*u-Math.sin(u*3.1416)*26; ctx.beginPath(); ctx.moveTo(x,y+8); ctx.lineTo(x,y-18); ctx.strokeStyle='rgb(70,54,40)'; ctx.lineWidth=2.4; ctx.stroke(); ctx.beginPath(); ctx.moveTo(x,y-18); ctx.quadraticCurveTo(x+8,y-20+2*Math.sin(battleT*8+g.x),x+16,y-14); ctx.lineTo(x,y-7); ctx.closePath(); ctx.fillStyle='rgb(58,66,120)'; ctx.fill(); ctx.strokeStyle='rgb(200,212,255)'; ctx.lineWidth=1.2; ctx.stroke(); }
  }
});
registerHero({ id:'heihuang', pack:4, color:'#4a4d60', emblem:'hound', name:'黑皇', src:'遮天',
  size:'大', hp:'中', speed:'中', contact:'中',
  skill:{type:'flagArray', dmg:'中', range:'中', cd:0.69, gap:1, toss:260, size:72, last:2, grind:16},
  desc:'阵旗：一边扑上去咬人，一边每1秒往敌人身边扔一面阵旗。三面旗正好围成一圈，困阵就成了：困在里面的人2秒出不来，还一直掉血。敌人要是中途跑远，他就得从第一面重新扔。',
  i18n:{name:'Black Emperor', py:'Hei Huang', src:'Shrouding the Heavens',
    desc:'Array flags: while biting, the great black dog tosses a flag beside the enemy every second. Three flags close the ring and form a trap: whoever is inside cannot leave for 2s and keeps losing HP. If the enemy gets far away first, he has to start again from the first flag.'} });
