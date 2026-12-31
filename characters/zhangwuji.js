// characters/zhangwuji.js  张无忌《倚天屠龙记》乾坤大挪移：打在他身上的力道存起来，转手送出去
registerSkill('universeShift', {
  ai:'chase', beamColor:'255,215,140', init:(s)=>s.cd*0.5, state:()=>({pool:0, last:null, push:null}),
  cd:(f,s)=>({t:(1-Math.min(1,f.sk.pool/(f.maxHp*0.16)))*10, total:10}),
  badges:(s,L,T)=>[L('挪走力道','Redirects force'), L('九阳神功','Nine Yang')],
  tick(f, dt, s){
    const k=f.sk; if(k.push && (k.push.t-=dt)<=0) k.push=null; if(k.last!==null && f.hp<k.last){ const m=(k.last-f.hp)*s.take; f.hp+=m; k.pool+=m; }
    f.hp=Math.min(f.maxHp, f.hp+f.maxHp*s.yang*dt); k.last=f.hp; const need=f.maxHp*0.16;
    if(k.pool>=need){ const E=f.enemies().filter(e=>Math.hypot(e.x-f.x,e.y-f.y)<s.reach+e.r).sort((a,b)=>Math.hypot(a.x-f.x,a.y-f.y)-Math.hypot(b.x-f.x,b.y-f.y)); if(E.length && okCast(f)){ if(f.player) f.castQueued=false; const v=Math.min(k.pool,need*2.5)*s.give; k.pool=0; const e=E[0], a=Math.atan2(e.y-f.y,e.x-f.x); k.push={a,t:0.5}; hurt(e, v*outMul(f)*dmgK);
        for(const u of E.slice(1)) if(Math.hypot(u.x-e.x,u.y-e.y)<90+u.r) hurt(u, v*0.6*outMul(f)*dmgK); if(!e.c.unstoppable) knockback(e, a, 95, 0.24); } }
    basicAttack(f, dt, s);
  },
  draw(f, ctx, s){
    const k=f.sk, u=Math.min(1,k.pool/(f.maxHp*0.16)), R=f.r+9; ctx.save(); ctx.translate(f.x,f.y); ctx.rotate(battleT*(1.2+u*4)); for(const q of [0,3.1416]){ ctx.beginPath(); ctx.arc(0,0,R,q,q+2.6); ctx.strokeStyle=q?`rgba(120,190,255,${0.4+0.55*u})`:`rgba(255,190,90,${0.4+0.55*u})`; ctx.lineWidth=2.5+u*4; ctx.lineCap='round'; ctx.stroke(); ctx.beginPath(); ctx.arc(Math.cos(q+2.6)*R,Math.sin(q+2.6)*R,2.5+u*3,0,6.283); ctx.fillStyle=ctx.strokeStyle; ctx.fill(); } ctx.restore();
  },
  drawOver(f, ctx, s){ const p=f.sk.push; if(!p) return; const u=1-p.t/0.5, al=1-u; ctx.save(); ctx.translate(f.x,f.y); ctx.rotate(p.a); for(let i=0;i<3;i++){ const d=f.r+10+u*110-i*17; if(d<f.r) continue; ctx.beginPath(); ctx.arc(d-22,0,26+u*14,-0.95,0.95); ctx.strokeStyle=i%2?`rgba(130,200,255,${al})`:`rgba(255,206,110,${al})`; ctx.lineWidth=6-i*1.4; ctx.stroke(); } ctx.restore(); }
});
registerHero({ id:'zhangwuji', pack:4, color:'#e0b060', emblem:'yinyang', name:'张无忌', src:'倚天屠龙记',
  size:'中', hp:'中', speed:'中', contact:'低',
  skill:{type:'universeShift', dmg:'中', range:'中', cd:1.05, take:0.3, give:1.5, yang:0.006, reach:150},
  desc:'乾坤大挪移：打在他身上的伤害，三成被挪开存起来。存够了就一掌推出去，按存下的1.5倍还给最近的敌人，把人推远，站在旁边的也会被波及。练过九阳神功，一直在慢慢回血。',
  i18n:{name:'Zhang Wuji', src:'The Heaven Sword and Dragon Saber',
    desc:'Heaven and Earth Great Shift: 30% of all damage dealt to him is diverted and stored. Once he has enough he pushes it out with one palm, returning 1.5 times the stored force to the nearest enemy, shoving it away and catching those beside it. Nine Yang Skill slowly heals him all the while.'} });
