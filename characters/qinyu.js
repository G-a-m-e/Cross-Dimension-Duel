// characters/qinyu.js —— 秦羽《星辰变》流星泪：受到的伤害有一部分会慢慢回上来
registerSkill('meteorTear', {
  ai:'chase', beamColor:'150,235,200',
  init:(s)=>s.cd,
  state:()=>({pool:0, last:null}),
  cd:(f,s)=>({t:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('伤后回血'+Math.round(s.back*100)+'%','Heals back '+Math.round(s.back*100)+'%'), `${L('伤害','Dmg')} ${T(s.dmg)}`],
  tick(f, dt, s){
    const k=f.sk;
    if(k.last!==null && f.hp<k.last) k.pool+=(k.last-f.hp)*s.back;      // 掉了多少血，记一部分进"待回"
    if(k.pool>0){ const h=Math.min(k.pool, Math.max(s.minRate, k.pool/s.over)*dt); k.pool-=h; f.hp=Math.min(f.maxHp, f.hp+h); }
    k.last=f.hp;
    if(k.beam){ k.beam.t-=dt; if(k.beam.t<=0) k.beam=null; }
    k.t-=dt;
    if(k.t<=0){
      const tg=f.nearestEnemy();
      if(tg && Math.hypot(tg.x-f.x,tg.y-f.y) < tier('range',s.range)+tg.r && okCast(f)){
        if(f.player) f.castQueued=false;
        hitSingle(tg, tier('dmg',s.dmg)*f.dmgMult, f);
        k.beam={x:tg.x,y:tg.y,t:0.2}; k.t=s.cd;
      } else if(!f.player){ k.t=0.15; }
    }
  },
  draw(f, ctx, s){
    if(f.sk.pool>1){ ctx.beginPath(); ctx.arc(f.x,f.y,f.r+4,0,6.283);
      ctx.strokeStyle=`rgba(150,235,200,${Math.min(0.85,0.25+f.sk.pool/60)})`; ctx.lineWidth=3; ctx.stroke(); }
  }
});
registerHero({ id:'qinyu', pack:2, color:'#9be8c6', emblem:'tear', name:'秦羽', src:'星辰变',
  size:'中', hp:'高', speed:'中', contact:'中',
  skill:{type:'meteorTear', dmg:'中', range:'中', cd:1.5, back:0.12, over:3.0, minRate:6},
  desc:'流星泪：每次受伤，有12%的伤害会在之后几秒里慢慢回上来。血厚再加上能回，磨他很费劲；怕的是斩杀和高爆发。',
  i18n:{name:'Qin Yu', src:'Stellar Transformations',
    desc:'Meteoric Tear: 12% of every hit he takes flows back as healing over the next few seconds. Tanky and self-mending, he is a chore to grind down; executes and heavy burst are what he fears.'} });
