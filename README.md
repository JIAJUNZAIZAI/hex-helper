# 家俊崽崽海斗助手

一款**零服务器、移动端优先**的英雄联盟「海克斯大乱斗（ARAM: Mayhem）」速查 PWA。发个链接到微信群，朋友在手机里直接打开（或添加到主屏幕）就能秒查多流派套路、现役海克斯与出装。

## 核心特点

- **0 服务器纯静态部署**：打包后的 `dist/` 或直接绑定本仓库，均可 0 元托管到 **腾讯云 EdgeOne Pages / Cloudflare Pages / GitHub Pages**。
- **拼音首字母 + 外号秒搜**：支持 `寒冰 / hb`、`女枪 / nq / mf`、`卡莎 / ks`、`亚索 / 风男`、`瞎子 / xz`、`vn` 等检索，全 173 个英雄实时胜率开箱即查。
- **多流派套路切换**：告别统计站“AP/AD 混成一锅粥”，支持如寒冰（居家办公无限 R / 攻速暴击走A）、女枪（AP 折磨消耗 / 亮剑 AD 大招）、卡莎（小蜜蜂 AP 狙击 / 虚幻武器特效）、女警（亮剑近战 / 暴击锁头）、石头人（装甲冲击纯肉 / AP 核弹）等一键切换。
- **Patch 16.23 现役 234 海克斯图鉴**：自动过滤已下架海克斯，默认按全服强度/胜率排序，带棱彩/黄金/白银品阶光效与简体中文效果，点击可反查适配英雄。
- **英雄页内“三选一速查”**：游戏里弹出三个海克斯纠结时，敲 2 个字立刻判断是否契合当前流派。
- **版本自动更新**：内置 GitHub Actions（`.github/workflows/sync-patch.yml`），每周四自动或手动一键同步最新 Riot 图标与现役海克斯数据。

## 一键部署到腾讯云 EdgeOne Pages / Cloudflare Pages

关联本 GitHub 仓库后填写：
- **构建命令（Build command）**：`npm run build`
- **输出目录（Output directory）**：`dist`
- **Node 版本**：`20` 或 `22`

或者直接在本地执行 `npm run build`，把生成的 `dist/` 文件夹直接拖入 Pages 控制台即可秒上线。

## 本地开发与同步

```bash
npm install
npm run dev      # 本地预览（手机同 Wi-Fi 可直接访问局域网 IP）
npm run sync     # 手动同步最新 Patch 数据
npm run build    # 构建 dist 静态包
```

> 数据来源标注：部分公开汇总胜率与外号参考 `Hexdata（hexdata.com.cn）`，英雄/装备/海克斯图标与中文描述取自 Riot Data Dragon 与 CommunityDragon。
