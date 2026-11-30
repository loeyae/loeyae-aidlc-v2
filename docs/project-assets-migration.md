# 存量 Provider 迁移

新增项目能力遵循[项目工具与 MCP](../core/knowledge/protocols/project-rules.md#项目工具与-mcp)。把外部服务的实际端点和凭据变量登记在项目 MCP 配置，把命令实现和参数放进工具包，把原知识扩展对象及其章节移入 Skill 的 `references/`。AIDLC 从项目根直接发现工具、连接 MCP 并读取固定提交中的 Skill 章节。旧实例的登记和锁文件不再用于解析能力。

文档包从已验证来源取出声明的 `bin/` 文件，放入 `.agents/tools/<包名>/bin/`。在同目录的 `tool.yaml` 将 `run` 声明为 `{command: node, script: bin/<实际入口>}`。导出操作另声明 `document: {protocol: aidlc.document-host/v1, formats: ["md:docx", "md:pdf", "svg:png"]}`，仅列出实际支持的格式。DOCX 样式操作使用 `document: {protocol: aidlc.docx-host/v1}`。原包有限定平台时将原清单的 `platforms` 放入 `document`。提交并审核移入的运行文件，再用 `export` 或 `docx` 命令的 `--tool <ID> --revision <该仓库完整提交>` 验证原有真实样本与产物。发布前会复核源码、输入与候选产物。

在 AIDLC 源码检出中，可执行下列命令迁移原仓库的 `providers/document-render` 和 `providers/docx-style`。脚本从指定提交读取并核对每个运行文件的 SHA-256，保留原平台与格式声明。再次执行会复用内容相同的目录。

```sh
node --import tsx scripts/migrate-document-tools.ts --checkout <原包Git仓库> --revision <已审核的源提交> --project <项目根>
```

在工具项目提交迁移结果，并在清单支持的平台运行完整文档回归。第二个参数使用工具项目的提交，而非原包的提交。

```sh
npm run test:document-tools -- <工具项目根> <已审核的工具项目提交>
```

SSOT 等 MCP 服务登记在项目的 `.agents/mcp/servers.json`。多个工作流可以通过同一个项目工具 ID 引用服务操作。使用 `mcp inspect` 核对服务公开的工具和资源，再用 `mcp call` 或 `mcp read` 直接调用。凭据从服务声明引用的环境变量传入。命令参数见 [CLI 指南](loeyae-aidlc-cli-guide.md)。
