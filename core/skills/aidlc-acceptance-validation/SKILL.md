---
name: aidlc-acceptance-validation
description: "按原始目标与 AC 执行约定业务验收，核对真实行为、覆盖和证据，发现缺口后继续返修。"
---

# 验收执行

未加载时先读[共用规则](../../knowledge/protocols/host-execution.md)，已加载则复用。

沿[既有验收引用](../../knowledge/protocols/verification.md#沿既有验收引用查全影响)核对原目标、未实现项与直接消费者，多端逐端查覆盖。用原入口、数据、环境和权限运行约定验收；UI 按[视觉核验](../../knowledge/protocols/verification.md#ui-视觉与状态核验)。

以原需求、独立算例或已知业务结果判断成功、失败和边界。高风险或跨边界变化按授权做独立复核。验收口径或验证器变更按[检查标准](../../knowledge/protocols/verification.md#检查标准与行为评估)核对；漏检须查同类并修复检查方法。

在授权范围内返修并复验受影响项。外部前置未决时继续独立工作，按[完成判定](../../knowledge/protocols/completion.md)报告已满足项及证据缺口。
