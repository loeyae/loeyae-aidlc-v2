---
name: aidlc-build-test-evidence
description: "运行项目真实构建与测试，解释结果并选择最小充分复验范围。"
triggers: 构建测试证据, 测试证据, 构建证据, 生成测试报告, build test evidence, 受控测试证据
---

# 构建与测试

<!-- aidlc:standalone -->仅独立调用且缺共用规则时补读[共用规则](../../knowledge/protocols/host-execution.md)。

据脚本、配置和用例取原命令、参数及前置。复验范围待定才运行 `node "<分发根>/tools/aidlc-query.mjs" protocol verification.md "#先短回归再集中核验"`。按[实际影响](../../knowledge/protocols/verification.md#按实际影响验证)查消费者、验收、hook 与构建覆盖。

记命令、输入、环境、退出码、原输出及缺口，区分专项和全量。缺环境说明原因，继续核验独立项。
