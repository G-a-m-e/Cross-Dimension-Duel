// characters/mrwind.js  风先生 Mr. Wind（原创·哈利）越跑越快，撞进去多深就多疼
registerSkill('gale', {
  ai:'chase', init:(s)=>0, state:()=>({v0:0}),
  rewind:['v0'],            // 被春秋蝉回溯时，这些状态一起倒流
  badges:(s,L,T)=>[L('每秒加速','Speeds up every second'), L('撞多深疼多少','Damage by depth')],
  tick(f, dt, s){ f.speed+=s.accel*dt; },
  draw(f, ctx, s){
    const sp=Math.hypot(f.vx,f.vy)||1, n=Math.min(5, Math.floor(f.speed/90));
    ctx.strokeStyle='rgba(190,235,245,.55)'; ctx.lineWidth=2;
    for(let i=1;i<=n;i++){ const o=(i%2? 1 : -1)*(4+i*3); ctx.beginPath(); ctx.moveTo(f.x-f.vx/sp*(f.r+4)+(-f.vy/sp)*o, f.y-f.vy/sp*(f.r+4)+(f.vx/sp)*o);
      ctx.lineTo(f.x-f.vx/sp*(f.r+10+i*6)+(-f.vy/sp)*o, f.y-f.vy/sp*(f.r+10+i*6)+(f.vx/sp)*o); ctx.stroke(); }
  }
});
registerHero({ id:'mrwind', pack:3, color:'#bfe9f2', emblem:'gust', name:'风先生', src:'原创·哈利',
  size:'小', hp:'高', speed:'中', contact:'中', windRam:3, contactCD:0.5,
  skill:{type:'gale', accel:32},
  desc:'疾风：没有技能，撞击也很轻，但他每秒都在变快，没有上限。撞人的时候，身体撞进对方多少像素，就额外造成三倍于此的伤害，所以越快一下撞得越深、越疼。前几秒像挠痒，半分钟后是一颗炮弹。',
  i18n:{name:'Mr. Wind', src:'Original by Harry',
    desc:'Gale: no skill and a light ram, but he gets faster every second with no cap. When he rams, every pixel his body sinks into the target deals three extra points of damage, so the faster he goes the deeper and harder he hits. A tickle at first, a cannonball half a minute in.'} });
