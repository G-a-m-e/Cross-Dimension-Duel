// characters/xufengnian.js  徐凤年《雪中悍刀行》近身用刀，十二飞剑以精血喂养，养醒的一起飞
registerSkill('feedSwords', {
  ai:'chase', beamColor:'190,225,255', init:(s)=>s.cut*0.5, state:(s)=>({v:s.cd*0.5, n:s.start, feed:s.feedCD, drop:0}),
  cd:(f,s)=>({t:Math.max(0,f.sk.v), total:s.cd}),
  badges:(s,L,T)=>[L('近身用刀','Fights with a saber'), L('以血养剑，最多十二把','Blood-fed swords, up to twelve')],
  tick(f, dt, s){
    const k=f.sk; if(k.drop>0) k.drop-=dt;
    if(k.n<s.max && f.hp>f.maxHp*0.3){ k.feed-=dt; if(k.feed<=0){ k.feed=s.feedCD; k.n++; f.hp-=f.maxHp*s.blood; k.drop=0.4; } }
    k.v-=dt; const tg=f.nearestEnemy();
    if(k.v>0 || !tg || Math.hypot(tg.x-f.x,tg.y-f.y)>s.reach+tg.r || !okCast(f)){ basicAttack(f, dt, s, {cd:s.cut}); return; }                     // 剑没出去的时候就用刀砍
    if(f.player) f.castQueued=false; k.v=s.cd; const base=Math.atan2(tg.y-f.y,tg.x-f.x), sp=s.speed, near=Math.max(0.05,Math.min(0.3,(Math.hypot(tg.x-f.x,tg.y-f.y)-tg.r-6)/sp)), close=Math.hypot(tg.x-f.x,tg.y-f.y)<s.near+tg.r;
    for(let i=0;i<k.n;i++){ const a=base+(i-(k.n-1)/2)*0.15, o=battleT*1.4+i*6.283/k.n; swords.push({x:f.x,y:f.y,ox:Math.cos(o)*(f.r+16),oy:Math.sin(o)*(f.r+16),oT:near,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,team:f.team,dmg:s.each*(close?s.keen:1)*outMul(f),life:1.6,speed:sp}); }
  },
  draw(f, ctx, s){
    const k=f.sk, gone=k.v>s.cd-0.5; for(let i=0;i<s.max;i++){ const on=i<k.n; if(on && gone) continue; const g=battleT*1.4+i*6.283/s.max, x=f.x+Math.cos(g)*(f.r+16), y=f.y+Math.sin(g)*(f.r+16); ctx.save(); ctx.translate(x,y); ctx.rotate(g+1.571); ctx.fillStyle=on?'rgba(222,238,252,.98)':'rgba(120,130,150,.35)'; ctx.strokeStyle=on?'rgba(40,64,100,.95)':'rgba(120,130,150,.4)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(8,0); ctx.lineTo(3,-2.2); ctx.lineTo(-6,-1.6); ctx.lineTo(-6,1.6); ctx.lineTo(3,2.2); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
    if(k.drop>0){ ctx.beginPath(); ctx.arc(f.x,f.y-f.r-12*(1-k.drop/0.4),3.4,0,6.283); ctx.fillStyle=`rgba(225,50,60,${k.drop/0.4})`; ctx.fill(); }
  }
});
registerHero({ id:'xufengnian', pack:4, color:'#b5cdea', emblem:'twelve', name:'徐凤年', src:'雪中悍刀行',
  size:'中', hp:'中', speed:'中', contact:'低', kiteDist:120,
  skill:{type:'feedSwords', dmg:'中', range:'中', cut:1.15, cd:2.6, start:4, max:12, feedCD:1.5, blood:0.012, each:5, near:120, keen:1.2, reach:230, speed:430},
  desc:'刀和飞剑：近身用刀砍。身边还养着十二把飞剑，开局有4把飞剑醒着，每1.5秒流一点自己的血喂醒一把，最多12把，血不到三成就不再喂。每2.6秒，醒着的飞剑一起飞出去追最近的敌人。敌人离得近时每把剑再多两成伤害。',
  i18n:{name:'Xu Fengnian', src:'Sword Snow Stride',
    desc:'Saber and flying swords: up close he cuts with a saber. He also keeps twelve flying swords; four are awake at the start, and every 1.5s he spends a little of his own blood to wake another, up to twelve, stopping below 30% HP. Every 2.6s all the waking swords fly at the nearest enemy together, dealing 20% more when it is close.'} });
