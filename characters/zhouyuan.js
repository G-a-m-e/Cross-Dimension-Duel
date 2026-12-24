// characters/zhouyuan.js —— 周元《元尊》源纹：在场上画源纹地雷
registerSkill('runeMines', {
  ai:'kite',
  init:(s)=>s.cd*0.4,
  state:()=>({mines:[]}),
  cd:(f,s)=>({t:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('源纹地雷','Rune mines'), L('最多'+s.max+'枚','Up to '+s.max)],
  // 已经画好的源纹放在 tickAlways：他被封印或石化时照样会炸。他一倒下源纹就散
  tickAlways(f, dt, s){
    const k=f.sk; if(!k.mines.length) return;
    if(!f.alive()){ k.mines=[]; return; }
    for(const m of k.mines){
      m.age+=dt; if(m.age>s.life){ m.dead=true; continue; }
      if(m.age<s.arm) continue;                                 // 刚画好还没成形
      for(const e of f.enemies()){
        if(Math.hypot(e.x-m.x,e.y-m.y) < s.trigger+e.r){
          explode(m.x, m.y, tier('range',s.range), tier('dmg',s.dmg)*s.mul*f.dmgMult, f.team); m.dead=true; break; }
      }
    }
    k.mines=k.mines.filter(m=>!m.dead);
  },
  tick(f, dt, s){
    const k=f.sk;
    k.t-=dt;
    if(k.t<=0 && f.enemies().length>0 && okCast(f)){
      if(f.player) f.castQueued=false;
      if(k.mines.length>=s.max) k.mines.shift();
      // 画在自己和敌人之间：追过来的人会踩上
      const tg=f.nearestEnemy(), a=Math.atan2(tg.y-f.y,tg.x-f.x), d=Math.min(s.ahead, Math.hypot(tg.x-f.x,tg.y-f.y)*0.5);
      k.mines.push({x:Math.max(12,Math.min(W-12,f.x+Math.cos(a)*d)), y:Math.max(12,Math.min(H-12,f.y+Math.sin(a)*d)), age:0});
      k.t=s.cd;
    }
  },
  draw(f, ctx, s){
    for(const m of f.sk.mines){
      const on=m.age>=s.arm, a=on?0.95:0.4;
      ctx.save(); ctx.translate(m.x,m.y); ctx.rotate(m.age*0.8);
      ctx.strokeStyle=`rgba(255,200,110,${a})`; ctx.lineWidth=2;
      ctx.beginPath(); ctx.arc(0,0,11,0,6.283); ctx.stroke();
      ctx.beginPath(); for(let i=0;i<3;i++){ const g=i*2.094; ctx.moveTo(0,0); ctx.lineTo(Math.cos(g)*11,Math.sin(g)*11); } ctx.stroke();
      ctx.restore();
    }
  }
});
registerHero({ id:'zhouyuan', pack:2, color:'#f4a261', emblem:'brush', name:'周元', src:'元尊',
  size:'中', hp:'中', speed:'中', contact:'低', kiteDist:150,
  skill:{type:'runeMines', dmg:'高', range:'中', mul:1.6, cd:1.4, max:4, life:12, arm:0.45, trigger:26, ahead:70},
  desc:'源纹：用天元笔在自己和敌人之间画源纹，画好半秒后成形，敌人踩上去就炸，范围伤害。最多同时4枚。追他的人要么绕路，要么吃雷。',
  i18n:{name:'Zhou Yuan', src:'Yuan Zun',
    desc:'Source runes: he draws runes on the ground between himself and the enemy; half a second later they arm and explode in an area when stepped on. Up to 4 at once. Anyone chasing him either takes the long way round or eats a rune.'} });
