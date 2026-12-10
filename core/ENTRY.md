---
name: loeyae-aidlc
description: "按目标持续实施、验证和返修至约定验收。"
---

# Loeyae AI-DLC

## 按锚点取段

完整读取适用项目指令。常规任务仅展开验证、续作协议的相关章节，复用已读正文。用当前 `SKILL.md` 的所在目录替换 `<入口目录>`，只运行当前需要的命令：

```text
node "<入口目录>/{{root}}tools/aidlc-query.mjs" protocol verification.md "#先短回归再集中核验"
node "<入口目录>/{{root}}tools/aidlc-query.mjs" protocol project-continuity.md "#核实实际代码基线"
```

其他章节使用链接锚点，可在同一命令追加多个锚点。宿主也可按标题取完整小节。

{{execution}}

已含共用规则。按需用 `node "<入口目录>/{{root}}tools/aidlc-methods.ts" load <方法ID> --rules-loaded`，未知 ID 时只搜[目录]({{root}}knowledge/methods.md)的匹配项。
