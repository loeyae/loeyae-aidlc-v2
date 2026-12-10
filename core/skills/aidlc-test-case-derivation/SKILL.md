---
name: aidlc-test-case-derivation
description: "从已确认行为与技术风险补充可执行测试，复用项目现有测试结构。"
triggers: 测试用例派生, UC-D, 测试场景, 验收测试设计, test case derivation, 测试用例设计
---

# 测试派生

<!-- aidlc:standalone -->仅独立调用且缺共用规则时补读[共用规则](../../knowledge/protocols/host-execution.md)。

从要求、实现和原测试沿[验收引用](../../knowledge/protocols/verification.md#沿既有验收引用查全影响)查全候选、影响及差集，核对前置、失败、边界、并发和消费者。遗漏回原权威记录。

在获准的原测试结构复用行为用例。断言来自需求、独立算例或已知结果，追溯放入测试名称或说明。已有覆盖复用，交付位置、覆盖和实际运行结果。
