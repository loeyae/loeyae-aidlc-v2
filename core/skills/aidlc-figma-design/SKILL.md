---
name: aidlc-figma-design
description: "使用宿主已有 Figma 工具读取、创建或调整指定设计，保留设计来源与视觉验证。"
triggers: Figma, Figma 设计, UI 设计稿, 外部设计稿, Figma 页面
---

# Figma 设计

<!-- aidlc:standalone -->仅独立调用且缺共用规则时补读[共用规则](../../knowledge/protocols/host-execution.md)。

通过宿主工具读指定节点，按授权修改。缺工具或权限时使用已有导出稿并说明缺口。

复用组件与样式，检查状态、尺寸、布局、文字及交互。批量变更分批读回，原设计记录保留节点链接、必要截图和未决项。
