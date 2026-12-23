// characters/lihuowang.js —— 李火旺《道诡异仙》以痛换力：每次出手都要扣自己的血，血越少越狠
registerSkill('painPower', {
  ai:'chase', beamColor:'255,70,70',
  init:(s)=>s.cd,
  cd:(f,s)=>({t:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('出手自损'+Math.round(s.cost*100)+'%','Costs '+Math.round(s.cost*100)+'% HP'), L('越残越狠','Lower HP = harder')],
  tick(f, dt, s){
    f.sk.t-=dt;
    if(f.sk.beam){ f.sk.beam.t-=dt; if(f.sk.beam.t<=0) f.sk.beam=null; }
    if(f.sk.t<=0){
      const tg=f.nearestEnemy();
      if(tg && Math.hypot(tg.x-f.x,tg.y-f.y) < tier('range',s.range)+tg.r && okCast(f)){
        if(f.player) f.castQueued=false;
        f.hp -= f.hp*s.cost;                               // 代价：扣当前血量的一部分（所以不会把自己扣死）
        const mul = 1 + (1 - f.hp/f.maxHp)*s.rage;         // 只加在这一击上，撞击不变
        hitSingle(tg, tier('dmg',s.dmg)*mul*f.dmgMult, f);
        f.sk.beam={x:tg.x,y:tg.y,t:0.2}; f.sk.t=s.cd;
      } else if(!f.player){ f.sk.t=0.15; }
    }
  }
});
registerHero({ id:'lihuowang', color:'#e5383b', emblem:'scar', name:'李火旺', src:'道诡异仙',
  size:'中', hp:'高', speed:'中', contact:'低',
  skill:{type:'painPower', dmg:'中', range:'中', cd:1.15, cost:0.07, rage:1.2},
  desc:'以痛换力：每次出手先扣掉自己当前血量的7%，换来一记重击；自己血越少这一击越狠（最多+120%）。伤害高，但是在拿命打。',
  i18n:{name:'Li Huowang', src:'Dao of the Bizarre Immortal',
    desc:'Pain for power: every strike first burns 7% of his own current HP, then lands a heavy blow; the lower his HP, the harder that blow (up to +120%). High damage, paid for with his own life.'} });
