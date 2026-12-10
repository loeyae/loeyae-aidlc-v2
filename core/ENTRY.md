---
name: loeyae-aidlc
description: "按目标持续实施、验证和返修至约定验收。"
---

# Loeyae AI-DLC

{{execution}}

## 按需加载

本入口已含共用规则。方法已读则复用；已知 ID 时用 `node "{{root}}tools/aidlc-methods.ts" load <方法ID> --rules-loaded`，未知时只搜[目录]({{root}}knowledge/methods.md)的匹配条目。
协议链接如需展开，用 `node "{{root}}tools/aidlc-query.mjs" protocol <文件名> "<锚点>" [...]` 或等价章节读取。仅取解决当前问题所需的段落。
