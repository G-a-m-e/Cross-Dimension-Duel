// js/balance.js  平衡微调表：角色 id → 血量倍率（没写的就是 1）
// 用途：把 1v1 全对阵胜率尽量收进 45% 到 65%，不用为了平衡去改每个角色的技能数值。
// 来源：强度测试（每对 20 局）跑出胜率，低于 47% 的加血、高于 63% 的减血，重复 6 轮得到。
// 加了新角色或者改了机制之后，这张表需要重新跑一遍。
const BALANCE_HP={
  yangjian:0.811, lindong:0.902, zhangyan:1.062, luofeng:0.879, tengqingshan:0.928, xiaoyan:0.964,
  qinmu:0.955, drcell:1.009, weihe:1.111, baixiaochun:1.15, handong:1.152, xuqing:1.152,
  shiyu:1.194, songshuhang:1.131, panyue:1.217, xuqian:1.132, mengqi:1.132, jining:1.172,
  qinyu:1.122, qinwentian:1.224, lichangshou:1.215, fangping:1.151, yefan:1.192, tangsan:1.182,
  chennan:1.182, linming:1.235, liyue:1.16, liqiye:1.571, menghao:1.232, shihao:1.322,
  wanglin:1.264, suming:1.263, renxiaosu:1.275, fanghan:1.25, lvshu:1.184, zhangxiaofan:1.215,
  luli:1.269, zhaoqianye:1.324, fangli:1.298, jiangnan:1.31, chufeng:1.092, xueying:1.102,
  zhongyue:1.132, liyao:1.183, guchensha:1.152, lihuowang:1.064, lusheng:1.036, jishi:1.083,
  gaowen:1.045, duwei:1.055, ningque:1.036, yien:1.036, huaishi:1.055, linfeng:1.009,
  chenchangsheng:1.036, hanli:1.054, fangyuan:1.027, mofan:1.009, leilin:1.018
};
