// characters/gaowen.js —— 高文·塞西尔《黎明之剑》种田：在场上建魔导炮台
const TURRET={id:'turret', name:'魔导炮台', src:'', size:'小', hpRaw:55, speed:'慢', speedMul:0.0001,
  contactRaw:0, color:'#c9a227', emblem:'tower', skill:{type:'turretShot', cd:1.0, dmg:8, speed:430}, desc:'',
  i18n:{name:'Arcane Turret', src:'', desc:''}};
registerSkill('turretShot', {
  ai:'chase', init:(s)=>s.cd*0.5,
  tick(f, dt, s){
    f.sk.t-=dt;
    if(f.sk.t<=0){
      const tg=f.nearestEnemy();
      if(tg){ const a=Math.atan2(tg.y-f.y,tg.x-f.x);
        bullets.push({x:f.x,y:f.y,vx:Math.cos(a)*s.speed,vy:Math.sin(a)*s.speed,team:f.team,dmg:s.dmg,life:2,speed:s.speed}); }
      f.sk.t=s.cd;
    }
  }
});
registerSkill('homestead', {
  ai:'kite',
  init:(s)=>s.cd*0.3,
  cd:(f,s)=>({t:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('建炮台','Builds turrets'), L('最多'+s.max+'座','Up to '+s.max)],
  tick(f, dt, s){
    f.sk.t-=dt;
    if(f.sk.t<=0 && okCast(f)){
      const mine=fighters.filter(u=>u.owner===f && u.alive());
      if(mine.length<s.max){
        if(f.player) f.castQueued=false;
        const t=new Fighter(TURRET, f.team, Math.max(22,Math.min(W-22,f.x+(Math.random()*40-20))), Math.max(22,Math.min(H-22,f.y+(Math.random()*40-20))));
        t.isSummon=true; t.summonLife=s.life; t.owner=f; fighters.push(t);
        f.sk.t=s.cd;
      } else if(!f.player){ f.sk.t=0.3; }
    }
  }
});
registerHero({ id:'gaowen', pack:2, color:'#e3b23c', emblem:'tower', name:'高文·塞西尔', short:'高文', src:'黎明之剑',
  size:'大', hp:'高', speed:'中', contact:'中', kiteDist:120,
  skill:{type:'homestead', cd:3.6, max:3, life:10},
  desc:'种田：每隔几秒在脚下建一座魔导炮台，最多同时3座。炮台不会动，会自动朝最近的敌人开火，10秒后报废。他本人是个血厚的骑士，守着炮台阵地打。',
  i18n:{name:'Gawain Cecil', short:'Gawain', src:'Sword of Daybreak',
    desc:'Homestead: every few seconds he builds an arcane turret at his feet, up to 3 at once. Turrets do not move, fire at the nearest enemy on their own and break down after 10s. He himself is a tanky knight who fights from inside his gun line.'} });
