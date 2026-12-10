---
name: loeyae-aidlc
description: "按目标持续实施、验证和返修至约定验收。"
---

# Loeyae AI-DLC

## 按锚点取段

验证、续作和完成协议只读所需章节。用本 `SKILL.md` 所在目录替换 `<入口目录>`，同一文件可追加锚点。

```text
node "<入口目录>/{{root}}tools/aidlc-query.mjs" protocol verification.md "#先短回归再集中核验"
node "<入口目录>/{{root}}tools/aidlc-query.mjs" protocol project-continuity.md "#核实实际代码基线"
node "<入口目录>/{{root}}tools/aidlc-query.mjs" protocol completion.md "#收口与待验"
```

{{execution}}

共用规则已内嵌。方法用 `node "<入口目录>/{{root}}tools/aidlc-methods.ts" load <方法ID> --rules-loaded`，未知 ID 只搜[目录]({{root}}knowledge/methods.md)匹配项。
