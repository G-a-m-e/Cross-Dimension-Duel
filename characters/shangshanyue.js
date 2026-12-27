// characters/shangshanyue.js  上杉越《龙族》黑日：身后升起一轮黑日，把人和飞行物都吸过来，双刀等着
registerSkill('blackSunPull', {
  ai:'chase', beamColor:'190,120,255', init:(s)=>s.cd*0.5, state:(s)=>({sun:0, wait:s.sunCD*0.4, second:null}),
  cd:(f,s)=>({t:f.sk.sun>0?0:f.sk.wait, total:s.sunCD}),
  badges:(s,L,T)=>[L('黑日吸人','Black sun pull'), L('吞飞行物','Eats projectiles')],
  tick(f, dt, s){
    const k=f.sk; if(k.sun>0) k.sun-=dt; else k.wait-=dt;
    if(k.wait<=0 && k.sun<=0){ if(f.enemies().some(e=>Math.hypot(e.x-f.x,e.y-f.y)<s.radius+e.r) && okCast(f)){ if(f.player) f.castQueued=false; k.sun=s.dur; k.wait=s.sunCD; } else if(!f.player) k.wait=0.12; }
    if(k.sun>0){
      for(const e of f.enemies()){ const dx=f.x-e.x, dy=f.y-e.y, d=Math.hypot(dx,dy)||1; if(d<s.radius+e.r){ const m=Math.min(Math.max(0,d-f.r-e.r), s.pull*dt); if(!e.c.unstoppable){ e.x+=dx/d*m; e.y+=dy/d*m; } hurt(e, s.dps*outMul(f)*dt); } }
      const eat=q=>q.team===f.team || Math.hypot(q.x-f.x,q.y-f.y)>s.radius; bullets=bullets.filter(eat); swords=swords.filter(eat); projectiles=projectiles.filter(eat);
    }
    if(k.second){ k.second.t-=dt; if(k.second.t<=0){ const e=k.second.e; k.second=null; if(e.alive() && Math.hypot(e.x-f.x,e.y-f.y)<tier('range',s.range)+e.r+20){ hitSingle(e, tier('dmg',s.dmg)*s.off*f.dmgMult, f); k.beam={x:e.x,y:e.y,t:0.18}; } } }
    const tg=basicAttack(f, dt, s); if(tg) k.second={e:tg,t:0.2};                              // 二刀：第一刀打中，另一只手跟上
  },
  drawOver(f, ctx, s){
    const k=f.sk; if(k.sun<=0) return; const a=Math.min(1,k.sun/0.3,(s.dur-k.sun)/0.2), t=battleT, y=f.y-f.r-26;
    ctx.beginPath(); ctx.arc(f.x,f.y,s.radius,0,6.283); ctx.fillStyle=`rgba(50,20,90,${0.2*a})`; ctx.fill();
    for(let i=0;i<5;i++){ ctx.beginPath(); for(let j=0;j<=12;j++){ const g=t*3.2+i*1.2566+j*0.16, q=s.radius*(1-j/12)*0.96+12; ctx[j?'lineTo':'moveTo'](f.x+Math.cos(g)*q,f.y+Math.sin(g)*q); } ctx.strokeStyle=`rgba(185,130,255,${0.5*a})`; ctx.lineWidth=2; ctx.stroke(); }
    ctx.save(); ctx.translate(f.x,y-6); ctx.scale(a,a);                                      // 黑日本体：两圈三角光芒一长一短反着转，中间全黑，边上一圈亮
    const g0=ctx.createRadialGradient(0,0,12,0,0,40); g0.addColorStop(0,'rgba(170,90,255,.6)'); g0.addColorStop(1,'rgba(170,90,255,0)'); ctx.beginPath(); ctx.arc(0,0,40,0,6.283); ctx.fillStyle=g0; ctx.fill();
    for(const [n,r0,r1,w,sp,c] of [[10,15,25,0.2,-0.9,'rgb(150,84,235)'],[10,15,31,0.17,0.6,'rgb(12,5,22)']]){ for(let i=0;i<n;i++){ const g=i*6.283/n+t*sp, q=r1+2.5*Math.sin(t*7+i*2.4); ctx.beginPath(); ctx.moveTo(Math.cos(g-w)*r0,Math.sin(g-w)*r0); ctx.lineTo(Math.cos(g)*q,Math.sin(g)*q); ctx.lineTo(Math.cos(g+w)*r0,Math.sin(g+w)*r0); ctx.closePath(); ctx.fillStyle=c; ctx.fill(); ctx.strokeStyle='rgba(214,170,255,.9)'; ctx.lineWidth=1; ctx.stroke(); } }
    ctx.beginPath(); ctx.arc(0,0,15,0,6.283); ctx.fillStyle='rgb(6,2,12)'; ctx.fill(); ctx.strokeStyle='rgb(232,204,255)'; ctx.lineWidth=2.4; ctx.stroke();
    ctx.beginPath(); ctx.arc(0,0,11,t*2,t*2+1.7); ctx.strokeStyle='rgba(170,100,255,.8)'; ctx.lineWidth=1.6; ctx.stroke(); ctx.restore();
  }
});
registerHero({ id:'shangshanyue', pack:3, color:'#a884d8', emblem:'eclipse', name:'上杉越', src:'龙族',
  size:'中', hp:'中', speed:'中', contact:'低',
  skill:{type:'blackSunPull', dmg:'中', range:'中', cd:1.0, off:0.7, sunCD:6, dur:2.2, radius:165, pull:150, dps:20},
  desc:'黑日：每6秒升起一轮黑日，持续2.2秒，把周围的敌人往自己身边吸，一路掉血，飞过来的子弹、飞剑、火球都被它吞掉。他拿两把刀，第一刀打中了，另一把马上再补一刀，七成伤害。',
  i18n:{name:'Uesugi Koshi', src:'Dragon Raja',
    desc:'Black Sun: every 6s a black sun rises for 2.2s, dragging nearby enemies toward him and hurting them, and swallowing every bullet, flying sword and fireball that comes near. He fights with two blades: when the first lands, the second follows at once for 70% damage.'} });
