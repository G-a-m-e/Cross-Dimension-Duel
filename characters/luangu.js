// characters/luangu.js  乱古大帝《遮天》屡败屡战：倒下三次都能再站起来，每次都更强
registerSkill('defiant', {
  ai:'chase', beamColor:'255,180,90', init:(s)=>s.cd*0.5, state:()=>({}),
  cd:(f,s)=>({t:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('败一次强一次','Stronger each fall'), `${L('伤害','Dmg')} ${T(s.dmg)}`],
  onRevive(f, s){ f.dmgMult*=1+s.rise; f.speed*=1+s.haste; f.sk.flash=0.6; },
  tick(f, dt, s){ if(f.sk.flash>0) f.sk.flash-=dt; basicAttack(f, dt, s); },
  draw(f, ctx, s){
    const left=(f.c.revive.times)-(f.revives||0);
    for(let i=0;i<f.c.revive.times;i++){ ctx.beginPath(); ctx.arc(f.x-(f.c.revive.times-1)*4+i*8, f.y-f.r-19, 2.6, 0, 6.283); ctx.fillStyle= i<left ? 'rgba(255,180,90,.98)' : 'rgba(255,180,90,.22)'; ctx.fill(); }
    if(f.sk.flash>0){ ctx.beginPath(); ctx.arc(f.x,f.y,f.r+6+(0.6-f.sk.flash)*45,0,6.283); ctx.strokeStyle=`rgba(255,190,100,${f.sk.flash/0.6})`; ctx.lineWidth=3; ctx.stroke(); }
  }
});
registerHero({ id:'luangu', pack:3, color:'#f0a35a', emblem:'phoenix', name:'乱古大帝', short:'乱古', src:'遮天',
  size:'中', hpRaw:70, speed:'中', contact:'中', revive:{hpFrac:0.8, times:3},
  skill:{type:'defiant', dmg:'中', range:'小', cd:1.15, rise:0.15, haste:0.06},
  desc:'屡败屡战：一条命的血很少，但倒下之后能带着八成血再站起来，一共3次。每站起来一次，伤害涨15%，速度也快一点。头顶的圆点是还剩几次。前两条命基本是送的，打到最后一条命的他才是完全体。',
  i18n:{name:'Emperor Luangu', short:'Luangu', src:'Shrouding the Heavens',
    desc:'Beaten but unbowed: each life is short, but he stands back up at 80% HP three times. Every time he rises his damage goes up 15% and he speeds up a little. The dots over his head are the rises left. The first two lives are almost free; the last one is the real fight.'} });
