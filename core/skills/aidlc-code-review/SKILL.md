---
name: aidlc-code-review
description: "审查实际变更的需求符合性、正确性、安全和可维护性，给出可定位的问题。"
triggers: 代码审查, 代码评审, Code Review, code review, Spec 审查, Standards 审查
---

# 代码审查

<!-- aidlc:standalone -->本方法正文已读，直接使用。仅独立调用且缺共用规则时补读[共用规则](../../knowledge/protocols/host-execution.md)。

从实际 diff、原需求和适用验证查需求符合性、正确性、安全及维护影响。涉及测试、验收、规则、验证器或 CI，运行 `node "<分发根>/tools/aidlc-query.mjs" protocol verification.md "检查标准与行为评估"`，核对原依据、覆盖变化及替代验证。

接口、数据、安全或配置查[工程检查](../../knowledge/protocols/engineering-checks.md#风险与检查)，高风险或跨边界补相关集成。改动看似局部时，找出其安全所依赖的关键事实，用运行真实代码证明，证不了标为未证明。UI 核对约定状态、尺寸、视觉和实际交互。

报告经运行证实的问题、位置、影响和建议，同根因合并，缺验证如实标注。按要求安排独立审查，沿用原记录；要求审查者设法找出破坏原意图的失败并给出可重跑的命令与输出。独立审查的发现经重跑核实后才列为问题，未核实的单列为待证线索并计数。复审只查修复差异和受影响行为，建议级风格不阻止交付。
