// characters/linghuchong.js  令狐冲《笑傲江湖》独孤九剑：谁出手就破谁，刺满九剑来一轮快剑
registerSkill('nineSwords', {
  ai:'hitrun', beamColor:'190,235,215', init:(s)=>s.cd*0.5, state:()=>({n:0, wait:0, last:null, saw:null, brk:0, flurry:null}),
  cd:(f,s)=>({t:f.sk.flurry?0:s.need-f.sk.n, total:s.need}),
  badges:(s,L,T)=>[L('后发先至','Strikes last, lands first'), L('只攻不守','All attack')],
  tick(f, dt, s){
    const k=f.sk, e=f.nearestEnemy(); if(k.brk>0) k.brk-=dt; k.wait-=dt; const p=k.flurry;
    if(p){ p.t-=dt; if(!p.e.alive()){ k.flurry=null; return; } if(p.t<=0){ p.t=s.beat; p.i++; const g=p.i*2.4; p.a=g; hitSingle(p.e, tier('dmg',s.dmg)*s.each*f.dmgMult, f); k.beam={x:p.e.x,y:p.e.y,t:0.18}; if(p.i>=9){ k.flurry=null; k.t=s.cd; } } return; }
    if(k.beam && k.beam.t<=0) k.beam=null;
    // 对手刚出手，或者自己刚挨了一下：抢进去反刺一剑，把他的下一招拖慢
    const lost=k.last!==null && k.last-f.hp>f.maxHp*0.012, eb=e && e.sk && e.sk.beam, acts=eb && eb!==k.saw; k.saw=eb||null; k.last=f.hp;
    if((lost||acts) && k.wait<=0 && e && Math.hypot(e.x-f.x,e.y-f.y)<s.see+e.r && !f.player){ k.wait=s.gap; k.brk=0.5; const hit=hitSingle(e, tier('dmg',s.dmg)*s.counter*f.dmgMult, f); k.beam={x:e.x,y:e.y,t:0.18,fin:1}; if(hit){ k.n++; if(!e.c.unstoppable){ e.cdSlowT=Math.max(e.cdSlowT||0,s.delay); e.cdSlowMul=Math.min(e.cdSlowMul||1,0.4); } } }
    if(k.n>=s.need && e && Math.hypot(e.x-f.x,e.y-f.y)<s.see+e.r && okCast(f)){ if(f.player) f.castQueued=false; k.n=0; k.flurry={e,t:0,i:0,a:0}; return; }
    if(basicAttack(f, dt, s)) k.n++;
  },
  drawOver(f, ctx, s){ const k=f.sk; if(!(k.brk>0)) return; const t=L('破！','Broken!'), y=f.y-f.r-16-(0.5-k.brk)*16; ctx.font='bold 14px sans-serif'; ctx.textAlign='center'; ctx.globalAlpha=Math.min(1,k.brk/0.25); ctx.lineWidth=3; ctx.strokeStyle='rgba(10,34,28,.9)'; ctx.strokeText(t,f.x,y); ctx.fillStyle='rgb(206,255,232)'; ctx.fillText(t,f.x,y); ctx.globalAlpha=1; }
});
registerHero({ id:'linghuchong', pack:4, color:'#7fb8a4', emblem:'ninesword', name:'令狐冲', src:'笑傲江湖',
  size:'中', hp:'中', speed:'中', contact:'低',
  skill:{type:'nineSwords', dmg:'中', range:'中', cd:0.9, need:9, see:150, gap:0.9, counter:0.8, delay:0.8, beat:0.09, each:0.3},
  desc:'独孤九剑：对手一出手，或者自己刚挨了打，他立刻反刺一剑，还让对方的技能慢0.8秒；0.9秒里最多破一次。刺中九剑之后，连着刺出九剑，快得只看得见剑光。',
  i18n:{name:'Linghu Chong', src:'The Smiling, Proud Wanderer',
    desc:'Nine Swords of Dugu: the moment an enemy strikes, or he is hit, he stabs back at once and slows its skills for 0.8s, at most once every 0.9s. After nine stabs land he lets go nine more in a row, too fast to see anything but light.'} });
