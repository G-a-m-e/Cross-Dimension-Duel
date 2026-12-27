// characters/zhangdong.js  张洞《神秘复苏》挥手抹除：一挥手，灵异的东西就没了
registerSkill('erase', {
  ai:'kite', beamColor:'205,205,215', init:(s)=>s.cd*0.6, state:()=>({wave:0, wa:0}),
  cd:(f,s)=>({t:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('抹掉召唤物','Erases summons'), L('抹掉护盾和技能','Erases shields, skills')],
  tick(f, dt, s){
    const k=f.sk; if(k.wave>0) k.wave-=dt; if(k.beam){ k.beam.t-=dt; if(k.beam.t<=0) k.beam=null; }
    k.t-=dt; if(k.t>0) return; const tg=f.nearestEnemy();
    if(!tg || Math.hypot(tg.x-f.x,tg.y-f.y)>s.reach+tg.r || !okCast(f)){ if(!f.player) k.t=0.12; return; }
    if(f.player) f.castQueued=false; k.t=s.cd; k.wave=0.6; k.wa=Math.atan2(tg.y-f.y,tg.x-f.x);
    const far=q=>q.team===f.team || Math.hypot(q.x-f.x,q.y-f.y)>s.reach; bullets=bullets.filter(far); swords=swords.filter(far); projectiles=projectiles.filter(far); meteors=meteors.filter(m=>m.team===f.team || !(m.warn>0) || far(m));
    for(const e of f.enemies()) if(e.isSummon && Math.hypot(e.x-f.x,e.y-f.y)<s.reach+e.r) e.hp=0;                 // 召唤物直接消失
    const e=f.nearestEnemy(); if(!e || Math.hypot(e.x-f.x,e.y-f.y)>s.reach+e.r) return;
    e.shield=0; e.blocks=0; k.beam={x:e.x,y:e.y,t:0.25};
    if(hitSingle(e, tier('dmg',s.dmg)*s.mul*f.dmgMult, f) && !e.c.unstoppable) e.silT=Math.max(e.silT, s.hush);
  },
  draw(f, ctx, s){
    const k=f.sk; if(k.wave<=0) return; const p=1-k.wave/0.6; ctx.beginPath(); ctx.arc(f.x,f.y,20+(s.reach-20)*p,k.wa-1.5,k.wa+1.5); ctx.strokeStyle=`rgba(225,225,235,${0.75*(1-p)})`; ctx.lineWidth=16*(1-p)+2; ctx.stroke();
    for(let i=0;i<12;i++){ const g=k.wa-1.4+i*0.255, q=20+(s.reach-20)*p; ctx.fillStyle=`rgba(90,92,104,${1-p})`; ctx.fillRect(f.x+Math.cos(g)*q-2,f.y+Math.sin(g)*q-2+p*14,4,4); }
  }
});
registerHero({ id:'zhangdong', pack:3, color:'#a7abb8', emblem:'handwave', name:'张洞', src:'人间如狱',
  size:'中', hp:'中', speed:'慢', contact:'低', kiteDist:150,
  skill:{type:'erase', dmg:'高', mul:1.3, cd:2.3, reach:205, hush:0.9},
  desc:'抹除：每2.3秒挥一次手。身边的召唤物、子弹、飞剑、火球直接消失，最近的那个敌人护盾和格挡被抹光，挨一下重的，接下来0.9秒用不出技能。',
  i18n:{name:'Zhang Dong', src:'Hell on Earth',
    desc:'Erase: every 2.3s he waves a hand. Nearby enemy summons, bullets, swords and fireballs simply vanish; the nearest enemy loses its shield and block charges, takes a heavy hit and cannot use skills for 0.9s.'} });
