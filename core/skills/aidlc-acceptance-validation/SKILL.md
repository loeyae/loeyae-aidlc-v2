---
name: aidlc-acceptance-validation
description: "按原始目标与 AC 执行约定业务验收，核对真实行为、覆盖和证据，发现缺口后继续返修。"
---

# 验收执行

<!-- aidlc:standalone -->仅独立调用且缺共用规则时补读[共用规则](../../knowledge/protocols/host-execution.md)。

按[验收引用](../../knowledge/protocols/verification.md#沿既有验收引用查全影响)逐端核对覆盖，UI 走[视觉核验](../../knowledge/protocols/verification.md#ui-视觉与状态核验)。使用约定数据及环境。

可按端、场景或仓库分片并行核验。每片写明目标、范围、所用数据版本或提交、验证方法和交回格式。结果分为通过、有问题或受阻，并附命令与输出；缺少标识的分片补做一次，掉线或仍缺的分片记为缺口，不计为通过。汇总只列结果、问题和缺口。

以原需求、独立算例或已知业务结果判断正反例和边界。高风险或跨边界变化按授权独立复核，裁决由未参与实现者在实际候选上运行约定场景，附候选完整提交号、制品指纹（实际构建结果的摘要，无制品写“无制品”）、基线、范围、命令和结果；缺所要求的独立证据记为缺口。口径或验证器变化查[检查标准](../../knowledge/protocols/verification.md#检查标准与行为评估)，漏检补验同类检查。外部未决时先验独立项，按[收口与待验](../../knowledge/protocols/completion.md#收口与待验)处置缺口。
