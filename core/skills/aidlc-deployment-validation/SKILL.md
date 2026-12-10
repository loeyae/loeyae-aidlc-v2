---
name: aidlc-deployment-validation
description: "检查指定交付配置的语法、引用、安全边界及实际可执行性，不默认执行部署。"
triggers: 部署配置验证, 交付配置校验, 发布配置检查, deployment validation, 部署可执行性检查
---

# 部署配置验证

<!-- aidlc:standalone -->仅独立调用且缺共用规则时补读[共用规则](../../knowledge/protocols/host-execution.md)。

按目标环境用校验器、解析器或 dry-run 查制品、端口、依赖、变量、权限及密钥暴露。契约或安全待核才查[工程检查](../../knowledge/protocols/engineering-checks.md#风险与检查)。

复用有效结果，缺环境或凭据则先验本地并留缺口。分报静态、运行及实际部署，部署须有具体授权。
