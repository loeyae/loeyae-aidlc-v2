---
name: aidlc-handoff
description: Summarize scope, actual implementation, verification and remaining work without execution gates.
---

# 交接

<!-- aidlc:standalone -->仅独立调用且缺共用规则时补读[共用规则](../../knowledge/protocols/host-execution.md)。

按已有状态交接目标、基线、成果和下一步。收口判据待核才取段 `node "<分发根>/tools/aidlc-query.mjs" protocol completion.md "#收口与待验"`，区分实施、本地验证、外部验收、交付及关闭。

未决操作复用已取的[宿主续作](../../knowledge/protocols/project-continuity.md#继续未完成工作)小节，保留句柄、目标版本和查询方式。原权威记录只补新事实。继续获准返修和未验项，按原条件关闭并保全记录。

交付 PR 时优先采用项目模板；无模板时以简短正文交代原因、变更、范围、关键取舍、影响面及验证。PR 与合并由宿主按具体授权执行，按需从托管端回读实际状态和目标分支，区分排队、已安排自动合并与实际合入，不以命令报成功代替合入证据。

收到暂停指令时按其要求停在可恢复状态，用原记录写明目标、当前状态、验证和第一项续作动作。获准提交且确需固化时，`wip:` 只含本次获准改动，先核对暂存区与作者范围并记录未通过检查；无写入权限时在回复里交付恢复点。
