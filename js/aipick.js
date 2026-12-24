// js/aipick.js  走位选择表：角色 id → 实测胜率最高的走位。没写的用角色自己默认的
// 来源：每个角色把 chase / kite / hitrun / stall / orbit / cautious 六种走位各打一遍全对阵（每种 252 局），
// 比默认走位高出 5 个点以上、复测仍然更高的才换。韩立不参与（半血逃跑回血是他的机制）。
// 加了新角色或者改了机制之后，这张表需要重新跑一遍。
const AI_PICK={
  jining:'cautious', xiaoyan:'stall', tangsan:'cautious', klein:'stall', linlei:'stall', qinmu:'stall',
  liqiye:'stall', shiyu:'stall', suming:'cautious', drcell:'stall', menghao:'cautious', ningque:'stall',
  lindong:'stall', lihuowang:'kite', chenpingan:'stall', gaowen:'cautious', chenchangsheng:'orbit', zhangruochen:'stall',
  mofan:'stall', tengqingshan:'kite', zhouyuan:'stall', duwei:'stall', lichangshou:'stall', linfeng:'stall',
  lusheng:'kite', yangjian:'kite'
};
