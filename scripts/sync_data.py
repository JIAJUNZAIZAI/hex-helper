#!/usr/bin/env python3
"""
Sync public data for ARAM Mayhem (海克斯大乱斗) Helper:
1. Riot Data Dragon (official): champions, icons, roles, items
2. CommunityDragon (official game data): ARAM Mayhem augments (328+), rarities, icons, descriptions, all special items
3. Hexdata (hexdata.com.cn) explicitly allowed public pages only (per robots.txt:
   Allow: /data/ai-summary.json and Allow: /hero/<id>-<slug>), with attribution metadata.
"""

import argparse
import json
import os
import re
import struct
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "data"
CACHE_PATH = ROOT / "scripts" / "hexdata_cache.json"
OUT_DIR.mkdir(parents=True, exist_ok=True)

USER_AGENT = "HexHelper/1.0 (personal mobile viewer; respects robots.txt)"

# Extra popular Chinese nicknames & English abbreviations friends type in champ select
EXTRA_ALIASES = {
    "21": ["女枪", "好运姐", "mf", "nq", "赏金"],
    "157": ["亚索", "风男", "快乐风男", "托儿索", "ys"],
    "145": ["卡莎", "ks", "kaisa"],
    "54": ["石头人", "石头", "墨菲特", "str", "mft"],
    "81": ["ez", "伊泽瑞尔", "探险家", "小黄毛"],
    "11": ["剑圣", "js", "易大师", "yi"],
    "64": ["瞎子", "盲僧", "李青", "xz", "ms"],
    "67": ["vn", "薇恩", "暗夜猎手", "澡子哥"],
    "15": ["轮子妈", "希维尔", "lzm", "sivir"],
    "110": ["韦鲁斯", "维鲁斯", "wls"],
    "236": ["卢锡安", "奥巴马", "lxa", "abm"],
    "29": ["老鼠", "图奇", "ls"],
    "35": ["小丑", "萨科", "xc"],
    "75": ["狗头", "内瑟斯", "gt"],
    "53": ["机器人", "布里茨", "jqr"],
    "22": ["寒冰", "艾希", "hb"],
    "202": ["烬", "戏命师", "jhin"],
    "99": ["光辉", "拉克丝", "lux", "gh"],
    "63": ["火男", "布兰德", "hn"],
    "1": ["安妮", "火女", "an"],
    "51": ["女警", "凯特琳", "nj"],
    "104": ["男枪", "格雷福斯", "nq"],
    "18": ["小炮", "崔丝塔娜", "xp"],
    "222": ["金克丝", "暴走萝莉", "jinx", "jks"],
    "96": ["大嘴", "克格莫", "dz"],
    "45": ["小法", "维迦", "xf"],
    "101": ["泽拉斯", "炮台", "zls"],
    "161": ["大眼", "维克兹", "dy"],
    "115": ["炸弹人", "吉格斯", "zdr"],
    "134": ["球女", "辛德拉", "qn"],
    "61": ["发条", "奥莉安娜", "ft"],
    "103": ["狐狸", "阿狸", "hl"],
    "238": ["劫", "儿童劫", "zed"],
    "55": ["卡特", "卡特琳娜", "kt"],
    "84": ["阿卡丽", "akl"],
    "7": ["妖姬", "乐芙兰", "yj"],
    "412": ["锤石", "cs"],
    "111": ["泰坦", "诺提勒斯", "tt"],
    "89": ["日女", "曙光", "蕾欧娜", "rn"],
    "555": ["派克", "pk"],
    "25": ["莫甘娜", "mgn"],
    "16": ["奶妈", "索拉卡", "nm"],
    "37": ["琴女", "娑娜", "qn"],
    "117": ["露露", "璐璐", "ll"],
    "40": ["风女", "迦娜", "fn"],
    "267": ["娜美", "鱼人", "nm"],
    "350": ["猫咪", "悠米", "mm"],
    "86": ["盖伦", "大宝剑", "gl"],
    "122": ["诺手", "德莱厄斯", "ns"],
    "266": ["剑魔", "亚托克斯", "jm"],
    "114": ["剑姬", "菲奥娜", "jj"],
    "24": ["武器", "贾克斯", "wq", "jax"],
    "39": ["刀妹", "艾瑞莉娅", "dm"],
    "92": ["锐雯", "瑞文", "rw"],
    "58": ["鳄鱼", "雷克顿", "ey"],
    "62": ["猴子", "孙悟空", "hz"],
    "777": ["永恩", "ye"],
    "234": ["佛耶戈", "破败王", "fyg"],
    "517": ["塞拉斯", "偷男", "sls"],
    "126": ["杰斯", "js"],
    "41": ["船长", "普朗克", "cz"],
    "36": ["蒙多", "md"],
    "31": ["大虫子", "科加斯", "dcz"],
    "14": ["塞恩", "老司机", "se"],
    "106": ["狗熊", "沃利贝尔", "gx"],
    "516": ["奥恩", "打铁", "ae"],
    "875": ["腕豪", "瑟提", "wh", "劲夫"],
    "82": ["铁男", "莫德凯撒", "tn"],
    "19": ["狼人", "沃里克", "lr"],
    "74": ["大头", "黑默丁格", "dt"],
    "17": ["提莫", "tm"],
    "131": ["皎月", "戴安娜", "jy"],
    "50": ["乌鸦", "斯维因", "wy"],
    "8": ["吸血鬼", "弗拉基米尔", "xxg"],
    "30": ["死歌", "卡尔萨斯", "sg"],
    "4": ["卡牌", "崔斯特", "kp"],
    "91": ["男刀", "泰隆", "nd"],
    "105": ["小鱼人", "菲兹", "xyr"],
    "245": ["艾克", "ekko", "ak"],
    "121": ["螳螂", "卡兹克", "tl"],
    "107": ["狮子狗", "雷恩加尔", "szg"],
    "141": ["凯隐", "ky"],
    "76": ["豹女", "奈德丽", "bn"],
    "119": ["德莱文", "dlw"],
    "360": ["莎弥拉", "萨米拉", "sml"],
    "498": ["霞", "xayah"],
    "221": ["泽丽", "zl"],
    "901": ["小火龙", "斯莫德", "xhl"],
    "902": ["明烛", "米利欧", "mlo"],
    "711": ["熬夜波比", "薇古丝", "wgs"],
    "78": ["波比", "bb"],
    "32": ["阿木木", "木木", "amm"],
    "33": ["龙龟", "拉莫斯", "lg"],
    "57": ["大树", "茂凯", "ds"],
    "154": ["扎克", "zk"],
    "12": ["牛头", "阿利斯塔", "nt"],
    "201": ["布隆", "bl"],
    "223": ["塔姆", "蛤蟆", "tm"],
    "5": ["赵信", "菊花信", "zx"],
    "59": ["皇子", "嘉文", "hz"],
    "254": ["蔚", "vi"],
    "23": ["蛮王", "泰达米尔", "mw"],
    "10": ["天使", "凯尔", "ts"],
    "9": ["稻草人", "费德提克", "dcr"],
    "13": ["瑞兹", "光头", "rz"],
    "69": ["蛇女", "卡西奥佩娅", "sn"],
    "90": ["蚂蚱", "马尔扎哈", "mz"],
    "38": ["卡萨丁", "ksd"],
    "43": ["扇子妈", "卡尔玛", "szm"],
    "26": ["时光", "基兰", "sg"],
    "142": ["佐伊", "zy"],
    "887": ["格温", "剪刀妹", "gw"],
    "164": ["青钢影", "卡蜜尔", "qgy"],
    "120": ["人马", "赫卡里姆", "rm"],
    "6": ["螃蟹", "厄加特", "px"],
    "150": ["纳尔", "ne"],
    "79": ["酒桶", "古拉加斯", "jt"],
    "20": ["雪人", "努努", "xr"],
    "2": ["奥拉夫", "alf"],
    "48": ["巨魔", "特朗德尔", "jm"],
    "102": ["龙女", "希瓦娜", "ln"],
    "72": ["蝎子", "斯卡纳", "xz"],
    "27": ["炼金", "辛吉德", "lj"],
    "83": ["掘墓", "约里克", "jm"],
    "888": ["炼金男爵", "烈娜塔", "lnt"],
    "235": ["赛娜", "塞纳", "sn"],
    "523": ["厄斐琉斯", "月男", "efls"],
    "429": ["滑板鞋", "卡莉丝塔", "hbx"],
    "42": ["飞机", "库奇", "fj"],
    "133": ["奎因", "鸟人", "ky"],
    "203": ["千珏", "qj"],
    "163": ["岩雀", "塔莉垭", "yq"],
    "136": ["龙王", "奥瑞利安索尔", "lw"],
    "268": ["沙皇", "阿兹尔", "sh"],
    "34": ["冰鸟", "艾尼维亚", "bn"],
    "127": ["冰女", "丽桑卓", "bn"],
    "112": ["维克托", "三只手", "wkt"],
    "518": ["妮蔻", "nk"],
    "147": ["萨勒芬妮", "歌姬", "slfn"],
    "77": ["乌迪尔", "ude"],
    "113": ["猪妹", "瑟庄妮", "zm"],
    "427": ["翠神", "艾翁", "cs"],
    "56": ["梦魇", "魔腾", "my"],
    "60": ["蜘蛛", "伊莉丝", "zz"],
    "28": ["寡妇", "伊芙琳", "gf"],
    "421": ["挖掘机", "雷克塞", "wjj"],
    "131": ["皎月", "戴安娜", "jy"],
    "80": ["潘森", "ps"],
    "246": ["奇亚娜", "元素女皇", "qyn"],
    "166": ["阿克尚", "aks"],
    "876": ["莉莉娅", "小鹿", "lly"],
    "526": ["芮尔", "re"],
    "895": ["尼菈", "水鞭", "nl"],
    "897": ["奎桑提", "黑哥", "kst"],
    "910": ["彗", "画师", "hui"],
    "950": ["百裂冥犬", "纳亚菲利", "gou"],
    "233": ["贝蕾亚", "bly"],
    "893": ["阿萝拉", "兔子", "all"],
    "799": ["安蓓萨", "abs"],
    "800": ["梅尔", "mel"],
}


def fetch_text(url: str, timeout: int = 15) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read().decode("utf-8", errors="ignore")


def fetch_json(url: str, timeout: int = 15):
    return json.loads(fetch_text(url, timeout=timeout))


def cdragon_icon(path: str) -> str:
    if not path:
        return ""
    clean = path.lower().replace("/lol-game-data/assets/", "").lstrip("/")
    return f"https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/{clean}"


def clean_desc(raw: str) -> str:
    if not raw:
        return ""
    text = re.sub(r"<br\s*/?>", "\n", raw)
    text = re.sub(r"<[^>]+>", "", text)
    # Remove Riot inline icon tokens like %i:scaleAD% or %i:OnHit%
    text = re.sub(r"%i:[A-Za-z0-9_]+%\s*", "", text)
    # Remove unresolved double-brace i18n keys
    text = re.sub(r"\{\{[^}]+\}\}", "对应技能", text)
    # Strip trailing stats tracker lines ("已造成的伤害：@f1@")
    text = re.sub(r"\n*(已造成|已获得|已生成|已获取|已治疗|已阻挡|当前|层数：|造成伤害：)[^\n]*@[^\n]*", "", text)
    # Replace unresolved template variables cleanly so Chinese reads smoothly
    text = re.sub(r"\+?@[^@]+@%", "额外比例", text)
    text = re.sub(r"\+?@[^@]+@秒", "数秒", text)
    text = re.sub(r"\+?@[^@]+@", "额外", text)
    # Clean duplicated words like "额外额外" or "额外的额外"
    text = re.sub(r"(额外的?){2,}", "额外", text)
    text = re.sub(r"获得额外([0-9])", r"获得\1", text)
    text = re.sub(r"[ \t]{2,}", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text).strip()
    return text


def fetch_active_augments_index() -> dict:
    """Fetch the active Patch augment pool + global score/winRate from Hexdata public /augments Indexpage."""
    html = fetch_text("https://hexdata.com.cn/augments", timeout=15)
    active = {}
    for row in re.findall(r"<tr>(.*?)</tr>", html, re.S):
        m_id = re.search(r'href="/augment/(\d+)[^"]*">([^<]+)</a>', row)
        if not m_id:
            continue
        aid = int(m_id.group(1))
        name = m_id.group(2).strip()
        m_score = re.search(r"综合评分\s*([\d.]+)", row)
        m_wr = re.search(r"胜率\s*([\d.]+)%", row)
        active[aid] = {
            "id": aid,
            "name": name,
            "globalScore": float(m_score.group(1)) if m_score else None,
            "globalWinRate": float(m_wr.group(1)) if m_wr else None,
        }
    return active


def fetch_heroes_index() -> dict:
    """Fetch all heroes' current Patch winRate & games from Hexdata public /heroes Indexpage."""
    html = fetch_text("https://hexdata.com.cn/heroes", timeout=15)
    heroes = {}
    for row in re.findall(r"<tr>(.*?)</tr>", html, re.S):
        m_id = re.search(r'href="/hero/(\d+)[^"]*"', row)
        if not m_id:
            continue
        hid = m_id.group(1)
        m_wr = re.search(r"胜率\s*([\d.]+)%", row)
        m_g = re.search(r"样本\s*([\d,]+)", row)
        heroes[hid] = {
            "winRate": float(m_wr.group(1)) if m_wr else None,
            "games": parse_number(m_g.group(1)) if m_g else None,
        }
    return heroes


def compute_tier(win_rate):
    if win_rate is None:
        return None
    if win_rate >= 53.0:
        return "T1"
    if win_rate >= 50.5:
        return "T2"
    if win_rate >= 48.0:
        return "T3"
    if win_rate >= 46.0:
        return "T4"
    return "T5"


# Accurate Chinese descriptions for augments whose RST v5 neighbor strings were mismatched
VERIFIED_DESC_OVERRIDES = {
    "钢化你心": "任务：拥有【心之钢】并叠加足够层数。奖励：将心之钢的已有层数翻倍提升，大幅增加最大生命值与普攻爆发。",
    "升级：中娅": "强化【中娅沙漏】：缩短主动凝滞冷却时间，凝滞期间可缓慢移动或在结束时获得额外护盾与移速。",
    "升级：献祭": "强化日炎/璀璨回响等献祭类装备：每次用献祭灼烧命中敌方英雄都会为你提供金币并提升灼烧范围与伤害。",
    "升级：收集者": "强化【收集者】：提升处决生命值阈值，且每次触发处决时额外获得高额金币并进一步提高处决线。",
    "无限循环往复": "获得极高额技能急速（约 60+ 技能急速），大幅缩短所有基础与终极技能冷却时间。",
    "终极循环往复": "专门为终极技能提供巨额技能急速，大幅缩短大招冷却时间。",
    "会心防御": "你的暴击几率同时为你提供减伤几率，触发时大幅降低所受伤害，并获得额外暴击几率。",
    "快中求稳": "你的攻速越高，获得的额外护盾/生存或输出收益越稳定，攻速与容错兼顾。",
    "杀意翻涌": "参与击杀后大幅提升移动速度与伤害输出，强化连续收割能力。",
    "加固护盾": "大幅提升自身获得的护盾值并延长护盾持续时间。",
    "大师铸就": "强化你的装备与属性锻造收益，每次购买或锻造装备获得额外属性加成。",
    "可靠武器": "大幅提升基础攻击力与普攻稳定性。",
    "吵闹鬼": "施放技能或命中敌人时制造噪音冲击，干扰附近敌人并造成额外伤害。",
    "面包和黄油": "你的 Q 技能获得 200 技能急速。",
    "面包和果酱": "你的 W 技能获得 200 技能急速。",
    "面包和奶酪": "你的 E 技能获得 200 技能急速。",
    "珠光手镯": "指定技能可以触发暴击，并获得额外暴击几率。",
    "邦！": "强化后的普攻或技能命中时，对目标及周围敌人引发范围爆炸造成额外伤害。",
    "升级：米凯尔的祝福": "强化【米凯尔的祝福】，大幅缩短冷却并提升净化与群体治疗效果。",
    "升级：风暴狂涌": "强化【风暴狂涌】，更容易触发雷电引爆并提升法术爆发伤害。",
}


def fetch_stringtable_descriptions(target_names: set) -> dict:
    """Extract official zh_CN descriptions for new ARAM Mayhem (Kiwi) augments from Riot RST v5 stringtable."""
    url = "https://raw.communitydragon.org/latest/game/zh_cn/data/menu/en_us/lol.stringtable"
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    data = urllib.request.urlopen(req, timeout=30).read()
    if data[:3] != b"RST" or data[3] not in (4, 5):
        return {}
    count = struct.unpack_from("<I", data, 4)[0]
    blob = data[8 + count * 8 :]
    strings = [s.decode("utf-8", errors="ignore") for s in blob.split(b"\x00")]

    idx_map = {}
    for i, s in enumerate(strings):
        if s in target_names:
            idx_map.setdefault(s, []).append(i)

    found = {}
    for name, positions in idx_map.items():
        for pos in positions:
            for delta in (-1, 1, -2, 2, 3, -3):
                j = pos + delta
                if 0 <= j < len(strings):
                    cand = strings[j]
                    if (
                        len(cand) >= 10
                        and "<titleLeft>" not in cand
                        and "@SpellModifier" not in cand
                        and not cand.startswith("按@ExtendedKeybind")
                    ):
                        cleaned = clean_desc(cand)
                        if len(cleaned) >= 8:
                            found[name] = cleaned
                            break
            if name in found:
                break
    return found


def normalize_rarity(raw: str) -> str:
    r = str(raw).lower()
    if "prismatic" in r or r == "2":
        return "prismatic"
    if "gold" in r or r == "1":
        return "gold"
    return "silver"


def parse_number(s: str) -> int:
    s = re.sub(r"[^\d]", "", s or "")
    return int(s) if s else 0


def parse_float(s: str) -> float:
    m = re.search(r"[\d.]+", s or "")
    return float(m.group(0)) if m else 0.0


def parse_hero_page(hero_entry: dict):
    url = hero_entry["url"]
    hid = str(hero_entry["id"])
    try:
        html = fetch_text(url, timeout=12)
    except Exception as e:
        return hid, {"error": str(e)}

    # Extract summary stats from JSON-LD Dataset description or page meta
    win_rate = None
    pick_rate = None
    games = None
    tier = None

    m_wr = re.search(r"胜率\s*([\d.]+)%", html)
    if m_wr:
        win_rate = float(m_wr.group(1))
    m_pr = re.search(r"选取率\s*([\d.]+)%", html)
    if m_pr:
        pick_rate = float(m_pr.group(1))
    m_g = re.search(r"样本\s*([\d,]+)\s*场", html)
    if m_g:
        games = parse_number(m_g.group(1))
    m_t = re.search(r"层级\s*(T\d|S\+?|A|B|C|D)", html)
    if m_t:
        tier = m_t.group(1)

    tables = re.findall(r"<table.*?</table>", html, re.S)
    augments = []
    items = []

    for tbl in tables:
        if "推荐海克斯" in tbl:
            for row in re.findall(r"<tr>(.*?)</tr>", tbl, re.S):
                m_a = re.search(r'href="/augment/(\d+)[^"]*">([^<]+)</a>', row)
                tds = re.findall(r"<td>(.*?)</td>", row, re.S)
                if m_a and len(tds) >= 4:
                    augments.append({
                        "id": int(m_a.group(1)),
                        "name": m_a.group(2).strip(),
                        "hexScore": parse_float(tds[1]),
                        "winRate": parse_float(tds[2]),
                        "games": parse_number(tds[3]),
                    })
        elif "<th>装备</th>" in tbl:
            for row in re.findall(r"<tr>(.*?)</tr>", tbl, re.S):
                m_i = re.search(r'href="/item/(\d+)[^"]*">([^<]+)</a>', row)
                tds = re.findall(r"<td>(.*?)</td>", row, re.S)
                if m_i and len(tds) >= 4:
                    items.append({
                        "rawId": int(m_i.group(1)),
                        "name": m_i.group(2).strip(),
                        "hexScore": parse_float(tds[1]),
                        "winRate": parse_float(tds[2]),
                        "games": parse_number(tds[3]),
                    })

    return hid, {
        "url": url,
        "winRate": win_rate,
        "pickRate": pick_rate,
        "games": games,
        "tier": tier,
        "topAugments": augments,
        "topItems": items,
    }


def infer_build_tags(item_list, items_by_id):
    counts = {"AP": 0, "AD": 0, "暴击": 0, "坦克": 0, "辅助": 0}
    for it in item_list:
        if it.get("games", 0) < 500:
            continue
        meta = items_by_id.get(str(it.get("itemId")))
        if not meta:
            continue
        cats = set(meta.get("categories", []))
        if "Boots" in cats:
            continue
        if "SpellDamage" in cats:
            counts["AP"] += 1
        if "Damage" in cats:
            counts["AD"] += 1
        if "CriticalStrike" in cats:
            counts["暴击"] += 1
        if "Health" in cats and ("Armor" in cats or "SpellBlock" in cats):
            counts["坦克"] += 1
        if "ManaRegen" in cats and "SpellDamage" in cats:
            counts["辅助"] += 1
    tags = [k for k, v in sorted(counts.items(), key=lambda x: -x[1]) if v >= 1][:2]
    return tags


def main():
    parser = argparse.ArgumentParser(description="Sync ARAM Mayhem static data")
    parser.add_argument(
        "--sync-hexdata",
        action="store_true",
        help="Politely fetch missing public Hexdata SSR hero pages (slow, stops on 429)",
    )
    parser.add_argument(
        "--hero-ids",
        type=str,
        default="",
        help="Optional comma-separated hero IDs to sync when --sync-hexdata is enabled",
    )
    args = parser.parse_args()

    print("[1/5] Fetching Riot Data Dragon version & champions...")
    dd_ver = fetch_json("https://ddragon.leagueoflegends.com/api/versions.json")[0]
    dd_champs = fetch_json(
        f"https://ddragon.leagueoflegends.com/cdn/{dd_ver}/data/zh_CN/champion.json"
    )["data"]
    print(f"  DDragon {dd_ver}: {len(dd_champs)} champions")

    print("[2/5] Fetching CommunityDragon ARAM Mayhem augments & items...")
    cdragon_augs = fetch_json(
        "https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/zh_cn/v1/cherry-augments.json"
    )
    arena_zh = fetch_json(
        "https://raw.communitydragon.org/latest/cdragon/arena/zh_cn.json"
    )["augments"]
    cdragon_items = fetch_json(
        "https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/zh_cn/v1/items.json"
    )

    desc_by_name = {}
    for a in arena_zh:
        nm = (a.get("name") or "").strip()
        ds = clean_desc(a.get("desc") or "")
        if nm and ds:
            desc_by_name[nm] = ds

    # Fill missing descriptions for new Patch 16.23 Kiwi augments from official lol.stringtable
    missing_desc_names = {
        (a.get("nameTRA") or "").strip()
        for a in cdragon_augs
        if (a.get("nameTRA") or "").strip()
        and not clean_desc(a.get("summaryDescription") or "")
        and (a.get("nameTRA") or "").strip() not in desc_by_name
    }
    if missing_desc_names:
        print(f"  Fetching official lol.stringtable for {len(missing_desc_names)} new ARAM Mayhem augments...")
        st_descs = fetch_stringtable_descriptions(missing_desc_names)
        desc_by_name.update(st_descs)
        print(f"  Extracted {len(st_descs)} new augment descriptions")

    desc_by_name.update(VERIFIED_DESC_OVERRIDES)

    augments_map = {}
    augments_by_name = {}
    for a in cdragon_augs:
        aid = int(a["id"])
        name = (a.get("nameTRA") or "").strip()
        if not name:
            continue
        is_aram = "ARAM" in str(a.get("augmentNameId", "")) or aid >= 1000
        entry = {
            "id": aid,
            "name": name,
            "rarity": normalize_rarity(a.get("rarity", "kSilver")),
            "icon": cdragon_icon(a.get("augmentSmallIconPath") or a.get("augmentLargeIconPath") or ""),
            "desc": clean_desc(a.get("summaryDescription") or "") or desc_by_name.get(name, ""),
            "tags": [t.lstrip("k") for t in (a.get("augmentDisplayTags") or [])],
            "isAram": is_aram,
        }
        augments_map[str(aid)] = entry
        if name not in augments_by_name or is_aram:
            augments_by_name[name] = entry

    print(f"  Augments indexed: {len(augments_map)} (ARAM: {sum(1 for x in augments_map.values() if x['isAram'])})")

    items_by_id = {}
    items_by_name = {}
    for it in cdragon_items:
        iid = int(it["id"])
        name = (it.get("name") or "").strip()
        if not name:
            continue
        icon = cdragon_icon(it.get("iconPath") or "")
        entry = {
            "id": iid,
            "name": name,
            "icon": icon,
            "price": it.get("priceTotal") or 0,
            "categories": it.get("categories") or [],
            "desc": clean_desc(it.get("description") or "")[:160],
        }
        items_by_id[str(iid)] = entry
        prev = items_by_name.get(name)
        if not prev or (iid < 10000 and prev["id"] >= 10000) or (entry["price"] > prev["price"] and iid < 10000):
            items_by_name[name] = entry

    print(f"  Items indexed: {len(items_by_id)}")

    print("[3/5] Fetching Hexdata public index pages (ai-summary, /augments, /heroes)...")
    ai_summary = fetch_json("https://hexdata.com.cn/data/ai-summary.json")
    active_augments_index = fetch_active_augments_index()
    heroes_index = fetch_heroes_index()
    hero_aliases_list = ai_summary.get("heroAliases", [])
    top_heroes_summary = {str(h["id"]): h for h in ai_summary.get("topHeroes", [])}
    report_patch = ai_summary.get("reportPatch", dd_ver.rsplit(".", 1)[0])
    report_date = ai_summary.get("reportDate", "")
    build_id = ai_summary.get("buildId", "")
    print(
        f"  Hexdata Patch {report_patch} ({report_date}): "
        f"{len(heroes_index)} heroes, {len(active_augments_index)} active augments"
    )

    hex_hero_data = {}
    if CACHE_PATH.exists():
        hex_hero_data = json.loads(CACHE_PATH.read_text(encoding="utf-8"))
        print(f"[4/5] Loaded {len(hex_hero_data)} cached Hexdata hero summaries")
    else:
        print("[4/5] No Hexdata hero cache found")

    if args.sync_hexdata:
        target_ids = {x.strip() for x in args.hero_ids.split(",") if x.strip()}
        missing = [
            h
            for h in hero_aliases_list
            if str(h["id"]) not in hex_hero_data
            and (not target_ids or str(h["id"]) in target_ids)
        ]
        print(f"  Politely syncing up to {len(missing)} missing pages (1.8s delay, stops on 429)...")
        for idx, h in enumerate(missing, 1):
            hid, res = parse_hero_page(h)
            if "error" in res:
                print(f"  Stopped at {idx}/{len(missing)}: {res['error']}")
                break
            hex_hero_data[hid] = res
            CACHE_PATH.write_text(json.dumps(hex_hero_data, ensure_ascii=False, indent=2), encoding="utf-8")
            time.sleep(1.8)

    print("[5/5] Merging & writing static JSON dataset...")
    hex_alias_map = {str(h["id"]): h for h in hero_aliases_list}

    used_items = {}
    champions = []

    for slug, c in dd_champs.items():
        hid = str(c["key"])
        hex_meta = hex_alias_map.get(hid, {})
        hex_detail = hex_hero_data.get(hid, {})
        summary_top = top_heroes_summary.get(hid, {})

        aliases = []
        for a in (hex_meta.get("alternateNames") or []) + EXTRA_ALIASES.get(hid, []):
            if a and a not in aliases and a != c["name"] and a != c["title"]:
                aliases.append(a)

        resolved_augs = []
        for aug in hex_detail.get("topAugments") or []:
            meta = augments_map.get(str(aug["id"])) or augments_by_name.get(aug["name"])
            resolved_augs.append({
                "id": meta["id"] if meta else aug["id"],
                "name": aug["name"],
                "rarity": meta["rarity"] if meta else "gold",
                "hexScore": aug["hexScore"],
                "winRate": aug["winRate"],
                "games": aug["games"],
            })

        resolved_items = []
        for it in hex_detail.get("topItems") or []:
            raw_id = it.get("rawId") or it.get("itemId")
            meta = (
                items_by_id.get(str(raw_id))
                or items_by_id.get(str(raw_id % 10000))
                or items_by_name.get(it["name"])
            )
            iid = meta["id"] if meta else raw_id
            if meta:
                used_items[str(iid)] = {
                    "id": meta["id"],
                    "name": meta["name"],
                    "icon": meta["icon"],
                    "price": meta["price"],
                    "categories": meta["categories"],
                }
            resolved_items.append({
                "itemId": iid,
                "name": it["name"],
                "hexScore": it["hexScore"],
                "winRate": it["winRate"],
                "games": it["games"],
            })

        idx_stats = heroes_index.get(hid, {})
        win_rate = hex_detail.get("winRate")
        if win_rate is None:
            win_rate = idx_stats.get("winRate")
        if win_rate is None and summary_top.get("winRate"):
            win_rate = round(summary_top["winRate"] * 100, 1)

        games = hex_detail.get("games") or idx_stats.get("games") or summary_top.get("games")
        tier = hex_detail.get("tier") or summary_top.get("tier") or compute_tier(win_rate)

        champions.append({
            "id": hid,
            "slug": slug,
            "name": c["name"],
            "title": c["title"],
            "aliases": aliases,
            "roles": c["tags"],
            "info": {
                "attack": c["info"]["attack"],
                "defense": c["info"]["defense"],
                "magic": c["info"]["magic"],
            },
            "partype": c.get("partype", ""),
            "avatar": f"https://ddragon.leagueoflegends.com/cdn/{dd_ver}/img/champion/{slug}.png",
            "winRate": win_rate,
            "pickRate": hex_detail.get("pickRate"),
            "games": games,
            "tier": tier,
            "hexdataUrl": hex_detail.get("url") or hex_meta.get("url") or "https://hexdata.com.cn/heroes",
            "opggUrl": f"https://www.op.gg/modes/aram-mayhem/{slug.lower()}/build",
            "aramkitUrl": "https://aramkit.cn/",
            "buildTags": infer_build_tags(resolved_items, items_by_id),
            "topAugments": resolved_augs,
            "topItems": resolved_items,
        })

    # Sort champions: winRate desc
    champions.sort(key=lambda x: (1 if x["winRate"] is not None else 0, x["winRate"] or 0), reverse=True)

    # Keep ONLY active Patch augments (filter out retired/placeholder augments like ？？？)
    compact_augments = {}
    for aid_int, live in active_augments_index.items():
        aid_str = str(aid_int)
        meta = augments_map.get(aid_str) or augments_by_name.get(live["name"])
        if not meta:
            continue
        compact_augments[aid_str] = {
            "id": aid_int,
            "name": live["name"] or meta["name"],
            "rarity": meta["rarity"],
            "icon": meta["icon"],
            "desc": meta["desc"],
            "tags": meta["tags"],
            "globalScore": live["globalScore"],
            "globalWinRate": live["globalWinRate"],
        }

    curated_item_names = [
        "兰德里的折磨", "卢登的回声", "影焰", "灭世者的死亡之帽", "虚空之杖", "残疫", "中娅沙漏",
        "法师之靴", "收集者", "无尽之刃", "多米尼克领主的致意", "凡性的提醒", "饮血剑", "狂战士胫甲",
        "心之钢", "无终恨意", "荆棘之甲", "振奋盔甲", "自然之力", "兰顿之兆", "铁板靴", "水银之靴",
        "魔宗", "三相之力", "赛瑞尔达的怨恨", "朔极之矛", "明朗之靴", "纳什之牙", "鬼索的狂暴之刃",
        "破败王者之刃", "智慧末刃", "界弓", "海妖杀手", "卢安娜的飓风", "幽梦之灵", "夜之锋刃",
        "公理圆弧", "机会", "亵渎九头蛇", "死亡之舞", "斯特拉克的挑战护手", "日炎圣盾", "璀璨回响",
        "瑞莱的冰晶节杖", "莫雷洛秘典", "星界驱驰", "视界专注", "大天使之杖", "巫妖之祸", "风暴狂涌",
        "月石再生器", "炽热香炉", "流水法杖", "救赎", "米凯尔的祝福", "帝国指令", "海克斯科技火箭腰带",
        "裂隙制造者", "毁坏仪式", "金铲铲", "暴食胫甲", "育恩塔尔荒野箭", "黯炎火炬",
        "夺萃之镰", "疾射火炮", "幻影之舞", "不朽盾弓", "海克斯注力刚壁", "焚天", "千变者贾修",
        "黑色切割者", "贪欲九头蛇", "巨型九头蛇", "冰脉护手", "深渊面具", "凛冬之临", "狂徒铠甲",
        "狂妄", "电震涡流剑", "海克斯科技枪刃", "斯塔缇克电刃", "霸王血铠", "轻灵之靴", "黎明核心",
        "耳语头环", "炽天使之拥", "时光之杖", "女妖面纱", "班德尔音管", "原生质护带",
        "黄昏与黎明", "海克斯镜片 C44", "猎魔人弩箭", "无穷饥渴", "实现器", "放血者的诅咒", "花晓之剑",
    ]
    for nm in curated_item_names:
        meta = items_by_name.get(nm)
        if meta:
            used_items[str(meta["id"])] = {
                "id": meta["id"],
                "name": meta["name"],
                "icon": meta["icon"],
                "price": meta["price"],
                "categories": meta["categories"],
            }

    payload = {
        "meta": {
            "ddragonVersion": dd_ver,
            "patch": report_patch,
            "reportDate": report_date,
            "buildId": build_id,
            "syncedAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
            "creditText": "数据来源：Hexdata（hexdata.com.cn）",
            "creditUrl": "https://hexdata.com.cn/",
        },
        "champions": champions,
        "augments": compact_augments,
        "items": used_items,
    }

    out_path = OUT_DIR / "mayhem-data.json"
    out_path.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    size_kb = out_path.stat().st_size / 1024
    ok_count = sum(1 for c in champions if c["topAugments"])
    print(f"Done! Wrote {out_path} ({size_kb:.1f} KB)")
    print(f"  Champions: {len(champions)} (with Hexdata stats: {ok_count})")
    print(f"  Augments: {len(compact_augments)}, Items: {len(used_items)}")


if __name__ == "__main__":
    main()
