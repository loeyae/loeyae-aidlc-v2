---
name: aidlc-code-review
description: "审查实际变更的需求符合性、正确性、安全和可维护性，给出可定位的问题。"
triggers: 代码审查, 代码评审, Code Review, code review, Spec 审查, Standards 审查
---

# 代码审查

<!-- aidlc:standalone -->宿主直接打开本文件时，先运行 `node "<分发根>/tools/aidlc-methods.ts" load aidlc-code-review`。已收到共用规则正文才附加 `--rules-loaded`。命令不可用时按需补读[共用规则](../../knowledge/protocols/host-execution.md)。

从本次 diff、相关需求/设计与已有验证开始，同时检查需求符合性、正确性、安全和可维护性；缺运行结果如实标注。

涉及测试、验收、审查规则、验证器或 CI 配置变化时，用 `node "<分发根>/tools/aidlc-query.mjs" protocol verification.md "检查标准与行为评估"` 取得该章，核对原依据、覆盖变化及替代验证。

报告可证实的问题、位置、影响和修复建议。高风险或跨边界变化补相关集成检查；涉及接口、数据、安全或配置时查[工程检查](../../knowledge/protocols/engineering-checks.md)。UI 核对约定状态、尺寸、视觉及真实交互。

复审聚焦修复差异和受影响行为。建议级风格问题不阻止交付；用户要求独立审查时按其要求安排。结果写在对话或原审查记录。
