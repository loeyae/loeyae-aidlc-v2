---
name: aidlc-code-review
description: "审查实际变更的需求符合性、正确性、安全和可维护性，给出可定位的问题。"
triggers: 代码审查, 代码评审, Code Review, code review, Spec 审查, Standards 审查
---

# 代码审查

<!-- aidlc:standalone -->宿主直接打开本文件时，先运行 `node "<分发根>/tools/aidlc-methods.ts" load aidlc-code-review`。已收到共用规则正文才附加 `--rules-loaded`。命令不可用时按需补读[共用规则](../../knowledge/protocols/host-execution.md)。

从实际 diff、原需求和适用验证查需求符合性、正确性、安全及维护影响。涉及测试、验收、规则、验证器或 CI，运行 `node "<分发根>/tools/aidlc-query.mjs" protocol verification.md "检查标准与行为评估"`，核对原依据、覆盖变化及替代验证。

接口、数据、安全或配置查[工程检查](../../knowledge/protocols/engineering-checks.md#风险与检查)，高风险或跨边界补相关集成。UI 核对约定状态、尺寸、视觉和实际交互。报告可证实的问题、位置、影响和建议，缺验证如实标注。复审只查修复差异和受影响行为，建议级风格不阻止交付。按要求安排独立审查，沿用原记录。
