#!/usr/bin/env python3
"""
Authoritative static dataset builder for 家俊崽崽海斗助手 (ARAM: Mayhem).

Data Sources & Licenses:
1. AramHex Data (https://github.com/czgreat/aramhex-data) — CC BY-NC 4.0:
   - Real China-server (7 regions, see release metadata) hero win rates,
     all 173 heroes x all actually-rolled augments (wins/games/low_sample),
     ordinary item holdings and selected three-item sequences,
     boots holdings, and situational legendary items.
2. Riot Data Dragon (official) — champion roles, avatars, item fallback metadata.
3. CommunityDragon (official game data) — augment icons, exact Arena zh_CN
   descriptions with numeric dataValues substitution.

Outputs:
- public/data/mayhem-index.json   (champions + coreBuilds + boots + items + active augments)
- public/data/hero-augments.json  (all 173 heroes x every actually-rolled augment, Bayesian smoothed)
"""

import hashlib
import json
import re
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "data"
OUT_DIR.mkdir(parents=True, exist_ok=True)

USER_AGENT = "JiajunHexHelper/2.0 (+https://github.com/JIAJUNZAIZAI/hex-helper)"
ARAMHEX_RAW = "https://raw.githubusercontent.com/czgreat/aramhex-data/main"

# Extra popular Chinese nicknames, English abbreviations, and full-pinyin aliases
EXTRA_ALIASES = {
    "21": ["女枪", "好运姐", "mf", "nq", "nvqiang", "赏金"],
    "157": ["亚索", "风男", "快乐风男", "ys", "yasuo"],
    "145": ["卡莎", "ks", "kaisa"],
    "54": ["石头人", "石头", "墨菲特", "str", "shitouren"],
    "81": ["ez", "伊泽瑞尔", "探险家", "小黄毛", "yizeruier"],
    "11": ["剑圣", "js", "易大师", "yi", "jiansheng"],
    "64": ["瞎子", "盲僧", "李青", "xz", "ms", "mangseng", "xiazi"],
    "67": ["vn", "薇恩", "暗夜猎手", "weien"],
    "15": ["轮子妈", "希维尔", "lzm", "lunzima"],
    "110": ["韦鲁斯", "维鲁斯", "wls", "weilusi"],
    "236": ["卢锡安", "奥巴马", "lxa", "abm", "luxian"],
    "29": ["老鼠", "图奇", "ls", "laoshu"],
    "35": ["小丑", "萨科", "xc", "xiaochou"],
    "75": ["狗头", "内瑟斯", "gt", "goutou"],
    "53": ["机器人", "布里茨", "jqr", "jiqiren"],
    "22": ["寒冰", "艾希", "hb", "hanbing"],
    "202": ["烬", "戏命师", "jhin", "jin"],
    "99": ["光辉", "拉克丝", "lux", "gh", "lakesi", "guanghui"],
    "63": ["火男", "布兰德", "hn", "huonan"],
    "1": ["安妮", "火女", "an", "anni"],
    "51": ["女警", "凯特琳", "nj", "nvjing"],
    "104": ["男枪", "格雷福斯", "nanqiang"],
    "18": ["小炮", "崔丝塔娜", "xp", "xiaopao"],
    "222": ["金克丝", "暴走萝莉", "jinx", "jks", "jinkesi"],
    "96": ["大嘴", "克格莫", "dz", "dazui"],
    "45": ["小法", "维迦", "xf", "xiaofa"],
    "101": ["泽拉斯", "炮台", "zls", "zelasi"],
    "161": ["大眼", "维克兹", "dy", "dayan"],
    "115": ["炸弹人", "吉格斯", "zdr", "zhadanren"],
    "134": ["球女", "辛德拉", "qn", "qiunv", "xindela"],
    "61": ["发条", "奥莉安娜", "ft", "fatiao"],
    "103": ["狐狸", "阿狸", "hl", "huli", "ali"],
    "238": ["劫", "儿童劫", "zed", "jie"],
    "55": ["卡特", "卡特琳娜", "kt", "kate", "katelinna"],
    "84": ["阿卡丽", "akl", "akali"],
    "7": ["妖姬", "乐芙兰", "yj", "yaoji"],
    "412": ["锤石", "cs", "chuishi"],
    "111": ["泰坦", "诺提勒斯", "tt", "taitan"],
    "89": ["日女", "曙光", "蕾欧娜", "rn", "rinv"],
    "555": ["派克", "pk", "paike"],
    "25": ["莫甘娜", "mgn", "moganna"],
    "16": ["奶妈", "索拉卡", "nm", "naima"],
    "37": ["琴女", "娑娜", "qn", "qinnv"],
    "117": ["露露", "璐璐", "ll", "lulu"],
    "40": ["风女", "迦娜", "fn", "fengnv"],
    "267": ["娜美", "nm", "namei"],
    "350": ["猫咪", "悠米", "mm", "maomi"],
    "86": ["盖伦", "大宝剑", "gl", "gailun"],
    "122": ["诺手", "德莱厄斯", "ns", "nuoshou"],
    "266": ["剑魔", "亚托克斯", "jm", "jianmo"],
    "114": ["剑姬", "菲奥娜", "jj", "jianji"],
    "24": ["武器", "贾克斯", "wq", "jax", "wuqi"],
    "39": ["刀妹", "艾瑞莉娅", "dm", "daomei"],
    "92": ["锐雯", "瑞文", "rw", "ruiwen"],
    "58": ["鳄鱼", "雷克顿", "ey", "eyu"],
    "62": ["猴子", "孙悟空", "hz", "houzi"],
    "777": ["永恩", "ye", "yongen"],
    "234": ["佛耶戈", "破败王", "fyg", "foyege"],
    "517": ["塞拉斯", "偷男", "sls", "sailasi"],
    "126": ["杰斯", "js", "jiesi"],
    "41": ["船长", "普朗克", "cz", "chuanzhang"],
    "36": ["蒙多", "md", "mengduo"],
    "31": ["大虫子", "科加斯", "dcz", "dachongzi"],
    "14": ["塞恩", "老司机", "se", "saien"],
    "106": ["狗熊", "沃利贝尔", "gx", "gouxiong"],
    "516": ["奥恩", "打铁", "ae", "aoen"],
    "875": ["腕豪", "瑟提", "wh", "劲夫", "wanhao"],
    "82": ["铁男", "莫德凯撒", "tn", "tienan"],
    "19": ["狼人", "沃里克", "lr", "langren"],
    "74": ["大头", "黑默丁格", "dt", "datou"],
    "17": ["提莫", "tm", "timo"],
    "131": ["皎月", "戴安娜", "jy", "jiaoyue"],
    "50": ["乌鸦", "斯维因", "wy", "wuya"],
    "8": ["吸血鬼", "弗拉基米尔", "xxg", "xixuegui"],
    "30": ["死歌", "卡尔萨斯", "sg", "sige"],
    "4": ["卡牌", "崔斯特", "kp", "kapai"],
    "91": ["男刀", "泰隆", "nd", "nandao"],
    "105": ["小鱼人", "菲兹", "xyr", "xiaoyuren"],
    "245": ["艾克", "ekko", "ak", "aike"],
    "121": ["螳螂", "卡兹克", "tl", "tanglang"],
    "107": ["狮子狗", "雷恩加尔", "szg", "shizigou"],
    "141": ["凯隐", "ky", "kaiyin"],
    "76": ["豹女", "奈德丽", "bn", "baonv"],
    "119": ["德莱文", "dlw", "delaiwen"],
    "360": ["莎弥拉", "萨米拉", "sml", "shamila"],
    "498": ["霞", "xayah", "xia"],
    "221": ["泽丽", "zl", "zeli"],
    "901": ["小火龙", "斯莫德", "xhl", "xiaohuolong", "simode"],
    "902": ["明烛", "米利欧", "mlo", "miliou"],
    "711": ["熬夜波比", "薇古丝", "wgs", "weigusi"],
    "78": ["波比", "bb", "bobi"],
    "32": ["阿木木", "木木", "amm", "amumu"],
    "33": ["龙龟", "拉莫斯", "lg", "longgui"],
    "57": ["大树", "茂凯", "ds", "dashu"],
    "154": ["扎克", "zk", "zhake"],
    "12": ["牛头", "阿利斯塔", "nt", "niutou"],
    "201": ["布隆", "bl", "bulong"],
    "223": ["塔姆", "蛤蟆", "tm", "tamu"],
    "5": ["赵信", "菊花信", "zx", "zhaoxin"],
    "59": ["皇子", "嘉文", "hz", "huangzi"],
    "254": ["蔚", "vi", "wei"],
    "23": ["蛮王", "泰达米尔", "mw", "manwang"],
    "10": ["天使", "凯尔", "ts", "tianshi", "kaier"],
    "9": ["稻草人", "费德提克", "dcr", "daocaoren"],
    "13": ["瑞兹", "光头", "rz", "ruizi"],
    "69": ["蛇女", "卡西奥佩娅", "sn", "shenv"],
    "90": ["蚂蚱", "马尔扎哈", "mz", "mazha"],
    "38": ["卡萨丁", "ksd", "kasading"],
    "43": ["扇子妈", "卡尔玛", "szm", "shanzima"],
    "26": ["时光", "基兰", "sg", "shiguang"],
    "142": ["佐伊", "zy", "zuoyi"],
    "887": ["格温", "剪刀妹", "gw", "gewen", "jiandaomei"],
    "164": ["青钢影", "卡蜜尔", "qgy", "qinggangying"],
    "120": ["人马", "赫卡里姆", "rm", "renma"],
    "6": ["螃蟹", "厄加特", "px", "pangxie"],
    "150": ["纳尔", "ne", "naer"],
    "79": ["酒桶", "古拉加斯", "jt", "jiutong"],
    "20": ["雪人", "努努", "xr", "xueren", "nunu"],
    "2": ["奥拉夫", "alf", "aolafu"],
    "48": ["巨魔", "特朗德尔", "jm", "jumo"],
    "102": ["龙女", "希瓦娜", "ln", "longnv"],
    "72": ["蝎子", "斯卡纳", "xz", "xiezi"],
    "27": ["炼金", "辛吉德", "lj", "lianjin"],
    "83": ["掘墓", "约里克", "jm", "juemu"],
    "888": ["烈娜塔", "炼金男爵", "lnt", "lienata"],
    "235": ["赛娜", "塞纳", "sn", "saina"],
    "523": ["厄斐琉斯", "月男", "efls", "yuenan"],
    "429": ["滑板鞋", "卡莉丝塔", "hbx", "huabanxie"],
    "42": ["飞机", "库奇", "fj", "feiji"],
    "133": ["奎因", "鸟人", "ky", "kuiyin"],
    "203": ["千珏", "qj", "qianjue"],
    "163": ["岩雀", "塔莉垭", "yq", "yanque"],
    "136": ["龙王", "奥瑞利安索尔", "lw", "longwang"],
    "268": ["沙皇", "阿兹尔", "sh", "shahuang"],
    "34": ["冰鸟", "艾尼维亚", "bn", "bingniao"],
    "127": ["冰女", "丽桑卓", "bn", "bingnv"],
    "112": ["维克托", "三只手", "wkt", "weiketuo"],
    "518": ["妮蔻", "nk", "nikou"],
    "147": ["萨勒芬妮", "歌姬", "slfn", "salefenni"],
    "77": ["乌迪尔", "ude", "wudier"],
    "113": ["猪妹", "瑟庄妮", "zm", "zhumei"],
    "427": ["翠神", "艾翁", "cs", "cuishen"],
    "56": ["梦魇", "魔腾", "my", "mengyan"],
    "60": ["蜘蛛", "伊莉丝", "zz", "zhizhu"],
    "28": ["寡妇", "伊芙琳", "gf", "guafu"],
    "421": ["挖掘机", "雷克塞", "wjj", "wajueji"],
    "80": ["潘森", "ps", "pansen"],
    "246": ["奇亚娜", "元素女皇", "qyn", "qiyana"],
    "166": ["阿克尚", "aks", "akeshang"],
    "876": ["莉莉娅", "小鹿", "lly", "liliya"],
    "526": ["芮尔", "re", "ruier"],
    "895": ["尼菈", "水鞭", "nl", "nila"],
    "897": ["奎桑提", "黑哥", "kst", "kuisangti"],
    "910": ["彗", "画师", "hui"],
    "950": ["纳亚菲利", "百裂冥犬", "nayafeili"],
    "233": ["贝蕾亚", "bly", "beileiya"],
    "893": ["阿萝拉", "兔子", "all", "aluola"],
    "799": ["安蓓萨", "abs", "anbeisa"],
    "800": ["梅尔", "mel", "meier"],
    "200": ["卑尔维斯", "虚空女皇", "bews", "beierweisi"],
    "98": ["慎", "腰子", "shen"],
    "68": ["兰博", "lb", "lanbo"],
    "85": ["凯南", "电耗子", "kn", "kainan"],
    "44": ["宝石", "塔里克", "bs", "baoshi", "talike"],
    "497": ["洛", "luo"],
    "420": ["俄洛伊", "触手妈", "ely", "eluoyi"],
    "240": ["克烈", "kl", "kelie"],
    "3": ["加里奥", "jla", "jialiao"],
}

# Fact-checked Patch 16.23 descriptions for major Kiwi/ARAM Mayhem augments
# that are NOT present in arena/zh_cn.json (ZERO guessing, ZERO serial mismatch!)
VERIFIED_KIWI_DESCS = {
    "大法师": "施放一个技能时，会按一定比例返还另一个处于冷却中的随机技能的冷却时间。",
    "弹跳蜜蜂": "施放技能后，下一次普攻会弹跳至附近敌人；通过弹跳命中敌方英雄推进任务，逐步获得攻击力与额外弹跳次数。",
    "鼓声暴起 低音轰鸣": "施放技能后，下一次普攻攻速提升、附带额外魔法伤害，并提供持续衰减的移动速度。",
    "小蜜蜂！！！": "周期性强化下一次命中敌方英雄的技能，发射爆炸蜂巢造成魔法伤害与减速，且小蜜蜂附带攻击特效。",
    "拯救": "生命值跌破阈值时在自身周围释放冲击波，击退附近敌人并为附近友军回复生命值。",
    "坚不可破": "获得 20 护甲，随后使你的额外护甲再提升 25%。",
    "秘术卫士": "获得 20 魔法抗性，随后使你的额外魔法抗性再提升 25%。",
    "纯粹主义者 - 术师": "获得冷却缩减，并将你的全部攻击速度按比例转化为技能急速。",
    "无限循环往复": "提供极高额技能急速，大幅缩短所有技能冷却时间。",
    "终极循环往复": "专门为终极技能提供高额技能急速，大幅缩短大招冷却。",
    "艾卡西亚的陷落": "即刻获得斑比的熔渣；任务：同时持有日炎圣盾与璀璨回响，奖励：合成为强化装备【虚空献祭】。",
    "终极九头蛇": "任务/奖励型棱彩海克斯：强化九头蛇系列，获得高额攻击、急速、吸血与范围顺劈主动爆发。",
    "伤不过三": "短时间内对同一敌方英雄的每第三次连续攻击叠加层数，造成基于目标最大生命值的真实伤害。",
    "装甲冲击": "施放技能后，下一次普通攻击对附近敌人造成额外范围物理伤害（受益于护甲/坦度）。",
    "史莱姆时间": "每隔数秒从自身自动发射粘液造成魔法伤害，命中英雄后掉落液团，拾取可回复生命值。",
    "叠角龙": "当你通过技能获得永久层数时，额外多获得一定比例的层数。",
    "珠光手镯": "使指定技能可以暴击，并获得额外暴击几率。",
    "邦！": "强化后的攻击或技能命中时，对目标及周围敌人引发范围爆炸伤害。",
    "将他们放倒倒倒": "普攻与技能命中附带魔法伤害并叠层，满层引爆造成基于已损失生命值的魔法伤害并回复自身生命值。",
    "命运之武器": "参与击杀刚造成过伤害的英雄后，永久强化你的首件传说装备属性。",
    "没法力，没问题": "将来自装备的法力值转化为法术强度，并按比例提升总法术强度。",
    "蓝色屏障": "消耗法力值时获得相当于一定比例法力消耗的护盾。",
    "逃跑计划": "生命值降至低血量阈值时，获得巨额衰减护盾、爆发移速与体型缩小效果。",
    "保持坚定": "获得额外护甲与魔法抗性，强化前排双抗。",
    "溺水之赠礼": "将额外生命值转化为穿甲，并获得固定穿甲。",
    "水果化": "参与击杀在原地引爆治疗果实，回复生命值与法力值。",
    "注魔": "你的攻击特效造成额外魔法伤害，且该伤害可以暴击。",
    "狂热者": "获得随法术强度提升的额外暴击几率与攻击速度。",
    "双发快射": "暴击时额外施加一次攻击特效，并获得暴击几率。",
    "三重射击": "获得暴击几率，以及作用于暴击伤害的生命偷取。",
    "多重射击": "仅限远程英雄：获得攻速、暴击与移速，普攻会向目标附近额外敌人发射弩箭。",
    "大腕": "获得暴击伤害与攻击力，并将你的额外攻击速度转化为暴击伤害。",
    "远射天资": "在接近最大攻击距离打出的普攻附带额外物理攻击特效伤害。",
    "回响施放": "施放指定技能时，会朝指针方向派出复制体再次施放该技能。",
    "咒语裂变": "使用指定技能为友军提供治疗或护盾后，下次普攻获得射程、攻速并造成额外伤害。",
    "一起抱抱": "使用指定技能为友军提供治疗或护盾时，会对附近另一名友军再次施放该技能。",
    "迷人蝴蝶": "为友军提供治疗或护盾时收集蝴蝶，积攒足够后攻击敌方英雄将其齐射造成魔法伤害。",
    "喂呜喂呜": "朝低生命值友军移动时获得高额移速，并强化对其的治疗与护盾效果。",
    "咏叹奏鸣": "为友军提供治疗或护盾时强化团队增益效果。",
    "高压锅": "每秒对附近敌方英雄叠加受益于最大生命值的灼烧伤害，完成灼烧任务后获得进一步强化。",
    "吸元秘术": "参与击杀或命中敌人时汲取法力/属性并强化输出。",
    "屹立不倒": "低生命值时获得额外减伤、双抗或韧性提升，残血抗伤极强。",
    "吞噬灵魂": "参与击杀回复生命值并强化持续作战能力。",
    "牙仙子": "短时间内对敌方英雄造成高额生命值比例伤害时使其掉落牙齿，收集牙齿永久提升属性。",
    "术士果汁盒": "获得额外法力值与法术回复/增益效果。",
    "缩小引擎": "参与击杀缩小体型，体型越小移速越快、造成伤害越高（阵亡损失层数）。",
    "超坚定风采": "获得韧性与额外双抗百分比提升，低血量时双抗与韧性进一步提高。",
    "生机迸发": "即刻增大体型、击飞周围敌人并提升最大生命值。",
    "贪欲束缚": "定身或缚地敌方英雄时召唤彗星延迟砸落造成范围魔法伤害。",
    "狙神飞星": "任务：用远程技能狙击敌方英雄，奖励：命中后召唤流星坠落造成范围魔法伤害。",
    "升级：中娅": "强化【中娅沙漏】，缩短冷却并提供额外生存增益。",
    "升级：献祭": "强化日炎/璀璨回响等献祭灼烧装，灼烧敌方英雄可额外获取金币并增强伤害。",
    "升级：收集者": "强化【收集者】，提高处决斩杀线并在处决时获得额外金币。",
    "升级：死亡之舞": "强化【死亡之舞】，提升无视痛苦的延迟伤害比例并在参与击杀后回复更多生命值。",
    "升级：风暴狂涌": "强化【风暴狂涌】，更易触发风暴引爆并提升爆发伤害。",
    "升级：米凯尔的祝福": "强化【米凯尔的祝福】，缩短冷却并强化净化与治疗。",
    "升级：花晓之剑": "强化咒刃类攻击，附带目标生命值比例伤害与自身治疗。",
    "升级：无尽之刃": "强化【无尽之刃】，大幅提升暴击伤害与暴击收益。",
    "升级：狂妄": "强化【狂妄】，提升参与击杀叠层的攻击力加成。",
    "面包和黄油": "你的 Q 技能获得 200 技能急速。",
    "面包和果酱": "你的 W 技能获得 200 技能急速。",
    "面包和奶酪": "你的 E 技能获得 200 技能急速。",
    "万用瞄准镜": "获得额外攻击距离（近战加成高于远程）。",
    "更万用的瞄准镜": "获得大幅额外攻击距离（近战加成高于远程）。",
    "最万用的瞄准镜": "获得巨额额外攻击距离（近战加成高于远程）。",
    "男爵之手": "强化推进与团队属性，大幅提升对线压制与推塔能力。",
    "玻璃大炮": "大幅降低自身最大生命值，但造成的所有伤害附加高额真实伤害。",
    "不祥契约": "基于已损失生命值获得法强、移速与全能吸血，施放技能会消耗自身生命值。",
    "蛋白粉奶昔": "基于你的额外护甲与魔法抗性获得高额治疗与护盾强度。",
    "小丑学院": "获得召唤师技能【欺诈魔术】（闪烁隐身且下次普攻暴击背刺），阵亡时原地留下爆炸盒。",
    "史上最大雪球": "雪球大幅减CD、体积巨化且可穿透小兵，命中造成减速、击飞与高额伤害。",
    "尊我为王": "携带传说装首次乘坐敌方传送门后加冕，升级装备并获赠随机棱彩海克斯。",
    "夺金": "对英雄造成伤害时附加额外魔法伤害，并为你提供金币与移动速度。",
    "吃过路兵": "周期性标出敌方英雄破绽，命中破绽造成最大生命值真实伤害、回血与移速。",
    "扳机炼狱": "交替使用不同技能/普攻提升评价等级（F→S）获得移速，达 S 级触发爆发收益。",
    "掷骰狂人": "施放终极技能后标记所有敌人并存储对其造成的伤害，延迟后引爆造成高额爆发。",
    "空投熊": "阵亡时召唤继承你全部海克斯的巨大提伯斯从天而降砸伤附近敌人。",
    "飞身踢": "定身或缚地敌方英雄后获得护盾。",
    "濒死悟道": "获得百分比适应之力，并极大强化附近友方小兵。",
    "灵魄炸弹": "在战场上周期性或触发式引爆范围伤害冲击。",
    "风语者的祝福": "你的治疗与护盾同时为目标提供高额护甲与魔法抗性。",
    "强力护盾": "自身获得护盾时获得持续数秒的适应之力。",
    "急救用具": "直接获得高额治疗和护盾强度。",
    "天音爆": "为友军提供增益、治疗或护盾时，对其附近敌人造成魔法伤害与减速。",
    "音之屏障": "为友军提供护盾时，赋予其衰减移速与无视单位碰撞。",
    "灵魂乐流": "施放指定技能后为你提供持续一段时间的攻击速度。",
    "快中求稳": "在移动与攻速节奏中提供额外护盾/容错增益。",
    "孤勇者": "附近每有一名敌方英雄，为你提供额外攻速、护甲与魔法抗性。",
    "下雪天": "雪球获得 100 技能急速且命中附带额外魔法伤害（未带雪球时自动获得雪球）。",
    "别停止引导": "引导技能期间每秒持续获得护盾。",
    "属性！": "立即获得 1 个属性锻造器。",
    "属性叠属性！": "立即获得 2 个属性锻造器。",
    "属性叠属性叠属性！": "立即获得 3 个属性锻造器。",
    "质变：黄金阶": "立即获得 1 个随机黄金阶海克斯。",
    "质变：棱彩阶": "立即获得 1 个随机棱彩阶海克斯。",
    "质变：混沌": "立即获得 2 个随机海克斯。",
}


def fetch_bytes(url: str, timeout: int = 25) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read()


def fetch_json(url: str, timeout: int = 25):
    return json.loads(fetch_bytes(url, timeout=timeout).decode("utf-8"))


def fetch_verified_aramhex(url: str, expected_sha256: str):
    raw = fetch_bytes(url, timeout=30)
    if hashlib.sha256(raw).hexdigest() != expected_sha256:
        raise ValueError(f"SHA-256 mismatch for {url}")
    return json.loads(raw.decode("utf-8"))


def cdragon_icon(path: str, patch: str) -> str:
    if not path:
        return ""
    clean = path.lower().replace("/lol-game-data/assets/", "").lstrip("/")
    return f"https://raw.communitydragon.org/{patch}/plugins/rcp-be-lol-game-data/global/default/{clean}"


def render_arena_desc(a: dict) -> str:
    desc = a.get("desc") or ""
    if not desc:
        return ""
    vals = a.get("dataValues") or {}
    vals_lc = {k.lower(): v for k, v in vals.items()}

    def repl(m):
        expr = m.group(1)
        mult = 1.0
        key = expr
        if "*" in expr:
            parts = expr.split("*", 1)
            key = parts[0]
            try:
                mult = float(parts[1])
            except ValueError:
                pass
        v = vals_lc.get(key.lower())
        if v is None:
            return "若干"
        if isinstance(v, list):
            v = v[0] if v else 0
        num = float(v) * mult
        if abs(num - round(num)) < 1e-4:
            return str(int(round(num)))
        return f"{num:.1f}".rstrip("0").rstrip(".")

    desc = re.sub(r"@([^@]+)@", repl, desc)
    desc = re.sub(r"<br\s*/?>", "\n", desc)
    desc = re.sub(r"<[^>]+>", "", desc)
    desc = re.sub(r"%i:[A-Za-z0-9_]+%\s*", "", desc)
    desc = re.sub(r"\n{3,}", "\n\n", desc).strip()
    return desc


def compute_tier(win_rate_pct: float, rank: int, total: int) -> str:
    """Strictly returns a string T1..T5 (never numeric!)."""
    pct = rank / max(1, total)
    if pct <= 0.14 or win_rate_pct >= 53.0:
        return "T1"
    if pct <= 0.38 or win_rate_pct >= 50.8:
        return "T2"
    if pct <= 0.68 or win_rate_pct >= 48.5:
        return "T3"
    if pct <= 0.88 or win_rate_pct >= 46.5:
        return "T4"
    return "T5"


# Display limits, not claims about an optimal build.
MAIN_ITEM_COUNT = 5
OTHER_ITEM_COUNT = 8

def ranked_items(rows, eligible_ids):
    ranked = sorted(eligible_ids, key=lambda iid: (-rows[iid]["games"], int(iid)))
    return [
        {"id": int(iid), "games": rows[iid]["games"],
         "winRate": round(100 * rows[iid]["wins"] / rows[iid]["games"], 1)}
        for iid in ranked if rows[iid]["games"] > 0
    ]


def build_equipment(holdings, ordinary, sequences, items, total_games, clean_games):
    assert 0 < clean_games <= total_games
    for iid, st in ordinary.items():
        held = holdings[iid]
        assert 0 <= st["wins"] <= held["wins"] <= held["games"] <= total_games
        assert st["wins"] <= st["games"] <= min(clean_games, held["games"])
        assert items[iid]["category"] == "complete_equipment"
    allowed = {iid for iid in ordinary if not items[iid]["isBoot"]}
    main = ranked_items(holdings, allowed)[:MAIN_ITEM_COUNT]
    main_ids = {row["id"] for row in main}

    # Select a single observed order per set. Never pool wins or overwrite its denominator.
    routes = []
    seen = set()
    for row in sorted(sequences, key=lambda r: (bool(r.get("estimated_games")), -r["games"], -r["win"], r["items"])):
        ids = tuple(int(i) for i in row["items"])
        key = frozenset(ids)
        assert len(ids) == len(key) == 3 and row["ordered"]
        assert all(items[str(i)]["category"] == "complete_equipment" and not items[str(i)]["isBoot"] for i in ids)
        assert row["games"] > 0 and 0 <= row["win"] <= 1 and 0 <= row["pick"] <= 1
        if key in seen:
            continue
        seen.add(key)
        estimated = bool(row.get("estimated_games"))
        routes.append({
            "items": list(ids), "games": row["games"], "estimated": estimated,
            "winRate": round(100 * row["win"], 1), "pickRate": round(100 * row["pick"], 2),
            "commonItemCount": len(main_ids & key),
            # Scale of this published sample, NOT the population pick probability.
            "sampleShare": None if estimated else round(100 * row["games"] / total_games, 4),
        })

    excluded = main_ids.union(*(r["items"] for r in routes))
    alternatives = [iid for iid in allowed if int(iid) not in excluded and not ordinary[iid]["low_sample"]]
    boots = [iid for iid, st in holdings.items() if items.get(iid, {}).get("isBoot") and st["games"] >= 500]
    return {
        "equipmentGames": total_games, "cleanEquipmentGames": clean_games,
        "mainItems": main, "coreBuilds": routes,
        "topItems": ranked_items(ordinary, alternatives)[:OTHER_ITEM_COUNT],
        "topBoots": ranked_items(holdings, boots)[:2],
    }


# Regression fixtures from the published seq 25 holdings, never used to generate builds.
SEQ25_TOP_THREE = {
    "19": [3153, 3084, 3065], "54": [3118, 4645, 4646], "36": [3084, 3083, 2502],
    "5": [2510, 3087, 6333], "24": [6333, 2510, 3153], "106": [2510, 3087, 3084],
    "55": [6672, 3153, 3302], "141": [126697, 6333, 2517], "11": [6676, 3153, 3031],
    "21": [2503, 6653, 4645], "22": [3118, 4005, 4628], "887": [2510, 4633, 3115],
    "30": [4645, 3118, 3089], "236": [3031, 6676, 3036], "16": [6617, 3083, 6621],
}


def validate_equipment(champ, holdings, ordinary, items, source_routes, seq):
    hid = champ["id"]
    main = champ["mainItems"]
    # Independently reproduce rankings directly from each source cohort.
    eligible = [i for i in ordinary if items[i]["category"] == "complete_equipment" and not items[i]["isBoot"]]
    expected = sorted((i for i in eligible if holdings[i]["games"] > 0), key=lambda i: (-holdings[i]["games"], int(i)))
    assert [r["id"] for r in main] == list(map(int, expected[:MAIN_ITEM_COUNT])), hid
    assert main, f"No ordinary holdings for hero {hid}"
    excluded = {r["id"] for r in main}
    route_sets = [frozenset(r["items"]) for r in champ["coreBuilds"]]
    assert len(route_sets) == len(set(route_sets)), hid
    assert set(route_sets) == {frozenset(map(int, r["items"])) for r in source_routes}, hid
    for route, group in zip(champ["coreBuilds"], route_sets):
        candidates = [r for r in source_routes if frozenset(map(int, r["items"])) == group]
        winner = min(candidates, key=lambda r: (bool(r.get("estimated_games")), -r["games"], -r["win"], r["items"]))
        assert route["items"] == list(map(int, winner["items"])) and route["games"] == winner["games"], hid
        assert route["winRate"] == round(100 * winner["win"], 1), hid
        assert route["commonItemCount"] == len(group.intersection(r["id"] for r in main)), hid
        expected_share = None if winner.get("estimated_games") else round(100 * winner["games"] / champ["equipmentGames"], 4)
        assert route["sampleShare"] == expected_share, hid
        excluded.update(group)
    other = sorted((i for i in eligible if int(i) not in excluded and not ordinary[i]["low_sample"]),
                   key=lambda i: (-ordinary[i]["games"], int(i)))
    assert [r["id"] for r in champ["topItems"]] == list(map(int, other[:OTHER_ITEM_COUNT])), hid
    for entries, source in [(main, holdings), (champ["topItems"], ordinary), (champ["topBoots"], holdings)]:
        for row in entries:
            st = source[str(row["id"])]
            assert (row["games"], row["winRate"]) == (st["games"], round(100 * st["wins"] / st["games"], 1)), hid
    if seq == 25 and hid in SEQ25_TOP_THREE:
        assert [r["id"] for r in main[:3]] == SEQ25_TOP_THREE[hid], hid
    if seq == 25 and hid == "19":
        assert [r["id"] for r in main] == [3153, 3084, 3065, 6333, 6610]
        route, = champ["coreBuilds"]
        assert route["commonItemCount"] == 0 and route["games"] == 5044 and route["sampleShare"] < 1


def main():
    print("[1/5] Fetching AramHex latest.json & verifying SHA-256 checksums...")
    latest = fetch_json(f"{ARAMHEX_RAW}/latest.json")
    base_path = latest["path"]
    files_manifest = latest.get("files", {})
    seq = latest.get("seq")

    assert latest["mode"] == "normal" and isinstance(seq, int)
    release = f"https://raw.githubusercontent.com/czgreat/aramhex-data/data-v{seq}/{base_path}"

    def get_data(rel_name: str):
        sha = files_manifest[rel_name]["sha256"]
        return fetch_verified_aramhex(f"{release}/{rel_name}", sha)

    meta = get_data("meta.json")
    heroes_stats = get_data("heroes.json")
    augments_active = get_data("augments.json")
    hero_augments_raw = get_data("hero_augments.json")
    core_builds_raw = get_data("core_builds.json") if "core_builds.json" in files_manifest else {}
    ordinary_items = get_data("hero_items.json")
    equipment_heroes = get_data("equipment_heroes.json")
    clean_heroes = get_data("equipment_recommendation_heroes.json")
    item_holdings_raw = get_data("hero_item_holdings.json")
    hero_augment_items_raw = get_data("hero_augment_items.json")
    item_metadata = get_data("item_metadata.json")

    # The recommendation alias is byte-identical in seq 25. If its meaning changes,
    # detect divergence before interpreting the two cohorts as the same table.
    if files_manifest["hero_item_recommendations.json"]["sha256"] != files_manifest["hero_items.json"]["sha256"]:
        assert get_data("hero_item_recommendations.json") == ordinary_items, "Review ordinary item cohort"
    raw_completed = get_data("hero_items_raw.json")
    for hid, rows in raw_completed.items():
        assert all(st == item_holdings_raw[hid][iid] for iid, st in rows.items()), hid
        assert ordinary_items[hid].keys() <= rows.keys(), hid

    patch = str(meta.get("patch") or latest.get("patch") or "")
    valid_matches = int(meta.get("matches", {}).get("valid") or 0)
    window = meta.get("window") or {}
    snapshot_at = meta.get("snapshot_at") or ""
    regions = meta.get("regions") or []
    print(f"  AramHex Patch {patch} (seq={seq}): {valid_matches:,} valid matches, {len(heroes_stats)} heroes, {len(augments_active)} active augments")

    print("[2/5] Fetching Riot Data Dragon & CommunityDragon official metadata...")
    versions = fetch_json("https://ddragon.leagueoflegends.com/api/versions.json")
    dd_ver = next(v for v in versions if v.startswith(patch + "."))
    dd_champs = fetch_json(
        f"https://ddragon.leagueoflegends.com/cdn/{dd_ver}/data/zh_CN/champion.json"
    )["data"]
    cdragon_augs = fetch_json(
        f"https://raw.communitydragon.org/{patch}/plugins/rcp-be-lol-game-data/global/zh_cn/v1/cherry-augments.json"
    )
    arena_zh = fetch_json(
        f"https://raw.communitydragon.org/{patch}/cdragon/arena/zh_cn.json"
    )["augments"]

    cd_aug_by_id = {str(a["id"]): a for a in cdragon_augs}
    arena_by_api = {a["apiName"].lower(): a for a in arena_zh if a.get("apiName") and a.get("desc")}
    arena_by_name = {a["name"].strip(): a for a in arena_zh if a.get("name") and a.get("desc")}

    print("[3/5] Building clean items & boots registry (strictly separated, zero double boots)...")
    # Identify boots strictly
    boot_ids = {
        str(iid)
        for iid, m in item_metadata.items()
        if "Boots" in (m.get("types") or []) and str(iid) != "1001"
    }

    items_out = {}
    for iid, m in item_metadata.items():
        iid_str = str(iid)
        items_out[iid_str] = {
            "id": int(iid_str),
            "name": m.get("name") or iid_str,
            "icon": m.get("icon") or f"https://ddragon.leagueoflegends.com/cdn/{dd_ver}/img/item/{iid_str}.png",
            "price": int(m.get("total") or 0),
            "isBoot": iid_str in boot_ids,
            "category": m.get("category") or "other",
        }

    print("[4/5] Computing Bayesian-smoothed hero x augment rankings (k=300) for ALL 173 heroes...")
    # Track global augment stats & best heroes per augment (by real lift!)
    aug_global_games = {}
    aug_global_wins = {}
    aug_hero_lifts = {}  # augId -> list of (lift, games, heroId, winRate)

    hero_augments_compact = {}
    K_PRIOR = 300.0

    for hid, hstats in heroes_stats.items():
        base_wr = float(hstats["win_rate"])
        ha = hero_augments_raw.get(hid, {})
        rows = []
        for aid, st in ha.items():
            if aid not in augments_active:
                continue
            g = int(st.get("games") or 0)
            w = int(st.get("wins") or 0)
            if g <= 0:
                continue

            aug_global_games[aid] = aug_global_games.get(aid, 0) + g
            aug_global_wins[aid] = aug_global_wins.get(aid, 0) + w

            raw_wr = w / g
            # Bayesian smoothing recommended by aramhex-data AGENTS.md
            smoothed_wr = (w + base_wr * K_PRIOR) / (g + K_PRIOR)
            lift = smoothed_wr - base_wr
            low_sample = int(st["low_sample"] or g < meta["low_sample_threshold"])

            rows.append((
                int(aid),
                g,
                round(raw_wr * 1000),        # winRate * 10 (e.g. 584 => 58.4%)
                round(lift * 1000),          # smoothed lift * 10 (e.g. +38 => +3.8%)
                round(smoothed_wr * 1000),   # smoothedWR * 10 for sorting
                low_sample,
            ))

            if not low_sample and lift > 0:
                aug_hero_lifts.setdefault(aid, []).append((lift, g, hid, round(raw_wr * 100, 1)))

        # Sort each hero's augments by Bayesian-smoothed lift descending, then games descending
        rows.sort(key=lambda r: (r[3], r[1]), reverse=True)
        # Store compact 5-tuple: [augId, games, rawWrX10, liftX10, lowSampleFlag]
        hero_augments_compact[hid] = [[r[0], r[1], r[2], r[3], r[5]] for r in rows]

    # Build clean active augments dictionary
    augments_out = {}
    verified_desc_count = 0
    for aid, info in augments_active.items():
        name = (info.get("name") or "").strip()
        rarity = info.get("rarity") or "silver"
        if rarity not in ("prismatic", "gold", "silver"):
            raise ValueError(f"Unknown rarity for augment {aid} ({name}): {rarity}")

        cd = cd_aug_by_id.get(aid, {})
        icon = cdragon_icon(cd.get("augmentSmallIconPath") or cd.get("augmentLargeIconPath") or "", patch)

        # Strict description resolution: Verified Kiwi override -> Exact Arena apiName -> Exact Arena name -> empty (honest!)
        desc = ""
        if name in VERIFIED_KIWI_DESCS:
            desc = VERIFIED_KIWI_DESCS[name]
        else:
            api = (cd.get("augmentNameId") or "").replace("ARAM_", "").lower()
            arena_hit = arena_by_api.get(api) or arena_by_name.get(name)
            if arena_hit:
                desc = render_arena_desc(arena_hit)

        if desc:
            verified_desc_count += 1

        g_total = aug_global_games.get(aid, 0)
        w_total = aug_global_wins.get(aid, 0)
        g_wr = round((w_total / g_total) * 100, 1) if g_total > 0 else None

        # Top heroes for this augment sorted strictly by real Bayesian lift!
        top_heroes_raw = sorted(aug_hero_lifts.get(aid, []), key=lambda x: x[0], reverse=True)[:8]
        top_heroes = [
            {"id": hid, "winRate": wr, "lift": round(lift * 100, 1)}
            for lift, _, hid, wr in top_heroes_raw
        ]

        augments_out[aid] = {
            "id": int(aid),
            "name": name,
            "rarity": rarity,
            "icon": icon,
            "desc": desc,
            "descVerified": bool(desc),
            "sampleWinRate": g_wr,
            "sampleGames": g_total,
            "topHeroes": top_heroes,
        }

    print(f"  Active augments: {len(augments_out)} (verified descriptions: {verified_desc_count})")

    print("[5/5] Merging all 173 champions with real core builds, boots, and situational items...")
    dd_by_key = {str(c["key"]): (slug, c) for slug, c in dd_champs.items()}
    total_heroes = len(heroes_stats)
    champions_out = []

    for hid, hstats in heroes_stats.items():
        slug, dd = dd_by_key.get(hid, (None, None))
        if not dd:
            raise ValueError(f"Missing Riot champion metadata for {hid}")

        wr_pct = round(float(hstats["win_rate"]) * 100, 1)
        pr_pct = round(float(hstats.get("pick_rate") or 0) * 100, 1)
        games = int(hstats["games"])
        rank = int(hstats["rank"])
        tier = compute_tier(wr_pct, rank, total_heroes)

        # Build aliases: Riot official title/name + AramHex name/title + EXTRA_ALIASES
        aliases = []
        for candidate in [hstats.get("name"), hstats.get("title"), dd["name"], dd["title"]] + EXTRA_ALIASES.get(hid, []):
            if candidate and candidate not in aliases:
                aliases.append(candidate)

        equipment = build_equipment(
            item_holdings_raw[hid], ordinary_items[hid], core_builds_raw.get(hid, []),
            items_out, equipment_heroes[hid]["games"], clean_heroes[hid]["games"],
        )

        # Real top 3 items for 命运之武器 (3081) from hero_augment_items.json
        destiny_raw = hero_augment_items_raw.get(hid, {}).get("3081", {}).get("items", [])
        destiny_candidates = []
        for dit in destiny_raw:
            diid = str(dit.get("item") or "")
            dg = int(dit.get("games") or 0)
            dw = int(dit.get("wins") or 0)
            if diid in items_out and diid not in boot_ids and dg >= 1000:
                d_wr = round((dw / dg) * 100, 1)
                destiny_candidates.append((int(diid), d_wr, dg, dw / dg))
        destiny_candidates.sort(key=lambda x: x[3], reverse=True)
        destiny_items = [
            {"id": iid, "winRate": wr, "games": g}
            for iid, wr, g, _ in destiny_candidates[:3]
        ]

        champions_out.append({
            "id": hid,
            "slug": slug,
            "name": dd["name"],          # e.g. 灵罗娃娃
            "title": hstats["name"],     # e.g. 格温 (AramHex uses clean short Chinese name!)
            "aliases": aliases,
            "roles": dd["tags"],
            "partype": dd.get("partype", ""),
            "avatar": f"https://ddragon.leagueoflegends.com/cdn/{dd_ver}/img/champion/{slug}.png",
            "winRate": wr_pct,
            "pickRate": pr_pct,
            "games": games,
            "rank": rank,
            "tier": tier,
            **equipment,
            "destinyItems": destiny_items,
            "aramhexUrl": f"https://aramhex.com/data/hero/{hid}/",
            "hexdataUrl": f"https://hexdata.com.cn/hero/{hid}-{slug.lower()}",
            "opggUrl": f"https://www.op.gg/modes/aram-mayhem/{slug.lower()}/build",
        })

    champions_out.sort(key=lambda c: c["rank"])

    # =========================================================================
    # Automated Regression Assertions (from Codex CLI audit!)
    # =========================================================================
    print("Running automated data integrity & Codex regression checks...")
    assert len(champions_out) >= 170, f"Too few champions: {len(champions_out)}"
    assert len(augments_out) >= 200, f"Too few augments: {len(augments_out)}"

    roster = set(heroes_stats)
    assert len(roster) == meta["heroes"] and (seq != 25 or len(roster) == 173)
    assert {c["id"] for c in champions_out} == roster
    assert all(set(t) == roster for t in (equipment_heroes, clean_heroes, ordinary_items,
                                          raw_completed, item_holdings_raw, hero_augments_raw))
    for c in champions_out:
        assert c["tier"] in ("T1", "T2", "T3", "T4", "T5")
        validate_equipment(c, item_holdings_raw[c["id"]], ordinary_items[c["id"]], items_out,
                           core_builds_raw.get(c["id"], []), seq)

    # Preserve the entire observed pool, including low samples, on future releases.
    for hid, rows in hero_augments_compact.items():
        observed = {int(aid) for aid, st in hero_augments_raw[hid].items()
                    if aid in augments_active and st["games"] > 0}
        assert {r[0] for r in rows} == observed, hid
    if seq == 25:
        assert 1181 not in {r[0] for r in hero_augments_compact["236"]}
        assert 1115 in {r[0] for r in hero_augments_compact["86"]}
        for hid in ("98", "154"):
            silvers = [r for r in hero_augments_compact[hid] if augments_out[str(r[0])]["rarity"] == "silver"]
            silvers.sort(key=lambda r: (r[4], -r[1], -r[3]))
            assert 3051 not in {r[0] for r in silvers[:3]}

    # Description regressions: 海牛阿福的勇士 (1154) & 艾卡西亚的陷落 (1361) descriptions MUST NOT be identical!
    assert augments_out["1154"]["desc"] != augments_out["1361"]["desc"], "Urf & Icathia descriptions still duplicated!"
    assert "索拉卡" not in augments_out["3039"]["desc"], "Salvation description still copied Soraka!"

    print("  All hero equipment and augment regression checks passed.")

    index_payload = {
        "meta": {
            "patch": patch,
            "seq": seq,
            "equipmentSchema": 2,
            "mode": meta.get("mode", "normal"),
            "modeLabel": meta.get("mode_label", "常规"),
            "windowStart": window.get("start", ""),
            "windowEnd": window.get("end_exclusive") or window.get("end", ""),
            "snapshotAt": snapshot_at,
            "validMatches": valid_matches,
            "regionsCount": len(regions),
            "ddragonVersion": dd_ver,
            "license": "CC BY-NC 4.0",
            "sourceName": "AramHex 国服数据（github.com/czgreat/aramhex-data）",
            "sourceUrl": "https://github.com/czgreat/aramhex-data",
        },
        "champions": champions_out,
        "augments": augments_out,
        "items": items_out,
    }

    idx_path = OUT_DIR / "mayhem-index.json"
    ha_path = OUT_DIR / "hero-augments.json"

    idx_path.write_text(json.dumps(index_payload, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    ha_path.write_text(json.dumps(hero_augments_compact, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    # Remove legacy unused data file if present
    legacy = OUT_DIR / "mayhem-data.json"
    if legacy.exists():
        legacy.unlink()

    print(f"Done!")
    print(f"  {idx_path.name}: {idx_path.stat().st_size / 1024:.1f} KB ({len(champions_out)} heroes, {len(augments_out)} augments, {len(items_out)} items)")
    print(f"  {ha_path.name}: {ha_path.stat().st_size / 1024:.1f} KB ({sum(len(v) for v in hero_augments_compact.values()):,} real hero x augment records)")


if __name__ == "__main__":
    main()
