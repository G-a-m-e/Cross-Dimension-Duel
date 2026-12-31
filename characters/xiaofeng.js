// characters/xiaofeng.js  萧峰《天龙八部》降龙十八掌：越伤越快，每五掌一招亢龙有悔
registerSkill('dragonPalms', {
  ai:'chase', beamColor:'255,196,90', init:(s)=>s.cd*0.5, state:()=>({n:0, roar:null, wine:0}),
  cd:(f,s)=>({t:s.need-f.sk.n, total:s.need}),
  badges:(s,L,T)=>[L('降龙十八掌','Dragon palms'), L('越伤越勇','Fiercer when hurt')],
  tickAlways(f, dt){ const r=f.sk.roar; if(r && (r.t-=dt)<=0) f.sk.roar=null; },
  tick(f, dt, s){
    const k=f.sk, e=f.nearestEnemy(), cd=s.cd*(1-s.fury*(1-Math.max(0,f.hp)/f.maxHp));
    if(k.n>=s.need){ k.t-=dt; if(k.beam && (k.beam.t-=dt)<=0) k.beam=null; if(k.t<=0 && e && Math.hypot(e.x-f.x,e.y-f.y)<s.len*0.75 && okCast(f)){ if(f.player) f.castQueued=false; k.n=0; k.t=cd; const a=Math.atan2(e.y-f.y,e.x-f.x), x2=f.x+Math.cos(a)*s.len, y2=f.y+Math.sin(a)*s.len; k.roar={x:f.x,y:f.y,a,t:0.7};
        for(const u of f.enemies()) if(segDist(u.x,u.y,f.x,f.y,x2,y2)<s.wide+u.r){ hurt(u, rollDmg(tier('dmg',s.dmg)*s.dragon*f.dmgMult, f)); if(!u.c.unstoppable) knockback(u, a, s.push, 0.28); } } return; }
    const tg=basicAttack(f, dt, s, {cd}); if(tg){ k.n++; if(!tg.c.unstoppable) knockback(tg, Math.atan2(tg.y-f.y,tg.x-f.x), 26, 0.12); }
  },
  draw(f, ctx, s){ const k=f.sk; for(let i=0;i<s.need;i++){ const g=-1.571+(i-(s.need-1)/2)*0.34, on=i<k.n; ctx.beginPath(); ctx.arc(f.x+Math.cos(g)*(f.r+13),f.y+Math.sin(g)*(f.r+13),on?3.4:2.4,0,6.283); ctx.fillStyle=on?'rgb(255,206,96)':'rgba(130,125,135,.4)'; ctx.fill(); } }
});
registerHero({ id:'xiaofeng', pack:4, color:'#b5793a', emblem:'dragonpalm', name:'萧峰', src:'天龙八部',
  size:'中', hp:'中', speed:'中', contact:'中',
  skill:{type:'dragonPalms', dmg:'中', range:'中', cd:0.95, need:4, fury:0.45, len:270, wide:26, dragon:2, push:120},
  desc:'降龙十八掌：一掌一掌往前压，每掌都把人推开一点。自己伤得越重，出掌越快，最多快四成半。打中四掌，下一招就是亢龙有悔：掌力化成一条龙冲出去，一条线上的人全被撞飞。',
  i18n:{name:'Xiao Feng', src:'Demi-Gods and Semi-Devils',
    desc:'Eighteen Dragon-Subduing Palms: he presses forward palm by palm, and each one shoves the enemy back a little. The more hurt he is, the faster he strikes, up to 45% less time between palms. After four hits comes Dragon in Regret: the force of his palm becomes a dragon that rams everyone in a line.'} });
