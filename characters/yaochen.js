// characters/yaochen.js  药尘《斗破苍穹》骨灵冷火：烧在身上是冷的，烧够四层就冻住再炸开
registerSkill('boneFire', {
  ai:'kite', beamColor:'205,240,255', init:(s)=>s.cd*0.5, state:()=>({cold:[]}),
  cd:(f,s)=>({t:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('又冷又烫的火','Freezing flame'), L('四层冰封炸开','Freeze, then shatter')],
  tickAlways(f, dt, s){
    const k=f.sk; for(const c of k.cold){ if(!c.e.alive()){ c.n=0; continue; } if(c.ice>0){ c.ice-=dt; if(c.ice<=0){ c.n=0; c.pop=0.35; for(const e of f.enemies()) if(e===c.e || Math.hypot(e.x-c.e.x,e.y-c.e.y)<s.burstR+e.r) hurt(e, rollDmg(tier('dmg',s.dmg)*s.shatter*f.dmgMult*(e===c.e?1:0.6), f)); } continue; }
      if(c.pop>0) c.pop-=dt; c.t-=dt; if(c.t<=0) c.n=0; if(c.n>0) hurt(c.e, s.burn*c.n*outMul(f)*dt); } k.cold=k.cold.filter(c=>c.n>0||c.ice>0||c.pop>0);
  },
  tick(f, dt, s){
    const k=f.sk, tg=basicAttack(f, dt, s); if(!tg) return; let c=k.cold.find(c=>c.e===tg); if(!c){ c={e:tg,n:0,t:0,ice:0,pop:0}; k.cold.push(c); } if(c.ice>0) return;
    c.n++; c.t=4; if(!tg.c.unstoppable){ tg.slowT=Math.max(tg.slowT,1.2); tg.slowMul=1-c.n*0.1; } if(c.n>=4){ c.ice=s.freeze; if(!tg.c.unstoppable) tg.stunT=Math.max(tg.stunT,s.freeze); }
  },
  draw(f, ctx, s){ for(let i=0;i<5;i++){ const g=battleT*1.3+i*1.257, x=f.x+Math.cos(g)*(f.r+10), y=f.y+Math.sin(g)*(f.r+10), h=11+4*Math.sin(battleT*9+i); ctx.beginPath(); ctx.moveTo(x-4,y+3); ctx.quadraticCurveTo(x-4,y-h*0.4,x,y-h); ctx.quadraticCurveTo(x+5,y-h*0.3,x+4,y+3); ctx.closePath(); ctx.fillStyle='rgba(238,250,255,.92)'; ctx.fill(); ctx.strokeStyle='rgba(120,180,225,.95)'; ctx.lineWidth=1.2; ctx.stroke(); } },
  drawOver(f, ctx, s){
    for(const c of f.sk.cold){ const e=c.e; if(c.pop>0 && !(c.ice>0)){ const u=1-c.pop/0.35; for(let i=0;i<12;i++){ const g=i*0.5236, d=e.r*0.6+u*s.burstR; ctx.save(); ctx.translate(e.x+Math.cos(g)*d,e.y+Math.sin(g)*d); ctx.rotate(g); ctx.beginPath(); ctx.moveTo(9,0); ctx.lineTo(-4,-3.4); ctx.lineTo(-4,3.4); ctx.closePath(); ctx.fillStyle=`rgba(215,242,255,${1-u})`; ctx.fill(); ctx.restore(); } } if(!e.alive()) continue;
      if(c.ice>0){ ctx.beginPath(); for(let i=0;i<8;i++){ const g=i*0.7854+0.2, q=e.r+(i%2?13:6); ctx[i?'lineTo':'moveTo'](e.x+Math.cos(g)*q,e.y+Math.sin(g)*q); } ctx.closePath(); ctx.fillStyle='rgba(180,226,255,.5)'; ctx.fill(); ctx.strokeStyle='rgba(240,252,255,.98)'; ctx.lineWidth=2.4; ctx.stroke(); }
      else for(let i=0;i<c.n;i++){ const x=e.x+(i-(c.n-1)/2)*9, y=e.y-e.r-12, h=10+3*Math.sin(battleT*11+i); ctx.beginPath(); ctx.moveTo(x-3.4,y+3); ctx.quadraticCurveTo(x-3.4,y-h*0.3,x,y-h); ctx.quadraticCurveTo(x+4,y-h*0.3,x+3.4,y+3); ctx.closePath(); ctx.fillStyle='rgb(236,250,255)'; ctx.fill(); ctx.strokeStyle='rgb(96,160,214)'; ctx.lineWidth=1.1; ctx.stroke(); } }
  }
});
registerHero({ id:'yaochen', pack:4, color:'#d5e8f2', emblem:'soulring', name:'药尘', src:'斗破苍穹',
  size:'中', hp:'中', speed:'中', contact:'低', kiteDist:160,
  skill:{type:'boneFire', dmg:'中', range:'大', cd:1.05, burn:1.3, freeze:0.9, shatter:1.7, burstR:75},
  desc:'骨灵冷火：一种白色的火，烧到身上却是冷的。每打中一次就添一层，持续掉血，也越走越慢。烧到4层，人会被冻住0.9秒，然后冰连着火一起炸开，旁边的人也会伤到。',
  i18n:{name:'Yao Chen', src:'Battle Through the Heavens',
    desc:'Bone Chilling Flame: a white fire that burns cold. Each hit adds a layer that keeps burning and slows the target more. At four layers the target freezes for 0.9s, then ice and fire burst together, catching anyone nearby.'} });
