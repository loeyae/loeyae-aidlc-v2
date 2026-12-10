---
name: aidlc-systematic-debugging
description: "基于实际错误和可检验假设定位问题，进行最小修复并验证。"
triggers: 系统化调试, 根因分析, 故障定位, 问题排查, debugging, reproducible failure
---

# 系统化调试

<!-- aidlc:standalone -->仅独立调用且缺共用规则时补读[共用规则](../../knowledge/protocols/host-execution.md)。

从真实错误、代码和环境取得可区分的复现。明显问题直接修，复杂或重复问题用可证伪的预测检验假设，重复失败则收窄复现或改诊断。

保留原失败、根因证据和不确定性。先用原短回归捕捉症状，再补影响范围。断言按原标准核对。结果在对话交付，重大事件或用户要求时写报告。
