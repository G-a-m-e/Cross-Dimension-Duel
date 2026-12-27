// maps/windfire.js —— 风火台：圆形场地，中央熔岩，四条加速带围着它，上下两小口治疗泉
registerMap({
  id:'windfire', name:'风火台', nameEn:'Windfire Ring',
  w:580, h:580, bal:'round', shape:'circle',
  obstacles:[],
  hazards:[{x:290, y:290, r:66, dps:11}],
  zones:[
    {x:170, y:170, r:54, kind:'haste', v:1.5}, {x:410, y:170, r:54, kind:'haste', v:1.5},
    {x:170, y:410, r:54, kind:'haste', v:1.5}, {x:410, y:410, r:54, kind:'haste', v:1.5},
    {x:290, y:86,  r:34, kind:'heal', v:7}, {x:290, y:494, r:34, kind:'heal', v:7},
  ],
  desc:'中央一池熔岩，四片加速带围着它，踩上去跑得飞快。上下两头各有一小口治疗泉，想回血就得绕过去抢。',
  descEn:'A lava pool in the centre with four haste pads around it. A small healing spring sits at the top and at the bottom, so anyone who wants HP has to run for it.'
});
