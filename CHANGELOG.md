# 更新记录 / Changelog

本文件记录 `dsh-screen-control` 的版本变更。

## 1.0.6 (2027-01-02)

**UI 同步美化**

- 设置页 UI 同步：卡片、模式高亮、开关与错误提示统一到 DSH 主题与状态色 token；不改屏幕唤醒锁逻辑。

## 1.0.5 (2026-12-28)

**变更**

- 将 `engines.dsh` 与 `dsh.compatibility.dsh` 下界对齐到当前 DSH 运行版本：`>=0.4.0-rc.1 <0.5.0-0`（`>=0.4.0-rc.1 <0.5.0-0`），明确支持 0.4.0-rc.1 及后续 0.4.x。
- 经 DSH 0.4.0-alpha.1~3 升级指引与 `evaluatePluginCompatibility` 核对，无破坏性 API 命中；功能代码无变更。

## 1.0.4 (2026-12-24)

**变更**

- 放宽 DSH 版本声明 `engines.dsh` 与 `dsh.compatibility.dsh` 上界至 `<0.5.0-0`（`>=0.2.0-rc.1 <0.5.0-0`），支持 DSH 0.4.x 预发布线及 `0.4.0-alpha.1`。
- 经官方 0.4.0-alpha.1 升级指引核对，无破坏性 API 命中；在隔离 profile 真机加载与 Web 页面渲染通过。
- 功能代码无变更；仅升级兼容性声明与版本号。


## 1.0.3 (2026-12-13)

**变更**

- 放宽 DSH 版本声明：`engines.dsh` 与 `dsh.compatibility.dsh` 从 `>=0.2.0-rc.1 <0.3.0-0` 调整为 `>=0.2.0-rc.1 <0.4.0-0`，兼容 DSH 0.3.x。
- 已按 0.3.0 升级指南核对：本插件使用的服务与事件接口均未变更，无需改动功能代码。
- 修正 diagnostics 调试日志路径（`DEBUG_FILE`）指向当前工作区路径；`DEBUG=false` 下不产生任何日志。

## 1.0.2 (2026-12-07)

**变更**

- 设置面板改为卡片化布局：顶部标题卡、模式单选卡、自动生效/宽限期卡、两列实时状态卡、操作按钮卡。
- 新增内联 SVG 图标（太阳/月亮/闪电/时钟/锁/解锁/刷新/盾牌/活动/信息），随主题色自适应。
- 开关改为更明显的品牌色胶囊样式，锁定状态用品牌色高亮。
- 仅调整渲染层（client.js），RPC 调用、状态轮询、配置落盘等逻辑保持不变。

## 1.0.1 (2026-12-06)

首个发布到 npm registry 的版本。

**变更**

- 同步发布至 npm，插件市场可以读取并显示版本号。
- 补齐包元数据：`repository`、`homepage`、`bugs`，以及显式的 `publishConfig`。
- `author` 统一为「口口口口亦大」。
- `README.md` 与 `CHANGELOG.md` 纳入发布文件白名单。

**分发方式**

- GitHub：`https://github.com/jyz48prsbr-netizen/dsh-screen-control`
- npm：`dsh-screen-control`

功能代码与 1.0.0 一致，本版本只调整分发与元数据。

## 1.0.0

上一版本。
