// characters/william.js  威廉·贝伦斯《终末的绅士》威廉细胞：挨打会增殖，越打他越大、血越厚
registerSkill('williamCells', {
  ai:'chase', beamColor:'255,150,170', init:(s)=>s.cd*0.5, state:()=>({last:0, grown:0, r0:0}),
  rewind:['grown'],            // 被春秋蝉回溯时，这些状态一起倒流
  cd:(f,s)=>({t:f.sk.t, total:s.cd}),
  badges:(s,L,T)=>[L('挨打增殖','Grows when hit'), L('越打越大','Gets bigger')],
  tick(f, dt, s){
    const k=f.sk; if(!k.r0){ k.r0=f.r; k.last=f.hp; }
    if(f.hp<k.last){ const lost=k.last-f.hp, cap=f.c.hpRaw*s.maxGrow;        // 掉的血有一部分长成新的细胞：血量上限涨，体型也涨
      const add=Math.min(lost*s.regrow, cap-k.grown); if(add>0){ k.grown+=add; f.maxHp+=add; f.hp+=add*s.fill; } }
    k.last=f.hp; f.r=k.r0*(1+0.55*k.grown/(f.c.hpRaw*s.maxGrow));
    basicAttack(f, dt, s, {dmg:tier('dmg',s.dmg)*(1+s.bulk*k.grown/(f.c.hpRaw*s.maxGrow))});
  }
});
registerHero({ id:'william', pack:3, color:'#f29aa8', emblem:'cells', name:'威廉·贝伦斯', short:'威廉', src:'终末的绅士',
  size:'中', hpRaw:200, speed:'中', contact:'中',
  skill:{type:'williamCells', dmg:'中', range:'小', cd:1.05, regrow:0.7, fill:0.6, maxGrow:1.6, bulk:1.2},
  desc:'威廉细胞：每次掉血，掉的量有七成会长成新的细胞，血量上限跟着涨，身体也跟着变大，出手也更重。上限最多涨到原来的2.6倍。小刀慢慢割只会把他越养越大，要么一口气打死，要么别碰。',
  i18n:{name:'William Behrens', short:'William', src:'The Gentleman of the End',
    desc:'William Cells: whenever he loses HP, 70% of that amount grows back as new cells, raising his max HP, his size and the weight of his blows. Max HP can reach 2.6 times the original. Chipping away only feeds him; kill him in one go or leave him alone.'} });
