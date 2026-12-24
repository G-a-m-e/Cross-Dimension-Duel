// characters/zhangruochen.js —— 张若尘《万古神帝》时空印记：时间拖慢对方冷却，空间让他的攻击无视距离
registerSkill('spacetime', {
  ai:'kite', beamColor:'120,235,235',
  init:(s)=>s.cd*0.6,
  cd:(f,s)=>({t:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('冷却变慢','Slows cooldowns'), L('无视距离','Ignores range')],
  tick(f, dt, s){
    f.sk.t-=dt;
    if(f.sk.beam){ f.sk.beam.t-=dt; if(f.sk.beam.t<=0) f.sk.beam=null; }
    if(f.sk.t<=0){
      const tg=f.nearestEnemy();
      if(tg && okCast(f)){
        if(f.player) f.castQueued=false;
        // 空间：不看距离，直接落在目标身上。时间：命中后它的技能冷却走得更慢
        if(hitSingle(tg, tier('dmg',s.dmg)*f.dmgMult, f)){ tg.cdSlowT=s.dur; tg.cdSlowMul=s.slow; }
        f.sk.beam={x:tg.x,y:tg.y,t:0.22}; f.sk.t=s.cd;
      } else if(!f.player){ f.sk.t=0.15; }
    }
  }
});
registerHero({ id:'zhangruochen', pack:2, color:'#7fe3e0', emblem:'hourglass', name:'张若尘', src:'万古神帝',
  size:'中', hp:'中', speed:'中', contact:'低', kiteDist:210,
  skill:{type:'spacetime', dmg:'高', cd:1.7, dur:3.0, slow:0.55},
  desc:'时空印记：出手无视距离，隔着整张地图也打得到（空间）。被打中的敌人身上留下印记，3秒内技能冷却只有平时一半快（时间）。伤害不高，靠拖慢对面的节奏赢。',
  i18n:{name:'Zhang Ruochen', src:'Ancient God Emperor',
    desc:'Spacetime mark: his strike ignores range and lands from across the whole map (space). The enemy it hits is marked, and for 3s its skill cooldowns run at about half speed (time). Low damage, he wins by dragging down the other side\'s tempo.'} });
