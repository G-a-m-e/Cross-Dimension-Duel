// characters/cthulhu.js  克苏鲁《克苏鲁的呼唤》：触手从脚下钻出来，被缠过三次的人会疯
registerSkill('deepOnes', {
  ai:'chase', beamColor:'90,220,170', init:(s)=>s.cd*0.5, state:(s)=>({arms:[], w:s.first, mad:[]}),
  cd:(f,s)=>({t:Math.max(0,f.sk.w), total:s.gap}),
  badges:(s,L,T)=>[L('脚下出触手','Tentacles from below'), L('逼疯对手','Drives foes mad')],
  tickAlways(f, dt, s){
    const k=f.sk; for(const q of k.mad) if(q.go>0) q.go-=dt; for(const p of k.arms){ p.t-=dt; if(!p.up && p.t<=0){ p.up=true; p.t=0.7; for(const e of f.enemies()) if(Math.hypot(e.x-p.x,e.y-p.y)<s.size+e.r*0.6){ hurt(e, rollDmg(tier('dmg',s.dmg)*s.crush*f.dmgMult, f)); if(!e.c.unstoppable) e.stunT=Math.max(e.stunT,s.grip); let q=k.mad.find(v=>v.e===e); if(!q){ q={e,n:0,go:0}; k.mad.push(q); } if(++q.n>=s.sane){ q.n=0; q.go=s.lost; hurt(e, rollDmg(tier('dmg',s.dmg)*s.crush*f.dmgMult, f)); if(!e.c.unstoppable) e.stunT=Math.max(e.stunT,s.lost); } } } } k.arms=k.arms.filter(p=>!p.up||p.t>0);
  },
  tick(f, dt, s){
    const k=f.sk, e=f.nearestEnemy(); k.w-=dt; if(k.w<=0 && e && okCast(f)){ if(f.player) f.castQueued=false; k.w=s.gap; k.arms.push({x:e.x,y:e.y,t:s.warn,up:false}); for(let i=1;i<s.count;i++){ const g=i*2.4+battleT, d=s.size*1.5; clampPos(e.x+Math.cos(g)*d,e.y+Math.sin(g)*d,10); k.arms.push({x:CLAMP[0],y:CLAMP[1],t:s.warn+i*0.07,up:false}); } }
    basicAttack(f, dt, s);
  }
});
registerHero({ id:'cthulhu', pack:4, color:'#3f8f78', emblem:'cthulhu', name:'克苏鲁', src:'克苏鲁的呼唤',
  size:'大', hp:'中', speed:'慢', contact:'中',
  skill:{type:'deepOnes', dmg:'中', range:'中', cd:1.05, first:1.2, gap:2.6, warn:0.5, count:3, size:44, crush:0.9, grip:0.4, sane:3, lost:1.1},
  desc:'拉莱耶的触手：每2.6秒，对手脚下和身边各冒出一片深水，0.5秒后触手从水里钻出来，站在里面的人受伤，还会被缠住0.4秒。被缠到第三次就疯了：再受一次伤，1.1秒什么都做不了。',
  i18n:{name:'Cthulhu', src:'The Call of Cthulhu',
    desc:"Tentacles of R'lyeh: every 2.6s dark water opens under and around the enemy, and 0.5s later tentacles burst out, hurting anyone standing there and holding them for 0.4s. The third grab drives a foe mad: it takes the damage again and can do nothing for 1.1s."} });
