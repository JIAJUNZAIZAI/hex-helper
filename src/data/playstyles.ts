import type { Champion, MayhemDataset, PlaystyleGuide, Rarity } from '../types'

/**
 * Clean Chinese display name for champion cards (never shows raw English like "ks" or "jhin").
 */
const PREFERRED_DISPLAY_NAME: Record<string, string> = {
  '21': '女枪',
  '22': '寒冰',
  '145': '卡莎',
  '54': '石头人',
  '110': '韦鲁斯',
  '81': '伊泽瑞尔',
  '236': '卢锡安',
  '29': '老鼠',
  '35': '小丑',
  '75': '狗头',
  '53': '机器人',
  '157': '亚索',
  '11': '剑圣',
  '67': '薇恩',
  '96': '大嘴',
  '202': '烬',
  '63': '火男',
  '99': '拉克丝',
  '55': '卡特',
  '875': '腕豪',
  '31': '大虫子',
  '24': '武器',
  '64': '盲僧',
  '51': '女警',
  '901': '小火龙',
  '15': '轮子妈',
  '104': '男枪',
  '18': '小炮',
  '222': '金克丝',
  '45': '小法',
  '101': '泽拉斯',
  '161': '大眼',
  '115': '炸弹人',
  '134': '辛德拉',
  '61': '发条',
  '103': '阿狸',
  '238': '劫',
  '84': '阿卡丽',
  '7': '妖姬',
  '412': '锤石',
  '111': '泰坦',
  '89': '日女',
  '555': '派克',
  '25': '莫甘娜',
  '16': '奶妈',
  '37': '琴女',
  '117': '璐璐',
  '40': '风女',
  '267': '娜美',
  '350': '猫咪',
  '86': '盖伦',
  '122': '诺手',
  '266': '剑魔',
  '114': '剑姬',
  '39': '刀妹',
  '92': '锐雯',
  '58': '鳄鱼',
  '62': '猴子',
  '777': '永恩',
  '234': '佛耶戈',
  '517': '塞拉斯',
  '126': '杰斯',
  '41': '船长',
  '36': '蒙多',
  '14': '塞恩',
  '106': '狗熊',
  '516': '奥恩',
  '82': '铁男',
  '19': '狼人',
  '74': '大头',
  '17': '提莫',
  '131': '皎月',
  '50': '乌鸦',
  '8': '吸血鬼',
  '30': '死歌',
  '4': '卡牌',
  '91': '男刀',
  '105': '小鱼人',
  '245': '艾克',
  '121': '螳螂',
  '107': '狮子狗',
  '141': '凯隐',
  '76': '豹女',
  '119': '德莱文',
  '360': '莎弥拉',
  '498': '霞',
  '221': '泽丽',
}

export function getChampionDisplayName(champ: Champion): string {
  if (PREFERRED_DISPLAY_NAME[champ.id]) return PREFERRED_DISPLAY_NAME[champ.id]
  const zhAlias = champ.aliases.find((a) => /^[\u4e00-\u9fff]{2,4}$/.test(a))
  return zhAlias || champ.title || champ.name
}

/**
 * Patch 16.23 ARAM Mayhem curated multi-playstyle guides.
 * Calibrated directly against Patch 16.23 real match data & Kiwi augments.
 */
export const CURATED_PLAYSTYLES: Record<string, PlaystyleGuide[]> = {
  // 22: 寒冰射手 艾希
  '22': [
    {
      id: 'ashe-wfh-r',
      label: '居家办公无限 R（版本主流）',
      badge: 'AP',
      whenToPick:
        'Patch 16.23 最火答案！刷到「大法师（61.4%胜率）/ 终极刷新 / 纯粹主义者 - 术师 / 无限循环往复」直接躲后排/泉水几秒一发全图冰箭',
      skillOrder: '主W副E，有R点R，极致堆CD与法强',
      augments: {
        prismatic: ['大法师', '终极刷新', '无限循环往复', '珠光护手'],
        gold: ['面包和奶酪', '老练狙神', '循环往复', '珠光手镯'],
        silver: ['纯粹主义者 - 术师', '终极循环往复', '巫师式思考', '巫妖大脑'],
      },
      items: ['残疫', '耳语头环', '大天使之杖', '明朗之靴', '影焰', '灭世者的死亡之帽'],
      tip: '核心是「大法师」返CD 或「纯粹主义者 - 术师」把攻速转成巨额技能急速；成型后根本不用上前平A，安全距离卡CD狂丢R把对面控到死！',
      isCurated: true,
    },
    {
      id: 'ashe-ad',
      label: '攻速暴击走A流',
      badge: '特效',
      whenToPick: '没刷到大法师/极速海克斯，反而来了「双刀流 / 踢踏舞 / 最万用的瞄准镜 / 命运之武器」时转传统ADC',
      skillOrder: '主Q副W',
      augments: {
        prismatic: ['双刀流', '踢踏舞', '最万用的瞄准镜', '战争交响乐', '巨人杀手'],
        gold: ['命运之武器', '更万用的瞄准镜', '关键暴击', '灵魂虹吸'],
        silver: ['台风', '万用瞄准镜', '灵巧', '狂热者'],
      },
      items: ['海妖杀手', '卢安娜的飓风', '狂战士胫甲', '无尽之刃', '多米尼克领主的致意', '破败王者之刃'],
      tip: '别强行玩无海克斯支撑的帝国指令W流（寒冰W有模式CD削弱），没拿到大法师/大招急速就老实走攻速走A。',
      isCurated: true,
    },
  ],

  // 21: 赏金猎人 厄运小姐 (女枪)
  '21': [
    {
      id: 'mf-ap',
      label: 'AP 折磨消耗流',
      badge: 'AP',
      whenToPick:
        '刷到「无限循环往复（61万场高胜）/ 炼狱导管 / 魔法飞弹 / 科学狂人」，对面脆皮多或己方缺AP时闭眼走',
      skillOrder: '主E副Q，有R点R',
      augments: {
        prismatic: ['无限循环往复', '炼狱导管', '珠光护手', '大法师'],
        gold: ['魔法飞弹', '老练狙神', '珠光手镯', '循环往复', '溢流'],
        silver: ['巫妖大脑', '物理转魔法', '巫师式思考', '侵蚀'],
      },
      items: ['黯炎火炬', '兰德里的折磨', '法师之靴', '残疫', '影焰', '灭世者的死亡之帽'],
      tip: '别贴脸平A！卡最远距离往人群和兵线铺E触发无限循环往复/面具灼烧，残疫成型后R也是高额法术AOE。',
      isCurated: true,
    },
    {
      id: 'mf-ad',
      label: '亮剑近战 / AD 暴击大招流',
      badge: 'AD',
      whenToPick:
        'Patch 16.23 刷到「亮出你的剑（54.1%高胜）」或「珠光护手 / 珠光手镯 / 升级：收集者」时，AD爆发极恐怖',
      skillOrder: '主Q副W，有R点R',
      augments: {
        prismatic: ['亮出你的剑', '珠光护手', '终极刷新', '男爵之手', '玻璃大炮'],
        gold: ['珠光手镯', '关键暴击', '升级：无尽之刃', '穿针引线', '暴击律动'],
        silver: ['家园卫士', '升级：收集者', '大力', '快中求稳'],
      },
      items: ['收集者', '无尽之刃', '死亡之舞', '无穷饥渴', '多米尼克领主的致意', '公理圆弧'],
      tip: '拿到「亮出你的剑」配「死亡之舞 + 无穷饥渴」直接化身半肉战神，大招扫满伤害夸张；注意等对面打断控交完再开R。',
      isCurated: true,
    },
  ],

  // 145: 虚空之女 卡莎
  '145': [
    {
      id: 'kaisa-ap',
      label: '小蜜蜂 / AP 超远狙击流',
      badge: 'AP',
      whenToPick:
        'Patch 16.23 版本答案！刷到「小蜜蜂！！！（60.2%胜率，60万场！）」或「回归基本功 / 珠光护手 / 沃格勒特的巫师帽」必走',
      skillOrder: '主W副Q，先出100AP进化W',
      augments: {
        prismatic: ['回归基本功', '沃格勒特的巫师帽', '珠光护手', '大法师'],
        gold: ['小蜜蜂！！！', '老练狙神', '魔法飞弹', '面包和果酱', '循环往复'],
        silver: ['物理转魔法', '巫师式思考', '侵蚀', '由心及物'],
      },
      items: ['卢登的回声', '魔宗', '法师之靴', '黄昏与黎明', '影焰', '灭世者的死亡之帽'],
      tip: '「小蜜蜂！！！」+进化W超远命中直接触发爆炸减速+攻击特效，一发W打脆皮大半管血；拿到「回归基本功」舍弃R但W伤害爆炸！',
      isCurated: true,
    },
    {
      id: 'kaisa-onhit',
      label: '虚幻武器 / 攻速特效流',
      badge: '特效',
      whenToPick:
        '刷到「虚幻武器（105万场热门）/ 双刀流 / 踢踏舞 / 命运之武器」，或对面坦克多需要快速打五层被动',
      skillOrder: '主Q副E，三进化拉满',
      augments: {
        prismatic: ['双刀流', '踢踏舞', '战争交响乐', '最万用的瞄准镜', '物法皆修'],
        gold: ['虚幻武器', '命运之武器', '灵魂虹吸', '小蜜蜂！！！'],
        silver: ['台风', '灵巧', '万用瞄准镜', '狂热者'],
      },
      items: ['海妖杀手', '鬼索的狂暴之刃', '狂战士胫甲', '纳什之牙', '界弓', '无穷饥渴'],
      tip: '「虚幻武器」让Q和W都能触发攻击特效，配合羊刀+纳什一套秒叠五层电浆斩杀。',
      isCurated: true,
    },
  ],

  // 81: 探险家 伊泽瑞尔 (EZ)
  '81': [
    {
      id: 'ez-bee',
      label: '弹跳蜜蜂 / 亮剑战士流（版本答案）',
      badge: 'AD',
      whenToPick:
        'Patch 16.23 最猛套路！刷到「弹跳蜜蜂（62.6%胜率）/ 亮出你的剑（59.2%，63万场！）/ 鼓声暴起 低音轰鸣」直接起飞',
      skillOrder: '主Q副E',
      augments: {
        prismatic: ['弹跳蜜蜂', '亮出你的剑', '回归基本功', '秘术冲拳'],
        gold: ['鼓声暴起 低音轰鸣', '虚幻武器', '面包和黄油', '老练狙神'],
        silver: ['大力', '由心及物', '万用瞄准镜', '侵蚀'],
      },
      items: ['魔宗', '三相之力', '暴食胫甲', '死亡之舞', '狂妄', '赛瑞尔达的怨恨'],
      tip: 'Q触发「弹跳蜜蜂」和「鼓声暴起」伤害离谱；拿到「亮出你的剑」变近战但Q距离不变！白嫖超高攻击力+生命值+吸血，配死亡之舞无敌。',
      isCurated: true,
    },
    {
      id: 'ez-ap',
      label: 'AP 核弹 W+E 秒脆皮流',
      badge: 'AP',
      whenToPick: '刷到「珠光护手 / 珠光手镯 / 大法师 / 物理转魔法」，且己方缺法伤时玩得巨爽',
      skillOrder: '主W副E，有R点R',
      augments: {
        prismatic: ['珠光护手', '大法师', '终极刷新', '炼狱导管'],
        gold: ['珠光手镯', '老练狙神', '神射法师', '溢流'],
        silver: ['物理转魔法', '巫师式思考', '双生火焰'],
      },
      items: ['巫妖之祸', '卢登的回声', '法师之靴', '影焰', '残疫', '灭世者的死亡之帽'],
      tip: 'W挂中后E过去自动引爆瞬间大半管血，但清兵偏慢，确认队友有清线再选。',
      isCurated: true,
    },
  ],

  // 51: 皮城女警 凯特琳
  '51': [
    {
      id: 'cait-sword',
      label: '亮剑近战暴击战士（65.4% 胜率毒瘤）',
      badge: '黑科技',
      whenToPick:
        'Patch 16.23 断档 T0！刷到「亮出你的剑（85.9万场，65.4%胜率！）」无脑拿，手长换巨额面板+吸血直接碾压',
      skillOrder: '主Q副W',
      augments: {
        prismatic: ['亮出你的剑', '珠光护手', '男爵之手', '踢踏舞'],
        gold: ['关键暴击', '升级：无尽之刃', '暴击律动', '灵魂虹吸'],
        silver: ['升级：收集者', '快中求稳', '大力', '灵巧'],
      },
      items: ['死亡之舞', '收集者', '无尽之刃', '狂妄', '无穷饥渴', '多米尼克领主的致意'],
      tip: '女警基础射程全联盟最长，选「亮出你的剑」舍弃射程换到的攻击力/血量/吸血加成是全游戏最高一档！配死亡之舞+无穷饥渴贴脸爆头秒杀一切。',
      isCurated: true,
    },
    {
      id: 'cait-crit',
      label: '超远爆头 / 穿甲一狙流',
      badge: '暴击',
      whenToPick: '没刷到亮剑时走常规超远爆头或法爆大招流，优先「最万用的瞄准镜 / 珠光护手 / 珠光手镯」',
      skillOrder: '主Q副W',
      augments: {
        prismatic: ['最万用的瞄准镜', '珠光护手', '终极刷新', '巨人杀手'],
        gold: ['珠光手镯', '升级：无尽之刃', '老练狙神', '更万用的瞄准镜'],
        silver: ['升级：收集者', '万用瞄准镜', '大力', '快中求稳'],
      },
      items: ['收集者', '无尽之刃', '狂战士胫甲', '疾射火炮', '多米尼克领主的致意', '公理圆弧'],
      tip: '塔前横排摆满W夹子封路；拿到珠光护手/手镯后大招锁头暴击能直接秒半血脆皮。',
      isCurated: true,
    },
  ],

  // 236: 圣枪游侠 卢锡安
  '236': [
    {
      id: 'lucian-crit-r',
      label: '法爆大招一梭子流（版本答案）',
      badge: '暴击',
      whenToPick:
        'Patch 16.23 百万场验证！刷到「珠光护手（58.5%）/ 珠光手镯（58.0%，135万场）/ 易损（58.3%）/ 亮出你的剑」直接清屏',
      skillOrder: '主Q副E',
      augments: {
        prismatic: ['珠光护手', '亮出你的剑', '秘术冲拳', '男爵之手', '双刀流'],
        gold: ['易损', '珠光手镯', '关键暴击', '升级：无尽之刃', '暴击律动'],
        silver: ['升级：收集者', '快中求稳', '大力', '灵巧'],
      },
      items: ['幽梦之灵', '无穷饥渴', '海克斯注力刚壁', '电震涡流剑', '收集者', '无尽之刃'],
      tip: '「珠光手镯/珠光护手」和「易损」都能让大招圣枪洗礼每一发子弹暴击！出海克斯注力刚壁+穿甲暴击，一个R直接融化满血前排。',
      isCurated: true,
    },
    {
      id: 'lucian-ap',
      label: 'AP 无限W消耗流',
      badge: 'AP',
      whenToPick: '对面控制多不好贴脸平A，且刷到「大法师 / 无限循环往复 / 魔法飞弹 / 老练狙神」',
      skillOrder: '主W副E，有R点R',
      augments: {
        prismatic: ['大法师', '无限循环往复', '珠光护手', '炼狱导管'],
        gold: ['魔法飞弹', '老练狙神', '面包和果酱', '循环往复'],
        silver: ['物理转魔法', '巫师式思考', '巫妖大脑'],
      },
      items: ['卢登的回声', '残疫', '法师之靴', '影焰', '兰德里的折磨', '灭世者的死亡之帽'],
      tip: 'W手长范围大且带加速，AP加成下的R同样伤害爆炸。',
      isCurated: true,
    },
  ],

  // 54: 熔岩巨兽 墨菲特 (石头人)
  '54': [
    {
      id: 'malph-tank',
      label: '装甲冲击 / 虚空献祭纯肉流（版本答案）',
      badge: '坦克',
      whenToPick:
        'Patch 16.23 胜率碾压纯AP！刷到「装甲冲击（57.8%，36万场）/ 艾卡西亚的陷落（56.5%）/ 升级：献祭 / 史莱姆时间」必走纯肉',
      skillOrder: '主E副W，堆护甲拉满伤害',
      augments: {
        prismatic: ['艾卡西亚的陷落', '歌利亚巨人', '泰坦的坚决', '巨像的勇气'],
        gold: ['装甲冲击', '高压锅', '坦克引擎', '钢化你心', '屹立不倒'],
        silver: ['升级：献祭', '史莱姆时间', '蓝色屏障', '保持坚定'],
      },
      items: ['亡者的板甲', '冰脉护手', '虚空献祭', '冰霜之心', '骑士之誓', '无终恨意'],
      tip: '「艾卡西亚的陷落」任务合成「虚空献祭」+「装甲冲击」放完技能拍一下巨痛，又肉伤害又高，千万别无脑出脆皮AP送头！',
      isCurated: true,
    },
    {
      id: 'malph-ap',
      label: 'AP 核弹秒脆皮流',
      badge: 'AP',
      whenToPick: '对面4个以上无位移脆皮，且刷到「终极刷新 / 终极刷新 / 珠光护手 / 珠光手镯」',
      skillOrder: '主Q副E，有R点R',
      augments: {
        prismatic: ['终极刷新', '珠光护手', '终极唤醒'],
        gold: ['珠光手镯', '老练狙神', '循环往复', '溢流'],
        silver: ['升级：中娅', '终极循环往复', '巫师式思考', '俯冲轰炸'],
      },
      items: ['残疫', '风暴狂涌', '法师之靴', '影焰', '中娅沙漏', '灭世者的死亡之帽'],
      tip: '有大招才打架，紧盯对面双C交完闪现的空档；撞完没秒掉记得秒按金身等队友。',
      isCurated: true,
    },
  ],

  // 110: 惩戒之箭 韦鲁斯
  '110': [
    {
      id: 'varus-sword',
      label: '亮剑战神 / 小蜜蜂消耗流（版本答案）',
      badge: '黑科技',
      whenToPick:
        'Patch 16.23 实测最猛！刷到「亮出你的剑（59.6%胜率，28.8万场）」走半肉战士，或刷到「小蜜蜂！！！（54.2%，39万场）」走技能触发流',
      skillOrder: '主Q副W',
      augments: {
        prismatic: ['亮出你的剑', '珠光护手', '双刀流', '巨人杀手'],
        gold: ['小蜜蜂！！！', '老练狙神', '珠光手镯', '穿针引线'],
        silver: ['升级：收集者', '大力', '物理转魔法', '侵蚀'],
      },
      items: ['死亡之舞', '无穷饥渴', '电震涡流剑', '暴食胫甲', '魔宗', '赛瑞尔达的怨恨'],
      tip: '「亮出你的剑」只砍平A射程，不砍Q和R的距离！拿完之后面板攻击力超高，一发穿甲Q直接打掉半管血，贴脸也不怕刺客切。',
      isCurated: true,
    },
    {
      id: 'varus-ap',
      label: 'AP 枯萎秒肉核弹流',
      badge: 'AP',
      whenToPick: '对面有大虫子/蒙多/塞恩等万血心之钢怪物，且刷到「物理转魔法 / 珠光护手 / 小蜜蜂！！！」',
      skillOrder: '主W副Q，打满3层引爆',
      augments: {
        prismatic: ['珠光护手', '双刀流', '大法师', '巨人杀手'],
        gold: ['小蜜蜂！！！', '神射法师', '虚幻武器', '命运之武器'],
        silver: ['物理转魔法', '巫师式思考', '升级：中娅', '灵巧'],
      },
      items: ['纳什之牙', '影焰', '法师之靴', '灭世者的死亡之帽', '虚空之杖', '中娅沙漏'],
      tip: '平A叠3层枯萎或直接R定住自动叠层，开W+Q直接按最大生命值百分比蒸发万血大肉！',
      isCurated: true,
    },
  ],

  // 157: 疾风剑豪 亚索
  '157': [
    {
      id: 'yasuo-crit',
      label: '弹跳蜜蜂暴击战士（T1 版本答案）',
      badge: '暴击',
      whenToPick:
        'Patch 16.23 58.4% 胜率 T1！刷到「弹跳蜜蜂（71.8% 胜率！）/ 鼓声暴起 低音轰鸣（66.1%）/ 秘术冲拳（64.9%）」直接乱杀',
      skillOrder: '主Q副E',
      augments: {
        prismatic: ['弹跳蜜蜂', '秘术冲拳', '男爵之手', '踢踏舞', '利刃华尔兹'],
        gold: ['鼓声暴起 低音轰鸣', '灵魂虹吸', '升级：无尽之刃', '关键暴击'],
        silver: ['灵巧', '快中求稳', '大力', '会心防御'],
      },
      items: ['毁坏仪式', '暴食胫甲', '育恩塔尔荒野箭', '死亡之舞', '振奋盔甲', '金铲铲'],
      tip: 'Q和E频繁触发「弹跳蜜蜂」和「鼓声暴起」；核心出「毁坏仪式 + 暴食胫甲 + 死亡之舞 + 振奋」，护盾吸血拉满根本打不死！',
      isCurated: true,
    },
  ],

  // 11: 无极剑圣 易
  '11': [
    {
      id: 'yi-hydra',
      label: '终极九头蛇 / 秘术冲拳无限Q（T1）',
      badge: '战士',
      whenToPick:
        'Patch 16.23 54.7% 胜率 T1！刷到「终极九头蛇（65.1% 胜率！）/ 小丑学院（60.8%）/ 秘术冲拳（60.1%，95万场）」直接起飞',
      skillOrder: '主Q副E',
      augments: {
        prismatic: ['终极九头蛇', '小丑学院', '秘术冲拳', '双刀流', '利刃华尔兹'],
        gold: ['命运之武器', '虚幻武器', '灵魂虹吸', '鼓声暴起 低音轰鸣'],
        silver: ['台风', '灵巧', '狂热者', '终极不可阻挡'],
      },
      items: ['终极九头蛇', '无穷饥渴', '轻灵之靴', '魔宗', '死亡之舞', '破败王者之刃'],
      tip: '拿到「终极九头蛇」或「秘术冲拳」后A两下刷新Q，配无穷饥渴全能吸血团战七进七出；记得等对面硬控交完再开R收割。',
      isCurated: true,
    },
  ],

  // 55: 不祥之刃 卡特琳娜
  '55': [
    {
      id: 'kata-onhit',
      label: '伤不过三 / 终极九头蛇特效流（版本答案）',
      badge: '特效',
      whenToPick:
        'Patch 16.23 实测最猛！刷到「伤不过三（59.6% 胜率！）/ 小丑学院 / 虚幻武器（58万场）/ 终极九头蛇 / 鼓声暴起」直接转死全场',
      skillOrder: '主Q副E',
      augments: {
        prismatic: ['伤不过三', '小丑学院', '终极九头蛇', '双刀流', '利刃华尔兹'],
        gold: ['虚幻武器', '鼓声暴起 低音轰鸣', '命运之武器', '灵魂虹吸'],
        silver: ['升级：中娅', '台风', '闪闪现现', '会心防御'],
      },
      items: ['终极九头蛇', '无穷饥渴', '死亡之舞', '海克斯科技枪刃', '轻灵之靴', '破败王者之刃'],
      tip: '卡特大招和被动转圈完美高频触发「伤不过三」真伤和「虚幻武器/九头蛇」特效！半肉全能吸血出装比纯脆皮AP强太多。',
      isCurated: true,
    },
    {
      id: 'kata-ap',
      label: 'AP 法爆瞬秒收割流',
      badge: 'AP',
      whenToPick: '对面全是脆皮且刷到「珠光护手 / 珠光手镯 / 沃格勒特的巫师帽」时走纯AP爆发',
      skillOrder: '主Q副E',
      augments: {
        prismatic: ['珠光护手', '利刃华尔兹', '沃格勒特的巫师帽', '终极唤醒'],
        gold: ['珠光手镯', '超凡邪恶', '神射法师', '罪恶快感'],
        silver: ['升级：中娅', '闪闪现现', '巫师式思考'],
      },
      items: ['海克斯科技枪刃', '纳什之牙', '法师之靴', '影焰', '中娅沙漏', '灭世者的死亡之帽'],
      tip: '海斗有海克斯科技枪刃！盯紧对面打断技能（比如机器人沉默、露露变羊）交完再E进场开R。',
      isCurated: true,
    },
  ],

  // 99: 光辉女郎 拉克丝
  '99': [
    {
      id: 'lux-ap',
      label: '小蜜蜂 / 无限大招炮台流',
      badge: 'AP',
      whenToPick: '刷到「小蜜蜂！！！（28万场）/ 沃格勒特的巫师帽 / 无限循环往复 / 珠光护手 / 大法师」',
      skillOrder: '主E副Q',
      augments: {
        prismatic: ['沃格勒特的巫师帽', '无限循环往复', '珠光护手', '大法师', '终极刷新'],
        gold: ['小蜜蜂！！！', '老练狙神', '珠光手镯', '魔法飞弹', '循环往复'],
        silver: ['终极循环往复', '巫师式思考', '升级：中娅', '侵蚀'],
      },
      items: ['卢登的回声', '残疫', '法师之靴', '影焰', '视界专注', '灭世者的死亡之帽'],
      tip: 'E封走位+「小蜜蜂！！！」连环炸减速，接Q+R二十秒一发激光清兵又秒人。',
      isCurated: true,
    },
    {
      id: 'lux-shield',
      label: '全队 W 无限厚盾软辅流（高胜黑科技）',
      badge: '辅助',
      whenToPick: '己方输出够多但怕被AOE秒，或刷到「拯救 / 风语者的祝福 / 全心为你 / 强力护盾」时胜率极高！',
      skillOrder: '主W副E，无限给全队套双倍护盾',
      augments: {
        prismatic: ['风语者的祝福', '无限循环往复', '死亡之环', '大法师'],
        gold: ['拯救', '全心为你', '会心治疗', '活力焕发', '咏叹奏鸣'],
        silver: ['强力护盾', '急救用具', '音之屏障'],
      },
      items: ['月石再生器', '流水法杖', '炽热香炉', '明朗之靴', '救赎', '黎明核心'],
      tip: 'Patch 16.23 大数据里拉克丝出月石+流水+香炉的胜率甚至高于纯输出！一个来回W给五个人套两千血白盾，对面绝望。',
      isCurated: true,
    },
  ],

  // 75: 沙漠死神 内瑟斯 (狗头)
  '75': [
    {
      id: 'nasus-tank',
      label: '装甲冲击 / 弹跳蜜蜂一Q流（版本答案）',
      badge: '战士',
      whenToPick:
        'Patch 16.23 最强套路！刷到「装甲冲击（58.4%）/ 鼓声暴起（56.0%）/ 弹跳蜜蜂（55.4%）/ 邦！（55.2%，28万场）」一Q敲碎一片',
      skillOrder: '主Q副W',
      augments: {
        prismatic: ['弹跳蜜蜂', '无限循环往复', '歌利亚巨人', '秘术冲拳'],
        gold: ['装甲冲击', '鼓声暴起 低音轰鸣', '邦！', '钢化你心', '坦克引擎'],
        silver: ['蓝色屏障', '保持坚定', '音之屏障', '会心防御'],
      },
      items: ['亡者的板甲', '三相之力', '暴食胫甲', '赛瑞尔达的怨恨', '公理圆弧', '振奋盔甲'],
      tip: '「邦！」和「装甲冲击」直接强化狗头Q变成范围AOE核弹！前期一定让队友让炮车（一个+24层），配亡者板甲+轻灵/暴食靴追着敲。',
      isCurated: true,
    },
    {
      id: 'nasus-ap',
      label: 'AP 主E清线折磨流',
      badge: 'AP',
      whenToPick: '己方零清线或对面全控制风筝摸不到人，刷到「无限循环往复 / 炼狱导管 / 魔法飞弹」',
      skillOrder: '主E副W',
      augments: {
        prismatic: ['无限循环往复', '炼狱导管', '大法师'],
        gold: ['魔法飞弹', '循环往复', '面包和奶酪', '溢流'],
        silver: ['巫妖大脑', '侵蚀', '巫师式思考'],
      },
      items: ['黯炎火炬', '兰德里的折磨', '法师之靴', '残疫', '影焰', '虚空之杖'],
      tip: 'E瞬发超大范围稳稳压血线，但后期乏力，拿到优势尽快拆塔结束游戏。',
      isCurated: true,
    },
  ],

  // 24: 武器大师 贾克斯
  '24': [
    {
      id: 'jax-bruiser',
      label: '鼓声暴起 / 秘术冲拳无限E流',
      badge: '战士',
      whenToPick:
        '刷到「鼓声暴起 低音轰鸣（57.8%）/ 将他们放倒倒倒（56.2%）/ 秘术冲拳（55.1%）/ 终极九头蛇」直接化身单挑怪物',
      skillOrder: '主W副E',
      augments: {
        prismatic: ['秘术冲拳', '终极九头蛇', '踢踏舞', '双刀流'],
        gold: ['鼓声暴起 低音轰鸣', '将他们放倒倒倒', '面包和奶酪', '灵魂虹吸'],
        silver: ['逃跑计划', '灵巧', '保持坚定', '大力'],
      },
      items: ['终极九头蛇', '三相之力', '无穷饥渴', '轻灵之靴', '死亡之舞', '振奋盔甲'],
      tip: 'W和Q高频触发「鼓声暴起」与「将他们放倒倒倒」斩杀回血，拿到秘术冲拳后E电风扇无缝衔接！',
      isCurated: true,
    },
  ],

  // 202: 戏命师 烬
  '202': [
    {
      id: 'jhin-crit',
      label: '鼓声暴起 / 暴击移速拉扯流',
      badge: '暴击',
      whenToPick:
        'Patch 16.23 热门！刷到「鼓声暴起 低音轰鸣（55.0%，42万场）/ 小蜜蜂！！！（53.7%）/ 珠光护手 / 踢踏舞」一枪入魂',
      skillOrder: '主Q副W',
      augments: {
        prismatic: ['珠光护手', '踢踏舞', '玻璃大炮', '巨人杀手'],
        gold: ['鼓声暴起 低音轰鸣', '小蜜蜂！！！', '拯救', '升级：无尽之刃', '关键暴击'],
        silver: ['升级：收集者', '大力', '快中求稳', '灵巧'],
      },
      items: ['收集者', '无尽之刃', '死亡之舞', '无穷饥渴', '电震涡流剑', '多米尼克领主的致意'],
      tip: '「鼓声暴起」给的爆发移速+魔法伤害完美契合烬的拉扯节奏；千万别拿「双刀流」降低单发面板！',
      isCurated: true,
    },
  ],

  // 901: 炽炎雏龙 斯莫德 (小火龙)
  '901': [
    {
      id: 'smolder-stack',
      label: '珠光护手 / 叠角龙 225 斩杀流',
      badge: '暴击',
      whenToPick:
        'Patch 16.23 百万场验证！刷到「珠光护手（56.4%，92万场）/ 科学狂人（54.7%）/ 叠角龙（54.6%，39万场！）」极速叠满225层',
      skillOrder: '主Q副W',
      augments: {
        prismatic: ['珠光护手', '科学狂人', '男爵之手', '秘术冲拳', '炼狱导管'],
        gold: ['珠光手镯', '面包和黄油', '老练狙神', '魔法飞弹'],
        silver: ['叠角龙', '升级：收集者', '由心及物', '巫妖大脑'],
      },
      items: ['夺萃之镰', '毁坏仪式', '无穷饥渴', '死亡之舞', '朔极之矛', '多米尼克领主的致意'],
      tip: '白银阶见到「叠角龙」无脑秒拿，叠层速度暴涨直接提前进入225真伤斩杀期；「珠光护手 + 毁坏仪式」让Q暴击伤害夸张到离谱！',
      isCurated: true,
    },
  ],

  // 875: 腕豪 瑟提
  '875': [
    {
      id: 'sett-tank',
      label: '钢化你心 / 歌利亚核弹 W 流',
      badge: '坦克',
      whenToPick:
        '刷到「钢化你心（57.9%，34万场）/ 歌利亚巨人（57.6%，74万场）/ 科学狂人 / 史莱姆时间」一拳4000真伤',
      skillOrder: '主W副Q',
      augments: {
        prismatic: ['歌利亚巨人', '科学狂人', '男爵之手', '巨像的勇气'],
        gold: ['钢化你心', '坦克引擎', '尖端发明家', '屹立不倒', '面包和果酱'],
        silver: ['史莱姆时间', '重量级打击手', '蓝色屏障', '强力护盾'],
      },
      items: ['心之钢', '霸王血铠', '虚空献祭', '狂徒铠甲', '斯特拉克的挑战护手', '骑士之誓'],
      tip: '血量就是W真伤！优先「心之钢 + 霸王血铠 + 狂徒」，团战直接抱对面最大只的前排砸进后排接满蓄力W！',
      isCurated: true,
    },
  ],

  // 31: 虚空恐惧 科加斯 (大虫子)
  '31': [
    {
      id: 'chogath-tank',
      label: '虚空献祭 / 史莱姆万血巨兽流',
      badge: '坦克',
      whenToPick:
        '刷到「艾卡西亚的陷落（55.8%，16万场）/ 史莱姆时间（51.1%）/ 钢化你心（24万场）/ 歌利亚巨人」铺满半个屏幕',
      skillOrder: '主E副Q',
      augments: {
        prismatic: ['艾卡西亚的陷落', '全能龙魂', '歌利亚巨人', '泰坦的坚决'],
        gold: ['钢化你心', '坦克引擎', '尖端发明家', '屹立不倒'],
        silver: ['史莱姆时间', '升级：献祭', '蓝色屏障', '保持坚定'],
      },
      items: ['虚空献祭', '心之钢', '无终恨意', '班德尔音管', '振奋盔甲', '狂徒铠甲'],
      tip: '有大招就先吃兵叠6层，拿到「艾卡西亚的陷落」合成虚空献祭+「史莱姆时间」贴脸边烧边回血，对面根本打不动。',
      isCurated: true,
    },
    {
      id: 'chogath-ap',
      label: 'AP 远程 Q 爆发流',
      badge: 'AP',
      whenToPick: '对面全长手风筝阵容摸不到人，刷到「珠光护手 / 大法师 / 面包和黄油 / 魔法飞弹」',
      skillOrder: '主Q副W',
      augments: {
        prismatic: ['珠光护手', '大法师', '无限循环往复'],
        gold: ['面包和黄油', '魔法飞弹', '老练狙神', '珠光手镯'],
        silver: ['巫师式思考', '巫妖大脑', '升级：中娅'],
      },
      items: ['卢登的回声', '影焰', '法师之靴', '中娅沙漏', '灭世者的死亡之帽', '虚空之杖'],
      tip: 'Q吃100% AP加成，草丛阴人Q飞接W沉默一口咬死脆皮。',
      isCurated: true,
    },
  ],

  // 67: 暗夜猎手 薇恩 (VN)
  '67': [
    {
      id: 'vn-onhit',
      label: '双刀特效真伤融化流',
      badge: '特效',
      whenToPick: '刷到「双刀流（56.2%，92万场！）/ 踢踏舞 / 最万用的瞄准镜 / 战争交响乐」，万血坦克三下融化',
      skillOrder: '主W副Q',
      augments: {
        prismatic: ['双刀流', '男爵之手', '踢踏舞', '战争交响乐', '最万用的瞄准镜'],
        gold: ['命运之武器', '灵魂虹吸', '更万用的瞄准镜', '虚幻武器'],
        silver: ['台风', '万用瞄准镜', '灵巧', '狂热者'],
      },
      items: ['破败王者之刃', '鬼索的狂暴之刃', '狂战士胫甲', '无穷饥渴', '死亡之舞', '界弓'],
      tip: '拿到「双刀流」后W三环两下就爆，伤害严重溢出！第3-4件直接补「无穷饥渴 / 死亡之舞 / 贾修」，活着就能1打5。',
      isCurated: true,
    },
  ],

  // 29: 瘟疫之源 图奇 (老鼠)
  '29': [
    {
      id: 'twitch-ad',
      label: '亮剑 / 隐身大招清屏流',
      badge: '暴击',
      whenToPick:
        '刷到「亮出你的剑（55.1%）/ 海牛阿福的勇士（55.0%）/ 命运之武器（54.0%，24万场）/ 双刀流」输出拉满',
      skillOrder: '主E副Q',
      augments: {
        prismatic: ['亮出你的剑', '海牛阿福的勇士', '小丑学院', '双刀流', '最万用的瞄准镜'],
        gold: ['命运之武器', '灵魂虹吸', '升级：无尽之刃'],
        silver: ['台风', '万用瞄准镜', '升级：收集者', '狂热者'],
      },
      items: ['育恩塔尔荒野箭', '卢安娜的飓风', '无尽之刃', '死亡之舞', '无穷饥渴', '公理圆弧'],
      tip: '老鼠开R后的额外射程在拿「亮出你的剑」后依然生效！隐身找好侧翼角度，等控制交完再开R收割。',
      isCurated: true,
    },
    {
      id: 'twitch-ap',
      label: 'AP 毒爆减速折磨流',
      badge: 'AP',
      whenToPick: '刷到「炼狱导管 / 无限循环往复 / 物理转魔法 / 珠光护手」，且己方缺法伤时选',
      skillOrder: '主E副W',
      augments: {
        prismatic: ['炼狱导管', '无限循环往复', '珠光护手', '大法师'],
        gold: ['神射法师', '虚幻武器', '超凡邪恶', '循环往复'],
        silver: ['物理转魔法', '巫师式思考', '升级：中娅', '双生火焰'],
      },
      items: ['纳什之牙', '灭世者的死亡之帽', '法师之靴', '影焰', '中娅沙漏', '女妖面纱'],
      tip: 'W减速随AP飙升到80%+，叠满6层毒按E引爆直接高额真伤+法伤瞬杀脆皮。',
      isCurated: true,
    },
  ],

  // 35: 恶魔小丑 萨科
  '35': [
    {
      id: 'shaco-ap',
      label: '尤里卡 / 无限盒子折磨流（版本答案）',
      badge: 'AP',
      whenToPick:
        '大乱斗最恶心玩法！刷到「尤里卡（57.7%，35万场）/ 扇巴掌（56.5%）/ 无限循环往复（56.0%，31万场）/ 残忍」必玩',
      skillOrder: '主W副E',
      augments: {
        prismatic: ['尤里卡', '无限循环往复', '残忍', '炼狱导管', '小丑学院'],
        gold: ['仆从大师', '面包和果酱', '魔法飞弹', '循环往复'],
        silver: ['扇巴掌', '巫妖大脑', '升级：中娅', '巫师式思考'],
      },
      items: ['黯炎火炬', '帝国指令', '兰德里的折磨', '明朗之靴', '残疫', '中娅沙漏'],
      tip: '「帝国指令」配W盒子恐惧触发队友爆发极强！草丛、兵线两侧和己方C位脚下摆满盒子，对面敢开团直接原地恐惧融化。',
      isCurated: true,
    },
    {
      id: 'shaco-ad',
      label: 'AD 隐身背刺秒杀流',
      badge: '穿甲',
      whenToPick: '对面全脆皮无真视，刷到「利刃华尔兹 / 关键暴击 / 升级：收集者 / 夜狩」',
      skillOrder: '主Q副E',
      augments: {
        prismatic: ['利刃华尔兹', '小丑学院', '玻璃大炮', '珠光护手'],
        gold: ['夜狩', '关键暴击', '升级：无尽之刃', '杀戮时间到了'],
        silver: ['升级：收集者', '大力', '闪闪现现'],
      },
      items: ['亵渎九头蛇', '收集者', '无尽之刃', '狂战士胫甲', '多米尼克领主的致意', '幽梦之灵'],
      tip: 'Q隐身绕后打背刺暴击，等团战打起来再切后排收割。',
      isCurated: true,
    },
  ],

  // 96: 深渊巨口 克格莫 (大嘴)
  '96': [
    {
      id: 'kog-onhit',
      label: '回归基本功 / 特效炮台流',
      badge: '特效',
      whenToPick:
        '刷到「回归基本功（52.9%）/ 命运之武器（51.8%，10万场）/ 双刀流 / 最万用的瞄准镜 / 海牛阿福的勇士」直接站桩融化',
      skillOrder: '主W副Q',
      augments: {
        prismatic: ['回归基本功', '海牛阿福的勇士', '双刀流', '最万用的瞄准镜', '踢踏舞'],
        gold: ['命运之武器', '更万用的瞄准镜', '灵魂虹吸'],
        silver: ['蓝色屏障', '台风', '万用瞄准镜', '狂热者'],
      },
      items: ['破败王者之刃', '鬼索的狂暴之刃', '暴食胫甲', '卢安娜的飓风', '毁坏仪式', '黄昏与黎明'],
      tip: '拿到「回归基本功」舍弃R但W平A伤害和攻速暴涨！后期补肉装/暴食胫甲容错拉满。',
      isCurated: true,
    },
    {
      id: 'kog-ap',
      label: 'AP 无限R轰炸炮台流',
      badge: 'AP',
      whenToPick: '对面刺客太多没法站桩A，刷到「大法师 / 溢流 / 无限循环往复 / 魔法飞弹」',
      skillOrder: '主E副Q，有R点R',
      augments: {
        prismatic: ['大法师', '无限循环往复', '炼狱导管', '珠光护手'],
        gold: ['溢流', '魔法飞弹', '老练狙神', '循环往复'],
        silver: ['巫师式思考', '巫妖大脑', '由心及物'],
      },
      items: ['大天使之杖', '卢登的回声', '法师之靴', '风暴狂涌', '影焰', '灭世者的死亡之帽'],
      tip: '连续开R蓝耗翻倍，先叠大天使或拿到「溢流 / 没法力，没问题」再无限连轰半血脆皮。',
      isCurated: true,
    },
  ],

  // 63: 复仇焰魂 布兰德 (火男)
  '63': [
    {
      id: 'brand-ap',
      label: '炼狱导管无限灼烧流',
      badge: 'AP',
      whenToPick: '见到「炼狱导管（127万场 54.5% 胜率！）」无脑锁！一人烧穿对面全队',
      skillOrder: '主W副E',
      augments: {
        prismatic: ['炼狱导管', '无限循环往复', '珠光护手', '大法师'],
        gold: ['魔法飞弹', '珠光手镯', '循环往复', '超凡邪恶'],
        silver: ['巫妖大脑', '升级：中娅', '巫师式思考', '侵蚀'],
      },
      items: ['黯炎火炬', '兰德里的折磨', '暴食胫甲', '裂隙制造者', '瑞莱的冰晶节杖', '狂徒铠甲'],
      tip: '「炼狱导管」配火男被动直接无限刷技能！海斗出「暴食胫甲 + 裂隙制造者 + 狂徒」半肉法吸站着烧，比纯脆皮更恶心！',
      isCurated: true,
    },
  ],

  // 53: 蒸汽机器人 布里茨
  '53': [
    {
      id: 'blitz-tank',
      label: '班德尔音管 / 虚空献祭开团流',
      badge: '坦克',
      whenToPick: '刷到「艾卡西亚的陷落 / 无限循环往复 / 巨像的勇气 / 面包和黄油」，出辅助光环肉装胜率最高',
      skillOrder: '主Q副E',
      augments: {
        prismatic: ['艾卡西亚的陷落', '无限循环往复', '巨像的勇气', '歌利亚巨人'],
        gold: ['面包和黄油', '坦克引擎', '钢化你心', '屹立不倒'],
        silver: ['保持坚定', '强力护盾', '史莱姆时间', '闪闪现现'],
      },
      items: ['班德尔音管', '骑士之誓', '轻灵之靴', '舒瑞娅的战歌', '钢铁烈阳之匣', '凛冬之临'],
      tip: 'Patch 16.23 机器人出「班德尔音管 + 骑士之誓 + 舒瑞娅」团队移速拉满，开W加速先E击飞再Q抓交闪现的人命中率翻倍！',
      isCurated: true,
    },
    {
      id: 'blitz-ap',
      label: 'AP 一钩秒杀核弹流',
      badge: 'AP',
      whenToPick: '对面全脆皮无前排，刷到「珠光护手 / 终极刷新 / 终极刷新 / 珠光手镯」',
      skillOrder: '主Q副R/E',
      augments: {
        prismatic: ['珠光护手', '终极刷新', '终极唤醒'],
        gold: ['珠光手镯', '老练狙神', '面包和黄油', '循环往复'],
        silver: ['巫师式思考', '升级：中娅', '侵蚀'],
      },
      items: ['卢登的回声', '残疫', '法师之靴', '风暴狂涌', '影焰', '灭世者的死亡之帽'],
      tip: 'Q和R都是100% AP加成，钩中脆皮直接Q+R+E一套秒；没钩子时别顶前面吃消耗。',
      isCurated: true,
    },
  ],

  // 64: 盲僧 李青 (瞎子)
  '64': [
    {
      id: 'leesin-bruiser',
      label: '鼓声暴起 / 终极九头蛇战士流',
      badge: '战士',
      whenToPick: '刷到「鼓声暴起 低音轰鸣（21万场）/ 终极九头蛇 / 男爵之手 / 秘术冲拳」能抗能秒',
      skillOrder: '主Q副W',
      augments: {
        prismatic: ['终极九头蛇', '男爵之手', '秘术冲拳', '利刃华尔兹'],
        gold: ['鼓声暴起 低音轰鸣', '灵魂虹吸', '循环往复', '面包和黄油'],
        silver: ['强力护盾', '大力', '闪闪现现', '保持坚定'],
      },
      items: ['终极九头蛇', '无穷饥渴', '暴食胫甲', '焚天', '死亡之舞', '斯特拉克的挑战护手'],
      tip: '大乱斗盲僧有高额护盾与伤害加成，出全能吸血半肉装既能踢死脆皮又不会飞进去白给。',
      isCurated: true,
    },
    {
      id: 'leesin-lethality',
      label: '穿甲一脚踢碎流',
      badge: '穿甲',
      whenToPick: '对面全脆皮无前排，刷到「玻璃大炮 / 珠光护手 / 升级：收集者 / 夜狩」',
      skillOrder: '主Q副E',
      augments: {
        prismatic: ['利刃华尔兹', '珠光护手', '玻璃大炮', '终极刷新'],
        gold: ['夜狩', '穿针引线', '杀戮时间到了', '珠光手镯'],
        silver: ['升级：收集者', '大力', '闪闪现现'],
      },
      items: ['亵渎九头蛇', '幽梦之灵', '轻灵之靴', '收集者', '赛瑞尔达的怨恨', '公理圆弧'],
      tip: '雪球飞过去R闪把对面肉踢进脆皮堆，或者直接Q+R+Q瞬间秒杀无位移射手。',
      isCurated: true,
    },
  ],
}

/**
 * Automatically build a crisp, Patch 16.23-aware Playstyle Card for ANY champion
 * that doesn't have hand-curated multi-builds yet (so all 173 champions work out of the box).
 */
export function getPlaystylesForChampion(
  champ: Champion,
  dataset: MayhemDataset
): PlaystyleGuide[] {
  const curated = CURATED_PLAYSTYLES[champ.id]
  if (curated && curated.length > 0) {
    return curated
  }

  const primaryRole = champ.roles[0] || 'Fighter'
  const isAP = champ.info.magic >= champ.info.attack || champ.buildTags.includes('AP')
  const isTank = primaryRole === 'Tank' || champ.buildTags.includes('坦克')
  const isSupport = primaryRole === 'Support' && !isTank
  const isMarksman = primaryRole === 'Marksman'
  const isAssassin = primaryRole === 'Assassin'

  // Prioritize real Patch 16.23 Hexdata top augments & items when available
  const hexPris = champ.topAugments
    .filter((a) => a.rarity === 'prismatic' && a.games >= 150)
    .map((a) => a.name)
  const hexGold = champ.topAugments
    .filter((a) => a.rarity === 'gold' && a.games >= 150)
    .map((a) => a.name)
  const hexSilv = champ.topAugments
    .filter((a) => a.rarity === 'silver' && a.games >= 150)
    .map((a) => a.name)

  const hexItems = champ.topItems
    .filter((it) => it.games >= 300)
    .map((it) => it.name)
    .slice(0, 6)

  const mergeUnique = (primary: string[], fallback: string[], limit = 4) => {
    const out: string[] = []
    for (const n of [...primary, ...fallback]) {
      if (n && !out.includes(n)) out.push(n)
      if (out.length >= limit) break
    }
    return out
  }

  const hasLiveStats = hexPris.length + hexGold.length + hexSilv.length > 0

  if (isMarksman) {
    return [
      {
        id: `${champ.id}-auto-adc`,
        label: isAP ? '双修/技能射手流' : 'Patch 16.23 暴击特效流',
        badge: isAP ? 'AP' : '暴击',
        whenToPick: hasLiveStats
          ? `结合 Patch ${dataset.meta.patch} 高胜率数据推荐，刷到「亮出你的剑 / 双刀流 / 珠光手镯」时可灵活变阵`
          : '优先找亮剑、双刀流、射程、攻速特效或技能暴击海克斯',
        augments: {
          prismatic: mergeUnique(hexPris, ['亮出你的剑', '双刀流', '踢踏舞', '最万用的瞄准镜', '珠光护手']),
          gold: mergeUnique(hexGold, ['珠光手镯', '鼓声暴起 低音轰鸣', '命运之武器', '小蜜蜂！！！']),
          silver: mergeUnique(hexSilv, ['台风', '万用瞄准镜', '升级：收集者', '灵巧']),
        },
        items:
          hexItems.length >= 4
            ? hexItems
            : ['海妖杀手', '无尽之刃', '暴食胫甲', '无穷饥渴', '死亡之舞', '多米尼克领主的致意'],
        tip: '海斗 Patch 16.23 中「无穷饥渴 / 死亡之舞 / 暴食胫甲」容错率极高，伤害够了早点补保命装！',
      },
    ]
  }

  if (isTank) {
    return [
      {
        id: `${champ.id}-auto-tank`,
        label: 'Patch 16.23 虚空献祭叠肉流',
        badge: '坦克',
        whenToPick: '优先找「艾卡西亚的陷落（合虚空献祭）/ 装甲冲击 / 钢化你心 / 歌利亚巨人 / 史莱姆时间」',
        augments: {
          prismatic: mergeUnique(hexPris, ['艾卡西亚的陷落', '歌利亚巨人', '泰坦的坚决', '巨像的勇气']),
          gold: mergeUnique(hexGold, ['装甲冲击', '钢化你心', '坦克引擎', '尖端发明家']),
          silver: mergeUnique(hexSilv, ['史莱姆时间', '升级：献祭', '蓝色屏障', '保持坚定']),
        },
        items:
          hexItems.length >= 4
            ? hexItems
            : ['心之钢', '虚空献祭', '无终恨意', '班德尔音管', '振奋盔甲', '荆棘之甲'],
        tip: '「艾卡西亚的陷落 + 史莱姆时间 + 无终恨意」是当前版本坦克最强三板斧，边贴脸灼烧边无限回血。',
      },
    ]
  }

  if (isSupport && isAP) {
    return [
      {
        id: `${champ.id}-auto-sup`,
        label: 'Patch 16.23 软辅奶盾拉满流',
        badge: '辅助',
        whenToPick: '优先拿护盾治疗增幅与技能急速海克斯，把己方核心养到死不掉',
        augments: {
          prismatic: mergeUnique(hexPris, ['风语者的祝福', '无限循环往复', '大法师', '死亡之环']),
          gold: mergeUnique(hexGold, ['拯救', '全心为你', '会心治疗', '活力焕发']),
          silver: mergeUnique(hexSilv, ['强力护盾', '急救用具', '音之屏障']),
        },
        items:
          hexItems.length >= 4
            ? hexItems
            : ['月石再生器', '明朗之靴', '炽热香炉', '流水法杖', '救赎', '黎明核心'],
        tip: '大乱斗纯治疗有削弱，「风语者的祝福（加双抗）+ 强力护盾 + 流水/香炉」收益远高于纯叠治疗量。',
      },
    ]
  }

  if (isAP) {
    return [
      {
        id: `${champ.id}-auto-mage`,
        label: 'Patch 16.23 AP 法爆/折磨流',
        badge: 'AP',
        whenToPick: '优先找「大法师 / 无限循环往复 / 珠光护手 / 小蜜蜂！！！ / 炼狱导管」',
        augments: {
          prismatic: mergeUnique(hexPris, ['大法师', '无限循环往复', '珠光护手', '炼狱导管']),
          gold: mergeUnique(hexGold, ['小蜜蜂！！！', '珠光手镯', '魔法飞弹', '老练狙神']),
          silver: mergeUnique(hexSilv, ['巫妖大脑', '巫师式思考', '升级：中娅', '侵蚀']),
        },
        items:
          hexItems.length >= 4
            ? hexItems
            : ['黯炎火炬', '兰德里的折磨', '法师之靴', '残疫', '影焰', '灭世者的死亡之帽'],
        tip: '对面坦克多优先「黯炎火炬 + 兰德里的折磨」灼烧流；脆皮多直接「卢登/残疫 + 影焰」秒杀。',
      },
    ]
  }

  if (isAssassin) {
    return [
      {
        id: `${champ.id}-auto-assassin`,
        label: 'Patch 16.23 高爆发收割流',
        badge: '穿甲',
        whenToPick: '优先拿「终极九头蛇 / 伤不过三 / 小丑学院 / 利刃华尔兹 / 珠光护手」',
        augments: {
          prismatic: mergeUnique(hexPris, ['终极九头蛇', '小丑学院', '利刃华尔兹', '珠光护手']),
          gold: mergeUnique(hexGold, ['鼓声暴起 低音轰鸣', '夜狩', '珠光手镯', '穿针引线']),
          silver: mergeUnique(hexSilv, ['升级：收集者', '大力', '闪闪现现', '侵蚀']),
        },
        items:
          hexItems.length >= 4
            ? hexItems
            : ['终极九头蛇', '无穷饥渴', '轻灵之靴', '幽梦之灵', '死亡之舞', '收集者'],
        tip: '海斗刺客出「无穷饥渴 + 死亡之舞」收割容错极高，千万别第一个吃满硬控进场。',
      },
    ]
  }

  return [
    {
      id: `${champ.id}-auto-fighter`,
      label: 'Patch 16.23 战神吸血收割流',
      badge: '战士',
      whenToPick: '优先拿「弹跳蜜蜂 / 终极九头蛇 / 鼓声暴起 低音轰鸣 / 秘术冲拳 / 装甲冲击」',
      augments: {
        prismatic: mergeUnique(hexPris, ['弹跳蜜蜂', '终极九头蛇', '秘术冲拳', '歌利亚巨人']),
        gold: mergeUnique(hexGold, ['鼓声暴起 低音轰鸣', '装甲冲击', '将他们放倒倒倒', '灵魂虹吸']),
        silver: mergeUnique(hexSilv, ['史莱姆时间', '大力', '保持坚定', '会心防御']),
      },
      items:
        hexItems.length >= 4
          ? hexItems
          : ['终极九头蛇', '无穷饥渴', '暴食胫甲', '死亡之舞', '焚天', '振奋盔甲'],
      tip: '海斗战士最怕被集火秒杀，拿到核心海克斯后早出「死亡之舞 + 暴食胫甲 + 振奋」团战七进七出。',
    },
  ]
}

export function hasCuratedMultiBuild(champId: string): boolean {
  const list = CURATED_PLAYSTYLES[champId]
  return Boolean(list && list.length >= 2)
}

export function evaluateAugmentFit(
  augName: string,
  augRarity: Rarity,
  champ: Champion,
  playstyles: PlaystyleGuide[]
): { level: 'must' | 'good' | 'neutral'; label: string; matchedStyles: string[] } {
  const matchedStyles: string[] = []
  for (const ps of playstyles) {
    const all = [...ps.augments.prismatic, ...ps.augments.gold, ...ps.augments.silver]
    if (all.includes(augName)) {
      matchedStyles.push(ps.label)
    }
  }

  const hexHit = champ.topAugments.find((a) => a.name === augName && a.games >= 100)

  if (hexHit && hexHit.hexScore >= 80) {
    return {
      level: 'must',
      label: `实测 T0（胜率 ${hexHit.winRate}%）`,
      matchedStyles,
    }
  }
  if (matchedStyles.length > 0) {
    return {
      level: 'must',
      label: `契合：${matchedStyles[0]}`,
      matchedStyles,
    }
  }
  if (hexHit) {
    return {
      level: 'good',
      label: `高分推荐（胜率 ${hexHit.winRate}%）`,
      matchedStyles,
    }
  }
  return {
    level: 'neutral',
    label: augRarity === 'prismatic' ? '棱彩通用备选' : '视阵容备选',
    matchedStyles: [],
  }
}
