---
name: loeyae-aidlc
description: "按目标持续实施、验证和返修至约定验收。"
---

# Loeyae AI-DLC

{{execution}}

## 按需查询

专项判断缺证据时，用 `node "<入口目录>/{{root}}tools/aidlc-query.mjs" protocol` 加对应参数。用本 `SKILL.md` 的目录替换 `<入口目录>`，同一文件可追加锚点。

```text
verification.md "#先短回归再集中核验"
project-continuity.md "#核实实际代码基线"
completion.md "#收口与待验"
```

共用规则已内嵌。按需 `node "<入口目录>/{{root}}tools/aidlc-methods.ts" load <方法ID> --rules-loaded`，未知 ID 只搜[目录]({{root}}knowledge/methods.md)匹配项。
