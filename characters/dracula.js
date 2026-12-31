// characters/dracula.js  德古拉《德古拉》咬人吸血；隔一阵散成一群蝙蝠，从人身上飞过去再聚回来
registerSkill('batSwarm', {
  ai:'chase', beamColor:'205,40,70', init:(s)=>s.cd*0.5, state:(s)=>({w:s.first, bats:0, bite:0}),
  cd:(f,s)=>({t:f.sk.bats>0?0:Math.max(0,f.sk.w), total:s.batCD}),
  badges:(s,L,T)=>[L('吸血','Drains blood'), L('化身蝠群','Turns into bats')],
  tick(f, dt, s){
    const k=f.sk; k.w-=dt; if(k.bats>0){ k.bats-=dt; f.dodgeT=Math.max(f.dodgeT,0.05); f.boT=0.1; f.boS=s.fly; f.boP=1; f.boK=1; f.takeMul=1-s.thin; k.bite-=dt; if(k.bite<=0){ k.bite=s.beat; for(const e of f.enemies()) if(Math.hypot(e.x-f.x,e.y-f.y)<s.swarm+e.r){ const v=rollDmg(tier('dmg',s.dmg)*s.nip*f.dmgMult, f); hurt(e, v); f.hp=Math.min(f.maxHp, f.hp+v*s.drink); } } if(k.bats<=0) f.takeMul=1; return; }
    const e=f.nearestEnemy(); if(k.w<=0 && e && Math.hypot(e.x-f.x,e.y-f.y)<230 && okCast(f)){ if(f.player) f.castQueued=false; k.w=s.batCD; k.bats=s.last; k.bite=0.15; return; }
    const h0=e?e.hp+e.shield:0, tg=basicAttack(f, dt, s); if(tg) f.hp=Math.min(f.maxHp, f.hp+Math.max(0,h0-(tg.hp+tg.shield))*s.drink);
  },
  draw(f, ctx, s){ if(f.sk.bats>0) return; for(const q of [-1,1]){ ctx.beginPath(); ctx.moveTo(f.x+q*f.r*0.2,f.y-f.r*0.4); ctx.quadraticCurveTo(f.x+q*f.r*1.7,f.y-f.r*1.5,f.x+q*f.r*1.35,f.y+f.r*0.5); ctx.quadraticCurveTo(f.x+q*f.r*1.1,f.y+f.r*0.8+2*Math.sin(battleT*4),f.x+q*f.r*0.9,f.y+f.r*1.25); ctx.quadraticCurveTo(f.x+q*f.r*0.5,f.y+f.r*0.9,f.x,f.y+f.r*1.1); ctx.closePath(); ctx.fillStyle='rgba(30,14,24,.95)'; ctx.fill(); ctx.strokeStyle='rgb(190,30,54)'; ctx.lineWidth=1.8; ctx.stroke(); } },
  drawOver(f, ctx, s){
    const k=f.sk; if(!(k.bats>0)) return; const t=battleT; ctx.beginPath(); ctx.arc(f.x,f.y,f.r+3,0,6.283); ctx.fillStyle='rgba(22,10,20,.8)'; ctx.fill(); for(let i=0;i<15;i++){ const g=t*(1.6+(i%4)*0.5)*(i%2?1:-1)+i*2.4, d=(0.25+0.75*((i*0.37)%1))*s.swarm, x=f.x+Math.cos(g)*d, y=f.y+Math.sin(g)*d*0.85, w=7+(i%3)*2.2, h=Math.sin(t*22+i*1.7)*4.5; ctx.beginPath(); ctx.moveTo(x,y-2); ctx.lineTo(x+w*0.5,y-3-h); ctx.lineTo(x+w,y+1-h*0.6); ctx.lineTo(x+w*0.45,y+2); ctx.lineTo(x,y+4); ctx.lineTo(x-w*0.45,y+2); ctx.lineTo(x-w,y+1-h*0.6); ctx.lineTo(x-w*0.5,y-3-h); ctx.closePath(); ctx.fillStyle='rgb(34,18,30)'; ctx.fill(); ctx.strokeStyle='rgba(210,50,80,.9)'; ctx.lineWidth=1; ctx.stroke(); }
  }
});
registerHero({ id:'dracula', pack:4, color:'#8c2440', emblem:'bat', name:'德古拉', src:'德古拉',
  size:'中', hp:'中', speed:'中', contact:'低',
  skill:{type:'batSwarm', dmg:'中', range:'中', cd:0.97, first:2, batCD:5, last:1.5, swarm:46, beat:0.25, nip:0.34, drink:0.35, fly:1.7, thin:0.4},
  desc:'不死的伯爵：每次打中人都吸血，把伤害的三成半变成自己的血。每5秒散成一群蝙蝠，飞得很快，飞到谁身上就咬谁，一直吸血。这1.5秒里单体攻击打不中他，成片的攻击也少受四成。然后再聚回人形。',
  i18n:{name:'Dracula', py:'De Gu La', src:'Dracula',
    desc:'The undying Count: every hit drains blood, turning 35% of the damage into his own HP. Every 5s he scatters into a swarm of bats that flies fast and bites and drains whoever it covers. For those 1.5s single-target attacks miss him and area attacks hurt 40% less. Then he takes human form again.'} });
