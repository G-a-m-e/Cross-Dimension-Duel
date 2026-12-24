// characters/myers.js  麦克尔·麦尔斯《终末的绅士》第十灾、月光杀手：走得慢，什么控制都不吃，倒下还会再站起来
registerSkill('slasher', {
  ai:'chase', beamColor:'230,230,235', init:(s)=>s.cd*0.5, state:()=>({prey:null}),
  cd:(f,s)=>({t:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('不吃控制','Cannot be stopped'), L('盯死一个','Stalks one prey')],
  onRevive(f, s){ f.dmgMult*=1+s.rise; },
  tick(f, dt, s){
    const k=f.sk; if(!k.prey || !k.prey.alive()) k.prey=f.nearestEnemy();
    basicAttack(f, dt, s);
    if(k.prey && k.prey.alive()){ k.prey.markT=Math.max(k.prey.markT||0, 0.2); k.prey.markMul=Math.max(k.prey.markMul||1, 1+s.hunt); }   // 被他盯上的猎物挨打更疼
  },
  drawOver(f, ctx, s){ const e=f.sk.prey; if(!e || !e.alive()) return; ctx.strokeStyle='rgba(235,235,240,.8)'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(e.x-7,e.y-e.r-22); ctx.lineTo(e.x+7,e.y-e.r-12); ctx.moveTo(e.x+7,e.y-e.r-22); ctx.lineTo(e.x-7,e.y-e.r-12); ctx.stroke(); }
});
registerHero({ id:'myers', pack:3, color:'#e8e8ee', emblem:'knife', name:'麦克尔·麦尔斯', short:'麦尔斯', src:'终末的绅士',
  size:'中', hp:'高', speed:'慢', contact:'中', unstoppable:true, revive:{hpFrac:0.4, times:1},
  skill:{type:'slasher', dmg:'中', range:'小', cd:1.3, hunt:0.2, rise:0.25},
  desc:'月光杀手：走得慢，但眩晕、减速、封印、击退对他都没用。开局盯死一个猎物（头上打叉），猎物受到的所有伤害多两成。被打倒一次会带着四成血再站起来，而且下手更狠。跑得过他就能赢，跑不过就没了。',
  i18n:{name:'Michael Myers', short:'Myers', src:'The Gentleman of the End',
    desc:'Slasher: he walks slowly, but stuns, slows, seals and knockbacks do nothing to him. He picks one prey at the start (marked with a cross) and it takes 20% more damage from everything. Knocked down once, he gets back up at 40% HP and hits harder. Outrun him and you win; fail to and you are done.'} });
