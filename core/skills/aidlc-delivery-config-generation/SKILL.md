---
name: aidlc-delivery-config-generation
description: "按实际部署目标生成或调整必要的运行与交付配置，复用已有配置。"
triggers: 交付配置, 部署配置生成, 发布配置, deployment config, 生成部署文件
---

# 交付配置

<!-- aidlc:standalone -->仅独立调用且缺共用规则时补读[共用规则](../../knowledge/protocols/host-execution.md)。

从目标的构建、启动和现有配置识别必要文件。只澄清影响环境、端口、制品或密钥来源的缺口；新项目建立必要配置，存量按差异修改。

验证语法、引用、启动、权限和敏感配置，将结果归入原交付说明。实际发布核对具体授权。
