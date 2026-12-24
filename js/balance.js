// js/balance.js  平衡微调表：角色 id → 血量倍率（没写的就是 1）
// 用途：把 1v1 全对阵胜率尽量收进 45% 到 65%，不用为了平衡去改每个角色的技能数值。
// 来源：强度测试（每对 20 局）跑出胜率，低于 47% 的加血、高于 63% 的减血，重复 6 轮得到。
// 加了新角色或者改了机制之后，这张表需要重新跑一遍。
const BALANCE_HP={
  luofeng:0.903, hanli:0.973, zhangyan:0.982, linming:1.113, chennan:1.074, shiyu:1.152,
  jining:1.121, tangsan:1.103, chenchangsheng:1.083, fanghan:1.103, linlei:1.132, zhangxiaofan:1.092,
  lvshu:1.082, shihao:1.151, zhouyuan:1.16, zhaoqianye:1.15, jiangnan:1.159, wanglin:1.148,
  liqiye:1.45, menghao:1.198, luli:1.166, fangli:1.196, suming:1.206, lindong:1.036,
  xiaoyan:1.027, qinwentian:1.064, yefan:1.045, baixiaochun:1.045, handong:1.036, lichangshou:1.045,
  liyue:1.018, xuqian:1.018, mengqi:1.036, qinyu:1.036, klein:1.045, guchensha:1.018,
  panyue:1.018, lihuowang:1.036, linfeng:1.018, duwei:1.009, chenpingan:1.018
};
