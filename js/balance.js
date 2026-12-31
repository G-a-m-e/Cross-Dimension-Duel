// js/balance.js  平衡微调表：角色 id → 血量倍率（没写的就是 1）
// 用途：把 1v1 全对阵胜率尽量收进 45% 到 65%，不用为了平衡去改每个角色的技能数值。
// 来源：强度测试（每对 20 局）跑出胜率，低于 47% 的加血、高于 63% 的减血，重复 6 轮得到。
// 加了新角色或者改了机制之后，这张表需要重新跑一遍。
const BALANCE_HP={
  yuanzu:0.819, wushi:1.112, william:0.612, yangjian:0.856, hanxiao:0.835, mrwind:1.313,
  luangu:0.759, duncan:0.901, lindong:0.911, zhangyan:1.011, xiaoyan:0.98, mengchuan:0.937,
  myers:0.955, tengqingshan:0.982, chenchangsheng:0.982, klein:1.054, tianyan:0.982, drcell:1.045,
  fanxian:1.027, chufeng:1.141, xueying:1.16, xuqian:1.224, handong:1.224, jishi:1.213,
  xuqing:1.201, zhongyue:1.151, yichen:0.902, shiyu:1.36, qinyu:1.213, lusheng:1.161,
  weihe:1.181, panyue:1.291, liyao:1.313, songshuhang:1.183, guchensha:1.256, baixiaochun:1.202,
  qinwentian:1.29, lichangshou:1.323, yefan:1.244, mengqi:1.222, liyue:1.179, fangli:1.296,
  menghao:1.318, chennan:1.241, suming:1.318, liqiye:1.6, fangping:1.26, linming:1.327,
  wanglin:1.317, zhangxiaofan:1.225, shihao:1.3, henren:1.358, huoyuhao:1.465, renxiaosu:1.355,
  fanghan:1.333, luli:1.368, lvshu:1.26, zhaoqianye:1.458, jiangnan:1.361, hanli:1.113,
  jining:1.122, huaishi:1.131, tangsan:1.104, lihuowang:1.151, muchen:1.29, gaowen:1.083,
  yien:1.093, zhouyuan:1.054, mofan:1.055, duwei:1.055, leilin:1.018, zhangruochen:1.054,
  qinmu:1.036, linlei:1.055, ningque:1.073, chenpingan:1.092, fangyuan:0.94, zhengzha:1.153, qinyun:1.55,
  lumingfei:0.833, angre:1.176, nuodun:1.157, shangshanyue:1.2, hundun:0.834, jufu:1.273,
  zuoshan:1.089, luodi:1.063, zhangdong:1.35, yezhen:0.817, buxiu:1.25, dugu:1.223,
  luxien:1.3, xufengnian:1.34, liuzhenhan:1.275, luozheng:0.787, yeqinghan:1.259, wangbaole:1.213,
  suyu:1.211, lihao:1.294, qingchen:1.247, chenqi:1.203,
  amon:1.302, chuzihang:1.252, dracula:1.319, duanyu:1.277, heihuang:1.472, holmes:1.26,
  hubayi:1.295, lixunhuan:1.25, liyang:1.039, luoji:1.403, luxiaofeng:0.762, linghuchong:1.035,
  cthulhu:1.381, moluosa:0.989, nezha:1.218, quixote:1.257, wukong:1.381, wusong:1.321,
  xiaofeng:1.34, xujingming:1.262, yaochen:1.216, zhangwuji:1.019, zhangxingfeng:1.252, xiaolin:1.193
};
