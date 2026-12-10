---
name: aidlc-delivery-config-generation
description: "按实际部署目标生成或调整必要的运行与交付配置，复用已有配置。"
triggers: 交付配置, 部署配置生成, 发布配置, deployment config, 生成部署文件
---

# 交付配置

<!-- aidlc:standalone -->仅独立调用且缺共用规则时补读[共用规则](../../knowledge/protocols/host-execution.md)。

需生成或调整配置时，从构建、启动和现有配置定位必要文件。仅澄清环境、端口、制品或密钥来源的缺口。新建按需，存量只改差异。

核对语法、引用、启动、权限与敏感配置，记入原交付说明。发布须有具体授权。
