// js/balance.js  平衡微调表：角色 id → 血量倍率（没写的就是 1）
// 用途：把 1v1 全对阵胜率尽量收进 45% 到 65%，不用为了平衡去改每个角色的技能数值。
// 来源：强度测试（每对 20 局）跑出胜率，低于 47% 的加血、高于 63% 的减血，重复 6 轮得到。
// 加了新角色或者改了机制之后，这张表需要重新跑一遍。
const BALANCE_HP={
  luofeng:0.879, hanli:0.991, zhangyan:1.179, linming:1.164, chennan:1.143, shiyu:1.339,
  jining:1.194, tangsan:1.248, chenchangsheng:1.204, fanghan:1.184, linlei:1.183, zhangxiaofan:1.162,
  lvshu:1.141, shihao:1.328, zhouyuan:1.224, zhaoqianye:1.301, jiangnan:1.234, wanglin:1.233,
  liqiye:1.599, menghao:1.242, luli:1.275, fangli:1.262, suming:1.284, lindong:1.174,
  xiaoyan:1.123, qinwentian:1.163, yefan:1.123, baixiaochun:1.063, handong:1.114, lichangshou:1.173,
  liyue:1.054, xuqian:1.083, mengqi:1.112, qinyu:1.101, klein:1.123, guchensha:1.162,
  panyue:1.324, lihuowang:1.083, linfeng:1.093, duwei:1.122, chenpingan:1.131, leilin:0.946,
  jishi:1.132, fangyuan:1.036, songshuhang:1.083, weihe:1.083, gaowen:1.063, fangping:1.101,
  lusheng:1.123, renxiaosu:1.163, mofan:1.064, xuqing:1.092, zhangruochen:1.045, xueying:1.036,
  liyao:1.064, zhongyue:1.045, drcell:1.102, chufeng:1.045, huaishi:1.009, yien:1.018, yangjian:0.876
};
