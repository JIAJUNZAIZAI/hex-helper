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

/**
 * Augment/quest-only items that CANNOT be directly bought in the shop without the specific augment.
 * Excluded from standard build slots so friends never get confused looking for them in the shop.
 */
const AUGMENT_ONLY_ITEMS = new Set([
  '终极九头蛇',
  '虚空献祭',
  '金铲铲',
  '沃格勒特的巫师帽',
])

export function getChampionDisplayName(champ: Champion): string {
  if (PREFERRED_DISPLAY_NAME[champ.id]) return PREFERRED_DISPLAY_NAME[champ.id]
  const zhAlias = champ.aliases.find((a) => /^[\u4e00-\u9fff]{2,4}$/.test(a))
  return zhAlias || champ.title || champ.name
}

/**
 * Patch 16.23 ARAM Mayhem curated guides.
 * Rule: EVERY hero has a 100% shop-buyable 'standard' (稳健常规) build that works with ANY augments,
 * plus optional 'combo' (套路变阵) tabs triggered when hitting specific augments or team comps.
 */
export const CURATED_PLAYSTYLES: Record<string, PlaystyleGuide[]> = {
  // 236: 圣枪游侠 卢锡安
  '236': [
    {
      id: 'lucian-standard',
      label: '常规暴击走A流',
      kind: 'standard',
      badge: '暴击',
      whenToPick: '没刷到特定套路海克斯时闭眼选！不吃海克斯绑定，全商店标准装备稳健高输出',
      skillOrder: '主Q副E',
      augments: {
        prismatic: ['珠光护手', '秘术冲拳', '双刀流', '踢踏舞'],
        gold: ['关键暴击', '升级：无尽之刃', '暴击律动', '灵魂虹吸'],
        silver: ['升级：收集者', '快中求稳', '大力', '灵巧'],
      },
      items: ['夺萃之镰', '狂战士胫甲', '无尽之刃', '多米尼克领主的致意', '疾射火炮', '饮血剑'],
      tip: '吸蓝刀起手解决缺蓝+减CD，配无尽火炮稳定A技能穿插；拿到秘术冲拳后被动双枪直接刷新E无限滑步。',
      isCurated: true,
    },
    {
      id: 'lucian-combo-r',
      label: '法爆大招一梭子流',
      kind: 'combo',
      badge: '黑科技',
      whenToPick: '刷到「珠光护手 / 珠光手镯 / 易损 / 亮出你的剑」时立刻切这套，一梭子R直接清屏！',
      skillOrder: '主Q副E，有R点R',
      augments: {
        prismatic: ['珠光护手', '亮出你的剑', '男爵之手'],
        gold: ['易损', '珠光手镯', '升级：无尽之刃', '关键暴击'],
        silver: ['升级：收集者', '快中求稳', '大力'],
      },
      items: ['幽梦之灵', '收集者', '无尽之刃', '海克斯注力刚壁', '明朗之靴', '多米尼克领主的致意'],
      tip: '珠光护手/珠光手镯/易损能让大招每一发子弹暴击！出海克斯注力刚壁+高穿甲暴击，一个满R融化满血前排。',
      isCurated: true,
    },
    {
      id: 'lucian-ap',
      label: 'AP 无限W消耗流',
      kind: 'combo',
      badge: 'AP',
      whenToPick: '对面控制太多根本没法靠近A，且刷到「大法师 / 无限循环往复 / 魔法飞弹」时转AP',
      skillOrder: '主W副E，有R点R',
      augments: {
        prismatic: ['大法师', '无限循环往复', '珠光护手', '炼狱导管'],
        gold: ['魔法飞弹', '老练狙神', '面包和果酱', '循环往复'],
        silver: ['物理转魔法', '巫师式思考', '巫妖大脑'],
      },
      items: ['卢登的回声', '法师之靴', '残疫', '影焰', '兰德里的折磨', '灭世者的死亡之帽'],
      tip: 'W手长范围大且带加速，AP加成下的R同样伤害爆炸；但没减CD海克斯别硬玩AP。',
      isCurated: true,
    },
  ],

  // 55: 不祥之刃 卡特琳娜
  '55': [
    {
      id: 'kata-standard',
      label: '常规 AP 爆发收割流',
      kind: 'standard',
      badge: 'AP',
      whenToPick: '没刷到特定特效海克斯时的稳健正统出装！商店标准AP装，团战进场稳定收割脆皮',
      skillOrder: '主Q副E',
      augments: {
        prismatic: ['珠光护手', '利刃华尔兹', '小丑学院', '终极唤醒'],
        gold: ['珠光手镯', '超凡邪恶', '神射法师', '灵魂虹吸'],
        silver: ['升级：中娅', '闪闪现现', '巫师式思考', '巫妖大脑'],
      },
      items: ['纳什之牙', '法师之靴', '影焰', '中娅沙漏', '灭世者的死亡之帽', '虚空之杖'],
      tip: '盯紧对面关键打断控制（沉默/击飞/变羊）交完再E进场开R；先出纳什+影焰伤害就足够收割残血。',
      isCurated: true,
    },
    {
      id: 'kata-onhit',
      label: '伤不过三 / 特效半肉流',
      kind: 'combo',
      badge: '特效',
      whenToPick: '刷到「伤不过三（59.6%）/ 虚幻武器 / 终极九头蛇 / 双刀流 / 鼓声暴起」时切半肉特效！',
      skillOrder: '主Q副E',
      augments: {
        prismatic: ['伤不过三', '终极九头蛇', '小丑学院', '双刀流'],
        gold: ['虚幻武器', '鼓声暴起 低音轰鸣', '命运之武器', '灵魂虹吸'],
        silver: ['台风', '升级：中娅', '会心防御', '闪闪现现'],
      },
      items: ['破败王者之刃', '水银之靴', '海妖杀手', '海克斯科技枪刃', '死亡之舞', '智慧末刃'],
      tip: '大招和捡匕首全段触发特效！若刷到「终极九头蛇」海克斯会直接送任务装，半肉全能吸血团战打不死还能转死全场。',
      isCurated: true,
    },
  ],

  // 22: 寒冰射手 艾希
  '22': [
    {
      id: 'ashe-standard',
      label: '常规攻速暴击走A流',
      kind: 'standard',
      badge: '暴击',
      whenToPick: '没刷到大法师/极速海克斯时的稳健正统出装！不依赖特殊海克斯，老实走A稳定输出',
      skillOrder: '主Q副W',
      augments: {
        prismatic: ['双刀流', '踢踏舞', '最万用的瞄准镜', '战争交响乐', '巨人杀手'],
        gold: ['命运之武器', '更万用的瞄准镜', '关键暴击', '灵魂虹吸'],
        silver: ['台风', '万用瞄准镜', '灵巧', '狂热者'],
      },
      items: ['海妖杀手', '狂战士胫甲', '卢安娜的飓风', '无尽之刃', '多米尼克领主的致意', '破败王者之刃'],
      tip: '没拿到大法师或极速海克斯时千万别硬玩帝国指令W（W有模式CD削弱），走常规攻速暴击配飓风稳得多。',
      isCurated: true,
    },
    {
      id: 'ashe-wfh-r',
      label: '居家办公无限 R（大法师流）',
      kind: 'combo',
      badge: 'AP',
      whenToPick: 'Patch 16.23 最火黑科技！刷到「大法师（61.4%）/ 纯粹主义者 - 术师 / 无限循环往复」立刻切这套！',
      skillOrder: '主W副E，有R点R，极致堆CD与法强',
      augments: {
        prismatic: ['大法师', '无限循环往复', '终极刷新', '珠光护手'],
        gold: ['面包和奶酪', '老练狙神', '循环往复', '珠光手镯'],
        silver: ['纯粹主义者 - 术师', '终极循环往复', '巫师式思考', '巫妖大脑'],
      },
      items: ['残疫', '明朗之靴', '大天使之杖', '耳语头环', '影焰', '灭世者的死亡之帽'],
      tip: '核心靠「大法师」返CD 或「纯粹主义者 - 术师」把攻速转技能急速；成型后站后排/泉水几秒一发全图冰箭把对面控到死！',
      isCurated: true,
    },
  ],

  // 21: 赏金猎人 厄运小姐 (女枪)
  '21': [
    {
      id: 'mf-standard',
      label: '常规 AD 穿甲暴击流',
      kind: 'standard',
      badge: 'AD',
      whenToPick: '最稳不出错！不管刷到什么海克斯都能玩，己方缺物理输出或没刷到AP折磨海克斯时闭眼选',
      skillOrder: '主Q副W，有R点R',
      augments: {
        prismatic: ['珠光护手', '终极刷新', '巨人杀手', '玻璃大炮'],
        gold: ['珠光手镯', '关键暴击', '升级：无尽之刃', '穿针引线', '暴击律动'],
        silver: ['升级：收集者', '快中求稳', '大力', '家园卫士'],
      },
      items: ['收集者', '狂战士胫甲', '无尽之刃', '多米尼克领主的致意', '饮血剑', '公理圆弧'],
      tip: '团战先等对面交完关键打断控再找角度扫R；拿到珠光护手/无尽后一个满大直接清屏。',
      isCurated: true,
    },
    {
      id: 'mf-ap',
      label: 'AP 折磨消耗流',
      kind: 'combo',
      badge: 'AP',
      whenToPick: '刷到「无限循环往复 / 炼狱导管 / 魔法飞弹 / 大法师」，或对面全脆皮、己方缺AP时走这套',
      skillOrder: '主E副Q，有R点R',
      augments: {
        prismatic: ['无限循环往复', '炼狱导管', '珠光护手', '大法师'],
        gold: ['魔法飞弹', '老练狙神', '珠光手镯', '循环往复', '溢流'],
        silver: ['巫妖大脑', '物理转魔法', '巫师式思考', '侵蚀'],
      },
      items: ['黯炎火炬', '法师之靴', '兰德里的折磨', '残疫', '影焰', '灭世者的死亡之帽'],
      tip: '别贴脸平A！卡最远距离往人群和兵线铺E触发灼烧，残疫成型后R也是高额法术AOE。',
      isCurated: true,
    },
    {
      id: 'mf-sword',
      label: '亮剑近战半肉流',
      kind: 'combo',
      badge: '黑科技',
      whenToPick: '首轮刷到「亮出你的剑（54.1%高胜）」专属变阵！拿高额血量+攻击力+吸血直接当战士打',
      skillOrder: '主Q副W',
      augments: {
        prismatic: ['亮出你的剑', '男爵之手', '珠光护手'],
        gold: ['灵魂虹吸', '升级：无尽之刃', '关键暴击'],
        silver: ['升级：收集者', '家园卫士', '会心防御'],
      },
      items: ['收集者', '暴食胫甲', '无尽之刃', '死亡之舞', '无穷饥渴', '多米尼克领主的致意'],
      tip: '拿到「亮出你的剑」配「死亡之舞 + 暴食胫甲 + 无穷饥渴」硬得像战士，大招伤害同样吃满高额面板攻击力。',
      isCurated: true,
    },
  ],

  // 51: 皮城女警 凯特琳
  '51': [
    {
      id: 'cait-standard',
      label: '常规暴击爆头流',
      kind: 'standard',
      badge: '暴击',
      whenToPick: '没刷到亮剑时的稳健正统出装！超远射程点塔+夹子封路，稳定后期大核',
      skillOrder: '主Q副W',
      augments: {
        prismatic: ['最万用的瞄准镜', '珠光护手', '踢踏舞', '巨人杀手'],
        gold: ['升级：无尽之刃', '关键暴击', '更万用的瞄准镜', '珠光手镯', '暴击律动'],
        silver: ['升级：收集者', '万用瞄准镜', '快中求稳', '大力'],
      },
      items: ['收集者', '狂战士胫甲', '无尽之刃', '疾射火炮', '多米尼克领主的致意', '饮血剑'],
      tip: '推塔或守塔时把W夹子横排铺在塔前封走位，踩夹子爆头+火炮一枪直接让脆皮半血蒸发。',
      isCurated: true,
    },
    {
      id: 'cait-sword',
      label: '亮剑近战暴击战士',
      kind: 'combo',
      badge: '黑科技',
      whenToPick: 'Patch 16.23 65.4% 胜率断档毒瘤！只要刷到「亮出你的剑」无脑秒拿并切这套出装！',
      skillOrder: '主Q副W',
      augments: {
        prismatic: ['亮出你的剑', '珠光护手', '男爵之手', '踢踏舞'],
        gold: ['关键暴击', '升级：无尽之刃', '暴击律动', '灵魂虹吸'],
        silver: ['升级：收集者', '快中求稳', '大力', '灵巧'],
      },
      items: ['收集者', '暴食胫甲', '无尽之刃', '死亡之舞', '狂妄', '多米尼克领主的致意'],
      tip: '女警基础射程全联盟最长，选「亮出你的剑」换到的面板攻击力/血量/吸血加成最高！出死亡之舞贴脸一枪秒杀一切。',
      isCurated: true,
    },
  ],

  // 145: 虚空之女 卡莎
  '145': [
    {
      id: 'kaisa-standard',
      label: '常规攻速特效流',
      kind: 'standard',
      badge: '特效',
      whenToPick: '任何海克斯都能打的稳健出装！三进化拉满，打肉打脆皮都快，不吃特定海克斯',
      skillOrder: '主Q副E',
      augments: {
        prismatic: ['双刀流', '踢踏舞', '战争交响乐', '最万用的瞄准镜', '物法皆修'],
        gold: ['虚幻武器', '命运之武器', '灵魂虹吸', '小蜜蜂！！！'],
        silver: ['台风', '灵巧', '万用瞄准镜', '狂热者'],
      },
      items: ['海妖杀手', '狂战士胫甲', '鬼索的狂暴之刃', '纳什之牙', '界弓', '中娅沙漏'],
      tip: '海妖+羊刀+纳什快速三进化，团战靠被动五层百分比斩杀融化前排；拿到「虚幻武器」更是质变！',
      isCurated: true,
    },
    {
      id: 'kaisa-ap',
      label: '小蜜蜂 / AP 超远狙击流',
      kind: 'combo',
      badge: 'AP',
      whenToPick: '刷到「小蜜蜂！！！（60.2%胜率）/ 回归基本功 / 珠光护手 / 沃格勒特的巫师帽」必切AP！',
      skillOrder: '主W副Q，先出100AP进化W',
      augments: {
        prismatic: ['回归基本功', '沃格勒特的巫师帽', '珠光护手', '大法师'],
        gold: ['小蜜蜂！！！', '老练狙神', '魔法飞弹', '面包和果酱', '循环往复'],
        silver: ['物理转魔法', '巫师式思考', '侵蚀', '由心及物'],
      },
      items: ['卢登的回声', '魔宗', '法师之靴', '视界专注', '影焰', '灭世者的死亡之帽'],
      tip: '进化W配「小蜜蜂！！！」超远命中触发爆炸减速+特效，一发W打脆皮大半管血；切忌手痒R进人堆白给。',
      isCurated: true,
    },
  ],

  // 81: 探险家 伊泽瑞尔 (EZ)
  '81': [
    {
      id: 'ez-standard',
      label: '常规三相魔宗流',
      kind: 'standard',
      badge: 'AD',
      whenToPick: '最稳常规出装！不依赖特殊海克斯，高容错灵活拉扯，怎么打都不出错',
      skillOrder: '主Q副E',
      augments: {
        prismatic: ['弹跳蜜蜂', '秘术冲拳', '回归基本功', '珠光护手'],
        gold: ['鼓声暴起 低音轰鸣', '虚幻武器', '面包和黄油', '老练狙神'],
        silver: ['大力', '由心及物', '万用瞄准镜', '侵蚀'],
      },
      items: ['魔宗', '三相之力', '明朗之靴', '赛瑞尔达的怨恨', '朔极之矛', '饮血剑'],
      tip: '魔宗+三相+赛瑞尔达永远是EZ最稳三件套；记得穿插平A叠被动攻速，别只站在后排丢Q。',
      isCurated: true,
    },
    {
      id: 'ez-sword',
      label: '亮剑半肉战士流',
      kind: 'combo',
      badge: '黑科技',
      whenToPick: '刷到「亮出你的剑（59.2%，63万场！）」立刻切这套！近战面板但Q距离不变，巨离谱',
      skillOrder: '主Q副E',
      augments: {
        prismatic: ['亮出你的剑', '弹跳蜜蜂', '回归基本功'],
        gold: ['鼓声暴起 低音轰鸣', '虚幻武器', '灵魂虹吸'],
        silver: ['大力', '会心防御', '快中求稳'],
      },
      items: ['魔宗', '三相之力', '暴食胫甲', '死亡之舞', '狂妄', '赛瑞尔达的怨恨'],
      tip: '「亮出你的剑」只砍平A射程不砍Q射程！白嫖超高攻击力+血量+吸血，配死亡之舞+暴食胫甲贴脸站撸都不虚刺客。',
      isCurated: true,
    },
    {
      id: 'ez-ap',
      label: 'AP W+E 核弹爆发流',
      kind: 'combo',
      badge: 'AP',
      whenToPick: '己方缺法伤且刷到「珠光护手 / 珠光手镯 / 大法师 / 物理转魔法」时玩得巨爽',
      skillOrder: '主W副E，有R点R',
      augments: {
        prismatic: ['珠光护手', '大法师', '终极刷新', '炼狱导管'],
        gold: ['珠光手镯', '老练狙神', '神射法师', '溢流'],
        silver: ['物理转魔法', '巫师式思考', '双生火焰'],
      },
      items: ['巫妖之祸', '卢登的回声', '法师之靴', '影焰', '残疫', '灭世者的死亡之帽'],
      tip: 'W挂中后E过去自动引爆直接秒大半管血，但清兵慢，确认队友有清线再选。',
      isCurated: true,
    },
  ],

  // 110: 惩戒之箭 韦鲁斯
  '110': [
    {
      id: 'varus-poke',
      label: '常规穿甲 Poke 流',
      kind: 'standard',
      badge: '穿甲',
      whenToPick: '大乱斗最稳最省心！不吃特定海克斯，对面脆皮多、手短时两屏外一箭半管血',
      skillOrder: '主Q副E',
      augments: {
        prismatic: ['亮出你的剑', '珠光护手', '巨人杀手', '玻璃大炮'],
        gold: ['小蜜蜂！！！', '老练狙神', '面包和黄油', '穿针引线'],
        silver: ['升级：收集者', '大力', '由心及物', '侵蚀'],
      },
      items: ['魔宗', '幽梦之灵', '明朗之靴', '赛瑞尔达的怨恨', '夜之锋刃', '公理圆弧'],
      tip: 'W主动开启后蓄满Q斩杀残血极恐怖；如果刷到「亮出你的剑」直接拿！不砍Q射程但白嫖超高攻击力，补件死亡之舞无敌。',
      isCurated: true,
    },
    {
      id: 'varus-onhit',
      label: '常规攻速特效走A流',
      kind: 'standard',
      badge: '特效',
      whenToPick: '对面坦克多、需要持续打前排，或刷到「双刀流 / 踢踏舞 / 最万用的瞄准镜」时选',
      skillOrder: '主E/W副Q',
      augments: {
        prismatic: ['双刀流', '踢踏舞', '战争交响乐', '最万用的瞄准镜'],
        gold: ['命运之武器', '更万用的瞄准镜', '灵魂虹吸', '虚幻武器'],
        silver: ['台风', '万用瞄准镜', '灵巧', '狂热者'],
      },
      items: ['破败王者之刃', '狂战士胫甲', '鬼索的狂暴之刃', '界弓', '智慧末刃', '卢安娜的飓风'],
      tip: '靠被动击杀加攻速配破败+羊刀，团战收掉第一个残血后直接化身机关枪。',
      isCurated: true,
    },
    {
      id: 'varus-ap',
      label: 'AP 枯萎秒肉核弹流',
      kind: 'combo',
      badge: 'AP',
      whenToPick: '对面有大虫子/蒙多/塞恩等万血心之钢怪物，或刷到「物理转魔法 / 珠光护手」时选',
      skillOrder: '主W副Q，打满3层引爆',
      augments: {
        prismatic: ['珠光护手', '双刀流', '大法师', '巨人杀手'],
        gold: ['小蜜蜂！！！', '神射法师', '虚幻武器', '命运之武器'],
        silver: ['物理转魔法', '巫师式思考', '升级：中娅', '灵巧'],
      },
      items: ['纳什之牙', '法师之靴', '影焰', '灭世者的死亡之帽', '虚空之杖', '中娅沙漏'],
      tip: '平A叠3层枯萎或直接R定住自动叠层，开W+Q直接按最大生命值百分比蒸发万血大肉！',
      isCurated: true,
    },
  ],

  // 54: 熔岩巨兽 墨菲特 (石头人)
  '54': [
    {
      id: 'malph-tank',
      label: '常规纯肉护甲开团流',
      kind: 'standard',
      badge: '坦克',
      whenToPick: '最稳最高胜率！不吃特定海克斯，又肉拍人又痛；刷到「装甲冲击 / 艾卡西亚的陷落」直接起飞',
      skillOrder: '主E副W，堆护甲拉满伤害',
      augments: {
        prismatic: ['艾卡西亚的陷落', '歌利亚巨人', '泰坦的坚决', '巨像的勇气'],
        gold: ['装甲冲击', '高压锅', '坦克引擎', '钢化你心', '屹立不倒'],
        silver: ['升级：献祭', '史莱姆时间', '蓝色屏障', '保持坚定'],
      },
      items: ['心之钢', '铁板靴', '日炎圣盾', '亡者的板甲', '冰脉护手', '冰霜之心'],
      tip: 'W和E都吃高额护甲加成，纯肉不仅打不死拍脆皮一样痛；如果刷到「艾卡西亚的陷落」就补日炎+璀璨回响合虚空献祭！',
      isCurated: true,
    },
    {
      id: 'malph-ap',
      label: 'AP 核弹秒脆皮流',
      kind: 'combo',
      badge: 'AP',
      whenToPick: '对面4个以上无位移脆皮，且刷到「终极刷新 / 珠光护手 / 珠光手镯」时选',
      skillOrder: '主Q副E，有R点R',
      augments: {
        prismatic: ['终极刷新', '珠光护手', '终极唤醒', '巨人杀手'],
        gold: ['珠光手镯', '老练狙神', '循环往复', '溢流'],
        silver: ['升级：中娅', '终极循环往复', '巫师式思考', '俯冲轰炸'],
      },
      items: ['残疫', '法师之靴', '风暴狂涌', '影焰', '中娅沙漏', '灭世者的死亡之帽'],
      tip: '有大招才打架，紧盯对面双C交完闪现的空档；撞完没秒掉记得秒按金身等队友。',
      isCurated: true,
    },
  ],

  // 157: 疾风剑豪 亚索
  '157': [
    {
      id: 'yasuo-standard',
      label: '常规暴击半肉战士流',
      kind: 'standard',
      badge: '暴击',
      whenToPick: 'Patch 16.23 58.4% 胜率 T1！两件暴击装满暴后转半肉，容错率极高，任何海克斯都能C',
      skillOrder: '主Q副E',
      augments: {
        prismatic: ['弹跳蜜蜂', '秘术冲拳', '男爵之手', '踢踏舞', '利刃华尔兹'],
        gold: ['鼓声暴起 低音轰鸣', '灵魂虹吸', '升级：无尽之刃', '关键暴击'],
        silver: ['灵巧', '快中求稳', '大力', '会心防御'],
      },
      items: ['育恩塔尔荒野箭', '暴食胫甲', '无尽之刃', '死亡之舞', '振奋盔甲', '毁坏仪式'],
      tip: '大乱斗亚索千万别出纯脆皮6暴击装进去蒸发！满暴后早出「暴食胫甲 + 死亡之舞 + 振奋」，刷到弹跳蜜蜂/秘术冲拳直接乱杀。',
      isCurated: true,
    },
  ],

  // 11: 无极剑圣 易
  '11': [
    {
      id: 'yi-standard',
      label: '常规特效半肉收割流',
      kind: 'standard',
      badge: '特效',
      whenToPick: 'Patch 16.23 54.7% 胜率 T1！破败+羊刀两件成型后补半肉，不挑海克斯都能稳定收割',
      skillOrder: '主Q副E',
      augments: {
        prismatic: ['终极九头蛇', '小丑学院', '秘术冲拳', '双刀流', '利刃华尔兹'],
        gold: ['命运之武器', '虚幻武器', '灵魂虹吸', '鼓声暴起 低音轰鸣'],
        silver: ['台风', '灵巧', '狂热者', '终极不可阻挡'],
      },
      items: ['破败王者之刃', '狂战士胫甲', '鬼索的狂暴之刃', '智慧末刃', '死亡之舞', '斯特拉克的挑战护手'],
      tip: '破败+羊刀伤害就够收割了，后面补死亡之舞/血手防暴毙；刷到「终极九头蛇」或「秘术冲拳」直接化身无限Q怪物！',
      isCurated: true,
    },
  ],

  // 99: 光辉女郎 拉克丝
  '99': [
    {
      id: 'lux-standard',
      label: '常规 AP 炮台爆发流',
      kind: 'standard',
      badge: 'AP',
      whenToPick: '最稳常规出装！超远清兵+一套秒脆皮，不挑海克斯，刷到小蜜蜂/大帽更强',
      skillOrder: '主E副Q',
      augments: {
        prismatic: ['沃格勒特的巫师帽', '无限循环往复', '珠光护手', '大法师', '终极刷新'],
        gold: ['小蜜蜂！！！', '老练狙神', '珠光手镯', '魔法飞弹', '循环往复'],
        silver: ['终极循环往复', '巫师式思考', '升级：中娅', '侵蚀'],
      },
      items: ['卢登的回声', '法师之靴', '残疫', '影焰', '视界专注', '灭世者的死亡之帽'],
      tip: '先用E封走位逼出闪现或走位盲区，再接Q+R二十秒一发激光稳稳收头。',
      isCurated: true,
    },
    {
      id: 'lux-shield',
      label: '全队 W 无限厚盾软辅流',
      kind: 'combo',
      badge: '辅助',
      whenToPick: '己方输出够多但怕被AOE秒，或刷到「拯救 / 风语者的祝福 / 全心为你 / 强力护盾」时切这套！',
      skillOrder: '主W副E，无限给全队套双倍护盾',
      augments: {
        prismatic: ['风语者的祝福', '无限循环往复', '死亡之环', '大法师'],
        gold: ['拯救', '全心为你', '会心治疗', '活力焕发', '咏叹奏鸣'],
        silver: ['强力护盾', '急救用具', '音之屏障'],
      },
      items: ['月石再生器', '明朗之靴', '流水法杖', '炽热香炉', '救赎', '黎明核心'],
      tip: '大数据里拉克丝出月石+流水+香炉的胜率极高！一个来回W给五个人套两千血白盾，对面根本打不动。',
      isCurated: true,
    },
  ],

  // 75: 沙漠死神 内瑟斯 (狗头)
  '75': [
    {
      id: 'nasus-standard',
      label: '常规半肉叠Q大魔王',
      kind: 'standard',
      badge: '坦克',
      whenToPick: '最稳常规出装！大乱斗Q双倍层数，三相+纯肉追着敲；刷到装甲冲击/邦！直接一Q清屏',
      skillOrder: '主Q副W',
      augments: {
        prismatic: ['弹跳蜜蜂', '无限循环往复', '歌利亚巨人', '秘术冲拳'],
        gold: ['装甲冲击', '鼓声暴起 低音轰鸣', '邦！', '钢化你心', '坦克引擎'],
        silver: ['蓝色屏障', '保持坚定', '音之屏障', '会心防御'],
      },
      items: ['三相之力', '水银之靴', '亡者的板甲', '振奋盔甲', '无终恨意', '冰霜之心'],
      tip: '前期一定让队友让炮车（一个+24层！），出亡者板甲+振奋解决手短问题，10分钟400层开大一Q半血。',
      isCurated: true,
    },
    {
      id: 'nasus-ap',
      label: 'AP 主E清线折磨流',
      kind: 'combo',
      badge: 'AP',
      whenToPick: '己方零清线或对面全控制风筝摸不到人，刷到「无限循环往复 / 炼狱导管 / 魔法飞弹」再转',
      skillOrder: '主E副W',
      augments: {
        prismatic: ['无限循环往复', '炼狱导管', '大法师'],
        gold: ['魔法飞弹', '循环往复', '面包和奶酪', '溢流'],
        silver: ['巫妖大脑', '侵蚀', '巫师式思考'],
      },
      items: ['黯炎火炬', '法师之靴', '兰德里的折磨', '残疫', '影焰', '虚空之杖'],
      tip: 'E瞬发超大范围稳稳压血线，但后期乏力，拿到优势尽快拆塔结束游戏。',
      isCurated: true,
    },
  ],

  // 24: 武器大师 贾克斯
  '24': [
    {
      id: 'jax-standard',
      label: '常规三相吸血战士流',
      kind: 'standard',
      badge: '战士',
      whenToPick: '最稳常规出装！三相+焚天+死亡之舞能抗能打；刷到鼓声暴起/秘术冲拳/终极九头蛇直接无敌',
      skillOrder: '主W副E',
      augments: {
        prismatic: ['秘术冲拳', '终极九头蛇', '踢踏舞', '双刀流'],
        gold: ['鼓声暴起 低音轰鸣', '将他们放倒倒倒', '面包和奶酪', '灵魂虹吸'],
        silver: ['逃跑计划', '灵巧', '保持坚定', '大力'],
      },
      items: ['三相之力', '水银之靴', '焚天', '朔极之矛', '死亡之舞', '振奋盔甲'],
      tip: '大乱斗武器别出纯脆皮攻速装，三相+焚天+死亡之舞进场开E+R双抗极高，拿到秘术冲拳直接无限电风扇！',
      isCurated: true,
    },
  ],

  // 202: 戏命师 烬
  '202': [
    {
      id: 'jhin-standard',
      label: '常规暴击移速拉扯流',
      kind: 'standard',
      badge: '暴击',
      whenToPick: '最稳不出错！收集者+无尽+火炮第四发一枪入魂，刷到鼓声暴起/小蜜蜂/踢踏舞更爽',
      skillOrder: '主Q副W',
      augments: {
        prismatic: ['珠光护手', '踢踏舞', '玻璃大炮', '巨人杀手'],
        gold: ['鼓声暴起 低音轰鸣', '小蜜蜂！！！', '拯救', '升级：无尽之刃', '关键暴击'],
        silver: ['升级：收集者', '大力', '快中求稳', '灵巧'],
      },
      items: ['收集者', '轻灵之靴', '无尽之刃', '疾射火炮', '多米尼克领主的致意', '饮血剑'],
      tip: '火炮+第四发暴击点脆皮巨爽；千万别拿「双刀流」降低单发面板伤害！',
      isCurated: true,
    },
  ],

  // 901: 炽炎雏龙 斯莫德 (小火龙)
  '901': [
    {
      id: 'smolder-standard',
      label: '常规急速叠层 225 流',
      kind: 'standard',
      badge: '暴击',
      whenToPick: '最稳常规出装！吸蓝刀+青龙刀快速叠满225层真伤斩杀；刷到珠光护手/叠角龙直接起飞',
      skillOrder: '主Q副W',
      augments: {
        prismatic: ['珠光护手', '科学狂人', '男爵之手', '秘术冲拳', '炼狱导管'],
        gold: ['珠光手镯', '面包和黄油', '老练狙神', '魔法飞弹'],
        silver: ['叠角龙', '升级：收集者', '由心及物', '巫妖大脑'],
      },
      items: ['夺萃之镰', '明朗之靴', '朔极之矛', '疾射火炮', '多米尼克领主的致意', '无尽之刃'],
      tip: '白银阶见到「叠角龙」无脑秒拿，叠层速度暴涨提前进225真伤期；前期核心任务就是疯狂用Q补兵和W刮人群。',
      isCurated: true,
    },
  ],

  // 875: 腕豪 瑟提
  '875': [
    {
      id: 'sett-standard',
      label: '常规心之钢核弹 W 流',
      kind: 'standard',
      badge: '坦克',
      whenToPick: '最稳且最爽！纯堆血量拉满W白盾和中心真伤，不挑海克斯；刷到钢化你心/歌利亚一拳4000真伤',
      skillOrder: '主W副Q',
      augments: {
        prismatic: ['歌利亚巨人', '科学狂人', '男爵之手', '巨像的勇气'],
        gold: ['钢化你心', '坦克引擎', '尖端发明家', '屹立不倒', '面包和果酱'],
        silver: ['史莱姆时间', '重量级打击手', '蓝色屏障', '强力护盾'],
      },
      items: ['心之钢', '水银之靴', '霸王血铠', '斯特拉克的挑战护手', '巨型九头蛇', '狂徒铠甲'],
      tip: '血量就是W真伤！核心「心之钢 + 霸王血铠 + 血手」，团战直接抱对面最大只的前排砸进后排接满蓄力W！',
      isCurated: true,
    },
  ],

  // 31: 虚空恐惧 科加斯 (大虫子)
  '31': [
    {
      id: 'chogath-standard',
      label: '常规万血心之钢巨兽流',
      kind: 'standard',
      badge: '坦克',
      whenToPick: '最稳常规出装！大招吃兵叠血+心之钢无终恨意又肉又难死；刷到艾卡西亚/钢化你心无敌',
      skillOrder: '主E副Q',
      augments: {
        prismatic: ['艾卡西亚的陷落', '全能龙魂', '歌利亚巨人', '泰坦的坚决'],
        gold: ['钢化你心', '坦克引擎', '尖端发明家', '屹立不倒'],
        silver: ['史莱姆时间', '升级：献祭', '蓝色屏障', '保持坚定'],
      },
      items: ['心之钢', '水银之靴', '无终恨意', '日炎圣盾', '振奋盔甲', '狂徒铠甲'],
      tip: '有大招就先吃兵叠满6层，后期血量破万一口R咬死半血脆皮；若刷到「艾卡西亚的陷落」就出日炎+璀璨合虚空献祭。',
      isCurated: true,
    },
    {
      id: 'chogath-ap',
      label: 'AP 远程 Q 爆发流',
      kind: 'combo',
      badge: 'AP',
      whenToPick: '对面全长手风筝阵容摸不到人，刷到「珠光护手 / 大法师 / 面包和黄油 / 魔法飞弹」时转',
      skillOrder: '主Q副W',
      augments: {
        prismatic: ['珠光护手', '大法师', '无限循环往复'],
        gold: ['面包和黄油', '魔法飞弹', '老练狙神', '珠光手镯'],
        silver: ['巫师式思考', '巫妖大脑', '升级：中娅'],
      },
      items: ['卢登的回声', '法师之靴', '影焰', '中娅沙漏', '灭世者的死亡之帽', '虚空之杖'],
      tip: 'Q吃100% AP加成，草丛阴人Q飞接W沉默一口咬死脆皮。',
      isCurated: true,
    },
  ],

  // 67: 暗夜猎手 薇恩 (VN)
  '67': [
    {
      id: 'vn-standard',
      label: '常规攻速特效走A流',
      kind: 'standard',
      badge: '特效',
      whenToPick: '最稳常规出装！破败+羊刀后补界弓/贾修，打坦克三下融化；刷到双刀流直接1打5',
      skillOrder: '主W副Q',
      augments: {
        prismatic: ['双刀流', '男爵之手', '踢踏舞', '战争交响乐', '最万用的瞄准镜'],
        gold: ['命运之武器', '灵魂虹吸', '更万用的瞄准镜', '虚幻武器'],
        silver: ['台风', '万用瞄准镜', '灵巧', '狂热者'],
      },
      items: ['破败王者之刃', '狂战士胫甲', '鬼索的狂暴之刃', '界弓', '海妖杀手', '千变者贾修'],
      tip: '破败+羊刀+界弓伤害就已经溢出了，最后补贾修/智慧末刃/死亡之舞防暴毙，活着就能收割全场！',
      isCurated: true,
    },
  ],

  // 29: 瘟疫之源 图奇 (老鼠)
  '29': [
    {
      id: 'twitch-standard',
      label: '常规暴击隐身大招流',
      kind: 'standard',
      badge: '暴击',
      whenToPick: '最稳正统出装！育恩塔尔/海妖+飓风+无尽隐身开R清屏，刷到双刀流/亮剑/瞄准镜起飞',
      skillOrder: '主E副Q',
      augments: {
        prismatic: ['亮出你的剑', '双刀流', '海牛阿福的勇士', '最万用的瞄准镜', '小丑学院'],
        gold: ['命运之武器', '灵魂虹吸', '升级：无尽之刃', '关键暴击'],
        silver: ['台风', '万用瞄准镜', '升级：收集者', '狂热者'],
      },
      items: ['育恩塔尔荒野箭', '狂战士胫甲', '卢安娜的飓风', '无尽之刃', '多米尼克领主的致意', '饮血剑'],
      tip: '隐身找侧翼输出角度，等对面关键控制交完再现身开R；如果刷到「亮出你的剑」放心拿，开R射程依然生效！',
      isCurated: true,
    },
    {
      id: 'twitch-ap',
      label: 'AP 毒爆减速折磨流',
      kind: 'combo',
      badge: 'AP',
      whenToPick: '刷到「炼狱导管 / 无限循环往复 / 物理转魔法 / 珠光护手」，且己方缺法伤时选',
      skillOrder: '主E副W',
      augments: {
        prismatic: ['炼狱导管', '无限循环往复', '珠光护手', '大法师'],
        gold: ['神射法师', '虚幻武器', '超凡邪恶', '循环往复'],
        silver: ['物理转魔法', '巫师式思考', '升级：中娅', '双生火焰'],
      },
      items: ['纳什之牙', '法师之靴', '灭世者的死亡之帽', '影焰', '中娅沙漏', '女妖面纱'],
      tip: 'W减速随AP飙升到80%+，叠满6层毒按E引爆直接高额真伤+法伤瞬杀脆皮。',
      isCurated: true,
    },
  ],

  // 35: 恶魔小丑 萨科
  '35': [
    {
      id: 'shaco-ap',
      label: '常规 AP 盒子阵地流',
      kind: 'standard',
      badge: 'AP',
      whenToPick: '大乱斗最稳最恶心玩法！不管刷啥海克斯都推荐AP摆盒子，刷到尤里卡/无限循环往复直接折磨疯对面',
      skillOrder: '主W副E',
      augments: {
        prismatic: ['尤里卡', '无限循环往复', '残忍', '炼狱导管', '小丑学院'],
        gold: ['仆从大师', '面包和果酱', '魔法飞弹', '循环往复'],
        silver: ['扇巴掌', '巫妖大脑', '升级：中娅', '巫师式思考'],
      },
      items: ['黯炎火炬', '明朗之靴', '兰德里的折磨', '帝国指令', '残疫', '中娅沙漏'],
      tip: '草丛、兵线两侧和己方C位脚下摆满盒子，对面敢冲脸直接原地恐惧融化；帝国指令配盒子恐惧增伤极强。',
      isCurated: true,
    },
    {
      id: 'shaco-ad',
      label: 'AD 隐身背刺秒杀流',
      kind: 'combo',
      badge: '穿甲',
      whenToPick: '对面全脆皮无真视，且刷到「利刃华尔兹 / 关键暴击 / 升级：收集者 / 夜狩」时玩',
      skillOrder: '主Q副E',
      augments: {
        prismatic: ['利刃华尔兹', '小丑学院', '玻璃大炮', '珠光护手'],
        gold: ['夜狩', '关键暴击', '升级：无尽之刃', '杀戮时间到了'],
        silver: ['升级：收集者', '大力', '闪闪现现'],
      },
      items: ['亵渎九头蛇', '狂战士胫甲', '收集者', '无尽之刃', '多米尼克领主的致意', '幽梦之灵'],
      tip: 'Q隐身绕后打背刺暴击，等团战打起来再切后排收割。',
      isCurated: true,
    },
  ],

  // 96: 深渊巨口 克格莫 (大嘴)
  '96': [
    {
      id: 'kog-standard',
      label: '常规攻速特效炮台流',
      kind: 'standard',
      badge: '特效',
      whenToPick: '最稳常规出装！破败+羊刀+飓风开W融化一切，后面补贾修容错极高',
      skillOrder: '主W副Q',
      augments: {
        prismatic: ['回归基本功', '双刀流', '最万用的瞄准镜', '踢踏舞', '海牛阿福的勇士'],
        gold: ['命运之武器', '更万用的瞄准镜', '灵魂虹吸', '面包和果酱'],
        silver: ['蓝色屏障', '台风', '万用瞄准镜', '狂热者'],
      },
      items: ['破败王者之刃', '狂战士胫甲', '鬼索的狂暴之刃', '卢安娜的飓风', '界弓', '千变者贾修'],
      tip: '三件套伤害就已经爆炸了，后两件直接补贾修/兰顿/智慧末刃防刺客秒杀；刷到「回归基本功」舍弃R但W平A巨猛！',
      isCurated: true,
    },
    {
      id: 'kog-ap',
      label: 'AP 无限R轰炸炮台流',
      kind: 'combo',
      badge: 'AP',
      whenToPick: '对面刺客太多根本没法站桩A，且刷到「大法师 / 溢流 / 无限循环往复 / 魔法飞弹」时转',
      skillOrder: '主E副Q，有R点R',
      augments: {
        prismatic: ['大法师', '无限循环往复', '炼狱导管', '珠光护手'],
        gold: ['溢流', '魔法飞弹', '老练狙神', '循环往复'],
        silver: ['巫师式思考', '巫妖大脑', '由心及物'],
      },
      items: ['大天使之杖', '法师之靴', '卢登的回声', '风暴狂涌', '影焰', '灭世者的死亡之帽'],
      tip: '连续开R蓝耗翻倍，一定要先出大天使或拿到「溢流 / 没法力，没问题」再无限轰炸半血脆皮。',
      isCurated: true,
    },
  ],

  // 63: 复仇焰魂 布兰德 (火男)
  '63': [
    {
      id: 'brand-standard',
      label: '常规双面具灼烧折磨流',
      kind: 'standard',
      badge: 'AP',
      whenToPick: '最稳不出错！双灼烧+冰杖团战融化全队；刷到「炼狱导管（127万场 54.5%）」直接无限技能',
      skillOrder: '主W副E',
      augments: {
        prismatic: ['炼狱导管', '无限循环往复', '珠光护手', '大法师'],
        gold: ['魔法飞弹', '珠光手镯', '循环往复', '超凡邪恶'],
        silver: ['巫妖大脑', '升级：中娅', '巫师式思考', '侵蚀'],
      },
      items: ['黯炎火炬', '法师之靴', '兰德里的折磨', '瑞莱的冰晶节杖', '影焰', '中娅沙漏'],
      tip: '先出黯炎火炬+兰德里+冰杖，E扩散全员减速兼持续百分比烧血；如果对面刺客多把鞋换成暴食胫甲+裂隙制造者半肉站着烧！',
      isCurated: true,
    },
  ],

  // 53: 蒸汽机器人 布里茨
  '53': [
    {
      id: 'blitz-standard',
      label: '常规纯肉团队开团流',
      kind: 'standard',
      badge: '坦克',
      whenToPick: '最稳最高胜率！团队光环肉装又硬跑得又快，勾中就是稳杀',
      skillOrder: '主Q副E',
      augments: {
        prismatic: ['艾卡西亚的陷落', '无限循环往复', '巨像的勇气', '歌利亚巨人'],
        gold: ['面包和黄油', '坦克引擎', '钢化你心', '屹立不倒'],
        silver: ['保持坚定', '强力护盾', '史莱姆时间', '闪闪现现'],
      },
      items: ['凛冬之临', '轻灵之靴', '班德尔音管', '骑士之誓', '舒瑞娅的战歌', '钢铁烈阳之匣'],
      tip: '不要每次都盲Q！开W/舒瑞娅加速贴脸先E击飞再留Q抓交闪现的人，命中率直接翻倍。',
      isCurated: true,
    },
    {
      id: 'blitz-ap',
      label: 'AP 一钩秒杀核弹流',
      kind: 'combo',
      badge: 'AP',
      whenToPick: '对面全脆皮无前排，且刷到「珠光护手 / 终极刷新 / 珠光手镯」时选',
      skillOrder: '主Q副R/E',
      augments: {
        prismatic: ['珠光护手', '终极刷新', '终极唤醒', '大法师'],
        gold: ['珠光手镯', '老练狙神', '面包和黄油', '循环往复'],
        silver: ['巫师式思考', '升级：中娅', '侵蚀'],
      },
      items: ['卢登的回声', '法师之靴', '残疫', '风暴狂涌', '影焰', '灭世者的死亡之帽'],
      tip: 'Q和R都是100% AP加成，钩中脆皮直接Q+R+E一套秒；没钩子时别站最前面吃消耗。',
      isCurated: true,
    },
  ],

  // 64: 盲僧 李青 (瞎子)
  '64': [
    {
      id: 'leesin-standard',
      label: '常规战士吸血进场流',
      kind: 'standard',
      badge: '战士',
      whenToPick: '最稳常规出装！大乱斗盲僧有高额护盾和伤害加成，焚天+黑切+死亡之舞能踢能抗',
      skillOrder: '主Q副W',
      augments: {
        prismatic: ['终极九头蛇', '男爵之手', '秘术冲拳', '利刃华尔兹'],
        gold: ['鼓声暴起 低音轰鸣', '灵魂虹吸', '循环往复', '面包和黄油'],
        silver: ['强力护盾', '大力', '闪闪现现', '保持坚定'],
      },
      items: ['焚天', '水银之靴', '黑色切割者', '死亡之舞', '斯特拉克的挑战护手', '振奋盔甲'],
      tip: '半肉出装容错极高，一脚踢死脆皮也不会飞进去白给；拿到鼓声暴起/终极九头蛇伤害更炸裂。',
      isCurated: true,
    },
    {
      id: 'leesin-lethality',
      label: '穿甲一脚踢碎流',
      kind: 'combo',
      badge: '穿甲',
      whenToPick: '对面全脆皮无前排，且刷到「玻璃大炮 / 珠光护手 / 升级：收集者 / 夜狩」时玩',
      skillOrder: '主Q副E',
      augments: {
        prismatic: ['利刃华尔兹', '珠光护手', '玻璃大炮', '终极刷新'],
        gold: ['夜狩', '穿针引线', '杀戮时间到了', '珠光手镯'],
        silver: ['升级：收集者', '大力', '闪闪现现'],
      },
      items: ['亵渎九头蛇', '明朗之靴', '幽梦之灵', '收集者', '赛瑞尔达的怨恨', '公理圆弧'],
      tip: '雪球飞过去R闪把对面肉踢进脆皮堆，或者直接Q+R+Q瞬间秒杀无位移射手。',
      isCurated: true,
    },
  ],
}

/**
 * Automatically build a crisp, 100% shop-buyable safe standard Playstyle Card for ANY champion
 * that doesn't have hand-curated guides yet (so all 173 champions work out of the box).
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

  const hexPris = champ.topAugments
    .filter((a) => a.rarity === 'prismatic' && a.games >= 150)
    .map((a) => a.name)
  const hexGold = champ.topAugments
    .filter((a) => a.rarity === 'gold' && a.games >= 150)
    .map((a) => a.name)
  const hexSilv = champ.topAugments
    .filter((a) => a.rarity === 'silver' && a.games >= 150)
    .map((a) => a.name)

  // Only keep shop-buyable items from Hexdata (exclude augment-only quest items!)
  const shopHexItems = champ.topItems
    .filter((it) => it.games >= 500 && !AUGMENT_ONLY_ITEMS.has(it.name))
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

  if (isMarksman) {
    return [
      {
        id: `${champ.id}-auto-adc`,
        label: isAP ? '常规技能/双修射手流' : '常规暴击走A流',
        kind: 'standard',
        badge: isAP ? 'AP' : '暴击',
        whenToPick: '稳健不出错的标准射手出装，不挑海克斯；刷到亮剑/双刀流/瞄准镜时强度翻倍',
        augments: {
          prismatic: mergeUnique(hexPris, ['亮出你的剑', '双刀流', '踢踏舞', '最万用的瞄准镜', '珠光护手']),
          gold: mergeUnique(hexGold, ['珠光手镯', '鼓声暴起 低音轰鸣', '命运之武器', '小蜜蜂！！！']),
          silver: mergeUnique(hexSilv, ['台风', '万用瞄准镜', '升级：收集者', '灵巧']),
        },
        items:
          shopHexItems.length >= 5
            ? shopHexItems
            : ['海妖杀手', '狂战士胫甲', '无尽之刃', '疾射火炮', '多米尼克领主的致意', '饮血剑'],
        tip: '海斗射手伤害很容易溢出，三件暴击成型后若对面刺客多，可把最后一件换成死亡之舞或饮血剑保命。',
      },
    ]
  }

  if (isTank) {
    return [
      {
        id: `${champ.id}-auto-tank`,
        label: '常规心之钢纯肉前排流',
        kind: 'standard',
        badge: '坦克',
        whenToPick: '稳健不出错的标准坦克出装，刷到钢化你心/歌利亚/艾卡西亚的陷落直接化身Boss',
        augments: {
          prismatic: mergeUnique(hexPris, ['艾卡西亚的陷落', '歌利亚巨人', '泰坦的坚决', '巨像的勇气']),
          gold: mergeUnique(hexGold, ['装甲冲击', '钢化你心', '坦克引擎', '尖端发明家']),
          silver: mergeUnique(hexSilv, ['史莱姆时间', '升级：献祭', '蓝色屏障', '保持坚定']),
        },
        items:
          shopHexItems.length >= 5
            ? shopHexItems
            : ['心之钢', '水银之靴', '日炎圣盾', '无终恨意', '振奋盔甲', '荆棘之甲'],
        tip: '对面AP多就把荆棘之甲换自然之力/败魔；拿到「艾卡西亚的陷落」后记得补日炎+璀璨回响合虚空献祭。',
      },
    ]
  }

  if (isSupport && isAP) {
    return [
      {
        id: `${champ.id}-auto-sup`,
        label: '常规护盾增益软辅流',
        kind: 'standard',
        badge: '辅助',
        whenToPick: '稳健不出错的标准软辅出装，紧跟己方大哥保核心不死',
        augments: {
          prismatic: mergeUnique(hexPris, ['风语者的祝福', '无限循环往复', '大法师', '死亡之环']),
          gold: mergeUnique(hexGold, ['拯救', '全心为你', '会心治疗', '活力焕发']),
          silver: mergeUnique(hexSilv, ['强力护盾', '急救用具', '音之屏障']),
        },
        items:
          shopHexItems.length >= 5
            ? shopHexItems
            : ['月石再生器', '明朗之靴', '炽热香炉', '流水法杖', '救赎', '黎明核心'],
        tip: '大乱斗纯治疗有削弱，「风语者的祝福（加双抗）+ 强力护盾 + 流水/香炉」收益远高于纯叠奶量。',
      },
    ]
  }

  if (isAP) {
    return [
      {
        id: `${champ.id}-auto-mage`,
        label: '常规 AP 爆发/灼烧法核流',
        kind: 'standard',
        badge: 'AP',
        whenToPick: '稳健不出错的标准法师出装，对面肉多先出黯炎+面具，脆皮多先出卢登+影焰',
        augments: {
          prismatic: mergeUnique(hexPris, ['大法师', '无限循环往复', '珠光护手', '炼狱导管']),
          gold: mergeUnique(hexGold, ['小蜜蜂！！！', '珠光手镯', '魔法飞弹', '老练狙神']),
          silver: mergeUnique(hexSilv, ['巫妖大脑', '巫师式思考', '升级：中娅', '侵蚀']),
        },
        items:
          shopHexItems.length >= 5
            ? shopHexItems
            : ['卢登的回声', '法师之靴', '影焰', '兰德里的折磨', '灭世者的死亡之帽', '虚空之杖'],
        tip: '对面刺客突脸多时第三件直接补中娅沙漏保命；拿到大法师/珠光护手后技能输出直接质变。',
      },
    ]
  }

  if (isAssassin) {
    return [
      {
        id: `${champ.id}-auto-assassin`,
        label: '常规穿甲爆发收割流',
        kind: 'standard',
        badge: '穿甲',
        whenToPick: '稳健不出错的标准刺客出装，雪球切后排秒脆皮',
        augments: {
          prismatic: mergeUnique(hexPris, ['终极九头蛇', '小丑学院', '利刃华尔兹', '珠光护手']),
          gold: mergeUnique(hexGold, ['鼓声暴起 低音轰鸣', '夜狩', '珠光手镯', '穿针引线']),
          silver: mergeUnique(hexSilv, ['升级：收集者', '大力', '闪闪现现', '侵蚀']),
        },
        items:
          shopHexItems.length >= 5
            ? shopHexItems
            : ['幽梦之灵', '明朗之靴', '亵渎九头蛇', '收集者', '赛瑞尔达的怨恨', '夜之锋刃'],
        tip: '千万别第一个吃满硬控进场，等前排撞起来或对面交完关键保命技再雪球切后排；后期可补死亡之舞防暴毙。',
      },
    ]
  }

  return [
    {
      id: `${champ.id}-auto-fighter`,
      label: '常规半肉吸血战士流',
      kind: 'standard',
      badge: '战士',
      whenToPick: '稳健不出错的标准战士出装，两件攻击装后转半肉，团战能打能抗',
      augments: {
        prismatic: mergeUnique(hexPris, ['弹跳蜜蜂', '终极九头蛇', '秘术冲拳', '歌利亚巨人']),
        gold: mergeUnique(hexGold, ['鼓声暴起 低音轰鸣', '装甲冲击', '将他们放倒倒倒', '灵魂虹吸']),
        silver: mergeUnique(hexSilv, ['史莱姆时间', '大力', '保持坚定', '会心防御']),
      },
      items:
        shopHexItems.length >= 5
          ? shopHexItems
          : ['焚天', '水银之靴', '黑色切割者', '死亡之舞', '斯特拉克的挑战护手', '振奋盔甲'],
      tip: '大乱斗战士最怕被集火秒杀，前两件出攻击装后一定要补「死亡之舞 + 血手/振奋」才能七进七出。',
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
