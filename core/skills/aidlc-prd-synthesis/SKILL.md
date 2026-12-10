---
name: aidlc-prd-synthesis
description: "把已有业务范围、需求和关键决定整合为面向业务方的 PRD，显式保留未知项。"
triggers: PRD, 产品需求文档, 需求文档合成, 需求整理, PRD synthesis, 业务需求文档
---

# PRD 合成

<!-- aidlc:standalone -->仅独立调用且缺共用规则时补读[共用规则](../../knowledge/protocols/host-execution.md)。

按读者和项目范围整理已确认的目标、角色、流程、需求及验收。先形成已知部分，影响行为或范围的未知按[定向澄清](../../knowledge/protocols/design-clarification.md#定向澄清)处理。

更新原 PRD，保留来源、冲突及待定项。只有追溯需要时新增 ID，局部改动按[原文保全](../../knowledge/protocols/prd-patch.md#已有-prd-的局部修改)处理。
