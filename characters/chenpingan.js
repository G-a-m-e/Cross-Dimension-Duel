// characters/chenpingan.js —— 陈平安《剑来》一剑开天：蓄势后一剑贯穿全场
registerSkill('skySplit', {
  ai:'kite',
  init:(s)=>s.cd*0.3,
  state:()=>({wind:null, flash:null}),
  cd:(f,s)=>({t:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('全屏一剑','Full-arena slash'), L('蓄势'+s.windup+'秒','Wind-up '+s.windup+'s')],
  tick(f, dt, s){
    const k=f.sk;
    if(k.flash){ k.flash.t-=dt; if(k.flash.t<=0) k.flash=null; }
    if(k.wind){
      const w=k.wind; w.t-=dt;
      // 蓄势前段剑线跟着人和目标走；最后 lock 秒锁死方向，留给对手走位躲开的时间
      if(w.t>s.lock){ const tg=f.nearestEnemy();
        w.x=f.x; w.y=f.y; if(tg) w.a=Math.atan2(tg.y-f.y,tg.x-f.x); }
      if(w.t<=0){
        const ex=w.x+Math.cos(w.a)*2400, ey=w.y+Math.sin(w.a)*2400;   // 一直斩到场地尽头，无视障碍
        const dx=ex-w.x, dy=ey-w.y, L2=dx*dx+dy*dy;
        for(const e of f.enemies()){
          let u=((e.x-w.x)*dx+(e.y-w.y)*dy)/L2; u=Math.max(0,Math.min(1,u));
          if(Math.hypot(e.x-(w.x+dx*u), e.y-(w.y+dy*u)) < e.r+s.width)
            hitSingle(e, tier('dmg',s.dmg)*s.mul*f.dmgMult, f);
        }
        k.flash={x:w.x,y:w.y,ex:ex,ey:ey,t:0.32}; k.wind=null; k.t=s.cd;
      }
      return;
    }
    k.t-=dt;
    if(k.t<=0){
      const tg=f.nearestEnemy();
      if(tg && okCast(f)){
        if(f.player) f.castQueued=false;
        k.wind={x:f.x, y:f.y, a:Math.atan2(tg.y-f.y,tg.x-f.x), t:s.windup};
      } else if(!f.player){ k.t=0.15; }
    }
  },
  draw(f, ctx, s){
    const k=f.sk;
    if(k.wind){
      const w=k.wind, p=1-w.t/s.windup, locked=w.t<=s.lock;
      ctx.save();
      ctx.setLineDash(locked? [] : [10,8]);
      ctx.strokeStyle = locked ? 'rgba(255,90,90,.9)' : `rgba(255,225,150,${0.35+0.4*p})`;
      ctx.lineWidth = locked ? 3 : 2;
      ctx.beginPath(); ctx.moveTo(w.x,w.y); ctx.lineTo(w.x+Math.cos(w.a)*2400, w.y+Math.sin(w.a)*2400); ctx.stroke();
      ctx.restore();
    }
    if(k.flash){
      const a=Math.max(0,k.flash.t/0.32);
      ctx.strokeStyle=`rgba(255,235,170,${a*.55})`; ctx.lineWidth=s.width*2;
      ctx.beginPath(); ctx.moveTo(k.flash.x,k.flash.y); ctx.lineTo(k.flash.ex,k.flash.ey); ctx.stroke();
      ctx.strokeStyle=`rgba(255,255,255,${a})`; ctx.lineWidth=4; ctx.stroke();
    }
  }
});
registerHero({ id:'chenpingan', color:'#8ecae6', emblem:'gourd', name:'陈平安', src:'剑来',
  size:'中', hp:'中', speed:'中', contact:'低', kiteDist:200,
  skill:{type:'skySplit', dmg:'高', mul:3.0, cd:3.2, windup:0.6, lock:0.15, width:30},
  desc:'一剑开天：蓄势0.6秒（地上先出现剑线，最后0.15秒变红锁定方向），然后一剑从他脚下斩到场地尽头，线上所有敌人吃一记重伤，无视障碍。伤害很高，但看到红线可以走位躲。',
  i18n:{name:'Chen Ping\'an', src:'Sword of Coming (Jian Lai)',
    desc:'Sky-Splitting Sword: winds up for 0.6s (a sword line appears; it turns red and locks its direction for the last 0.15s), then one slash cuts from his feet to the far edge of the arena, hitting every enemy on the line hard and ignoring obstacles. Huge damage — but you can sidestep the red line.'} });
