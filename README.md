# 星刃猫侠 (StarBlade Meow Survivors)

> 基于 MIT 开源项目 [`ricardo-foundry/canvas-vampire-survivors`](https://github.com/ricardo-foundry/canvas-vampire-survivors) 深度定制改造的 **赛博国风霓虹割草肉鸽小游戏**，面向 **TapTap 小游戏平台**（预留纯 IAA 激励视频适配层）。

![星刃猫侠主视觉](./assets/cover-banner.jpg)

## 核心定制亮点
- **赛博国风全面焕新**：主角重绘为「星刃猫侠」（青蓝护目镜 + 飘扬红围巾 + 星阵护体），11 种机制怪与 5 大 Boss 全面重绘专属动态形象，搭配 3 张霓虹主题地图（霓虹竹林 / 幽冥机库 / 极光雪原）。
- **爽感拉满的完整玩法底座**：11 种武器（满级进化超武）、13 种被动叠加、冲刺/护盾/分裂/自爆/分身怪、Boss 战、每日试炼、成就系统、移动端虚拟摇杆与触屏适配。
- **开箱即用的广告适配层**：[`src/ad-manager.js`](./src/ad-manager.js) 预留「星阵续命」与「广告刷新技能」两个高转化 IAA 点位，Web 调试自动 Mock，上线 TapTap 仅需替换 `adUnitId`。

## 快速试玩

```powershell
# 启动本地服务器（示例端口 5174）
$env:PORT=5174; node server.js
# 浏览器访问 http://localhost:5174/
```

## 文档导航
- [AGENTS.md](./AGENTS.md) — AI 协作与开发规范
- [docs/CUSTOMIZATION_PLAN.md](./docs/CUSTOMIZATION_PLAN.md) — 定制改造方案、开源合规与 TapTap 接入说明
- [LICENSE](./LICENSE) — MIT License（保留上游开源版权声明）
