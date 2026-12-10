import type { AugmentInfo, HeroAugmentStat, Rarity } from '../types'

/**
 * Verified mechanical synergy engine for ARAM: Mayhem (Patch 16.23).
 *
 * Design principles:
 * 1. Every pair synergy (`PAIR_SYNERGIES`) represents a real, verified 1+1>2 LoL mechanic.
 * 2. Every conflict (`CONFLICT_PAIRS` / `CONFLICT_TAG_PAIRS`) catches real anti-synergies
 *    (e.g., 回归基本功 disables R -> conflicts with all ultimate augments;
 *     巨人杀手/缩小引擎 shrinks size -> conflicts with 歌利亚巨人/坦克引擎/生机迸发;
 *     亮出你的剑 forces melee -> conflicts with 瞄准镜/多重射击/远射天资).
 * 3. Every recommended follow-up augment is STRICTLY filtered through the selected
 *    champion's REAL China-server `hero-augments.json` pool (35.86M matches), so
 *    unrollable augments can NEVER be recommended!
 * 4. Win rates, lifts, and rarity ranks are 100% real single-card hero stats (never
 *    fabricated pair win rates).
 */

export type SynergyTag =
  | 'crit'
  | 'onhit'
  | 'attackspeed'
  | 'spellhaste'
  | 'spellcast'
  | 'ap'
  | 'ad'
  | 'burn'
  | 'healshield'
  | 'selfshield'
  | 'tankhp'
  | 'resist'
  | 'cc'
  | 'mobility'
  | 'ult'
  | 'mana'
  | 'speed'
  | 'shrink'
  | 'range'
  | 'snowball'
  | 'itemhaste'
  | 'economy'

export const TAG_META: Record<SynergyTag, { label: string; reason: string }> = {
  crit: { label: '暴击体系', reason: '同属暴击收益链，叠加暴击率/爆伤/暴击触发' },
  onhit: { label: '特效体系', reason: '高频触发攻击特效，叠满特效伤害与收益' },
  attackspeed: { label: '攻速普攻', reason: '攻速与普攻增益互哺，提升持续平 A 输出' },
  spellhaste: { label: '急速刷技能', reason: '叠加技能急速与减 CD，加快技能循环节奏' },
  spellcast: { label: '施法触发', reason: '技能命中/施放高频触发额外伤害或增益' },
  ap: { label: '高法强流', reason: '叠高法术强度与法伤收益，放大技能爆发' },
  ad: { label: '高攻击流', reason: '叠高物理攻击力与穿甲，强化普攻与技能伤害' },
  burn: { label: '灼烧持续伤', reason: '持续灼烧与装备效果叠加，拉满团战持续伤害' },
  healshield: { label: '治盾辅助', reason: '强化治疗与护盾数值，形成团队奶盾闭环' },
  selfshield: { label: '护盾自保', reason: '高频自套护盾，提升进场容错与反打能力' },
  tankhp: { label: '巨兽叠血', reason: '叠加最大生命值与体型收益，越肉伤害越高' },
  resist: { label: '双抗坦度', reason: '强化护甲与魔抗倍率，前排承伤能力大幅提升' },
  cc: { label: '控制联动', reason: '定身/控场同时触发护盾、额外爆发与属性加成' },
  mobility: { label: '位移进场', reason: '高频位移附带移速、双抗与额外范围伤害' },
  ult: { label: '大招强化', reason: '围绕终极技能减 CD、免伤或附加控制打连环爆发' },
  mana: { label: '蓝量转化', reason: '把蓝量与法力消耗转化为法强、护盾或生命值' },
  speed: { label: '移速拉扯', reason: '高移速提升风筝空间，并反哺攻速与移速增伤' },
  shrink: { label: '缩小拉扯', reason: '缩小体型拉开体格差，同时获取移速与增伤' },
  range: { label: '超远射程', reason: '拉长攻击距离，安全在团战外围打满输出' },
  snowball: { label: '雪球开团', reason: '强化雪球冷却与进场爆发，持续先手开团' },
  itemhaste: { label: '装备强化', reason: '强化传说装主动/被动效果并缩减装备冷却' },
  economy: { label: '经济锻造', reason: '加速发育与属性锻造，滚起中后期装备雪球' },
}

/**
 * Direct verified 1+1>2 mechanical killer combos: [augIdA, augIdB, explanation].
 * Bidirectional: selecting A recommends B, and selecting B recommends A!
 */
const RAW_PAIR_SYNERGIES: Array<[number, number, string]> = [
  // === 1. 暴击技能 / 持续暴击核弹 ===
  [1048, 1047, '+50% 暴击率直接拉满技能暴击触发率'],
  [1048, 1336, '强化无尽大幅放大技能暴击伤害'],
  [1048, 3018, '额外暴击伤害直接作用于技能暴击'],
  [1048, 1077, '技能暴击同步触发暴击生命回复'],
  [1048, 1092, '技能、持续伤害与装备特效全员可暴击'],
  [1048, 1080, '高暴击率兼顾技能暴击输出与减伤容错'],
  [1048, 2054, '暴击率与暴击吸血双向叠加'],
  [1048, 2009, '法强直接转暴击率，法师不用出暴击装'],
  [1048, 1328, '技能暴击高频触发暴击律动加成'],
  [1048, 3123, '双重技能暴击组件，叠高暴击率'],
  [3123, 1047, '+50% 暴击率让指定技能稳定暴击'],
  [3123, 1336, '强化无尽直接放大技能暴击伤害'],
  [3123, 1077, '技能暴击同步享受暴击回血'],
  [3123, 2009, '法强直接转化为技能暴击率'],
  [3123, 3018, '额外爆伤进一步放大暴击技能爆发'],

  [1092, 1045, '无限叠层的技能灼烧每一跳都能暴击'],
  [1092, 1036, '普攻附加的无限灼烧每一跳都能暴击'],
  [1092, 2102, '高压锅每秒贴身灼烧都能触发暴击'],
  [1092, 1361, '虚空献祭范围灼烧持续触发暴击'],
  [1092, 1319, '强化日炎/献祭灼烧持续触发暴击'],
  [1092, 1047, '+50% 暴击率拉满持续伤害与装备暴击'],
  [1092, 1336, '强化无尽直接放大灼烧与装备暴击伤害'],
  [1092, 1077, '灼烧与装备暴击每一跳都能触发回血'],
  [1092, 3018, '爆伤加成同步放大持续伤害暴击'],

  // === 2. 双刀 / 特效 / 攻速永动机 ===
  [1225, 1058, '双刀额外弩箭同步施加特效，疯狂减技能 CD'],
  [1225, 1087, '双刀叠台风分裂箭，团战全屏触发攻击特效'],
  [1225, 2055, '双刀叠多重射击，超高速全屏弹幕'],
  [1225, 1081, '双倍普攻极速叠满踢踏舞移速与攻速'],
  [1225, 3016, '高频普攻成倍加快三环最大生命真伤触发'],
  [1225, 1051, '高频普攻疯狂刷新每四击额外魔法特效'],
  [1225, 1036, '双倍普攻极速叠加无限普攻灼烧层数'],
  [1225, 2016, '每次弩箭攻击特效附带可暴击的额外法伤'],
  [1225, 2010, '双刀弩箭 + 暴击双发，特效触发直接翻倍'],
  [1225, 1079, '双倍普攻瞬间叠满致命节奏与征服者'],
  [1225, 1054, '高频普攻极速叠高物法皆修法术强度'],
  [1225, 1074, '高攻速持续挂缩小射线削减敌方输出'],
  [1225, 1115, '超远射程保证安全站桩打满双刀攻速'],
  [1225, 1071, '大幅加射程让双刀输出环境更安逸'],
  [1225, 1129, '高攻速高频打出法强转化的普攻额外伤害'],

  [2010, 1047, '+50% 暴击率确保几乎刀刀双倍触发特效'],
  [2010, 2016, '暴击双发特效 + 特效可暴击，双向乘算爆发'],
  [2010, 3016, '暴击直接两倍速度叠出三环真伤'],
  [2010, 1051, '暴击双发特效疯狂触发第四击法伤'],
  [2010, 1058, '暴击一次减双倍技能 CD，技能普攻无缝连招'],
  [2010, 1077, '堆高暴击率同时拿到暴击吸血续航'],
  [2010, 1336, '暴击率与强化无尽爆伤双重拉满'],
  [2010, 1036, '暴击双倍叠满普攻灼烧层数'],

  [2016, 1047, '拉高暴击率让注魔额外特效伤害刀刀暴击'],
  [2016, 1336, '强化无尽直接放大注魔特效暴击伤害'],
  [2016, 1029, '技能触发攻击特效，连注魔额外法伤也能暴击'],
  [2016, 1087, '分裂箭同步附带可暴击的注魔法伤'],
  [2016, 2055, '多重射击分裂箭全员附带注魔法伤'],

  [3018, 1022, '60% 高额攻速直接转化为大腕暴击伤害'],
  [3018, 1081, '踢踏舞叠出的海量攻速全转高额暴击伤害'],
  [3018, 1079, '致命节奏额外攻速同步转成暴击伤害'],
  [3018, 1225, '双刀攻速加成直接转成暴击伤害'],
  [3018, 1047, '+50% 暴击率把大腕的高爆伤稳定打满'],
  [3018, 1336, '叠加终极爆伤倍率，一枪融化脆皮'],
  [3018, 2009, '法强转攻速+暴击率，完美喂饱大腕转化'],

  [1058, 1081, '攻速越快技能刷得越快，拉扯永动机'],
  [1058, 1079, '致命节奏拉高攻速，普攻高频刷新全部技能'],
  [1058, 1022, '60% 攻速直接加快普攻减 CD 频率'],
  [1058, 1087, '分裂箭多目标命中特效大幅加快减 CD'],
  [1058, 2055, '多重射击多目标触发普攻减 CD'],
  [1058, 2087, '普攻减 CD + 放技能减 CD，技能完全无空窗'],
  [1058, 1029, '技能可施加特效，放技能反向减自身 CD'],

  [1029, 2087, '高频甩技能 = 远程疯狂触发全套攻击特效'],
  [1029, 1388, '高技能急速大幅提升技能触发特效频率'],
  [1029, 1045, '灼烧减 CD + 技能触发特效，持续疯狂输出'],
  [1029, 1030, '法强转高急速，高频丢技能挂攻击特效'],
  [1029, 1103, 'Q 技能 200 急速无限远程触发攻击特效'],
  [1029, 1150, 'W 技能 200 急速高频触发攻击特效'],
  [1029, 1151, 'E 技能 200 急速高频触发攻击特效'],
  [1029, 1036, '技能命中直接叠无限普攻灼烧'],
  [1029, 3086, '小蜜蜂与技能双双享受攻击特效触发'],
  [1029, 3016, '技能即可叠满三环最大生命真实伤害'],
  [1029, 1051, '技能即可触发每四击额外魔法伤害'],
  [1029, 1074, '远程丢技能就能给敌人挂缩小减伤'],

  // === 3. 射程 / 瞄准镜联动 ===
  [1115, 1071, '双瞄准镜叠加超远攻击距离，团战白嫖输出'],
  [1115, 1170, '双瞄准镜叠加手长优势'],
  [1071, 1170, '双瞄准镜叠加手长优势'],
  [1115, 3052, '射程越长越容易在最远距离触发远射增伤'],
  [1071, 3052, '拉长射程稳定触发远射天资额外特效伤害'],
  [1170, 3052, '射程提升更易打出远射天资额外伤害'],
  [1115, 2055, '超远射程 + 多重射击分裂箭，无伤清场'],
  [1115, 1087, '超远射程安全触发台风分裂箭'],
  [1115, 1081, '超远距离平 A 安全叠满踢踏舞移速攻速'],

  // === 4. 无限火力 / 技能急速 / 移速永动机 ===
  [2087, 1388, '高技能急速叠加大法师返还 CD，真正无限火力'],
  [2087, 1030, '法强转海量急速 + 施法返还 CD，技能连按不停'],
  [2087, 1068, '基础急速叠加施法返还 CD，循环极快'],
  [2087, 2018, '攻速全转技能急速，叠加大法师无缝连招'],
  [2087, 1004, '基础技能高急速+增伤，叠大法师打成机关枪'],
  [2087, 1103, 'Q 技能 200 急速疯狂连放，疯狂刷新其他技能'],
  [2087, 1150, 'W 技能 200 急速高频施放，持续返还其他技能 CD'],
  [2087, 1151, 'E 技能 200 急速高频施放，持续返还其他技能 CD'],
  [2087, 1045, '大法师 + 炼狱导管双重减 CD 永动机'],
  [2087, 1067, '每次高频放技能都回血，团战边打边满血'],
  [2087, 3078, '放技能频率拉满，疯狂刷出低音轰鸣强化普攻'],
  [2087, 3048, '高频放技能连续触发弹跳蜜蜂普攻弹射'],
  [2087, 1133, '高频甩技能不断发射百分比真伤魔法飞弹'],
  [2087, 1390, '高频放技能极速刷满超凡邪恶永久法强'],
  [2087, 2062, '高频率施放复制体双倍技能轰炸'],

  [1098, 1030, '法强转海量急速 → 再转 120% 超高移速'],
  [1098, 1388, '极高技能急速直接换算成全场最高移速'],
  [1098, 1068, '40 技能急速直接提供常驻高移速'],
  [1098, 2018, '攻速转急速再转移速，全属性联动'],
  [1098, 1004, '高额技能急速直接转化成移速加成'],
  [1098, 1103, 'Q 技能 200 急速（含全局急速）极大拉高移速'],
  [1098, 1081, '急急小子高移速直接喂给踢踏舞转成高攻速'],
  [1098, 1026, '高移速直接触发唯快不破百分比额外增伤'],

  [1026, 1081, '踢踏舞越 A 跑得越快，唯快不破增伤持续飙升'],
  [1026, 1373, '缩小引擎叠出高移速，直接拉满移速差增伤'],
  [1026, 1195, '巨人杀手移速 + 体型增伤双乘区叠加'],
  [1026, 1105, '家园卫士爆发移速配合进场第一波高增伤'],
  [1026, 1073, '位移后爆发移速同步提升后续伤害'],
  [1026, 1305, '常驻移速 + 减速抗性稳定维持移速差'],
  [1026, 1335, '夺金触发移速加成同步拉高唯快不破增伤'],

  [1030, 1156, '沃格勒特巫师帽巨额法强直接转海量技能急速'],
  [1030, 1390, '超凡邪恶无限叠法强 = 无限叠技能急速'],
  [1030, 1097, '直接加 60 法强起步即享高技能急速'],
  [1030, 3059, '蓝量转巨额法强后再转海量技能急速'],
  [1030, 1205, '攻击力转法强后再转技能急速，双修起飞'],
  [1030, 1332, '残血高额法强同步转化超高技能急速'],
  [1030, 1180, '堆高法强同时获得高急速与回合巨额护盾'],

  [2018, 1022, '60% 攻速直接转化为高额技能急速'],
  [2018, 1081, '移速转攻速再转技能急速'],
  [2018, 2009, '法强转攻速后再转技能急速，法师纯赚'],
  [2018, 3085, '放技能加攻速反哺技能急速'],

  [1045, 1133, '高频技能灼烧配合真伤飞弹融化前排'],
  [1045, 1390, '灼烧减 CD 让技能命中次数暴增，飞速叠法强'],
  [1045, 1028, '持续灼烧瞬间叠满侵蚀双抗击碎'],
  [1045, 1030, '高急速 + 灼烧减 CD 让小技能几乎无冷却'],
  [1045, 1388, '高急速 + 灼烧减 CD 无限循环轰炸'],

  // === 5. 大招终极连发体系（注意：绝对不配回归基本功 1004！） ===
  [1088, 1011, '两次大招连放连续进入无敌不可伤状态'],
  [1088, 1194, '两次大招连环群体变形，团战直接控死'],
  [1088, 1211, '双大招反复挂死亡标记引爆海量储存伤害'],
  [1088, 1112, '双大招连续获得免控霸体，稳定放完连招'],
  [1088, 3055, '大招极短 CD 加刷新，每波团都有双大招'],
  [3055, 1011, '高频大招频繁触发无敌进场容错'],
  [3055, 1194, '高频大招频繁把对手变成小动物'],
  [3055, 1211, '大招 CD 极短，频繁挂死亡标记打爆发'],
  [3055, 1112, '高频大招频繁享受控制免疫霸体'],
  [1349, 1088, '大招释放后衔接连招与刷新双重爆发'],
  [1349, 3055, '大招极速冷却高频触发终极唤醒'],
  [1344, 1088, '大招双放配合最终形态统治团战'],
  [1344, 3055, '极短大招 CD 频繁进入最终形态'],

  // === 6. 蓝量转化三大核弹闭环 ===
  [1311, 3051, '溢流耗蓝翻倍增伤的同时，翻倍耗蓝生成双倍护盾'],
  [1311, 3059, '堆蓝量装备同时换高额法强与溢流增伤'],
  [1311, 1056, '堆蓝量同时获得高额生命值与溢流增伤'],
  [1311, 2132, '额外蓝量与回复完美缓解溢流高耗蓝并增伤'],
  [1311, 1060, '海洋龙魂高回蓝完美支撑溢流双倍蓝耗'],
  [3059, 1056, '同一件蓝量装备同时转成高法强 + 高生命值'],
  [3059, 2132, '术士果汁盒额外蓝量直接转化为法强'],
  [3051, 1314, '放技能耗蓝自动刷盾，常驻触发强力护盾适应之力'],
  [3051, 1037, '高额护盾强度直接放大蓝色屏障护盾值'],
  [3051, 1324, '双抗转高额盾强，耗蓝刷出打不穿的厚盾'],
  [1056, 1041, '蓝量转生命值再吃歌利亚 15% 最大生命倍率'],
  [1056, 1353, '蓝量转血量再吃坦克引擎百分比生命加成'],
  [1056, 1181, '蓝量转最大生命值直接提高重量级打击手伤害'],
  [1056, 2102, '蓝量转生命值直接放大高压锅最大生命灼烧'],

  // === 7. 双抗 / 护盾 / 治疗不死永动机 ===
  [1324, 3265, '额外护甲暴涨直接转成巨额治疗与护盾强度'],
  [1324, 3264, '额外魔抗暴涨直接转成巨额治疗与护盾强度'],
  [1324, 2076, '双抗直接喂给蛋白粉奶昔拉高治盾倍率'],
  [1324, 3263, '百分比双抗提升成倍放大蛋白粉治盾强度'],
  [1324, 3134, '团战人越多双抗越高，奶盾强度越夸张'],
  [1324, 1063, '位移加双抗同步抬高奶昔治盾强度'],
  [1324, 1018, '高额护盾强度把巨像控制护盾放大到打不破'],
  [1324, 1095, '奶盾变厚 + 附加双抗，肉度与奶量双爆炸'],
  [1324, 1015, '奶量暴涨后直接通过死亡之环炸死对面'],
  [1324, 3039, '残血触发拯救时回血量翻倍'],

  [1015, 1037, '高额治疗强度直接放大死亡之环回血转伤害'],
  [1015, 1118, '暴击治疗直接打出暴击版死亡之环魔法伤害'],
  [1015, 3039, '拯救触发群体大回血瞬间引爆死亡之环伤害'],
  [1015, 1005, '喂呜喂呜高额增疗同步转化为更高魔法伤害'],
  [1015, 3149, '一起抱抱双倍奶人 = 双倍触发死亡之环伤害'],
  [1015, 1067, '每次施法回血都持续白嫖死亡之环法伤'],
  [1015, 1020, '半血大回血直接反炸对面一大管血'],
  [1015, 1060, '海洋龙魂持续回血不断触发死亡之环'],
  [1015, 1138, '15% 全能吸血持续转化成额外魔法伤害'],
  [1015, 1152, '三倍心之钢巨额生命回复疯狂烧死附近敌人'],
  [1015, 1141, '强化对友军的治疗量同步放大死亡之环伤害'],

  [1095, 1037, '治盾强度 + 附加双抗，给队友套上无敌战甲'],
  [1095, 3149, '一起抱抱双人套盾/奶，瞬间给双人加高额双抗'],
  [1095, 1005, '救残血队友同时给高额奶量与双抗保命'],
  [1095, 1118, '治疗护盾可暴击 + 高双抗，软辅毕业组合'],
  [1095, 1141, '对友军奶盾变强且附带双抗，保护拉满'],
  [1095, 1076, '奶盾同时给队友加双抗并炸伤减速周围敌人'],
  [1095, 3025, '套盾同时送双抗 + 爆发移速 + 穿兵'],
  [1095, 3163, '高频奶盾保人的同时攒满蝴蝶齐射打输出'],
  [1095, 1420, '奶盾团队增益全面叠加'],

  [1037, 3149, '高额治盾强度作用在双倍奶盾目标上'],
  [1037, 1118, '治盾强度与暴击治疗乘算放大奶盾数值'],
  [1037, 1005, '对低血量队友的急救奶盾厚度直接翻倍'],
  [1037, 1141, '双倍叠加对友军的治疗与护盾强度'],
  [1037, 3039, '残血拯救触发的群体回复厚度大幅提升'],
  [1037, 1076, '高治盾辅助高频触发天音爆范围伤害'],
  [1037, 3163, '治盾辅助顺手攒蝴蝶补充可观魔法伤害'],
  [1037, 2072, '治盾后强化普攻射程与爆发，软辅也能点人'],

  [1118, 1047, '+50% 暴击率让每次治疗与护盾几乎必暴'],
  [1118, 3149, '双目标奶盾同时判定暴击，团队瞬间满血'],
  [1118, 1141, '强化友军奶盾叠加暴击倍率'],
  [1118, 1005, '残血急救奶一旦暴击直接奶满大半管血'],

  [3149, 1076, '奶盾扩散到第二名友军，连环引爆天音爆'],
  [3149, 3025, '一次套盾给两名友军同时加速穿兵'],
  [3149, 3163, '双倍奶盾目标飞速攒满蝴蝶齐射'],
  [3149, 1420, '双目标叠加咏叹奏鸣团队增益'],
  [3149, 1141, '双目标同时享受全心为你治盾放大'],

  [1314, 1018, '控制敌人刷护盾的同时立即获得高额适应之力'],
  [1314, 1333, '残血触发逃跑计划巨盾同时拿爆发适应之力反打'],
  [1314, 1180, '回合开局自带法强护盾，直接吃满适应之力'],
  [1314, 1057, '山脉龙魂脱战刷盾，开团先手自带适应之力'],
  [1314, 2131, '引导技能持续刷盾，全程吃满适应之力'],
  [1314, 1315, '高频护盾持续续杯适应之力'],

  // === 8. 巨兽坦克 / 血量转化 / 灼烧灼死流（注意：绝对不配缩小系 1195/1373！） ===
  [1041, 1181, '歌利亚百分比血量直接拉爆重量级打击手普攻伤害'],
  [1041, 1353, '双重百分比最大生命叠加，血条直接破万'],
  [1041, 1152, '三倍心之钢叠歌利亚 15% 血量倍率，终极巨兽'],
  [1041, 1013, '1000 固定血量直接吃歌利亚 15% 血量倍率'],
  [1041, 1401, '生机迸发加血加体型，叠加歌利亚血量上限'],
  [1041, 2102, '巨额最大生命值直接放大高压锅贴身灼烧伤害'],
  [1041, 1361, '超高血量大幅增强虚空献祭范围灼烧伤害'],
  [1041, 3063, '超高额外生命值直接转化为巨额穿甲'],

  [1353, 1181, '参与击杀叠血越打越多，重量级普攻越拍越痛'],
  [1353, 1152, '心之钢层数翻三倍 + 坦克引擎百分比血量爆炸'],
  [1353, 2102, '血量上限不断膨胀，高压锅灼烧越来越痛'],
  [1353, 1361, '血量越高虚空献祭灼烧与推线越恐怖'],
  [1353, 3063, '不断叠加的额外生命持续转化为更高穿甲'],
  [1353, 1204, '叠层收益放大，巨兽养成更快'],

  [1152, 1181, '三倍心之钢血量让重量级打击手一巴掌拍出巨伤'],
  [1152, 1204, '叠角龙大幅加快心之钢叠层，飞速完成 400 层任务'],
  [1152, 1002, '100 装备急速让心之钢冷却砍半，双倍速叠层'],
  [1152, 2102, '三倍心之钢血量配合高压锅站着烤死对面'],
  [1152, 1361, '三倍心之钢血量配合虚空献祭双倍灼烧'],
  [1152, 3063, '三倍心之钢额外生命直接转为离谱穿甲'],

  [1361, 1319, '虚空献祭 + 升级献祭双重灼烧与额外金币'],
  [1361, 2102, '虚空献祭 + 高压锅双圈灼烧，贴脸瞬间融化'],
  [1319, 2102, '日炎/璀璨回响 + 高压锅双灼烧持续打钱'],

  [3131, 3263, '残血时同时触发双抗飙升与高额减伤，根本打不死'],
  [3131, 1020, '跌破血线同时触发大回血 + 残血减伤韧性锁血'],
  [3131, 1332, '低血量吃满不祥契约高法强全能吸血，同时屹立不倒保命'],
  [3131, 1333, '残血触发巨额护盾移速 + 屹立不倒稳稳反杀'],

  [3265, 3049, '护甲暴涨直接大幅提高装甲冲击范围物理爆发'],
  [3265, 3263, '固定护甲 + 百分比额外护甲双重乘算堆满'],
  [3265, 2076, '双抗叠加再吃 25% 额外护甲加成'],
  [3264, 3263, '魔抗叠加再吃 25% 额外魔抗加成'],
  [3264, 2076, '双抗叠加再吃 25% 额外魔抗加成'],

  // === 9. 缩小体型 / 巨人杀手联动（绝对不配歌利亚/坦克引擎！） ===
  [1195, 1373, '双缩小把体型缩到极致，直接吃满巨人杀手增伤与移速'],
  [1195, 1333, '残血缩小体型进一步放大巨人杀手增伤与拉扯'],

  // === 10. 硬控定身联动 ===
  [1018, 2077, '定身敌方同时刷护盾 + 召唤彗星砸落'],
  [1018, 1136, '定身同时刷护盾 + 叠加 15 适应之力'],
  [1018, 1149, '定身同时触发护盾 + 余震双抗爆发 + 冰川减速'],
  [1018, 1044, '强化减速留人，更稳衔接定身刷巨像护盾'],
  [2077, 1136, '每次硬控同时砸彗星 + 叠适应之力，越控越痛'],
  [2077, 1149, '余震 + 冰川增幅留人，确保延迟彗星必中'],
  [1136, 1149, '控制触发余震保命 + 持续叠加适应之力'],

  // === 11. 位移 / 雪球进场联动 ===
  [1329, 2088, '雪球极致减 CD + 巨化穿透击飞，无限开团'],
  [1329, 1392, '双重雪球强化，进场控制与收益拉满'],
  [2088, 1392, '雪球 100 急速高频触发神圣雪球'],
  [1019, 1027, '位移 75 急速疯狂拉出大地苏醒爆炸轨迹'],
  [1019, 1073, '高频位移无缝续杯暗影疾奔爆发移速'],
  [1019, 1063, '高频位移全程常驻狂徒豪气高额双抗'],
  [1027, 1063, '位移拉爆炸轨迹的同时拿双抗抗伤'],
  [1027, 1073, '位移炸轨 + 爆发移速，进退自如'],
  [1116, 1027, '双充能 2 秒闪现疯狂铺满大地苏醒爆炸轨迹'],
  [1116, 1073, '高频闪现无缝触发暗影疾奔爆发移速'],
  [1116, 1063, '高频闪现持续刷新狂徒豪气双抗'],

  // === 12. 属性转化 / 双修 / 装备急速联动 ===
  [1205, 1007, '10% 攻击力加成再转成高额法强，双乘区收益'],
  [1205, 1156, '额外 AD 全转法强后再吃大帽高额法强倍率'],
  [1205, 1129, '高法强反哺神射法师平 A 额外物理伤害'],
  [1205, 1054, '物法皆修叠出的攻击力继续转成法强滚雪球'],
  [1206, 1097, '60 法强直接转额外 AD 再吃 15% 攻击力加成'],
  [1206, 1390, '技能无限叠法强 = 无限叠高额攻击力'],
  [1206, 3059, '蓝量装转法强再转高额攻击力，一鱼三吃'],
  [1206, 1007, '双重百分比攻击力倍率乘算放大'],
  [1206, 1054, '物法皆修叠出的法强全部转成高额 AD'],
  [1129, 1156, '沃格勒特帽海量法强让每下普攻附带巨额物理伤害'],
  [1129, 1390, '无限叠法强让神射法师普攻伤害越打越高'],
  [1129, 3059, '蓝量转海量法强直接拉爆神射法师平 A 伤害'],
  [1129, 1081, '高攻速高频打出 75% 法强加成的普攻伤害'],

  [1002, 1318, '100 装备急速让强化中娅沙漏冷却直接砍半'],
  [1002, 2157, '100 装备急速加快强化死亡之舞等装备循环'],
  [1002, 3150, '100 装备急速大幅缩短强化风暴狂涌内置 CD'],
  [1002, 1379, '100 装备急速大幅缩短强化花晓之剑咒刃冷却'],
  [1002, 1996, '100 装备急速让耀光咒刃冷却砍半，几乎刀刀耀光'],
  [1002, 2141, '100 装备急速让终极九头蛇主动顺劈冷却砍半'],
  [1002, 2140, '100 装备急速让强化贪欲九头蛇主动冷却砍半'],
  [1002, 2143, '100 装备急速让强化焚天单目标暴击回血冷却砍半'],

  // === 13. 远程狙击 / Poke 联动 ===
  [1113, 2103, '远距离命中直接刷新技能，不停砸出狙神流星'],
  [1113, 1133, '远程无限刷新技能，持续倾泻真伤魔法飞弹'],
  [1113, 1045, '远程刷新 + 灼烧减 CD，真正无冷却 Poke'],
  [1113, 2087, '狙神刷新叠加返还 CD，远程弹幕不停'],
  [2103, 1133, '远程技能命中同时砸流星 + 发射真伤飞弹'],
  [2103, 1045, '远程命中叠灼烧减 CD，更高频触发狙神飞星'],

  // === 14. 经济 / 锻造滚雪球 ===
  [1402, 1403, '连拿属性锻造器叠加巨额基础属性'],
  [1402, 1404, '叠加多件属性锻造器快速成型'],
  [1403, 1404, '叠加多件属性锻造器快速成型'],
  [1335, 1320, '夺金打钱 + 强化收集者处决赏金，经济直接起飞'],
  [1335, 1038, '夺金 + 先攻双重刷钱，极速六神装'],
]

/**
 * Direct anti-synergy / mechanical conflict pairs: [augIdA, augIdB, warning].
 */
const RAW_CONFLICT_PAIRS: Array<[number, number, string]> = [
  // 亮出你的剑 forces melee -> conflicts with range / ranged-only augments
  [1134, 1115, '「亮出你的剑」会变为近战，与堆远程射程路线冲突'],
  [1134, 1071, '「亮出你的剑」会变为近战，与堆远程射程路线冲突'],
  [1134, 1170, '「亮出你的剑」会变为近战，与堆远程射程路线冲突'],
  [1134, 3052, '「亮出你的剑」会变为近战，无法发挥远射天资'],
  [1134, 2055, '「多重射击」仅限远程，与变近战冲突'],
]

/**
 * Mechanical archetype tags for all active Patch 16.23 augments.
 * Used for:
 *  - Secondary theme synergy (`同系联动`) when no direct killer pair exists
 *  - Tag-level conflict detection (`CONFLICT_TAG_PAIRS`)
 */
export const AUGMENT_TAGS: Record<number, SynergyTag[]> = {
  // === PRISMATIC ===
  1048: ['crit', 'spellcast', 'ap'], // 珠光护手
  1030: ['spellhaste', 'ap'], // 尤里卡
  2087: ['spellhaste', 'spellcast'], // 大法师
  1388: ['spellhaste'], // 无限循环往复
  1041: ['tankhp', 'ad', 'ap'], // 歌利亚巨人
  1053: ['spellhaste', 'speed'], // 科学狂人
  1058: ['onhit', 'attackspeed', 'spellhaste'], // 秘术冲拳
  1004: ['spellhaste', 'spellcast'], // 回归基本功
  1195: ['shrink', 'speed'], // 巨人杀手
  1310: ['mobility', 'crit'], // 小丑学院
  3018: ['crit', 'attackspeed', 'ad'], // 大腕
  1329: ['snowball', 'cc', 'mobility'], // 史上最大雪球
  1225: ['onhit', 'attackspeed'], // 双刀流
  1349: ['ult'], // 终极唤醒
  1045: ['burn', 'spellhaste', 'spellcast', 'ap'], // 炼狱导管
  1344: ['ult'], // 最终形态
  1088: ['ult'], // 终极刷新
  1115: ['range', 'attackspeed'], // 最万用的瞄准镜
  1156: ['ap', 'itemhaste'], // 沃格勒特的巫师帽
  2141: ['ad', 'itemhaste'], // 终极九头蛇
  1001: ['resist', 'tankhp'], // 泰坦的坚决
  1019: ['mobility', 'spellhaste'], // 全凭身法
  1134: ['ad', 'attackspeed', 'tankhp', 'speed'], // 亮出你的剑
  2005: ['spellcast', 'speed'], // 扳机炼狱
  1154: ['economy', 'ad', 'ap'], // 海牛阿福的勇士
  2010: ['crit', 'onhit'], // 双发快射
  1079: ['attackspeed', 'onhit', 'ad'], // 战争交响乐
  1011: ['ult'], // 你摸不到
  1194: ['ult', 'cc'], // 精怪魔法
  3048: ['spellcast', 'onhit', 'ad'], // 弹跳蜜蜂
  1006: ['mobility', 'onhit'], // 利刃华尔兹
  1081: ['attackspeed', 'speed', 'onhit'], // 踢踏舞
  1054: ['onhit', 'spellcast', 'ap', 'ad'], // 物法皆修
  1018: ['cc', 'selfshield', 'tankhp'], // 巨像的勇气
  1323: ['cc', 'ap'], // 残忍
  1015: ['healshield', 'ap'], // 死亡之环
  1361: ['burn', 'tankhp', 'itemhaste'], // 艾卡西亚的陷落
  1332: ['ap', 'speed'], // 不祥契约
  2072: ['healshield', 'attackspeed'], // 咒语裂变
  2062: ['spellcast', 'spellhaste'], // 回响施放
  3016: ['onhit', 'attackspeed'], // 伤不过三
  1402: ['economy'], // 属性叠属性叠属性！
  1392: ['snowball', 'mobility'], // 神圣雪球
  1335: ['economy', 'speed'], // 夺金
  2098: ['speed', 'ad'], // 吃过路兵
  2055: ['range', 'attackspeed', 'crit', 'onhit'], // 多重射击
  2054: ['crit', 'ad'], // 三重射击
  1325: ['ap', 'ad', 'crit'], // 玻璃大炮
  1324: ['healshield', 'resist'], // 蛋白粉奶昔
  1027: ['mobility', 'spellcast'], // 大地苏醒
  1095: ['healshield', 'resist'], // 风语者的祝福
  3149: ['healshield'], // 一起抱抱
  1379: ['itemhaste', 'spellcast', 'onhit'], // 升级：花晓之剑

  // === GOLD ===
  3081: ['itemhaste'], // 命运之武器
  1068: ['spellhaste'], // 循环往复
  3086: ['spellcast', 'onhit', 'ap'], // 小蜜蜂！！！
  1373: ['shrink', 'speed'], // 缩小引擎
  3078: ['spellcast', 'attackspeed', 'speed'], // 鼓声暴起 低音轰鸣
  1029: ['onhit', 'spellcast'], // 虚幻武器
  3131: ['resist', 'tankhp'], // 屹立不倒
  2132: ['mana', 'ap'], // 术士果汁盒
  1353: ['tankhp'], // 坦克引擎
  3116: ['onhit', 'spellcast'], // 将他们放倒倒倒
  1336: ['crit', 'ad', 'itemhaste'], // 升级：无尽之刃
  1077: ['crit'], // 灵魂虹吸
  3150: ['ap', 'itemhaste'], // 升级：风暴狂涌
  3123: ['crit', 'spellcast'], // 珠光手镯
  1071: ['range', 'attackspeed'], // 更万用的瞄准镜
  1038: ['economy', 'spellcast'], // 有始有终
  1390: ['ap', 'spellcast'], // 超凡邪恶
  1092: ['crit', 'burn', 'itemhaste'], // 易损
  1103: ['spellhaste', 'spellcast'], // 面包和黄油
  3263: ['resist', 'tankhp'], // 超坚定风采
  1152: ['tankhp', 'itemhaste'], // 钢化你心
  1084: ['ad', 'ap'], // 穿针引线
  1113: ['spellhaste', 'spellcast'], // 老练狙神
  1133: ['spellcast', 'burn'], // 魔法飞弹
  1328: ['crit', 'attackspeed'], // 暴击律动
  1151: ['spellhaste', 'spellcast'], // 面包和奶酪
  3049: ['resist', 'spellcast', 'tankhp'], // 装甲冲击
  1211: ['ult'], // 杀戮时间到了
  1013: ['tankhp'], // 星界躯体
  1129: ['ap', 'attackspeed', 'onhit'], // 神射法师
  2077: ['cc', 'ap'], // 贪欲束缚
  1150: ['spellhaste', 'spellcast'], // 面包和果酱
  1098: ['spellhaste', 'speed'], // 急急小子
  1403: ['economy'], // 属性叠属性！
  2103: ['spellcast', 'ap'], // 狙神飞星
  1047: ['crit'], // 关键暴击
  1116: ['mobility'], // 闪现向前
  1996: ['itemhaste', 'spellcast'], // 升级：耀光
  3039: ['healshield', 'tankhp'], // 拯救
  1401: ['tankhp', 'cc'], // 生机迸发
  1020: ['tankhp', 'healshield'], // 黎明使者的坚决
  2102: ['burn', 'tankhp'], // 高压锅
  1002: ['itemhaste'], // 尖端发明家
  1036: ['burn', 'onhit', 'attackspeed'], // 火上浇油
  1311: ['mana', 'ap', 'healshield'], // 溢流
  1180: ['ap', 'selfshield'], // 超强大脑
  1074: ['onhit', 'attackspeed'], // 缩小射线
  1063: ['mobility', 'resist'], // 狂徒豪气
  2140: ['ad', 'itemhaste'], // 升级：贪欲九头蛇
  3163: ['healshield', 'ap'], // 迷人蝴蝶
  2143: ['ad', 'tankhp', 'itemhaste'], // 升级：焚天
  1149: ['cc', 'resist', 'tankhp'], // 不动如山
  1420: ['healshield'], // 咏叹奏鸣
  1141: ['healshield'], // 全心为你
  1118: ['healshield', 'crit'], // 会心治疗
  1067: ['spellcast', 'healshield'], // 活力焕发
  1005: ['healshield', 'speed'], // 喂呜喂呜

  // === SILVER ===
  1007: ['ad'], // 大力
  3055: ['ult', 'spellhaste'], // 终极循环往复
  2018: ['spellhaste', 'attackspeed'], // 纯粹主义者 - 术师
  1205: ['ap', 'ad'], // 物理转魔法
  1138: ['healshield'], // 渴血
  1333: ['selfshield', 'speed', 'shrink'], // 逃跑计划
  1320: ['ad', 'crit', 'economy', 'itemhaste'], // 升级：收集者
  2009: ['ap', 'crit', 'attackspeed'], // 狂热者
  1097: ['ap'], // 巫师式思考
  1022: ['attackspeed'], // 灵巧
  1181: ['tankhp', 'onhit'], // 重量级打击手
  1105: ['speed'], // 家园卫士
  2157: ['ad', 'resist', 'itemhaste'], // 升级：死亡之舞
  1073: ['mobility', 'speed'], // 暗影疾奔
  1305: ['speed'], // 练腿日
  1206: ['ad', 'ap'], // 魔法转物理
  1170: ['range', 'attackspeed'], // 万用瞄准镜
  1044: ['cc'], // 冰寒
  1318: ['ap', 'itemhaste'], // 升级：中娅
  1028: ['burn', 'onhit', 'spellcast'], // 侵蚀
  1080: ['crit', 'resist'], // 会心防御
  3059: ['mana', 'ap'], // 没法力，没问题
  3265: ['resist'], // 坚不可破
  3134: ['resist', 'attackspeed'], // 孤勇者
  1112: ['ult'], // 终极不可阻挡
  1056: ['mana', 'tankhp'], // 由心及物
  1060: ['mana', 'healshield'], // 海洋龙魂
  3085: ['spellcast', 'attackspeed'], // 灵魂乐流
  1087: ['onhit', 'attackspeed', 'range'], // 台风
  3264: ['resist'], // 秘术卫士
  2016: ['onhit', 'crit'], // 注魔
  1136: ['cc'], // 扇巴掌
  1319: ['burn', 'tankhp', 'economy', 'itemhaste'], // 升级：献祭
  3051: ['mana', 'selfshield'], // 蓝色屏障
  1315: ['selfshield', 'attackspeed'], // 快中求稳
  3063: ['tankhp', 'ad'], // 溺水之赠礼
  2088: ['snowball', 'mobility'], // 下雪天
  3052: ['range', 'onhit'], // 远射天资
  1404: ['economy'], // 属性！
  2076: ['resist'], // 保持坚定
  1051: ['onhit', 'attackspeed'], // 点亮他们！
  1026: ['speed'], // 唯快不破
  1204: ['tankhp', 'ap'], // 叠角龙
  2131: ['selfshield'], // 别停止引导
  1037: ['healshield'], // 急救用具
  1076: ['healshield'], // 天音爆
  1057: ['selfshield', 'resist'], // 山脉龙魂
  1314: ['selfshield'], // 强力护盾
  3025: ['healshield', 'speed'], // 音之屏障
}

/**
 * Equipment tips tied to specific quest / upgrade augments!
 */
export interface AugmentItemTip {
  title: string
  itemNames: string[]
  note: string
}

export const AUGMENT_ITEM_TIPS: Record<number, AugmentItemTip> = {
  1361: {
    title: '艾卡西亚的陷落 · 任务装',
    itemNames: ['日炎圣盾', '璀璨回响'],
    note: '两件全出立即合成强化版【虚空献祭】',
  },
  1156: {
    title: '沃格勒特的巫师帽 · 任务装',
    itemNames: ['灭世者的死亡之帽', '中娅沙漏'],
    note: '同时持有帽子+金身直接合成超级巫师帽',
  },
  1152: {
    title: '钢化你心 · 核心任务装',
    itemNames: ['心之钢'],
    note: '第一件必出心之钢，叠满 400 层直接层数×3',
  },
  1336: {
    title: '升级：无尽之刃 · 绑定装',
    itemNames: ['无尽之刃'],
    note: '优先合出无尽之刃吃满强化暴击伤害',
  },
  1320: {
    title: '升级：收集者 · 绑定装',
    itemNames: ['收集者'],
    note: '首件直奔收集者，提早吃高斩杀线和额外金币',
  },
  1318: {
    title: '升级：中娅 · 绑定装',
    itemNames: ['中娅沙漏'],
    note: '尽早补出中娅沙漏享短 CD 与生存强化',
  },
  2157: {
    title: '升级：死亡之舞 · 绑定装',
    itemNames: ['死亡之舞'],
    note: '核心战士必补死亡之舞，参与击杀回复巨额血量',
  },
  3150: {
    title: '升级：风暴狂涌 · 绑定装',
    itemNames: ['风暴狂涌'],
    note: '优先出风暴狂涌拉满爆发引爆伤害',
  },
  1319: {
    title: '升级：献祭 · 绑定装',
    itemNames: ['日炎圣盾', '璀璨回响'],
    note: '尽早出日炎或璀璨回响开始持续灼烧打钱',
  },
  2140: {
    title: '升级：贪欲九头蛇 · 绑定装',
    itemNames: ['贪欲九头蛇'],
    note: '优先做出贪欲九头蛇触发升级强化',
  },
  2143: {
    title: '升级：焚天 · 绑定装',
    itemNames: ['焚天'],
    note: '优先做出焚天强化首击暴击与回血',
  },
}

// Build fast bidirectional lookup maps once at module init
const PAIR_MAP = new Map<number, Map<number, string>>()
for (const [a, b, reason] of RAW_PAIR_SYNERGIES) {
  if (!PAIR_MAP.has(a)) PAIR_MAP.set(a, new Map())
  if (!PAIR_MAP.has(b)) PAIR_MAP.set(b, new Map())
  PAIR_MAP.get(a)!.set(b, reason)
  PAIR_MAP.get(b)!.set(a, reason)
}

const CONFLICT_MAP = new Map<number, Map<number, string>>()
for (const [a, b, reason] of RAW_CONFLICT_PAIRS) {
  if (!CONFLICT_MAP.has(a)) CONFLICT_MAP.set(a, new Map())
  if (!CONFLICT_MAP.has(b)) CONFLICT_MAP.set(b, new Map())
  CONFLICT_MAP.get(a)!.set(b, reason)
  CONFLICT_MAP.get(b)!.set(a, reason)
}

/**
 * Detect genuine mechanical conflicts between two augments.
 */
export function getAugmentConflict(aId: number, bId: number): string | null {
  if (aId === bId) return null
  const direct = CONFLICT_MAP.get(aId)?.get(bId)
  if (direct) return direct

  const tagsA = AUGMENT_TAGS[aId] || []
  const tagsB = AUGMENT_TAGS[bId] || []

  // 回归基本功 (1004) disables Ultimate -> conflicts with all ult augments
  if ((aId === 1004 && tagsB.includes('ult')) || (bId === 1004 && tagsA.includes('ult'))) {
    return '「回归基本功」会禁用大招，与大招强化海克斯完全冲突'
  }

  // Size shrink vs Size grow (歌利亚巨人 1041 / 坦克引擎 1353 / 生机迸发 1401)
  const growIds = new Set([1041, 1353, 1401])
  if ((tagsA.includes('shrink') && growIds.has(bId)) || (tagsB.includes('shrink') && growIds.has(aId))) {
    return '体型变大与缩小增伤路线互相抵消，慎选'
  }

  return null
}

export interface SynergyRecommendation {
  augment: AugmentInfo
  stat: HeroAugmentStat
  kind: 'core' | 'theme'
  matchedSources: Array<{ id: number; name: string; kind: 'core' | 'theme'; reason: string }>
  primaryReason: string
  score: number
}

export interface SynergyEvaluation {
  recommendations: SynergyRecommendation[]
  synergyByAugId: Map<number, SynergyRecommendation>
  conflictByAugId: Map<number, { sourceName: string; reason: string }>
}

/**
 * Given the player's already-picked augments (1..3) on the current champion,
 * compute follow-up synergy recommendations strictly from THIS champion's
 * REAL China-server augment pool!
 */
export function computeFollowUpSynergies(
  pickedIds: number[],
  statByAugId: Map<number, HeroAugmentStat>,
  augmentsDict: Record<string, AugmentInfo>,
  rarityFilter: Rarity | 'all' = 'all'
): SynergyEvaluation {
  const recommendations: SynergyRecommendation[] = []
  const synergyByAugId = new Map<number, SynergyRecommendation>()
  const conflictByAugId = new Map<number, { sourceName: string; reason: string }>()

  const pickedSet = new Set(pickedIds.filter(id => statByAugId.has(id)))
  if (pickedSet.size === 0) {
    return { recommendations, synergyByAugId, conflictByAugId }
  }


  // Evaluate EVERY augment that actually exists in this champion's real China-server pool!
  for (const [candId, stat] of statByAugId.entries()) {
    if (pickedSet.has(candId)) continue

    // 1. Check conflicts against any picked augment first
    let conflictFound: { sourceName: string; reason: string } | null = null
    for (const pid of pickedSet) {
      const cReason = getAugmentConflict(pid, candId)
      if (cReason) {
        conflictFound = {
          sourceName: augmentsDict[String(pid)]?.name || String(pid),
          reason: cReason,
        }
        break
      }
    }
    if (conflictFound) {
      conflictByAugId.set(candId, conflictFound)
      continue
    }

    // 2. Check direct killer pairs + shared mechanical archetype tags
    const matchedSources: Array<{ id: number; name: string; kind: 'core' | 'theme'; reason: string }> = []
    const candTags = AUGMENT_TAGS[candId] || []

    for (const pid of pickedSet) {
      const pName = augmentsDict[String(pid)]?.name || String(pid)
      const directReason = PAIR_MAP.get(pid)?.get(candId)
      if (directReason) {
        matchedSources.push({ id: pid, name: pName, kind: 'core', reason: directReason })
        continue
      }

      const pTags = AUGMENT_TAGS[pid] || []
      if (pTags.length > 0 && candTags.length > 0) {
        // Prioritize more specific tags over broad 'ap'/'ad' tags
        const shared = pTags.filter((t) => candTags.includes(t))
        const specificShared = shared.filter((t) => t !== 'ap' && t !== 'ad')
        const chosenTag = specificShared[0] || (shared.length >= 2 ? shared[0] : null)
        if (chosenTag) {
          matchedSources.push({
            id: pid,
            name: pName,
            kind: 'theme',
            reason: TAG_META[chosenTag].reason,
          })
        }
      }
    }

    if (matchedSources.length === 0) continue

    const coreMatches = matchedSources.filter((m) => m.kind === 'core')
    const kind: 'core' | 'theme' = coreMatches.length > 0 ? 'core' : 'theme'

    // For secondary 'theme' synergies, avoid surfacing bad/trap cards with negative hero lift
    // unless they synergize with 2+ picked augments!
    if (kind === 'theme' && matchedSources.length === 1 && (stat.lowSample || stat.lift < -0.5)) {
      continue
    }

    // Score formula:
    // - Direct killer combo ('core') gets huge priority (+100 per core match)
    // - Multiple synergies across picked augments get stacked bonus (+35 per extra source)
    // - Hero's REAL Bayesian lift breaks ties and promotes genuinely strong picks on THIS hero!
    // - Low sample gets penalized so unreliable picks never sit at #1
    const coreCount = coreMatches.length
    const themeCount = matchedSources.length - coreCount
    const lowPenalty = stat.lowSample ? -90 : 0
    const popBonus = stat.lowSample ? 0 : Math.log10(Math.max(10, stat.games)) * 5
    const score =
      coreCount * 100 +
      themeCount * 28 +
      (matchedSources.length >= 2 ? 30 : 0) +
      popBonus +
      stat.lift * 3.5 +
      lowPenalty

    const primaryMatch = coreMatches[0] || matchedSources[0]
    const entry: SynergyRecommendation = {
      augment: stat.augment,
      stat,
      kind,
      matchedSources,
      primaryReason: primaryMatch.reason,
      score,
    }

    synergyByAugId.set(candId, entry)
    if (rarityFilter === 'all' || stat.augment.rarity === rarityFilter) {
      recommendations.push(entry)
    }
  }

  recommendations.sort((a, b) => {
    if (a.stat.lowSample !== b.stat.lowSample) return Number(a.stat.lowSample) - Number(b.stat.lowSample)
    if (b.score !== a.score) return b.score - a.score
    return b.stat.lift - a.stat.lift
  })

  return { recommendations, synergyByAugId, conflictByAugId }
}
