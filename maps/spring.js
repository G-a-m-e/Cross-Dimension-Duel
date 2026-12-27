// maps/spring.js —— 灵泉沼：正中一口治疗泉，上下两片泥沼，四根石柱
registerMap({
  id:'spring', name:'灵泉沼', nameEn:'Spring Marsh',
  w:560, h:540, bal:'pillars', shape:'rect',
  obstacles:[
    {x:185, y:180, r:24}, {x:375, y:180, r:24},
    {x:185, y:360, r:24}, {x:375, y:360, r:24},
  ],
  hazards:[],
  zones:[
    {x:280, y:270, r:54, kind:'heal', v:9},
    {x:280, y:112, r:62, kind:'slow', v:0.55},
    {x:280, y:428, r:62, kind:'slow', v:0.55},
  ],
  desc:'正中一口治疗泉，站进去持续回血，谁占住谁舒服。上下各有一片泥沼，踩进去走得慢，四根石柱能挡一挡。',
  descEn:'A healing spring in the middle restores HP to whoever holds it. Mires above and below slow anyone who steps in, and four stone pillars give some cover.'
});
