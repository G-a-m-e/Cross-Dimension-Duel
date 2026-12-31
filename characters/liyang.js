// characters/liyang.js  李杨《寸芒》秋风飞刀：刀先从旁边飞过去，再拐弯扎回来；贴近了就用死亡腿法
registerSkill('autumnKnife', {
  ai:'kite', beamColor:'225,190,120', init:(s)=>s.cd*0.5, state:(s)=>({kn:[], w:s.first, kick:null}),
  cd:(f,s)=>({t:Math.max(0,f.sk.w), total:s.knifeCD}),
  badges:(s,L,T)=>[L('飞刀变向','Curving knives'), L('死亡腿法','Death Kick')],
  tickAlways(f, dt, s){
    const k=f.sk; for(const q of k.kn){ q.t+=dt; const e=q.e.alive()?q.e:f.nearestEnemy(); if(!e){ q.dead=true; continue; } q.e=e;
      if(q.t>=s.turn){ if(!q.bent){ q.bent=true; q.flash=0.2; q.v*=1.35; } let d=Math.atan2(e.y-q.y,e.x-q.x)-q.a; while(d>Math.PI) d-=6.2832; while(d<-Math.PI) d+=6.2832; q.a+=Math.max(-14*dt,Math.min(14*dt,d)); } if(q.flash>0) q.flash-=dt;
      q.x+=Math.cos(q.a)*q.v*dt; q.y+=Math.sin(q.a)*q.v*dt; q.tr.push(q.x,q.y); if(q.tr.length>16) q.tr.splice(0,2);
      for(const u of f.enemies()) if(Math.hypot(u.x-q.x,u.y-q.y)<u.r+6){ hitSingle(u, tier('dmg',s.dmg)*s.each*(q.bent?s.back:1)*f.dmgMult, f); q.dead=true; break; } if(q.t>2.2) q.dead=true; } k.kn=k.kn.filter(q=>!q.dead);
  },
  tick(f, dt, s){
    const k=f.sk; k.w-=dt; const e=f.nearestEnemy(); if(k.w<=0 && e && Math.hypot(e.x-f.x,e.y-f.y)<s.reach+e.r && okCast(f)){ if(f.player) f.castQueued=false; k.w=s.knifeCD; const a=Math.atan2(e.y-f.y,e.x-f.x); for(let i=0;i<s.count;i++){ const o=(i%2?1:-1)*(0.45+Math.floor(i/2)*0.35); k.kn.push({e,x:f.x,y:f.y,a:a+o,v:s.speed,t:-Math.floor(i/2)*0.06,bent:false,flash:0,tr:[]}); } }
    const tg=basicAttack(f, dt, s, {dmg:tier('dmg',s.dmg)*s.leg}); if(tg && !tg.c.unstoppable) knockback(tg, Math.atan2(tg.y-f.y,tg.x-f.x), s.shove, 0.16);
  },
  drawOver(f, ctx, s){
    for(const q of f.sk.kn){ for(let i=2;i<q.tr.length;i+=2){ ctx.beginPath(); ctx.moveTo(q.tr[i-2],q.tr[i-1]); ctx.lineTo(q.tr[i],q.tr[i+1]); ctx.strokeStyle=q.bent?`rgba(255,190,90,${i/q.tr.length*0.8})`:`rgba(220,226,240,${i/q.tr.length*0.7})`; ctx.lineWidth=2.4; ctx.stroke(); }
      if(q.flash>0){ ctx.beginPath(); ctx.arc(q.x,q.y,(0.2-q.flash)*60+3,0,6.283); ctx.strokeStyle=`rgba(255,214,130,${q.flash*5})`; ctx.lineWidth=2; ctx.stroke(); }
      ctx.save(); ctx.translate(q.x,q.y); ctx.rotate(q.a); ctx.beginPath(); ctx.moveTo(11,0); ctx.lineTo(1,-3.4); ctx.lineTo(-4,-1.6); ctx.lineTo(-4,1.6); ctx.lineTo(1,3.4); ctx.closePath(); ctx.fillStyle='rgb(238,242,250)'; ctx.fill(); ctx.strokeStyle='rgb(92,66,30)'; ctx.lineWidth=1.1; ctx.stroke(); ctx.fillStyle='rgb(206,120,50)'; ctx.fillRect(-10,-1.3,6,2.6); ctx.restore(); }
  }
});
registerHero({ id:'liyang', pack:4, color:'#c9a566', emblem:'leafknife', name:'李杨', src:'寸芒',
  size:'中', hp:'中', speed:'快', contact:'低', kiteDist:165,
  skill:{type:'autumnKnife', dmg:'中', range:'小', cd:0.95, first:0.8, knifeCD:1.9, count:4, each:0.42, back:1.35, turn:0.26, speed:330, reach:260, leg:0.95, shove:60},
  desc:'秋风飞刀：每1.9秒甩出4把飞刀，先从敌人两边飞过去，半路突然拐弯，从侧面和背后扎回来，拐过弯的刀更快，多三成半的伤害。敌人贴到身边，他就用死亡腿法，一脚把人踢开。',
  i18n:{name:'Li Yang', src:'Cun Mang',
    desc:'Autumn Wind knives: every 1.9s he throws four knives that fly past the enemy on both sides, then suddenly turn and strike from the flank and behind. After the turn they are faster and deal 35% more damage. If anyone gets close, the Death Kick sends them away.'} });
