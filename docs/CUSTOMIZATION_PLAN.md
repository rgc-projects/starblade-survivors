# 《星刃猫侠》开源定制改造方案与 TapTap 接入说明

## 1. 选型依据（为什么选这个开源底座？）
- **市场验证最强的品类**：肉鸽割草（Vampire Survivors / 弹壳特攻队 Like）上手 3 秒即有强反馈——手动走位 + 自动弹幕清屏 + 经验星晶狂吸 + 升级三选一 + 满级超武进化，在 TapTap 与国内小游戏平台均拥有极高的留存与广告变现效率。
- **极高的开源工程质量**：基于 MIT 协议的 `ricardo-foundry/canvas-vampire-survivors`，零运行时依赖、内置空间哈希碰撞优化（千怪同屏不卡）、对象池、11 种武器与进化、13 种被动、11 种机制各异的敌人（冲刺、护盾、远程、分裂、自爆、幻影分身）、5 大 Boss、3 张机制差异化地图、每日挑战、成就系统、虚拟摇杆与 270+ 单元测试。

---

## 2. 本次定制化大改造清单

### 2.1 美术画风与形象彻底重塑（14 张高清透明 PNG 精灵 + 无缝庭院地砖）
- **定制主视觉封面**：[`assets/cover-banner.jpg`](../assets/cover-banner.jpg) 赛博国风星刃猫侠横幅，进门即呈现 TapTap 独立精品质感。
- **全套高清 PNG 游戏素材（`assets/sprites/`，14 张优化后总计仅 1.18 MB，完全满足小游戏首包限制）**：
  - **主角**：`hero-cat.png`（赛博黑猫武士，青蓝护目镜 + 飘扬红围巾 + 发光星刃，支持左右朝向翻转、奔跑弹性摇摆、脚下星阵与剑域光环）
  - **10 大机制怪 & 魔王 Boss**：`enemy-bat.png`（霓虹机械蛾）、`enemy-slime.png`（故障像素史莱姆）、`enemy-skeleton.png`（武士骷髅机兵）、`enemy-wolf.png`（暗影红纹妖狼）、`enemy-golem.png`（晶石重装机甲巨傀）、`enemy-mage.png`（紫晶秘术师）、`enemy-ghost.png`（幽冥鬼火灯笼灵）、`enemy-bomber.png`（脉冲自爆雷球）、`enemy-illusionist.png`（紫金霓虹幻狐）、`boss-reaper.png`（巨型赛博死神魔王）——内置等比缩放、面向主角翻转与离屏纯白受击闪光剪影。
  - **无缝场景与氛围道具**：`tile-bamboo.png`（无缝赛博夜竹石板地砖，适配三张地图色调）、`prop-lantern.png`（霓虹紫发光石灯笼）、`prop-bamboo.png`（发光赛博翠竹丛）。
- **节奏与体验打磨**：开局 0 秒即预刷 6 只外围先锋怪（进入即割草，零等待）、全面中文化波次/提示/升级标签、修复升级卡片宽度对齐，并移除旧版 Service Worker 缓存干扰。

### 2.2 预留 TapTap 激励视频广告点（免版号纯 IAA）
所有广告调用统一收敛至 [`src/ad-manager.js`](../src/ad-manager.js)（内置音频自动静音联动与防重入锁）：
1. **星阵续命（`revive`）**：角色阵亡时弹出，每局限 1 次——看广告满血复活、获得 3 秒无敌并震清周边 280px 妖群。
2. **刷新强化（`reroll_upgrade`）**：升级三选一不满意时看广告重新抽取 3 项强化。

上线 TapTap 小游戏时，只需在 `src/ad-manager.js` 的 `AD_UNIT_MAP` 填入 TapADN 后台申请的正式 `adUnitId`，无需改动任何业务代码。

---

## 3. 开源合规说明
- 本项目基于 `ricardo-foundry/canvas-vampire-survivors`（MIT License）二次开发，已按 MIT 协议要求保留根目录 `LICENSE` 文件。
- 原版无版权风险素材已全部替换为本项目原创绘制精灵与定制生成封面图。
