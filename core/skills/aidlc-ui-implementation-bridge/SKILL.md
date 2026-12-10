---
name: aidlc-ui-implementation-bridge
description: "将已有 UI 设计映射到实际平台组件与布局，支持必要的跨端实现。"
triggers: Figma 转代码, Mock 转代码, 前端平台规范, 组件映射, 设计还原, UI 实现规范
---

# UI 设计实现

<!-- aidlc:standalone -->仅独立调用且缺共用规则时补读[共用规则](../../knowledge/protocols/host-execution.md)。

从确认的设计版本、端、页面清单及状态映射到现有组件、数据、控件和导航。按原范围核对业务分组与辅助入口，沿用确认的排除项。跨端差异记录布局、交互、尺寸、可访问性和平台限制，必要映射写回原设计或代码说明。

在真实运行入口按[视觉核验](../../knowledge/protocols/verification.md#ui-视觉与状态核验)查同状态、视口、属性、同类分支和消费者，收齐差异后集中修复。分别验证文字、样式、布局和交互，保留未满足的原页面及属性。
