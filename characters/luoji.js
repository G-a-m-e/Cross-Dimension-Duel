// characters/luoji.js  罗辑《三体》黑暗森林：对手的坐标一旦暴露，宇宙深处就会飞来一颗光粒
registerSkill('darkForest', {
  ai:'kite', beamColor:'170,200,255', init:(s)=>s.cd*0.5, state:()=>({seen:0, last:null, cast:[], who:null, warn:0}),
  cd:(f,s)=>({t:(1-Math.min(1,f.sk.seen))*10, total:10}),
  badges:(s,L,T)=>[L('暴露坐标','Broadcasts coordinates'), L('光粒打击','Photoid strike')],
  tickAlways(f, dt, s){
    const k=f.sk; for(const c of k.cast){ if(c.t>0){ c.t-=dt; if(c.t<=0 && c.e.alive()){ c.boom=0.45; c.x=c.e.x; c.y=c.e.y; for(const e of f.enemies()) if(e===c.e || Math.hypot(e.x-c.x,e.y-c.y)<s.blast+e.r) hurt(e, rollDmg((tier('dmg','高')*s.photoid+(e===c.e?e.maxHp*s.share*dmgK:0))*f.dmgMult, f)); } } else c.boom-=dt; } k.cast=k.cast.filter(c=>c.t>0?c.e.alive():c.boom>0);
  },
  tick(f, dt, s){
    const k=f.sk; if(k.last!==null && f.hp<k.last) k.seen+=(k.last-f.hp)/f.maxHp*s.anger; k.last=f.hp; k.seen+=dt/s.need; const e=f.nearestEnemy();
    if(k.seen>=1 && e && okCast(f)){ if(f.player) f.castQueued=false; k.seen=0; k.cast.push({e,t:s.fly,boom:0,x:0,y:0,g:Math.atan2(e.y-H/2,e.x-W/2)+0.6}); }
    basicAttack(f, dt, s);
  },
  draw(f, ctx, s){
    const k=f.sk, y=f.y-f.r-17; ctx.fillStyle='rgba(20,28,48,.9)'; ctx.fillRect(f.x-17,y-4,34,8); ctx.fillStyle=k.seen>0.8?'rgb(255,110,110)':'rgb(130,180,255)'; ctx.fillRect(f.x-16,y-3,32*Math.min(1,k.seen),6); ctx.strokeStyle='rgba(190,210,255,.9)'; ctx.lineWidth=1; ctx.strokeRect(f.x-17,y-4,34,8);
    for(let i=0;i<2;i++){ const u=(battleT*0.7+i*0.5)%1; ctx.beginPath(); ctx.arc(f.x,f.y,f.r+u*22,0,6.283); ctx.strokeStyle=`rgba(150,190,255,${0.35*(1-u)})`; ctx.lineWidth=1.5; ctx.stroke(); }
  },
  drawOver(f, ctx, s){
    for(const c of f.sk.cast){ const e=c.e; if(c.t>0){ if(!e.alive()) continue; const u=1-c.t/s.fly, r=e.r+10+(1-u)*34; ctx.strokeStyle='rgba(255,90,90,.95)'; ctx.lineWidth=1.8; ctx.beginPath(); ctx.arc(e.x,e.y,r,0,6.283); ctx.stroke(); for(let i=0;i<4;i++){ const g=i*1.571+battleT; ctx.beginPath(); ctx.moveTo(e.x+Math.cos(g)*(r-7),e.y+Math.sin(g)*(r-7)); ctx.lineTo(e.x+Math.cos(g)*(r+7),e.y+Math.sin(g)*(r+7)); ctx.stroke(); }
        const d=900*Math.pow(1-u,2)+e.r, x=e.x+Math.cos(c.g)*d, y=e.y+Math.sin(c.g)*d; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+Math.cos(c.g)*90,y+Math.sin(c.g)*90); ctx.strokeStyle='rgba(200,224,255,.6)'; ctx.lineWidth=3; ctx.stroke(); ctx.beginPath(); ctx.arc(x,y,4.5,0,6.283); ctx.fillStyle='rgb(255,255,255)'; ctx.fill(); }
      else { const p=c.boom/0.45, u=1-p; ctx.beginPath(); ctx.arc(c.x,c.y,s.blast*(0.3+u*0.8),0,6.283); ctx.fillStyle=`rgba(255,255,255,${0.85*p})`; ctx.fill(); ctx.strokeStyle=`rgba(255,190,120,${p})`; ctx.lineWidth=5; ctx.stroke(); for(let i=0;i<16;i++){ const g=i*0.3927; ctx.beginPath(); ctx.moveTo(c.x+Math.cos(g)*s.blast*0.4,c.y+Math.sin(g)*s.blast*0.4); ctx.lineTo(c.x+Math.cos(g)*s.blast*(0.8+u*0.8),c.y+Math.sin(g)*s.blast*(0.8+u*0.8)); ctx.strokeStyle=`rgba(255,240,200,${p})`; ctx.lineWidth=2.4; ctx.stroke(); } } }
  }
});
registerHero({ id:'luoji', pack:4, color:'#7d90b8', emblem:'galaxy', name:'罗辑', src:'三体',
  size:'中', hp:'中', speed:'中', contact:'低', kiteDist:190,
  skill:{type:'darkForest', dmg:'低', range:'大', cd:0.8, need:7, anger:1.3, fly:1.6, photoid:1.65, share:0.12, blast:55},
  desc:'黑暗森林：头上的进度条满了，就把敌人的坐标广播出去，1.6秒后宇宙深处飞来一颗光粒，躲不开，还会多打掉目标血量上限的12%。平时7秒攒满一次，他挨打越狠攒得越快。其余时间用手枪还击。',
  i18n:{name:'Luo Ji', src:'The Three-Body Problem',
    desc:'Dark forest: when the bar above him fills he broadcasts the enemy’s coordinates, and 1.6s later a photoid arrives from deep space. It cannot be dodged and also takes 12% of the target’s max HP. The bar fills in 7s, faster the harder he is hit. The rest of the time he fires a pistol.'} });
