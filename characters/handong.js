// characters/handong.js —— 瓦伦·尼古拉斯（韩东）《我的细胞监狱》监狱：把目标关进一圈牢笼
registerSkill('prison', {
  ai:'kite', beamColor:'200,230,255',
  init:(s)=>s.cd*0.15,
  state:()=>({cage:null, atk:0}),
  cd:(f,s)=>({t:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('牢笼'+s.dur+'秒','Cage '+s.dur+'s'), `${L('伤害','Dmg')} ${T(s.dmg)}`],
  // 已经立起来的牢笼放在 tickAlways：韩东被封印或石化时牢笼照样关人，不会变成能穿过去的摆设。他一倒下牢笼就散
  tickAlways(f, dt, s){
    const k=f.sk, c=k.cage; if(!c) return;
    if(!f.alive()){ k.cage=null; return; }
    c.t-=dt;
    const e=c.who;
    if(e.alive()){                                  // 牢笼：目标走不出这个圈
      const dx=e.x-c.x, dy=e.y-c.y, d=Math.hypot(dx,dy), lim=Math.max(4, s.radius-e.r);
      if(d>lim){ const nx=dx/d, ny=dy/d; e.x=c.x+nx*lim; e.y=c.y+ny*lim; reflect(e,-nx,-ny); }
    }
    if(c.t<=0 || !e.alive()) k.cage=null;
  },
  tick(f, dt, s){
    const k=f.sk;
    if(k.beam){ k.beam.t-=dt; if(k.beam.t<=0) k.beam=null; }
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
  // 地面：牢房的地板和外墙
  draw(f, ctx, s){
    const c=f.sk.cage; if(!c) return; const R=s.radius;
    ctx.beginPath(); ctx.arc(c.x,c.y,R,0,6.283);
    ctx.fillStyle='rgba(20,28,40,.45)'; ctx.fill();
    ctx.strokeStyle='rgba(150,165,185,.95)'; ctx.lineWidth=5; ctx.stroke();
  },
  // 上层：竖铁栏压在被关的人身上，中间一道横梁带锁，快到时间时闪烁
  drawOver(f, ctx, s){
    const c=f.sk.cage; if(!c) return; const R=s.radius;
    const a=(c.t<0.6 && Math.floor(c.t*12)%2) ? 0.35 : 0.9;
    ctx.save(); ctx.lineCap='butt';
    for(let x=-R+8; x<R-2; x+=13){ const h=Math.sqrt(R*R-x*x);
      ctx.strokeStyle=`rgba(30,36,46,${a})`; ctx.lineWidth=5;
      ctx.beginPath(); ctx.moveTo(c.x+x,c.y-h); ctx.lineTo(c.x+x,c.y+h); ctx.stroke();
      ctx.strokeStyle=`rgba(190,202,218,${a})`; ctx.lineWidth=2.5;
      ctx.beginPath(); ctx.moveTo(c.x+x,c.y-h); ctx.lineTo(c.x+x,c.y+h); ctx.stroke(); }
    for(const y of [-R*0.55, R*0.55]){ const w=Math.sqrt(R*R-y*y);
      ctx.strokeStyle=`rgba(150,165,185,${a})`; ctx.lineWidth=4;
      ctx.beginPath(); ctx.moveTo(c.x-w,c.y+y); ctx.lineTo(c.x+w,c.y+y); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(c.x,c.y,R,0,6.283); ctx.strokeStyle=`rgba(190,202,218,${a})`; ctx.lineWidth=2; ctx.stroke();
    const ly=c.y+R-2;                                           // 锁
    ctx.fillStyle=`rgba(214,170,60,${a})`; ctx.fillRect(c.x-7,ly-5,14,11);
    ctx.strokeStyle=`rgba(214,170,60,${a})`; ctx.lineWidth=2.5;
    ctx.beginPath(); ctx.arc(c.x,ly-5,4.5,Math.PI,0); ctx.stroke();
    ctx.fillStyle=`rgba(40,30,10,${a})`; ctx.fillRect(c.x-1,ly-2,2,5);
    ctx.restore();
  }
});
registerHero({ id:'handong', pack:2, color:'#dfe7f2', emblem:'bars', name:'瓦伦·尼古拉斯（韩东）', short:'韩东', src:'我的细胞监狱',
  size:'中', hp:'中', speed:'中', contact:'低', kiteDist:135,
  skill:{type:'prison', dmg:'高', range:'大', atkCD:1.1, castRange:240, radius:58, dur:2.8, cd:4.4},
  desc:'监狱：在目标脚下升起一圈牢笼，2.8秒内它走不出去，韩东站在外面用触手抽它。近战被关住就只能干挨打，远程照样能还手。',
  i18n:{name:'Valen Nicholas (Han Dong)', short:'Han Dong', src:'My Cell Prison',
    desc:'Prison: raises a cage under the target; for 2.8s it cannot leave the ring while Han Dong lashes it from outside. A caged melee hero can only take it, ranged heroes can still shoot back.'} });
