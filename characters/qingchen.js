// characters/qingchen.js  庆尘《夜的命名术》提线木偶：几根线搭上去，敌人就由他摆布
registerSkill('puppetStrings', {
  ai:'kite', beamColor:'230,235,245', init:(s)=>s.cd*0.6, state:(s)=>({wait:s.pupCD*0.5, pup:null}),
  cd:(f,s)=>({t:f.sk.pup?0:f.sk.wait, total:s.pupCD}),
  badges:(s,L,T)=>[L('提线木偶','Puppet strings'), L('让敌人打敌人','Turns foes on foes')],
  tick(f, dt, s){
    const k=f.sk, p=k.pup; if(!p) k.wait-=dt;
    if(!p && k.wait<=0){ const tg=f.nearestEnemy(); if(tg && Math.hypot(tg.x-f.x,tg.y-f.y)<s.len && okCast(f)){ if(f.player) f.castQueued=false; k.pup={e:tg,t:s.hold,n:0.25,v:null,vt:0}; k.wait=s.pupCD; } else if(!f.player) k.wait=0.12; }
    if(p){ p.t-=dt; if(p.vt>0) p.vt-=dt; const e=p.e; if(p.t<=0 || !e.alive()){ k.pup=null; }
      else { if(!e.c.unstoppable) e.silT=Math.max(e.silT,0.1); let v=null, bd=s.toss; for(const u of f.enemies()) if(u!==e){ const d=Math.hypot(u.x-e.x,u.y-e.y)-u.r-e.r; if(d<bd){ bd=d; v=u; } }
        if(v && !e.c.unstoppable && bd>4){ const d=Math.hypot(v.x-e.x,v.y-e.y)||1, m=Math.min(bd, s.drag*dt); e.x+=(v.x-e.x)/d*m; e.y+=(v.y-e.y)/d*m; }      // 身边有同伴：拖过去打同伴
        p.n-=dt; if(p.n<=0){ p.n=s.beat; const who=v||e; hitSingle(who, tier('dmg',s.dmg)*s.own*f.dmgMult, f); p.v=who; p.vt=0.18; } } }
    basicAttack(f, dt, s, {range:s.reach});                                          // 平时用那把叫「以德服人」的狙击枪
  },
  drawOver(f, ctx, s){
    const p=f.sk.pup; if(!p || !p.e.alive()) return; const e=p.e, t=battleT, hx=e.x+Math.sin(t*5)*8, hy=e.y-e.r-34; ctx.strokeStyle='rgba(120,84,50,.98)'; ctx.lineWidth=4; for(const g of [0.35,-0.35]){ ctx.beginPath(); ctx.moveTo(hx-Math.cos(g)*15,hy-Math.sin(g)*15); ctx.lineTo(hx+Math.cos(g)*15,hy+Math.sin(g)*15); ctx.stroke(); }
    ctx.strokeStyle='rgba(235,240,250,.9)'; ctx.lineWidth=1.3; for(const [a,g] of [[-14,2.7],[-14,3.7],[14,0.45],[14,-0.55]]){ ctx.beginPath(); ctx.moveTo(hx+a,hy); ctx.lineTo(e.x+Math.cos(g)*e.r,e.y+Math.sin(g)*e.r); ctx.stroke(); }
    ctx.setLineDash([3,5]); ctx.beginPath(); ctx.moveTo(f.x,f.y); ctx.lineTo(hx,hy); ctx.stroke(); ctx.setLineDash([]);
    if(p.vt>0 && p.v){ const q=1-p.vt/0.18; ctx.beginPath(); ctx.arc(p.v.x,p.v.y,p.v.r*0.6+q*16,0,6.283); ctx.strokeStyle=`rgba(255,190,150,${1-q})`; ctx.lineWidth=4; ctx.stroke(); }
  }
});
registerHero({ id:'qingchen', pack:4, color:'#cdd5e6', emblem:'joker', name:'庆尘', src:'夜的命名术',
  size:'中', hp:'中', speed:'中', contact:'低', kiteDist:190,
  skill:{type:'puppetStrings', dmg:'中', cd:1.35, reach:230, pupCD:5.5, len:210, hold:1.8, beat:0.36, own:0.45, toss:170, drag:240},
  desc:'提线木偶：每5.5秒把线搭到最近的敌人身上，操控1.8秒，这段时间敌人用不出技能。旁边有同伴，就被拖过去打同伴；没有同伴，就自己打自己。平时他拿一把叫“以德服人”的狙击枪远远地开枪。',
  i18n:{name:'Qing Chen', src:'Naming of the Night',
    desc:'Puppet strings: every 5.5s he hooks strings onto the nearest enemy and controls it for 1.8s, during which it cannot use skills. If it has an ally nearby it is dragged over to beat that ally; if not, it beats itself. The rest of the time he shoots from afar with a sniper rifle named Persuasion by Virtue.'} });
