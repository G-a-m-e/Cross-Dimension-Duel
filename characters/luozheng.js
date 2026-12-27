// characters/luozheng.js  罗征《百炼成神》太上炼器法：把自己当成兵器来炼，挨打就是锤炼
registerSkill('selfForge', {
  ai:'chase', beamColor:'255,185,90', init:(s)=>s.cd*0.5, state:()=>({heat:0, grade:0, last:null, flash:0, base:0}),
  cd:(f,s)=>({t:(1-Math.min(1,f.sk.heat))*10, total:10}),
  badges:(s,L,T)=>[L('越挨打越硬','Hits temper him'), L('六阶兵器','Six grades')],
  tick(f, dt, s){
    const k=f.sk; if(!k.base) k.base=f.maxHp; if(k.flash>0) k.flash-=dt; const lost=k.last===null?0:Math.max(0,k.last-f.hp);
    if(k.grade<s.max){ k.heat+=lost/(k.base*s.need);
      if(k.heat>=1){ k.heat-=1; k.grade++; k.flash=0.7; f.hp=Math.min(f.maxHp, f.hp+f.maxHp*s.heal);
        for(const e of f.enemies()) if(Math.hypot(e.x-f.x,e.y-f.y)<s.burstR+e.r) hurt(e, rollDmg(tier('dmg',s.dmg)*s.burst*f.dmgMult, f)); } }      // 升一阶，炉火往外一冲
    k.last=f.hp; f.takeMul=1-k.grade*s.hard; f.dmgMult=1+k.grade*s.sharp; f.contact=f.baseContact*f.dmgMult; basicAttack(f, dt, s);
  },
  draw(f, ctx, s){
    const k=f.sk, C=['150,130,110','180,150,120','205,170,95','240,200,90','255,226,130','255,246,205','255,255,255'][k.grade]; ctx.beginPath(); for(let i=0;i<8;i++){ const g=0.3927+i*0.7854; ctx[i?'lineTo':'moveTo'](f.x+Math.cos(g)*(f.r+6),f.y+Math.sin(g)*(f.r+6)); } ctx.closePath(); ctx.strokeStyle=`rgba(${C},.95)`; ctx.lineWidth=2+k.grade*0.7; ctx.stroke();
    ctx.beginPath(); ctx.arc(f.x,f.y,f.r+11,-1.571,-1.571+6.283*Math.min(1,k.heat)); ctx.strokeStyle='rgba(255,120,50,.85)'; ctx.lineWidth=2.4; ctx.stroke();
    if(k.grade>0){ const N=L('黄玄地天圣神','123456')[k.grade-1]; ctx.font='bold 12px sans-serif'; ctx.textAlign='center'; ctx.lineWidth=3; ctx.strokeStyle='rgba(20,14,8,.8)'; ctx.strokeText(N,f.x,f.y-f.r-16); ctx.fillStyle=`rgba(${C},1)`; ctx.fillText(N,f.x,f.y-f.r-16); }
    if(k.flash>0){ ctx.beginPath(); ctx.arc(f.x,f.y,f.r+(0.7-k.flash)/0.7*(s.burstR-f.r),0,6.283); ctx.strokeStyle=`rgba(255,160,70,${k.flash/0.7})`; ctx.lineWidth=5; ctx.stroke(); }
  }
});
registerHero({ id:'luozheng', pack:4, color:'#e3a45c', emblem:'anvil', name:'罗征', src:'百炼成神',
  size:'中', hp:'中', speed:'中', contact:'中',
  skill:{type:'selfForge', dmg:'中', range:'小', cd:1.05, need:0.15, max:6, hard:0.05, sharp:0.1, heal:0.03, burst:0.7, burstR:85},
  desc:'太上炼器法：把自己当兵器炼，每挨掉一成半的血就升一阶，一共六阶。每升一阶：少受5%的伤害，多打一成伤害，回一点血，炉火还会往外冲一下，烫到身边的敌人。',
  i18n:{name:'Luo Zheng', src:'Apotheosis',
    desc:'Supreme Artifact Refining: he forges himself like a weapon. Every 15% of HP beaten out of him raises him one grade, six in all. Each grade: 5% less damage taken, 10% more dealt, a little healing, and a burst of furnace fire that scorches nearby enemies.'} });
