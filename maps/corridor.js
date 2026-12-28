// maps/corridor.js —— 窄廊：更极端的细长，中间两道错位隔墙
registerMap({
  id:'corridor', name:'窄廊', nameEn:'Corridor',
  w:240, h:720, side:100, shape:'rect',      // side：画面左右各加这么宽的实心墙，只影响观感
  obstacles:[
    {x:80,  y:250, w:160, h:26},
    {x:160, y:470, w:160, h:26},
  ],
  hazards:[],
  desc:'两面高墙夹着一条长廊，两道错位隔墙把场地切成三段。躲无可躲，AoE 和撞击流的天堂。',
  descEn:'A long hall between two high walls, split into three segments by two staggered walls. Nowhere to run: heaven for AoE and rammers.'
});
