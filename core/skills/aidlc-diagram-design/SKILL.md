---
name: aidlc-diagram-design
description: "按已确认语义制作 Mermaid 或显式要求的 SVG 图表，并验证可读性和关系正确性。"
triggers: 画图, 图表设计, 业务流程图, 系统架构图, 架构图, 流程图, 泳道图, 时序图, 状态图, ER 图, 部署图, diagram, architecture diagram, flowchart, sequence diagram, svg
---

# 图表设计

<!-- aidlc:standalone -->仅独立调用且缺共用规则时补读[共用规则](../../knowledge/protocols/host-execution.md)。

从确认语义或实际代码定节点和关系。默认在原 Markdown 用 Mermaid，用户明确要求时交付可编辑 SVG。

核对关系、方向、标签、连线和容器。SVG 另查尺寸与遮挡。需预览或导出时真实渲染并检查结果，按项目工具导出。交付图源和实际验证状态。
