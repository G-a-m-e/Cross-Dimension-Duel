// characters/suyu.js  苏宇《万族之劫》时光册：翻到哪一族，就用哪一族的天赋技
registerSkill('raceAtlas', {
  ai:'chase', beamColor:'240,220,160', init:(s)=>s.cd*0.6, state:()=>({page:0, turn:0, rage:0, name:null, nameT:0}),
  cd:(f,s)=>({t:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('六族天赋技','Six race talents'), L('随机翻页','Random page')],
  PAGES:[['破山击','Mountain Breaker'],['铁翅斩击','Iron Wing Slash'],['铠化','Armoring'],['血肉重生','Flesh Rebirth'],['虎啸','Tiger Roar'],['破血狂化','Blood Frenzy']],
  tick(f, dt, s){
    const k=f.sk; if(k.beam){ k.beam.t-=dt; if(k.beam.t<=0) k.beam=null; } if(k.turn>0) k.turn-=dt; if(k.nameT>0) k.nameT-=dt; if(k.rage>0) k.rage-=dt; f.maxShield=Math.max(f.maxShield,s.armor);
    f.dmgMult=k.rage>0?1+s.fury:1; k.t-=dt; if(k.t>0) return; const tg=f.nearestEnemy(), p=k.page, reach=p===1?s.dash:p===4?s.roar:tier('range',s.range);
    if(!tg || Math.hypot(tg.x-f.x,tg.y-f.y)>reach+tg.r || !okCast(f)){ if(!f.player) k.t=0.1; return; }
    if(f.player) f.castQueued=false; k.t=s.cd*(k.rage>0?0.75:1); const D=tier('dmg',s.dmg)*f.dmgMult, hit=m=>{ const ok=hitSingle(tg, D*m, f); k.beam={x:tg.x,y:tg.y,t:0.2,p}; return ok; };
    if(p===0){ if(hit(s.heavy) && !tg.c.unstoppable) knockback(tg, Math.atan2(tg.y-f.y,tg.x-f.x), 80, 0.2); }
    else if(p===1){ const a=Math.atan2(f.y-tg.y,f.x-tg.x); f.x=Math.max(f.r,Math.min(W-f.r,tg.x+Math.cos(a)*(tg.r+f.r+3))); f.y=Math.max(f.r,Math.min(H-f.r,tg.y+Math.sin(a)*(tg.r+f.r+3))); hit(1.15); }
    else if(p===4){ for(const e of f.enemies()) if(Math.hypot(e.x-f.x,e.y-f.y)<s.roar+e.r){ hurt(e, rollDmg(D*0.8, f)); if(!e.c.unstoppable){ e.slowT=Math.max(e.slowT,1.5); e.slowMul=0.55; } } k.beam={x:tg.x,y:tg.y,t:0.2,p}; }
    else { if(p===2) f.shield=s.armor; else if(p===3) f.hp=Math.min(f.maxHp, f.hp+f.maxHp*s.heal); else k.rage=3; hit(0.8); }
    k.name=this.PAGES[p]; k.nameT=0.9; let n=Math.floor(Math.random()*5); if(n>=p) n++; k.page=n; k.turn=0.3;                      // 不会连着翻到同一页
  },
  draw(f, ctx, s){
    const k=f.sk, x=f.x, y=f.y-f.r-20, C=['200,150,90','170,200,225','190,200,215','140,235,160','255,190,90','255,100,90'][k.page], u=k.turn>0?k.turn/0.3:0; ctx.fillStyle='rgba(248,238,205,.98)'; ctx.strokeStyle='rgba(110,80,40,.95)'; ctx.lineWidth=1.2; ctx.beginPath(); ctx.moveTo(x,y+6); ctx.lineTo(x-11,y+3); ctx.lineTo(x-11,y-8); ctx.lineTo(x,y-5); ctx.lineTo(x+11,y-8); ctx.lineTo(x+11,y+3); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x,y+6); ctx.lineTo(x+11-22*u,y-9); ctx.stroke(); ctx.beginPath(); ctx.arc(x+5,y-2,2.8,0,6.283); ctx.fillStyle=`rgba(${C},1)`; ctx.fill();
    if(k.nameT>0){ const a=Math.min(1,k.nameT/0.3); ctx.font='bold 11px sans-serif'; ctx.textAlign='center'; ctx.lineWidth=3; ctx.strokeStyle=`rgba(8,8,12,${a*0.8})`; const t=L(k.name[0],k.name[1]); ctx.strokeText(t,x,y-14); ctx.fillStyle=`rgba(250,232,180,${a})`; ctx.fillText(t,x,y-14); }
    if(k.rage>0){ ctx.beginPath(); ctx.arc(x,f.y,f.r+5,0,6.283); ctx.strokeStyle='rgba(255,90,80,.85)'; ctx.lineWidth=3; ctx.stroke(); }
  }
});
registerHero({ id:'suyu', pack:4, color:'#d9c48a', emblem:'atlas', name:'苏宇', src:'万族之劫',
  size:'中', hp:'中', speed:'中', contact:'低',
  skill:{type:'raceAtlas', dmg:'高', range:'中', cd:1.2, heavy:1.6, dash:190, roar:125, armor:34, heal:0.13, fury:0.4},
  desc:'时光册：头顶的书随机翻页，翻到哪一族就用哪一族的天赋技，不会连着两次一样。破山击：重重一拳把人打飞；铁翅斩击：远远冲过去斩一刀；铠化：打一下并长出护盾；血肉重生：打一下并回血；虎啸：震伤并减速周围所有敌人；破血狂化：打一下，接下来3秒出手更快，伤害多四成。',
  i18n:{name:'Su Yu', src:'Calamity of Ten Thousand Races',
    desc:'Book of Time: the book above him turns to a random race, never the same twice in a row, and he uses its talent. Mountain Breaker: a heavy blow that sends the target flying. Iron Wing Slash: a long dash and a cut. Armoring: a hit plus a shield. Flesh Rebirth: a hit plus healing. Tiger Roar: hurts and slows everyone around. Blood Frenzy: a hit, then 3s of faster attacks and 40% more damage.'} });
