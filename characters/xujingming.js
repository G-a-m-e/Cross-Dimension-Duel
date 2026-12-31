// characters/xujingming.js  许景明《宇宙职业选手》枪魔：无影刺一枪快过一枪，四枪之后全身撞上去，破山
registerSkill('phantomStab', {
  ai:'chase', beamColor:'150,235,255', init:(s)=>s.cd*0.5, state:()=>({n:0, calm:0, rush:null}),
  cd:(f,s)=>({t:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('无影刺','Shadowless Thrust'), L('破山','Mountain Breaker')],
  tick(f, dt, s){
    const k=f.sk, r=k.rush; if(r){ if(k.beam && (k.beam.t-=dt)<=0) k.beam=null; const st=s.speed*dt; clampPos(f.x+Math.cos(r.a)*st,f.y+Math.sin(r.a)*st,f.r); const mv=Math.hypot(CLAMP[0]-f.x,CLAMP[1]-f.y); f.x=CLAMP[0]; f.y=CLAMP[1]; f.vx=Math.cos(r.a)*f.speed; f.vy=Math.sin(r.a)*f.speed; r.left-=st; const e=f.enemies().find(e=>Math.hypot(e.x-f.x,e.y-f.y)<f.r+e.r+12);
      if(e){ k.rush=null; k.t=s.cd; k.beam={x:e.x,y:e.y,t:0.18,fin:1}; const D=tier('dmg',s.dmg)*f.dmgMult; if(hitSingle(e, D*s.break, f) && !e.c.unstoppable) knockback(e, r.a, s.shove, 0.22, u=>{ if(u.alive()){ hurt(u, rollDmg(D*s.wall, f)); u.stunT=Math.max(u.stunT,0.4); } }); } else if(r.left<=0 || mv<st*0.3){ k.rush=null; k.t=s.cd*0.6; } return; }
    k.calm+=dt; if(k.calm>2.5) k.n=0; const e=f.nearestEnemy();
    if(k.n>=s.need){ k.t-=dt; if(k.beam && (k.beam.t-=dt)<=0) k.beam=null; if(k.t<=0 && e && Math.hypot(e.x-f.x,e.y-f.y)<s.far && okCast(f)){ if(f.player) f.castQueued=false; k.n=0; k.calm=0; k.rush={a:Math.atan2(e.y-f.y,e.x-f.x),left:s.far+30}; } return; }
    if(basicAttack(f, dt, s, {cd:Math.max(s.cd*0.35,s.cd*(1-(k.n+1)*s.quick)), dmg:tier('dmg',s.dmg)*s.stab, range:s.reach})){ k.n++; k.calm=0; }
  },
  draw(f, ctx, s){ const k=f.sk; if(k.rush) for(let i=1;i<5;i++){ ctx.beginPath(); ctx.arc(f.x-Math.cos(k.rush.a)*i*12,f.y-Math.sin(k.rush.a)*i*12,f.r*(1-i*0.1),0,6.283); ctx.fillStyle=`rgba(130,225,255,${0.32-i*0.065})`; ctx.fill(); } },
  drawOver(f, ctx, s){ const k=f.sk; for(let i=0;i<s.need;i++){ const x=f.x+(i-(s.need-1)/2)*9, y=f.y-f.r-13, on=i<k.n; ctx.beginPath(); ctx.moveTo(x-3,y+5); ctx.lineTo(x+1,y-6); ctx.lineTo(x+3.6,y-6); ctx.lineTo(x-0.4,y+5); ctx.closePath(); ctx.fillStyle=on?'rgb(150,240,255)':'rgba(120,130,150,.4)'; ctx.fill(); } }
});
registerHero({ id:'xujingming', pack:4, color:'#5fc4dc', emblem:'visor', name:'许景明', src:'宇宙职业选手',
  size:'中', hp:'中', speed:'中', contact:'低',
  skill:{type:'phantomStab', dmg:'中', cd:0.8, reach:105, stab:0.83, quick:0.13, need:4, far:190, speed:560, break:2.1, shove:150, wall:0.8},
  desc:'枪魔：无影刺一枪比一枪快。刺中4枪之后，他整个人连着枪一起撞出去，这一招叫破山：伤害很重，还把人撞飞；要是撞到墙上，再受一次伤，晕0.4秒。2.5秒没刺中人，就要从头加速。',
  i18n:{name:'Xu Jingming', src:'Cosmic Professional Gladiator',
    desc:'The Spear Demon: his Shadowless Thrusts come faster and faster. After four hits he hurls his whole body behind the spear, a move called Mountain Breaker: heavy damage that sends the target flying, and if it strikes a wall it is hurt again and stunned for 0.4s. Going 2.5s without a hit resets his speed.'} });
