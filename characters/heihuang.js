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
  draw(f, ctx, s){
    const k=f.sk, p=k.trap, F=k.flags; if(p){ ctx.beginPath(); F.forEach((g,i)=>ctx[i?'lineTo':'moveTo'](g.x,g.y)); ctx.closePath(); ctx.fillStyle='rgba(110,130,220,.2)'; ctx.fill(); ctx.strokeStyle='rgba(170,190,255,.95)'; ctx.lineWidth=2.6; ctx.stroke(); for(let j=1;j<4;j++){ ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(battleT*(j%2?1:-1)*0.9); ctx.beginPath(); for(let i=0;i<3;i++){ const g=i*2.0944-1.571, q=s.size*(0.85-j*0.2); ctx[i?'lineTo':'moveTo'](Math.cos(g)*q,Math.sin(g)*q); } ctx.closePath(); ctx.strokeStyle=`rgba(190,205,255,${0.8-j*0.15})`; ctx.lineWidth=1.6; ctx.stroke(); ctx.restore(); } }
    for(const g of F){ const u=Math.min(1,g.t/0.25), x=g.sx+(g.x-g.sx)*u, y=g.sy+(g.y-g.sy)*u-Math.sin(u*3.1416)*26; ctx.beginPath(); ctx.moveTo(x,y+8); ctx.lineTo(x,y-18); ctx.strokeStyle='rgb(70,54,40)'; ctx.lineWidth=2.4; ctx.stroke(); ctx.beginPath(); ctx.moveTo(x,y-18); ctx.quadraticCurveTo(x+8,y-20+2*Math.sin(battleT*8+g.x),x+16,y-14); ctx.lineTo(x,y-7); ctx.closePath(); ctx.fillStyle='rgb(58,66,120)'; ctx.fill(); ctx.strokeStyle='rgb(200,212,255)'; ctx.lineWidth=1.2; ctx.stroke(); }
    for(const q of [-1,1]){ ctx.beginPath(); ctx.moveTo(f.x+q*f.r*0.3,f.y-f.r*0.85); ctx.lineTo(f.x+q*f.r*0.95,f.y-f.r*1.35); ctx.lineTo(f.x+q*f.r*0.85,f.y-f.r*0.5); ctx.closePath(); ctx.fillStyle='rgb(34,34,44)'; ctx.fill(); ctx.strokeStyle='rgb(120,124,150)'; ctx.lineWidth=1.3; ctx.stroke(); }
    { const g=2.5+0.3*Math.sin(battleT*13); ctx.beginPath(); ctx.moveTo(f.x+Math.cos(g)*f.r*0.9,f.y+Math.sin(g)*f.r*0.9); ctx.quadraticCurveTo(f.x+Math.cos(g)*f.r*1.6,f.y+Math.sin(g)*f.r*1.5,f.x+Math.cos(g+0.4)*f.r*1.9,f.y+Math.sin(g+0.4)*f.r*1.1); ctx.strokeStyle='rgb(40,40,52)'; ctx.lineWidth=6; ctx.lineCap='round'; ctx.stroke(); ctx.lineCap='butt'; }
  }
});
registerHero({ id:'heihuang', pack:4, color:'#4a4d60', emblem:'hound', name:'黑皇', src:'遮天',
  size:'大', hp:'中', speed:'中', contact:'中',
  skill:{type:'flagArray', dmg:'中', range:'中', cd:0.69, gap:1, toss:260, size:72, last:2, grind:16},
  desc:'阵旗：一边扑上去咬人，一边每1秒往敌人身边扔一面阵旗。三面旗正好围成一圈，困阵就成了：困在里面的人2秒出不来，还一直掉血。敌人要是中途跑远，他就得从第一面重新扔。',
  i18n:{name:'Black Emperor', py:'Hei Huang', src:'Shrouding the Heavens',
    desc:'Array flags: while biting, the great black dog tosses a flag beside the enemy every second. Three flags close the ring and form a trap: whoever is inside cannot leave for 2s and keeps losing HP. If the enemy gets far away first, he has to start again from the first flag.'} });
