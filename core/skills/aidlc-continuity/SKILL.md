---
name: aidlc-continuity
description: 用宿主原生能力恢复原目标、已有任务和外部操作结果，持续推进剩余实施与验收。
---

# 继续实施

<!-- aidlc:standalone -->仅独立调用且缺共用规则时补读[共用规则](../../knowledge/protocols/host-execution.md)。

从代码和原证据接手，复用既有修复与验证。缺证据再取[目标](../../knowledge/protocols/project-continuity.md#恢复当前目标)、[基线](../../knowledge/protocols/project-continuity.md#核实实际代码基线)或[未完成项](../../knowledge/protocols/project-continuity.md#围绕真实未完成项收窄工作)。

先取任务中已有的权威结果。结果或恢复判断待核时取段 `node "<分发根>/tools/aidlc-query.mjs" protocol project-continuity.md "#外部操作结果恢复" "#继续未完成工作"`，用原句柄查权威状态，跨人核实授权。普通接手缺恢复依据时查[宿主续作](../../knowledge/protocols/project-continuity.md#继续未完成工作)。只剩提交或推送按[原交付](../../knowledge/protocols/project-continuity.md#提交与推送续作)补差异及复验。
