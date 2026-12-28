// characters/angre.js  昂热《龙族》时间零：领域里别人的时间慢下来，他还是原来的速度，折刀一刀接一刀
registerSkill('timeZero', {
  ai:'chase', beamColor:'214,226,240', init:(s)=>s.cd*0.5, state:(s)=>({zero:0, wait:s.zeroCD*0.12, spd:0}),
  cd:(f,s)=>({t:f.sk.zero>0?0:f.sk.wait, total:s.zeroCD}),
  badges:(s,L,T)=>[L('时间零','Time Zero'), L('折刀连斩','Razor flurry')],
  tick(f, dt, s){
    const k=f.sk; if(!k.spd) k.spd=f.speed;
    if(k.zero>0) k.zero-=dt; else k.wait-=dt;
    if(k.wait<=0 && k.zero<=0){
      if(f.enemies().some(e=>Math.hypot(e.x-f.x,e.y-f.y)<s.open) && okCast(f)){ if(f.player) f.castQueued=false; k.zero=s.dur; k.wait=s.zeroCD; k.cast=battleT; }
      else if(!f.player) k.wait=0.12;
    }
    if(k.zero>0) for(const e of f.enemies()) if(Math.hypot(e.x-f.x,e.y-f.y)<s.radius+e.r){ if(!e.c.unstoppable){ e.slowT=Math.max(e.slowT,0.12); e.slowMul=s.slow; } e.cdSlowT=Math.max(e.cdSlowT,0.12); e.cdSlowMul=s.slow; }
    f.speed=k.spd*(k.zero>0?1.4:1);
    basicAttack(f, dt, s, {cd:k.zero>0?s.cd*s.haste:s.cd, range:s.reach});
  },
  draw(f, ctx, s){
    const k=f.sk; if(k.zero<=0) return; const a=Math.min(1,k.zero/0.3);
    ctx.beginPath(); ctx.arc(f.x,f.y,s.radius,0,6.283); ctx.fillStyle=`rgba(190,205,225,${0.13*a})`; ctx.fill(); ctx.strokeStyle=`rgba(214,226,240,${0.8*a})`; ctx.lineWidth=2; ctx.stroke();
    for(let i=0;i<12;i++){ const g=i*0.5236; ctx.beginPath(); ctx.moveTo(f.x+Math.cos(g)*(s.radius-(i%3?7:14)),f.y+Math.sin(g)*(s.radius-(i%3?7:14))); ctx.lineTo(f.x+Math.cos(g)*s.radius,f.y+Math.sin(g)*s.radius); ctx.lineWidth=i%3?1.5:3; ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(f.x,f.y); ctx.lineTo(f.x,f.y-s.radius*0.8); ctx.lineWidth=1.6; ctx.stroke();                       // 秒针停在零点
  }
});
registerHero({ id:'angre', pack:3, color:'#c9d4e2', emblem:'razor', name:'希尔伯特·让·昂热', short:'昂热', src:'龙族',
  size:'中', hp:'中', speed:'中', contact:'低',
  skill:{type:'timeZero', dmg:'中', cd:0.98, reach:80, zeroCD:6.5, dur:2.4, radius:150, open:150, slow:0.3, haste:0.33},
  desc:'时间零：开打后敌人一靠近就张开领域，持续2.4秒，之后每6.5秒一次。领域里的敌人走路和技能冷却都只剩三成快，他自己照常，还跑得更快，折刀出手快到三倍。',
  i18n:{name:'Hilbert Ron Anjou', short:'Anjou', src:'Dragon Raja',
    desc:'Time Zero: as soon as an enemy comes close he opens a field for 2.4s, then again every 6.5s. Enemies inside move and recover their skills at 30% speed, while he runs faster and slashes with his razor three times as often.'} });
