---
name: aidlc-application-design
description: "继承已有架构与实现规范，设计本次变更的组件、接口、数据和可验证业务增量。"
triggers: 架构设计, 应用设计, 组件设计, 服务设计, 应用服务设计, 系统分层
---

# 应用设计

<!-- aidlc:standalone -->仅独立调用且缺共用规则时补读[共用规则](../../knowledge/protocols/host-execution.md)。

存量按现有技术栈、分层、契约、数据及测试惯例设计，有调整时说明影响。新项目按确认的约束选择。写清本次组件职责、接口、数据流、依赖、非功能及基础设施约束，复用已有能力。

关键未知用[定向澄清](../../knowledge/protocols/design-clarification.md#定向澄清)，接口、数据、安全和配置变化查[工程检查](../../knowledge/protocols/engineering-checks.md#风险与检查)。只就超出授权的重大取舍请用户决定。

在原记录将增量关联目标或 AC、入口、契约、依赖及验收。核实命令、环境和数据，保留未具备项。复杂工作按需[拆分](../aidlc-unit-generation/SKILL.md)，需要图示时优先 Mermaid。范围含实现时，当前增量具备条件就实施和验证；仅设计时交付设计与未决项。
