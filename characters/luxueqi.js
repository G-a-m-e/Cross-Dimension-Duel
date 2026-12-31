// characters/luxueqi.js  陆雪琪《诛仙》天琊剑，神剑御雷真诀：先引雷上剑，再劈出去
registerSkill('swordThunder', {
  ai:'cautious', beamColor:'130,195,255', init:(s)=>s.cd*0.5, state:(s)=>({w:s.first, call:0, bolt:null}),
  cd:(f,s)=>({t:f.sk.call>0?0:Math.max(0,f.sk.w), total:s.thCD}),
  badges:(s,L,T)=>[L('神剑御雷真诀','Thunder-calling sword'), L('先蓄后劈','Charge, then strike')],
  tick(f, dt, s){
    const k=f.sk; if(k.bolt && (k.bolt.t-=dt)<=0) k.bolt=null; const e=f.nearestEnemy();
    if(k.call>0){ k.call-=dt; f.slowT=Math.max(f.slowT,0.05); f.slowMul=0.15; if(k.beam && (k.beam.t-=dt)<=0) k.beam=null; for(const u of f.enemies()) if(Math.hypot(u.x-f.x,u.y-f.y)<s.guardR+u.r) hurt(u, s.spark*outMul(f)*dmgK*dt);
      if(k.call<=0 && e){ const a=Math.atan2(e.y-f.y,e.x-f.x), x2=f.x+Math.cos(a)*s.len, y2=f.y+Math.sin(a)*s.len; k.bolt={x:f.x,y:f.y,x2,y2,t:0.4}; k.w=s.thCD; for(const u of f.enemies()) if(segDist(u.x,u.y,f.x,f.y,x2,y2)<s.wide+u.r){ hurt(u, rollDmg(tier('dmg','高')*s.thunder*f.dmgMult, f)); if(!u.c.unstoppable) u.stunT=Math.max(u.stunT,0.35); } } return; }
    k.w-=dt; if(k.w<=0 && e && Math.hypot(e.x-f.x,e.y-f.y)<s.len*0.75 && okCast(f)){ if(f.player) f.castQueued=false; k.call=s.charge; return; }
    basicAttack(f, dt, s);
  },
  drawOver(f, ctx, s){
    const k=f.sk, zig=(x0,y0,x1,y1,n,j,sd)=>{ ctx.beginPath(); ctx.moveTo(x0,y0); for(let i=1;i<n;i++){ const u=i/n, h=Math.sin(i*12.9+Math.floor(battleT*24)*7.3+sd)*j; ctx.lineTo(x0+(x1-x0)*u-(y1-y0)/Math.hypot(x1-x0,y1-y0)*h,y0+(y1-y0)*u+(x1-x0)/Math.hypot(x1-x0,y1-y0)*h); } ctx.lineTo(x1,y1); };
    if(k.call>0){ const u=1-k.call/s.charge, ty=f.y-f.r-34; ctx.beginPath(); ctx.arc(f.x,f.y,s.guardR,0,6.283); ctx.fillStyle='rgba(110,180,255,.1)'; ctx.fill(); for(let i=0;i<3;i++){ zig(f.x+Math.sin(i*2+battleT*9)*46,ty-70,f.x,ty,7,9,i*4); ctx.strokeStyle='rgba(120,180,255,.7)'; ctx.lineWidth=4; ctx.stroke(); ctx.strokeStyle='rgba(240,250,255,.95)'; ctx.lineWidth=1.6; ctx.stroke(); } ctx.fillStyle='rgb(176,220,255)'; ctx.strokeStyle='rgb(40,80,150)'; ctx.lineWidth=1.4; ctx.beginPath(); ctx.moveTo(f.x,ty-6); ctx.lineTo(f.x+4,ty+4); ctx.lineTo(f.x+3,f.y-f.r); ctx.lineTo(f.x-3,f.y-f.r); ctx.lineTo(f.x-4,ty+4); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(f.x,ty,6+u*14,0,6.283); ctx.fillStyle=`rgba(200,232,255,${0.3+0.5*u})`; ctx.fill(); }
    const b=k.bolt; if(b){ const p=b.t/0.4; for(const [c,w,j] of [['90,150,255',26*p,16],['160,210,255',12*p,13],['255,255,255',4.5*p,11]]){ zig(b.x,b.y,b.x2,b.y2,12,j,1); ctx.strokeStyle=`rgba(${c},${p*0.9})`; ctx.lineWidth=Math.max(1,w); ctx.lineJoin='round'; ctx.stroke(); } for(let i=0;i<5;i++){ const u=0.15+i*0.17, x=b.x+(b.x2-b.x)*u, y=b.y+(b.y2-b.y)*u; zig(x,y,x+Math.sin(i*5)*52,y+Math.cos(i*5)*52,5,7,i); ctx.strokeStyle=`rgba(170,215,255,${p})`; ctx.lineWidth=1.8; ctx.stroke(); } }
  }
});
registerHero({ id:'luxueqi', pack:4, color:'#a9cdf5', emblem:'tianya', name:'陆雪琪', src:'诛仙',
  size:'中', hp:'中', speed:'中', contact:'低', kiteDist:120,
  skill:{type:'swordThunder', dmg:'中', range:'中', cd:1.05, first:2, thCD:5, charge:1, guardR:62, spark:9, len:340, wide:22, thunder:2.6},
  desc:'神剑御雷真诀：平时用天琊剑打人。每5秒停下来举剑引雷1秒，靠近她的人会被电到；雷引够了，一剑劈出去，一条线上的人全都受重伤，还会被震住0.35秒。引雷的时候她几乎走不动。',
  i18n:{name:'Lu Xueqi', src:'Jade Dynasty',
    desc:'Thunder-Calling Sword Art: she normally fights with the sword Tianya. Every 5s she stops and raises it to call lightning for 1s, shocking anyone close; then she cuts loose a bolt that badly wounds everyone in a line and stuns them for 0.35s. She can barely move while calling it.'} });
