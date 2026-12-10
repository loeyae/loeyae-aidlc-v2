---
name: loeyae-aidlc
description: "按目标持续实施、验证和返修至约定验收。"
---

# Loeyae AI-DLC

共用规则已内嵌，无需再读 `host-execution.md`。先核对任务材料，再按缺口选方法，用户指定的方法各取一次。已读方法正文直接复用。仅缺正文时加载 `node "<入口目录>/{{root}}tools/aidlc-methods.ts" load <方法ID> --rules-loaded`，未知 ID 只搜[目录]({{root}}knowledge/methods.md)匹配项。

{{execution}}

## 按需查询

用 `node "<入口目录>/{{root}}tools/aidlc-query.mjs" protocol` 加文件和 `"#锚点"` 取段。同一文件可传多个锚点，复用已取段。用本 `SKILL.md` 的目录替换 `<入口目录>`，上面 `tools/` 的父目录就是 `<分发根>`。

```text
verification.md "#先短回归再集中核验"
project-continuity.md "#核实实际代码基线"
completion.md "#收口与待验"
```
