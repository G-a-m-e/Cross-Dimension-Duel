// js/aipick.js  走位选择表：角色 id → 实测胜率最高的走位。没写的用角色自己默认的
// 来源：每个角色把 chase / kite / hitrun / stall / orbit / cautious 六种走位各打一遍全对阵（每种 252 局），
// 比默认走位高出 5 个点以上、复测仍然更高的才换。韩立不参与（半血逃跑回血是他的机制）。
// 加了新角色或者改了机制之后，这张表需要重新跑一遍。
const AI_PICK={
  jining:'stall', xiaoyan:'stall', tangsan:'bait', klein:'stall', linlei:'stall', fangli:'stall',
  qinmu:'stall', liqiye:'stall', shiyu:'stall', suming:'stall', fangyuan:'stall', drcell:'stall',
  menghao:'cautious', ningque:'stall', lindong:'stall', lihuowang:'kite', chenpingan:'stall', gaowen:'cautious',
  chenchangsheng:'center', zhangruochen:'stall', mofan:'stall', tengqingshan:'guard', zhangxiaofan:'guard', zhouyuan:'stall',
  duwei:'stall', linfeng:'stall', lusheng:'bait', yangjian:'kite', william:'center', yuanzu:'stall',
  wushi:'stall', huoyuhao:'stall', mengchuan:'stall'
};
// 单挑（1v1）专用：83 个角色把 11 种走位各打一遍全对阵（8 张地图），前两名再各打 2600 多局复测，比原来高 3 个点以上的才换。
// 多人局站位不一样，不用这张，还按上面那张走。
const AI_SOLO={
  fanghan:'stall', fangping:'guard', guchensha:'stall', hanxiao:'dive', jiangnan:'stall', linming:'stall',
  luangu:'stall', lusheng:'guard', lvshu:'dive', menghao:'bait', muchen:'stall', qinwentian:'stall',
  qinyun:'dive', renxiaosu:'hitrun', shihao:'stall', songshuhang:'stall', weihe:'stall', xuqian:'stall',
  yefan:'stall', yichen:'guard', yuan:'stall', zhaoqianye:'stall', zhengzha:'kite'
};
