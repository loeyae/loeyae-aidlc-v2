# Loeyae AI-DLC

AIDLC 5 以用户目标、实际实现与验收为中心，提供一套执行规则和按需任务方法。宿主使用原生工具持续实施、测试、审查、返修；授权来自用户和宿主。CR、续作和普通需求使用相同规则。

直接说明目标、范围、约束和验收，已有授权继续沿用。按实际变化选择方法；无需创建阶段状态、领取任务、绑定会话或生成签名证据才能工作。必需质量检查、项目 CI 和真实权限仍须满足。

要求“从应用设计推进到验收”时，宿主持续完成该范围内的设计、实现、验证与返修。已有项目先继承架构和实现规范，沿用已授权的决策范围；在原设计或任务中明确可实施增量与验收入口。方法结束后继续下一项必要工作，实际业务验收使用 [验收执行](core/skills/aidlc-acceptance-validation/SKILL.md)；外部条件或未授权决定只限制相关工作。单独的设计或评估请求仍按原范围交付。

## 使用

- loeyae-aidlc install --harness codex：安装指定宿主；支持十个宿主。
- loeyae-aidlc work --work "修改表单校验"：可选只读 Git 摘要；始终不评估完成。
- loeyae-aidlc methods：查看方法目录；methods read aidlc-application-design 只读所选方法。
- loeyae-aidlc assess --input result.json：对已有真实事实生成完成视图；不运行检查、不写状态、不授予权限。
- `loeyae-aidlc tools list --task <任务>` 自动查找项目工具。工作流和 Skill 按同一 ID 调用脚本或 MCP。[项目工具与 MCP](core/knowledge/protocols/project-rules.md#项目工具与-mcp)
- `loeyae-aidlc mcp inspect <服务>` 从终端直连项目声明的 MCP，查看可用工具与资源。

完整行为见 [执行规则](core/knowledge/protocols/host-execution.md)、[完成判定](core/knowledge/protocols/completion.md)、[验证](core/knowledge/protocols/verification.md) 与 [权限](core/knowledge/protocols/permissions.md)。[方法目录](core/knowledge/methods.md) 由技能元信息生成，不需手工维护第二份说明。

## 从 4.x 升级

这是不兼容的主版本重建。orchestrate、module、autonomy、阶段 report/claim/grant、旧 wrapper、自动门禁 hook、阶段图与受管协议已移除。旧命令直接报错并指向当前用法，不隐式切换模式。历史版本仍可从 Git 历史查阅。

保留原业务文档、真实批准、原始验证、任务待办及他人修改，按当前 Git/实现/验收恢复工作；不迁移或重建旧状态机。未知进程不能自动接管。既有项目 CI、安全策略和用户明确的发布准出继续有效；缺失验收不能通过升级消除。

安装替换 AIDLC 拥有的文件，只清理可识别的 AIDLC hook；不创建项目 Git 合并驱动，不改写业务记录，不覆盖未知安装。旧安装的所有权核对和必要备份属于一次性升级保护，不是保留旧执行模式。

项目能力使用 `.agents/tools/`、`.agents/mcp/` 与 Skill 的 `references/`。受保护的文档导出通过 `--tool <id> --revision <可信提交>` 选择实现并独立校验产物。已有 Provider 项目需将仍在使用的能力迁入这些目录。

## 开发

npm run build:all 生成全部宿主；npm run typecheck 检查类型；npm test 验证当前行为、权限边界、来源完整性、独立文档工具与分发一致性。npm run test:install 检查安装所有权保护；npm run test:package 检查实际发布包。

Git 仅维护源码、当前测试和使用说明，`dist/` 不入库。`npm pack` 的 prepack 从源码生成完整分发，发布包仍包含十个宿主的安装文件；使用 Git 源码归档并以 `--ignore-scripts` 安装时，CLI 在首次安装所选宿主时构建，运行依赖已包含构建所需工具。不能手工修改 `dist/`。

失效测试和一次性评估记录通过 Git 历史查阅；新验证原始输出使用系统临时目录或 `.artifacts/`，只在现有任务说明中引用必要结论。当前测试范围与真实外部验收限制见 [测试说明](tests/README.md)。

入口模板在 core/ENTRY.md；构建时嵌入 core/knowledge/protocols/host-execution.md 的共用规则，并调整相对链接。入口调用一次即可读到规则，独立方法仅在规则未加载时读取同一来源。任务方法在 core/skills，专项参考按场景读取；需求、故事与设计遇到关键未知时共用定向澄清方法。宿主只保留布局和必要适配。使用说明见 [安装与升级](docs/loeyae-aidlc-v2-installation.md)、[CLI](docs/loeyae-aidlc-cli-guide.md)、[项目能力迁移](docs/project-assets-migration.md)。

`docs/` 只维护当前使用指南；执行规则直接引用 core，不另写一份实施或关键词说明。一次性方案、执行记录和过时指南通过 Git 历史查阅；需要保留的本地原稿放在 `docs/archive/`（已忽略），不作为现行规则或安装内容。
