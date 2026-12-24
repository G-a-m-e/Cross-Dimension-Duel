// js/balance.js  平衡微调表：角色 id → 血量倍率（没写的就是 1）
// 用途：把 1v1 全对阵胜率尽量收进 45% 到 65%，不用为了平衡去改每个角色的技能数值。
// 来源：强度测试（每对 20 局）跑出胜率，低于 47% 的加血、高于 63% 的减血，重复 6 轮得到。
// 加了新角色或者改了机制之后，这张表需要重新跑一遍。
const BALANCE_HP={
  luofeng:0.879, hanli:0.973, zhangyan:0.955, linming:1.123, chennan:1.103, shiyu:1.258,
  jining:1.141, tangsan:1.133, chenchangsheng:1.142, fanghan:1.153, linlei:1.142, zhangxiaofan:1.142,
  lvshu:1.101, shihao:1.247, zhouyuan:1.181, zhaoqianye:1.234, jiangnan:1.18, wanglin:1.211,
  liqiye:1.557, menghao:1.22, luli:1.197, fangli:1.251, suming:1.239, lindong:1.084,
  xiaoyan:1.054, qinwentian:1.102, yefan:1.083, baixiaochun:1.063, handong:1.055, lichangshou:1.142,
  liyue:1.027, xuqian:1.045, mengqi:1.073, qinyu:1.045, klein:1.063, guchensha:1.073,
  panyue:1.142, lihuowang:1.064, linfeng:1.064, duwei:1.054, chenpingan:1.063, leilin:0.946,
  jishi:1.045, fangyuan:1.009, songshuhang:1.045, weihe:1.045, gaowen:1.054, fangping:1.101,
  lusheng:1.093, renxiaosu:1.153, mofan:1.027, xuqing:1.027, zhangruochen:1.018, xueying:1.009,
  liyao:1.018
};
