---
name: aidlc-build-test-evidence
description: "运行项目真实构建与测试，解释结果并选择最小充分复验范围。"
triggers: 构建测试证据, 测试证据, 构建证据, 生成测试报告, build test evidence, 受控测试证据
---

# 构建与测试

未加载时先读[共用规则](../../knowledge/protocols/host-execution.md)，已加载则复用。

从项目脚本、配置和用例取原命令及前置条件。按[短回归与复用](../../knowledge/protocols/verification.md#先短回归再集中核验)选择定向复验或完整失败收集，按[实际影响](../../knowledge/protocols/verification.md#按实际影响验证)补消费者和验收检查，核对 hook 与构建实际覆盖。

引用原输出，记命令、输入、环境、退出码、关键结果及缺口，区分专项检查和完整套件。环境缺失时说明未运行原因并继续可独立核验。
