// characters/yezhen.js  叶真《神秘复苏》替死鬼：死一次，就有别人替他死，代价一次比一次翻倍
registerSkill('deathProxy', {
  ai:'chase', beamColor:'150,230,215', init:(s)=>s.cd*0.5, state:()=>({subs:0, flash:0}),
  cd:(f,s)=>({t:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('替死三次','Three proxies'), L('不可直视的剑','Do not look')],
  onRevive(f, s){ const k=f.sk; k.subs++; k.flash=0.9; f.hp=f.maxHp*s.back; const v=s.cost*Math.pow(2,k.subs-1)*outMul(f); for(const e of f.enemies()) hurt(e, v*(e.isSummon?0.5:1)); },
  tick(f, dt, s){
    const k=f.sk; if(k.flash>0) k.flash-=dt;
    const tg=f.nearestEnemy(); let look=false; if(tg){ const m=Math.hypot(tg.vx,tg.vy)||1, d=Math.hypot(f.x-tg.x,f.y-tg.y)||1; look=(tg.vx*(f.x-tg.x)+tg.vy*(f.y-tg.y))/(m*d)>0.35; }        // 正朝着他走 = 正看着那把剑
    k.look=look?tg:null; basicAttack(f, dt, s, {dmg:tier('dmg',s.dmg)*(look?1+s.gaze:1)});
  },
  draw(f, ctx, s){
    const k=f.sk, n=(f.c.revive.times||1)-k.subs; for(let i=0;i<n;i++){ const x=f.x-(n-1)*6+i*12, y=f.y-f.r-20; ctx.fillStyle='rgba(150,230,215,.95)'; ctx.beginPath(); ctx.arc(x,y-4,2.7,0,6.283); ctx.fill(); ctx.fillRect(x-2.2,y-1.4,4.4,5.4); }       // 剩下的替死者
    if(k.look && k.look.alive()){ const e=k.look, y=e.y-e.r-9; ctx.strokeStyle='rgba(150,230,215,.95)'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(e.x-7,y); ctx.quadraticCurveTo(e.x,y-6,e.x+7,y); ctx.quadraticCurveTo(e.x,y+6,e.x-7,y); ctx.stroke(); ctx.beginPath(); ctx.arc(e.x,y,1.8,0,6.283); ctx.fillStyle='rgba(150,230,215,.95)'; ctx.fill(); }
    if(k.flash>0) for(const e of f.enemies()){ const a=k.flash/0.9; ctx.font='bold 13px sans-serif'; ctx.textAlign='center'; ctx.fillStyle=`rgba(120,220,200,${a})`; ctx.fillText('×'+Math.pow(2,k.subs-1), e.x, e.y-e.r-18-(1-a)*14); ctx.beginPath(); ctx.arc(e.x,e.y,e.r+4+(1-a)*10,0,6.283); ctx.strokeStyle=`rgba(120,220,200,${a})`; ctx.lineWidth=2.5; ctx.stroke(); }
  }
});
registerHero({ id:'yezhen', pack:3, color:'#86cfc2', emblem:'dollsword', name:'叶真', src:'人间如狱',
  size:'中', hpRaw:85, speed:'中', contact:'中', revive:{hpFrac:0.3, times:3},
  skill:{type:'deathProxy', dmg:'中', range:'中', cd:1.15, gaze:0.3, back:0.3, cost:9},
  desc:'替死鬼：被打倒时有人替他死，他带着三成的血站起来，最多三次。代价由所有敌人分担：第一次掉一点血，第二次翻倍，第三次再翻倍。他手里是一把不可直视的剑，正朝着他走的敌人，挨这一剑多疼三成。',
  i18n:{name:'Ye Zhen', src:'Hell on Earth',
    desc:'Death proxy: when he falls, someone dies in his place and he stands back up at 30% HP, up to three times. Every enemy pays the price in HP, and it doubles each time. His sword must not be looked at: an enemy moving toward him takes 30% more from it.'} });
