// characters/duwei.js —— 杜维《恶魔法则》瞬发连珠：攒魔法充能，一口气全打出去
registerSkill('rapidCast', {
  ai:'kite',
  init:(s)=>s.charge,
  state:(s)=>({n:s.max-1, queue:0, gap:0}),
  cd:(f,s)=>({t: f.sk.n>=s.max?0:f.sk.t, total:s.charge}),
  badges:(s,L,T)=>[L('攒'+s.max+'发连射','Stores '+s.max+' shots'), `${L('伤害','Dmg')} ${T(s.dmg)}`],
  tick(f, dt, s){
    const k=f.sk;
    if(k.n<s.max){ k.t-=dt; if(k.t<=0){ k.n++; k.t=s.charge; } }
    const tg=f.nearestEnemy();
    // 攒满了，且敌人进了射程：一口气打空
    if(k.queue===0 && k.n>=s.max && tg && Math.hypot(tg.x-f.x,tg.y-f.y) < s.reach && okCast(f)){
      if(f.player) f.castQueued=false;
      k.queue=k.n; k.n=0; k.gap=0;
    }
    if(k.queue>0){
      k.gap-=dt;
      if(k.gap<=0 && tg){
        const a=Math.atan2(tg.y-f.y,tg.x-f.x)+(Math.random()-0.5)*0.12;
        bullets.push({x:f.x,y:f.y,vx:Math.cos(a)*s.speed,vy:Math.sin(a)*s.speed,team:f.team,
          dmg:tier('dmg',s.dmg)*s.mul*f.dmgMult,life:2,speed:s.speed});
        k.queue--; k.gap=s.gap;
      } else if(!tg) k.queue=0;
    }
  },
  draw(f, ctx, s){
    for(let i=0;i<s.max;i++){                                  // 头顶的充能格
      ctx.beginPath(); ctx.arc(f.x-(s.max-1)*5+i*10, f.y-f.r-20, 3.5, 0, 6.283);
      ctx.fillStyle = i<f.sk.n ? 'rgba(190,150,255,.95)' : 'rgba(120,120,140,.45)'; ctx.fill(); }
  }
});
registerHero({ id:'duwei', pack:2, color:'#cdb4ff', emblem:'tulip', name:'杜维', src:'恶魔法则',
  size:'中', hp:'中', speed:'中', contact:'低', kiteDist:190,
  skill:{type:'rapidCast', dmg:'高', mul:0.9, charge:1.15, max:3, reach:260, gap:0.13, speed:520},
  desc:'瞬发连珠：平时攒魔法充能，每1.15秒一发，最多攒3发，开局自带2发。攒满后只要敌人进了射程，就一口气把3发全打出去。两轮爆发之间有一段空窗，贴上去打断他最划算。',
  i18n:{name:'Du Wei', src:'Law of the Devil',
    desc:'Instant volley: he banks spell charges, one every 1.15s up to 3, and he starts with 2. Once full, the moment an enemy is in reach he unloads all three at once. There is a lull between volleys, and that is the time to get on top of him.'} });
