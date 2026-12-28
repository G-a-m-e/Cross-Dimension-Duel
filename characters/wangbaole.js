// characters/wangbaole.js  王宝乐《三寸人间》封星诀：封住的星辰拼成一头烈焰神牛冲出去；帝铠碎的时候帝崩
registerSkill('sealStars', {
  ai:'chase', lasting:true, beamColor:'255,226,130', init:(s)=>s.cd*0.5, state:(s)=>({stars:s.lit||0, ox:null, wait:0.01, had:false, boom:0}),
  cd:(f,s)=>({t:f.sk.had?0:f.sk.wait, total:s.armorCD}),
  badges:(s,L,T)=>[L('烈焰神牛','Flame bull'), L('帝铠帝崩','Exploding armor')],
  tickAlways(f, dt, s){                                                    // 神牛冲出去以后自己跑，一路撞过去，每个敌人只撞一次
    const o=f.sk.ox; if(!o) return; o.t+=dt; if(o.t<0.25) return;
    if(o.t>1.5 || o.x<-60 || o.y<-60 || o.x>W+60 || o.y>H+60){ f.sk.ox=null; return; }
    if(o.e.alive() && !o.hit.includes(o.e)){ let d=Math.atan2(o.e.y-o.y,o.e.x-o.x)-o.a; while(d>Math.PI) d-=6.2832; while(d<-Math.PI) d+=6.2832; o.a+=Math.max(-3*dt,Math.min(3*dt,d)); }
    o.x+=Math.cos(o.a)*(s.bullV||430)*dt; o.y+=Math.sin(o.a)*(s.bullV||430)*dt;
    for(const e of f.enemies()) if(!o.hit.includes(e) && Math.hypot(e.x-o.x,e.y-o.y)<(s.bullR||34)+e.r){ o.hit.push(e); if(hitSingle(e, tier('dmg',s.dmg)*(s.bull||3.2)*f.dmgMult, f) && !e.c.unstoppable) knockback(e, o.a, 70, 0.2); }
  },
  tick(f, dt, s){
    const k=f.sk; if(k.boom>0) k.boom-=dt; f.maxShield=Math.max(f.maxShield,s.armor);
    if(k.had && f.shield<=0){ k.had=false; k.wait=s.armorCD; k.boom=0.5;                                      // 帝崩：帝铠碎的那一下炸开
      for(const e of f.enemies()) if(Math.hypot(e.x-f.x,e.y-f.y)<s.boomR+e.r){ hurt(e, rollDmg(tier('dmg',s.dmg)*s.boom*f.dmgMult, f)); if(!e.c.unstoppable) knockback(e, Math.atan2(e.y-f.y,e.x-f.x), 60, 0.18); } }
    if(!k.had){ k.wait-=dt; if(k.wait<=0){ k.had=true; f.shield=s.armor; } }
    const tg=basicAttack(f, dt, s, {dmg:tier('dmg',s.dmg)*(s.hit||1)}); if(tg && ++k.stars>=s.need){ k.stars=0; k.ox={x:f.x,y:f.y,a:Math.atan2(tg.y-f.y,tg.x-f.x),t:0,e:tg,hit:[]}; }
  },
  draw(f, ctx, s){
    const k=f.sk; for(let i=0;i<s.need;i++){ const g=-1.571+(i-(s.need-1)/2)*0.5, x=f.x+Math.cos(g)*(f.r+14), y=f.y+Math.sin(g)*(f.r+14), on=i<k.stars; ctx.beginPath(); for(let j=0;j<10;j++){ const a=j*0.6283-1.571, q=(j%2?2:4.8); ctx[j?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q); } ctx.closePath(); ctx.fillStyle=on?'rgba(255,226,110,1)':'rgba(130,130,150,.4)'; ctx.fill(); }
    if(k.had){ ctx.beginPath(); for(let i=0;i<6;i++){ const g=0.5236+i*1.0472; ctx[i?'lineTo':'moveTo'](f.x+Math.cos(g)*(f.r+7),f.y+Math.sin(g)*(f.r+7)); } ctx.closePath(); ctx.strokeStyle='rgba(120,190,255,.9)'; ctx.lineWidth=2.6; ctx.stroke(); }
    if(k.boom>0){ const p=1-k.boom/0.5; ctx.beginPath(); ctx.arc(f.x,f.y,f.r+(s.boomR-f.r)*p,0,6.283); ctx.fillStyle=`rgba(120,190,255,${0.3*(1-p)})`; ctx.fill(); ctx.strokeStyle=`rgba(205,232,255,${1-p})`; ctx.lineWidth=5*(1-p)+1; ctx.stroke(); }
  },
  drawOver(f, ctx, s){                                                      // 烈焰神牛：正面的牛头虚影，星星连成轮廓，身后拖着火。不跟着方向转，往哪边冲都认得出来
    const o=f.sk.ox; if(!o) return; const t=battleT, up=Math.min(1,o.t/0.25), z=(s.bullR||34)/30*(0.45+0.55*up), al=Math.min(1,up*1.2)*Math.min(1,(1.5-o.t)/0.25); ctx.save(); ctx.translate(o.x,o.y); ctx.globalAlpha=al;
    ctx.save(); ctx.rotate(o.a+Math.PI); for(let i=0;i<7;i++){ const y=(i-3)*8*z, h=(58-Math.abs(i-3)*9+9*Math.sin(t*19+i*2.3))*z; ctx.beginPath(); ctx.moveTo(4*z,y-8*z); ctx.quadraticCurveTo(h*0.55,y-7*z,h,y+Math.sin(t*13+i)*4*z); ctx.quadraticCurveTo(h*0.55,y+7*z,4*z,y+8*z); ctx.closePath(); ctx.fillStyle=i%2?'rgba(255,176,70,.5)':'rgba(240,92,40,.5)'; ctx.fill(); } ctx.restore();      // 身后的火
    ctx.scale(z,z*(1+0.03*Math.sin(t*20))); const G=ctx.createRadialGradient(0,2,4,0,2,34); G.addColorStop(0,'rgba(255,214,120,.95)'); G.addColorStop(0.55,'rgba(240,112,44,.92)'); G.addColorStop(1,'rgba(168,40,24,.9)');
    const both=fn=>{ for(const k of [-1,1]){ ctx.save(); ctx.scale(k,1); fn(); ctx.restore(); } }; ctx.lineJoin='round'; ctx.strokeStyle='rgb(92,22,14)'; ctx.lineWidth=1.8;
    both(()=>{ ctx.beginPath(); ctx.moveTo(11,-15); ctx.bezierCurveTo(27,-13,37,-21,33,-40); ctx.bezierCurveTo(29,-28,20,-26,8,-24); ctx.closePath(); ctx.fillStyle='rgb(255,240,196)'; ctx.fill(); ctx.stroke();                          // 角
      ctx.beginPath(); ctx.moveTo(14,-11); ctx.quadraticCurveTo(27,-14,32,-5); ctx.quadraticCurveTo(23,0,14,-3); ctx.closePath(); ctx.fillStyle='rgb(190,62,30)'; ctx.fill(); ctx.stroke(); });                                               // 耳朵
    ctx.beginPath(); ctx.moveTo(0,-25); ctx.bezierCurveTo(13,-25,19,-17,17,-5); ctx.bezierCurveTo(15,5,11,9,12,17); ctx.bezierCurveTo(12,27,6,30,0,30); ctx.bezierCurveTo(-6,30,-12,27,-12,17); ctx.bezierCurveTo(-11,9,-15,5,-17,-5); ctx.bezierCurveTo(-19,-17,-13,-25,0,-25); ctx.closePath(); ctx.fillStyle=G; ctx.fill(); ctx.stroke();      // 脸
    ctx.beginPath(); for(let i=0;i<5;i++){ const x=(i-2)*5; ctx.moveTo(x-4,-19); ctx.quadraticCurveTo(x-2,-31-5*Math.sin(t*15+i*1.7),x+1,-37+Math.abs(i-2)*4-4*Math.sin(t*15+i*1.7)); ctx.quadraticCurveTo(x+4,-28,x+4,-19); } ctx.fillStyle='rgb(255,190,80)'; ctx.fill();                                                               // 额头上的火
    ctx.beginPath(); ctx.ellipse(0,21,10.5,7.5,0,0,6.283); ctx.fillStyle='rgba(255,226,170,.9)'; ctx.fill(); ctx.stroke();
    both(()=>{ ctx.beginPath(); ctx.moveTo(4,-5); ctx.lineTo(14,-10); ctx.lineTo(11,-2); ctx.closePath(); ctx.fillStyle='rgb(255,252,226)'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(4.6,20,1.9,2.8,0.3,0,6.283); ctx.fillStyle='rgb(92,22,14)'; ctx.fill(); });      // 眼睛、鼻孔
    const P=[[-33,-40],[-15,-19],[0,-13],[15,-19],[33,-40]], Q=[[-15,-19],[-12,5],[0,30],[12,5],[15,-19]]; ctx.strokeStyle='rgba(255,250,214,.75)'; ctx.lineWidth=1.1; for(const R of [P,Q]){ ctx.beginPath(); R.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](p[0],p[1])); ctx.stroke(); }
    [...P,...Q.slice(1,4)].forEach((p,i)=>{ const q=3.6+Math.sin(t*9+i*1.3); ctx.beginPath(); for(let j=0;j<8;j++){ const a=j*0.7854, r=j%2?q*0.32:q; ctx[j?'lineTo':'moveTo'](p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r); } ctx.closePath(); ctx.fillStyle='rgb(255,255,236)'; ctx.fill(); });                      // 星星
    ctx.restore();
  }
});
registerHero({ id:'wangbaole', pack:4, color:'#f2cf62', emblem:'fatstar', name:'王宝乐', src:'三寸人间',
  size:'大', hp:'中', speed:'中', contact:'中',
  skill:{type:'sealStars', dmg:'中', range:'中', cd:1.15, need:3, lit:1, bull:2.4, hit:0.8, bullR:34, bullV:430, armor:30, armorCD:7, boom:1.2, boomR:90},
  desc:'封星诀：每打中一次封住一颗星，攒够3颗（开局自带1颗），封住的星辰拼成一头烈焰神牛冲出去，撞上谁都是重伤，还会把人顶开。他自己倒下了，冲出去的神牛也会冲完。他身上穿着帝铠，是一层护盾，被打碎的那一下就是帝崩，炸伤并推开周围的敌人，7秒后再长出来。',
  i18n:{name:'Wang Baole', src:'A World Worth Protecting',
    desc:'Star-sealing art: each hit seals one star, and at three (he starts with one) the sealed stars form a flaming bull that charges out, badly hurting everyone it runs into and shoving them aside. Even if he falls, a bull already charging finishes its run. He wears Emperor Armor, a shield; when it breaks it bursts (Imperial Collapse), wounding and throwing back everyone around him, and regrows after 7s.'} });
