---
name: aidlc-acceptance-validation
description: "按原始目标与 AC 执行约定业务验收，核对真实行为、覆盖和证据，发现缺口后继续返修。"
---

# 验收执行

<!-- aidlc:standalone -->宿主直接打开本文件时，先运行 `node "<分发根>/tools/aidlc-methods.ts" load aidlc-acceptance-validation`。已收到共用规则正文才附加 `--rules-loaded`。命令不可用时按需补读[共用规则](../../knowledge/protocols/host-execution.md)。

从原始需求、已确认变更和约定验收恢复目标。沿[既有验收引用](../../knowledge/protocols/verification.md#沿既有验收引用查全影响)核对未实现或未测试的行为、直接消费者及必要集成。

按本次证据缺口选取所需协议章节。用 `node "<分发根>/tools/aidlc-query.mjs" protocol verification.md "#先短回归再集中核验"` 取得所需正文，可合并多个章节标题或链接锚点。

按[完成判定](../../knowledge/protocols/completion.md)核对原记录中未满足的条件和关闭依据。多端需求分别核实各端覆盖，包括后台与顾客端。

核对每项验收的可观察结果、真实入口、环境与数据前提及权限。运行适用的项目检查，覆盖约定的安全、视觉与性能。UI 按[视觉与状态核验](../../knowledge/protocols/verification.md#ui-视觉与状态核验)检查。按[验证与复用规则](../../knowledge/protocols/verification.md#先短回归再集中核验)保留命令、输入、退出码、结果和缺口。约定真实环境时，以该环境的实际结果验收。

依据原需求、独立算例或已知业务结果核对成功、失败、边界与消费者。按[检查标准](../../knowledge/protocols/verification.md#检查标准与行为评估)处理已确认的验收变更。高风险或跨边界变化采用独立于实现推理的复核，按现有协作授权使用宿主能力。

发现缺口时归回原任务，在授权内先修缺陷，再补受影响检查。既有断言漏检时，核对同类覆盖并修复检查方法。外部条件、权限或决定未决时，继续可独立推进的工作。收口按完成判定报告各项已满足的条件和剩余缺口。
