// characters/nuodun.js  诺顿《龙族》青铜与火之王：烛龙的火越烧越大，重伤后和龙侍参孙融合
registerSkill('candleDragon', {
  ai:'chase', beamColor:'255,120,50', init:(s)=>s.cd*0.5, state:()=>({age:0, fused:false, flash:0}),
  cd:(f,s)=>({t:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('火域越烧越大','Growing fire'), L('融合龙侍','Dragon fusion')],
  R(f, s){ return Math.min(s.maxR, s.r0+s.grow*f.sk.age)*(f.sk.fused?1.25:1); },
  tick(f, dt, s){
    const k=f.sk; k.age+=dt; if(k.flash>0) k.flash-=dt;
    if(!k.fused && f.hp<=f.maxHp*s.line){ k.fused=true; k.flash=0.8; f.r=tier('size','大'); f.hp=Math.min(f.maxHp, f.hp+f.maxHp*s.heal); }
    const R=this.R(f,s); for(const e of f.enemies()) if(Math.hypot(e.x-f.x,e.y-f.y)<R+e.r) hurt(e, s.dps*outMul(f)*(k.fused?1.3:1)*dt);
    basicAttack(f, dt, s);
  },
  draw(f, ctx, s){
    const k=f.sk, R=f.c.def.R(f,s), t=battleT; ctx.beginPath(); ctx.arc(f.x,f.y,R,0,6.283); ctx.fillStyle='rgba(255,96,30,.13)'; ctx.fill();
    for(let i=0;i<22;i++){ const g=i*0.2856+t*0.35, h=9+5*Math.sin(t*9+i*2.1); ctx.beginPath(); ctx.moveTo(f.x+Math.cos(g-0.07)*R,f.y+Math.sin(g-0.07)*R); ctx.quadraticCurveTo(f.x+Math.cos(g)*(R+h),f.y+Math.sin(g)*(R+h),f.x+Math.cos(g+0.07)*R,f.y+Math.sin(g+0.07)*R); ctx.fillStyle=i%2?'rgba(255,150,50,.75)':'rgba(230,70,30,.75)'; ctx.fill(); }
    if(k.flash>0){ ctx.beginPath(); ctx.arc(f.x,f.y,f.r+(0.8-k.flash)*110,0,6.283); ctx.strokeStyle=`rgba(255,170,70,${k.flash/0.8})`; ctx.lineWidth=5; ctx.stroke(); }
  }
});
registerHero({ id:'nuodun', pack:3, color:'#e8793a', emblem:'crownfire', name:'诺顿', src:'龙族',
  size:'中', hp:'中', speed:'中', contact:'中',
  skill:{type:'candleDragon', dmg:'中', range:'中', cd:1.1, dps:11, r0:55, grow:8, maxR:150, line:0.4, heal:0.25},
  desc:'烛龙：他身边一直烧着一片火，里面的敌人持续掉血，火越烧越大。血量掉到四成时，他和龙侍参孙融合：回两成半血，体型变大，火域再大四分之一，烧得更疼三成。',
  i18n:{name:'Norton', src:'Dragon Raja',
    desc:'Candle Dragon: a field of fire burns around him, hurting enemies inside, and keeps spreading. At 40% HP he fuses with his dragon servant Samson: he heals 25%, grows larger, and the fire reaches 25% further and burns 30% hotter.'} });
