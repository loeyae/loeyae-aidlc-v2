---
name: aidlc-reverse-engineering
description: "按本次问题分析存量代码、技术栈和行为，给出可追溯的架构发现。"
triggers: 逆向工程, 存量系统分析, 代码库分析, 架构发现, reverse engineering, 现有系统梳理
---

# 存量分析

<!-- aidlc:standalone -->仅独立调用且缺共用规则时补读[共用规则](../../knowledge/protocols/host-execution.md)。

从指定仓库及问题查包、配置、入口和实际调用链，沿依赖补充技术栈与行为。分别标记代码事实、运行证据与推断。交付关键路径、依据和未知项到对话或原架构说明，完整文档按要求生成，必要图示优先 Mermaid。
