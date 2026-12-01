# AGENTS.md — 《星刃猫侠》赛博国风割草肉鸽项目 AI 协作指南

本仓库是基于 MIT 协议开源项目 [`ricardo-foundry/canvas-vampire-survivors`](https://github.com/ricardo-foundry/canvas-vampire-survivors) 深度定制改造的 **TapTap 小游戏候选作品《星刃猫侠》**。

---

## 1. 项目上下文
- **核心品类**：吸血鬼幸存者 / 弹壳特攻队 Like 割草肉鸽（当前小游戏与 TapTap 市场最受欢迎的高爽感品类）
- **美术与主题定制**：赛博国风霓虹（月夜竹林 + 赛博灵猫侠客 + 霓虹妖灵与机甲魔物 + 星晶/飞剑特效）
- **技术架构**：零运行时依赖 Vanilla ES Modules + HTML5 Canvas（对象池 + 空间哈希千怪同屏），可直接运行并易于适配至小游戏容器或迁入 Cocos Creator 3.8+
- **上游协议合规**：保留根目录 MIT `LICENSE` 与上游版权声明，全部视觉形象与封面均已替换为原创绘制与定制生成素材

---

## 2. 关键定制模块地图

| 文件路径 | 职责 | 修改准则 |
| :--- | :--- | :--- |
| `src/sprites.js` | **定制精灵与场景绘制引擎**（主角猫侠、11 种怪物、5 大 Boss、飞剑/星晶、3 张主题地面） | 所有美术形象升级集中在此，不要在 `entities.js` 里写散落的 `ctx.arc` |
| `src/ad-manager.js` | **TapTap 激励视频广告统一适配层**（`revive` 续命、`reroll_upgrade` 刷新技能） | 业务代码严禁直接调 `tap.*`/`wx.*`，必须走 `adManager.showRewardedVideo()` |
| `src/data.js` | 11 种武器（含超武进化）、13 种被动、敌人、Boss、波次与成就目录 | 保持所有既有 `id` 不变以确保 270+ 单元测试完全兼容 |
| `src/stages.js` | 3 张主题地图（霓虹竹林 / 幽冥机库 / 极光雪原）与环境修饰器 | 保持 `forest`/`crypt`/`tundra` id 不变 |
| `src/i18n.js` | 默认简体中文（`zh`）+ 英文（`en`）双语词条 | 新增按钮/弹窗文案须使用 `data-i18n` 并补全中英双语 |
| `assets/cover-banner.jpg` | 主菜单定制赛博国风主视觉横幅 | 商业上线前可替换为同比例高精原画 |
| `styles.css` | 底部区块为赛博霓虹主题覆盖样式 | 样式主题定制请追加在底部主题区 |

---

## 3. 工程约束与验证命令
- **性能红线**：热路径（`entities.js`、`sprites.js`、`main.js` 渲染循环）避免在每帧创建大量数组或 DOM 节点。
- **测试命令**（Windows PowerShell）：
```powershell
# 运行全部核心单元测试（270+ 用例）
$tests = Get-ChildItem test\*.test.js | ForEach-Object { $_.FullName }
node --test $tests

# 启动本地游戏预览服务器（默认 http://localhost:3000，可用 PORT 覆盖）
$env:PORT=5174; node server.js
```
- **Git 提交规范**：Conventional Commits（`feat:` / `fix:` / `art:` / `docs:` / `chore:`）。
