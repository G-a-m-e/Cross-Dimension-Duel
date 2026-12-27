// characters/luxien.js  路西恩《奥术神座》极寒射线、大火球，最后是永恒炽阳
registerSkill('eternalBlaze', {
  ai:'kite', beamColor:'150,210,255', init:(s)=>s.cd*0.6, state:()=>({n:0}),
  cd:(f,s)=>({t:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('射线减速','Ray slows'), L('第四发永恒炽阳','4th: Eternal Blaze')],
  tick(f, dt, s){
    const k=f.sk; if(k.beam){ k.beam.t-=dt; if(k.beam.t<=0) k.beam=null; }
    k.t-=dt; if(k.t>0) return; const tg=f.nearestEnemy(), i=k.n%4;
    if(!tg || (i<3 && Math.hypot(tg.x-f.x,tg.y-f.y)>s.reach+tg.r) || !okCast(f)){ if(!f.player) k.t=0.12; return; }
    if(f.player) f.castQueued=false; k.t=s.cd; k.n++;
    if(i===3){ meteors.push({x:tg.x+tg.vx*0.3, y:tg.y+tg.vy*0.3, warn:s.warn, flash:0, range:s.blazeR, dmg:tier('dmg','高')*s.blaze*outMul(f), petrify:0, team:f.team, sun:1}); k.t=s.cd*1.4; }
    else if(i===1){ const a=Math.atan2(tg.y-f.y,tg.x-f.x), sp=s.speed; projectiles.push({x:f.x,y:f.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,speed:sp,team:f.team,r:9,aoeR:s.ballR,aoeD:tier('dmg',s.dmg)*outMul(f),life:2,homing:2}); }
    else { if(hitSingle(tg, tier('dmg',s.dmg)*f.dmgMult, f) && !tg.c.unstoppable){ tg.slowT=Math.max(tg.slowT,s.chill); tg.slowMul=s.slow; } k.beam={x:tg.x,y:tg.y,t:0.2}; }
  },
  draw(f, ctx, s){
    const n=f.sk.n%4; for(let i=0;i<4;i++){ const x=f.x-15+i*10, y=f.y-f.r-18, on=i<n; ctx.beginPath(); ctx.arc(x,y,i===3?4.4:3,0,6.283); ctx.fillStyle=i===3?(n===3?'rgba(255,226,120,1)':'rgba(255,226,120,.35)'):on?(i===1?'rgba(255,140,70,.98)':'rgba(150,215,255,.98)'):'rgba(125,130,145,.45)'; ctx.fill(); }
  }
});
registerHero({ id:'luxien', pack:3, color:'#9cc8ff', emblem:'atom', name:'路西恩·伊文斯', short:'路西恩', src:'奥术神座',
  size:'中', hp:'中', speed:'中', contact:'低', kiteDist:210,
  skill:{type:'eternalBlaze', dmg:'中', cd:1.0, reach:240, slow:0.6, chill:1.1, speed:300, ballR:55, blaze:1.9, blazeR:88, warn:0.9},
  desc:'奥术：四个法术轮着放。极寒射线打人并减速，大火球炸一小片，再来一发极寒射线，第四发是永恒炽阳：看好位置，0.9秒后在那里点燃一颗太阳，一大片敌人受重伤，不看距离，看到圈可以走开。',
  i18n:{name:'Lucien Evans', short:'Lucien', src:'Throne of Magical Arcana',
    desc:'Arcana: four spells in rotation. An extreme cold ray that slows, a fireball that bursts over a small area, a second ray, and then Eternal Blaze: he picks a spot at any distance and 0.9s later a sun ignites there, badly hurting everyone in a large circle. It can be walked out of.'} });
