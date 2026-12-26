// characters/yuanzu.js  原祖《吞噬星空》掌控本源：整个场地听他的，敌人被往边上推，贴着边界就挨烧
// 离场地边界还有多远（矩形 / 圆形 / 菱形场地都算得出来）
function edgeGap(e){
  const s=arenaShape(), cx=W/2, cy=H/2;
  if(s==='circle') return Math.min(W,H)/2-2 - Math.hypot(e.x-cx,e.y-cy) - e.r;
  if(s==='diamond'){ const a=W/2-2, b=H/2-2; return (1 - Math.abs(e.x-cx)/a - Math.abs(e.y-cy)/b) / Math.hypot(1/a,1/b) - e.r; }
  return Math.min(e.x-e.r, W-e.x-e.r, e.y-e.r, H-e.y-e.r);
}
registerSkill('originWill', {
  ai:'kite', beamColor:'255,225,150', init:(s)=>s.cd*0.5, state:()=>({}),
  cd:(f,s)=>({t:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('斥力场','Repulsion'), L('边界灼烧','Burning edges')],
  // 场地规则放在 tickAlways：他被封印或石化时规则照样生效。他一倒下就失效
  tickAlways(f, dt, s){
    if(!f.alive()) return;
    for(const e of f.enemies()){
      const dx=e.x-f.x, dy=e.y-f.y, d=Math.hypot(dx,dy)||1;
      if(d<s.field && !e.c.unstoppable){ const p=s.push*(1-d/s.field)*dt; e.x+=dx/d*p; e.y+=dy/d*p; }
      if(edgeGap(e)<s.band) hurt(e, s.burn*f.dmgMult*(f.tb||1)*dt);          // tb：多人局的平衡倍率，人多时几个原祖一起烧会叠起来
    }
  },
  tick(f, dt, s){ basicAttack(f, dt, s); },
  draw(f, ctx, s){
    const sh=arenaShape(); ctx.strokeStyle='rgba(255,200,110,.22)'; ctx.lineWidth=s.band*2;      // 发烫的边界：画在场地边缘里侧
    ctx.beginPath();
    if(sh==='circle') ctx.arc(W/2,H/2,Math.min(W,H)/2-2,0,6.283);
    else if(sh==='diamond'){ ctx.moveTo(W/2,2); ctx.lineTo(W-2,H/2); ctx.lineTo(W/2,H-2); ctx.lineTo(2,H/2); ctx.closePath(); }
    else ctx.rect(0,0,W,H);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(f.x,f.y,s.field,0,6.283); ctx.strokeStyle='rgba(255,225,150,.22)'; ctx.lineWidth=1.5; ctx.stroke();
  }
});
registerHero({ id:'yuanzu', pack:3, color:'#f6d98b', emblem:'cosmos', name:'原祖', src:'吞噬星空',
  size:'中', hp:'中', speed:'中', contact:'低', kiteDist:120,
  skill:{type:'originWill', dmg:'高', range:'大', cd:1.15, field:150, push:140, band:34, burn:24},
  desc:'掌控本源：他身边150范围内有一圈斥力，敌人靠近会被往外推；场地的边界对敌人是烫的，贴边就持续掉血，什么形状的场地都一样。近战想贴他很费劲，被推到墙边更糟。远程站在中间打他则完全不受影响。',
  i18n:{name:'Yuan Zu', src:'Swallowed Star',
    desc:'Will of the origin: a repelling field 150 wide pushes enemies away from him, and the arena edges burn any enemy that touches them, on any arena shape. Brawlers struggle to reach him and suffer when shoved to the wall. A ranged enemy standing mid-field is unaffected.'} });
