// characters/handong.js —— 瓦伦·尼古拉斯（韩东）《我的细胞监狱》监狱：把目标关进一圈牢笼
registerSkill('prison', {
  ai:'kite', beamColor:'200,230,255',
  init:(s)=>s.cd*0.15,
  state:()=>({cage:null, atk:0}),
  cd:(f,s)=>({t:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('牢笼'+s.dur+'秒','Cage '+s.dur+'s'), `${L('伤害','Dmg')} ${T(s.dmg)}`],
  tick(f, dt, s){
    const k=f.sk, c=k.cage;
    if(k.beam){ k.beam.t-=dt; if(k.beam.t<=0) k.beam=null; }
    if(c){
      c.t-=dt;
      const e=c.who;
      if(e.alive()){                                  // 牢笼：目标走不出这个圈
        const dx=e.x-c.x, dy=e.y-c.y, d=Math.hypot(dx,dy), lim=Math.max(4, s.radius-e.r);
        if(d>lim){ const nx=dx/d, ny=dy/d; e.x=c.x+nx*lim; e.y=c.y+ny*lim; reflect(e,-nx,-ny); }
      }
      if(c.t<=0 || !e.alive()) k.cage=null;
    }
    // 普攻：触手隔着牢笼抽人
    k.atk-=dt;
    if(k.atk<=0){
      const tg=f.nearestEnemy();
      if(tg && Math.hypot(tg.x-f.x,tg.y-f.y) < tier('range',s.range)+tg.r){
        hitSingle(tg, tier('dmg',s.dmg)*f.dmgMult, f); k.beam={x:tg.x,y:tg.y,t:0.2}; }
      k.atk=s.atkCD;
    }
    k.t-=dt;
    if(k.t<=0){
      const tg=f.nearestEnemy();
      if(tg && Math.hypot(tg.x-f.x,tg.y-f.y) < s.castRange && okCast(f)){
        if(f.player) f.castQueued=false;
        k.cage={x:tg.x, y:tg.y, t:s.dur, who:tg}; k.t=s.cd;
      } else if(!f.player){ k.t=0.15; }
    }
  },
  draw(f, ctx, s){
    const c=f.sk.cage; if(!c) return;
    ctx.beginPath(); ctx.arc(c.x,c.y,s.radius,0,6.283);
    ctx.strokeStyle='rgba(200,230,255,.9)'; ctx.lineWidth=3; ctx.stroke();
    for(let i=0;i<10;i++){ const a=i*0.6283;                 // 栅栏
      ctx.beginPath(); ctx.moveTo(c.x+Math.cos(a)*(s.radius-9), c.y+Math.sin(a)*(s.radius-9));
      ctx.lineTo(c.x+Math.cos(a)*(s.radius+5), c.y+Math.sin(a)*(s.radius+5));
      ctx.strokeStyle='rgba(200,230,255,.75)'; ctx.lineWidth=2; ctx.stroke(); }
  }
});
registerHero({ id:'handong', pack:2, color:'#dfe7f2', emblem:'bars', name:'瓦伦·尼古拉斯（韩东）', short:'韩东', src:'我的细胞监狱',
  size:'中', hp:'中', speed:'中', contact:'低', kiteDist:135,
  skill:{type:'prison', dmg:'高', range:'大', atkCD:1.1, castRange:240, radius:58, dur:2.8, cd:4.4},
  desc:'监狱：在目标脚下升起一圈牢笼，2.8秒内它走不出去，韩东站在外面用触手抽它。近战被关住就只能干挨打，远程照样能还手。',
  i18n:{name:'Valen Nicholas (Han Dong)', short:'Han Dong', src:'My Cell Prison',
    desc:'Prison: raises a cage under the target; for 2.8s it cannot leave the ring while Han Dong lashes it from outside. A caged melee hero can only take it, ranged heroes can still shoot back.'} });
