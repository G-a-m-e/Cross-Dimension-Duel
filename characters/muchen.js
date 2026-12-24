// characters/muchen.js  牧尘《大主宰》不朽金身：隔一会儿就变成一尊大金身，变大、更疼、更硬
registerSkill('goldenBody', {
  ai:'chase', beamColor:'255,215,110', init:(s)=>s.cd*0.5, state:(s)=>({form:0, wait:s.formCD*0.4, r0:0}),
  cd:(f,s)=>({t:f.sk.form>0?0:f.sk.wait, total:s.formCD}),
  badges:(s,L,T)=>[L('金身'+s.formT+'秒','Golden body '+s.formT+'s'), L('变大变硬','Bigger and tougher')],
  tick(f, dt, s){
    const k=f.sk; if(!k.r0) k.r0=f.r;
    if(k.form>0){ k.form-=dt; f.takeMul=s.take; if(k.form<=0){ k.wait=s.formCD; } }
    else { k.wait-=dt; if(k.wait<=0 && f.enemies().length && okCast(f)){ if(f.player) f.castQueued=false; k.form=s.formT; } }
    const g=k.form>0 ? Math.min(1,(s.formT-k.form)/0.3, k.form/0.3) : 0;      // 变身和收身各用0.3秒过渡
    f.r=k.r0*(1+s.grow*g);
    basicAttack(f, dt, s, {dmg:tier('dmg',s.dmg)*(k.form>0? s.formDmg : 1), range:tier('range',s.range)+(f.r-k.r0)});
  },
  draw(f, ctx, s){ if(f.sk.form>0){ ctx.beginPath(); ctx.arc(f.x,f.y,f.r+4,0,6.283); ctx.strokeStyle='rgba(255,215,110,.95)'; ctx.lineWidth=4; ctx.stroke(); } }
});
registerHero({ id:'muchen', pack:3, color:'#f5d06b', emblem:'pagoda', name:'牧尘', src:'大主宰',
  size:'中', hp:'中', speed:'中', contact:'中',
  skill:{type:'goldenBody', dmg:'中', range:'中', cd:1.0, formCD:5, formT:3.5, grow:0.7, formDmg:1.5, take:0.7},
  desc:'不朽金身：每5秒变成一尊金身，持续3.5秒。金身期间个头大七成，伤害多五成，受到的伤害只有七成。金身的时候别跟他硬碰，等它收了再打；他的问题是金身之外只是个普通近战。',
  i18n:{name:'Mu Chen', src:'The Great Ruler',
    desc:'Immortal golden body: every 5s he becomes a golden giant for 3.5s. In that form he is 70% bigger, deals 50% more damage and takes 70% of incoming damage. Do not trade with the giant; wait for it to end. Outside it he is an ordinary brawler.'} });
