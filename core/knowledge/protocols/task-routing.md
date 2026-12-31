# 按任务缺口查协议

## 澄清与规则

重大歧义查[定向澄清](design-clarification.md#定向澄清)。规范范围或依赖未明查[规则选择](project-rules.md#规则声明和匹配)，缺操作或拟新增脚本查[项目工具](project-rules.md#项目工具与-mcp)。无匹配方法时，先写可证伪的完成判据和量化范围，按回退难度与影响面定检查强度；风险最高的未知项先做，验证手段及其基线先于实施，完成判据不因进展不顺而放宽。

## 续作

基线待证查[基线](project-continuity.md#核实实际代码基线)，接手缺证查[续作](project-continuity.md#继续未完成工作)，外部结果未知查[权威端](project-continuity.md#外部操作结果恢复)。长任务留痕可选[决策日志](project-continuity.md#决策日志)。

## 复验与收口

复验范围待定查[短回归](verification.md#先短回归再集中核验)，缺验收引用或消费者查[STORY/AC](verification.md#沿既有验收引用查全影响)。

需独立审查口径、跨端覆盖或证据时加载 `aidlc-acceptance-validation`，缺收口判据查[收口与待验](completion.md#收口与待验)，资料重复需归并时查[收敛重复资料](project-continuity.md#收敛重复资料)。
