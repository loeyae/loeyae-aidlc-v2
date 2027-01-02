# 多端项目规范与按需加载

适用规则是项目约束的一部分。按原目标、STORY/AC、契约和消费者判断范围，未知项保留缺口。

## 放置与唯一来源

各 Git 仓以根 `AGENTS.md` 导航到本仓库 `.agents/rules/`，按端和问题维护。跨端通用规则集中在文档仓 `.agents/rules/common/`。需求、CR、证据与续作仍引用原记录。旧布局先沿有效入口完整读取适用规则，保留冲突及必需权限和质量约束。

在一个现有 `AGENTS.md` 声明映射，其他端引用它。路径相对此文件，各仓必须声明预期 `origin`。工具仅核对本地 Git 根和 remote；实施前的远端核对按[接手规则](project-continuity.md#核实实际代码基线)。无映射时仅使用当前仓 `self`。

```aidlc-rules
repositories:
  docs:
    root: .
    remote: ssh://git@example.org/team/docs.git
  operation:
    root: ../operation-fe
    remote: ssh://git@example.org/team/operation-fe.git
shared: [docs]
```

## 规则声明和匹配

规则 front matter 提供 `description` 和实际选择条件：

```yaml
---
description: 运营端表单实现要求
include: ["src/pages/**"]
exclude: ["src/pages/generated/**"]
requires: ["docs:common/permissions.md"]
---
```

- 路径相对规则所属 Git 根，`/` 与 Windows 分隔符均可，区分大小写。`*`、`?` 限同一层，整段 `**` 跨层。多个 include 取并集、exclude 仅减本规则的路径命中。用数组表达备选 glob。
- `always: true` 是所选仓和 shared 的基础约束，不能与 include/exclude/tasks 并用。没有选择条件时不视作 always。任务名称由目标明确选择，任务和路径匹配取并集。
- `requires` 源于 `.agents/rules/`，可用同仓路径或 `仓库标识:相对路径`。被选规则的依赖不受自身过滤排除；循环、缺失、越界或身份冲突须解决。
- 把拟新增文件、实际消费者及相关测试和配置纳入范围。端已知而路径未定时传空数组。按来源去重，复用已读未变正文。范围、规则或仓库变化时重新选择，冲突按指令层级及适用范围处理。

## 按需读取

可用宿主等价读取或只读 CLI。先看元信息，再完整读取命中的约束及依赖。`catalog` 枚举声明仓的规则目录，`select` 返回规则 ID、来源及命中原因。沿用选择时的项目、范围和任务参数，对每个所需 ID 执行 `load --rule <ID>` 获取单份正文。用 `--tasks` 传显式任务名 JSON 数组。空结果不证明业务完成。

```text
loeyae-aidlc rules catalog --project <映射所在目录> --scope '{"operation":[]}'
loeyae-aidlc rules select --project <映射所在目录> --scope '{"operation":["src/pages/product/new.tsx"]}'
loeyae-aidlc rules load --project <映射所在目录> --scope '{"operation":["src/pages/product/new.tsx"]}' --rule operation:forms.md
```

按当前 shell 正确传 JSON 参数，复用既有配置。

## 宿主入口

`rules adapter --project <目录> --repository operation --host codex|kiro|skill` 只返回可审阅片段。按授权合并到原入口，保留原指令。

- Codex 在目标端根 `AGENTS.md` 指向唯一映射和选择方法。跨端工作主动查目标端指令。
- Kiro 保留短 always 导航。能原生匹配的简单 include 用同工作区的 `fileMatch`，含 exclude/tasks 等复杂条件用 manual 交给选择器。多根各自配置；Agent/Crew 沿实际资源入口。
- 其他宿主用 `skill` 片段。启用自动适配前验证宿主真实匹配能力。迁移须获准，核对旧 always、通配符和副本，保留必需约束。生成片段与真实会话加载分别取证。

## 项目工具与 MCP

工作流位于 `.agents/rules/workflows/`。规则以 `tools: [qa-release.doctor]` 复用操作 ID。先按任务查现有操作，调用时核对参数、效果与授权。按需读[工具清单与运行](#工具清单与运行)、[MCP 服务](#mcp-服务)或[领域资料](#领域资料)。

批量变更难以人工核对，或迁移、生成、分析、检查有明确重跑价值时，先复用可满足任务的现有操作；不足时手工确认一个小样本的预期结果，再补最小可重跑脚本、生成器或检查。对未迁移样本跑首次执行并核对预期差异，再对已迁移样本重跑并核对零差异；有不支持的输入按项目约定给出失败信息和未处理范围。临时命令保留输入、运行方式和结果，适合长期复用的工具按[工具清单与运行](#工具清单与运行)登记，进入交付范围时随授权交付；小型直接编辑沿用现有实现和验证路径。

### 工具清单与运行

从当前仓和 shared 的 `.agents/tools/*/tool.yaml` 发现操作。多仓用可重复的 `--repository`，歧义用 `仓库名:工具ID`。脚本相对清单，`run.cwd` 相对所属仓库（默认根）。原生操作可用 `run.repository` 选择映射仓。按原 argv 传固定参数与 `--` 后的用户参数，保留退出码。

```yaml
operations:
  qa-release.doctor:
    description: 核对 QA 发布环境
    tasks: [defect-delivery, sit-test]
    effect: read
    run:
      command: python3
      script: qa_release.py
      args: [doctor]
```

`effect` 可取 read/write/mixed，授权按实际副作用。用 `tools list --task <任务>`、`--match <文字>` 查找，`tools show <ID>` 审阅，`tools run <ID> -- <参数>` 执行，`--project` 定位其他目录。

### MCP 服务

项目在 `.agents/mcp/servers.json` 声明服务，例如：

```json
{
  "servers": {
    "ssot": {"transport":"http", "url":"https://ssot.example.org/mcp/", "bearerTokenEnv":"SSOT_API_KEY"},
    "local": {"transport":"stdio", "command":"node", "args":[".agents/mcp/server.cjs"], "env":{"SERVICE_TOKEN":"PROJECT_TOKEN"}}
  }
}
```

`mcp list` 离线列声明，`mcp inspect ssot` 连接并发现能力。用 `mcp call ssot <工具名> -- '<JSON对象>'` 或 `mcp read ssot <URI>` 查询。MCP 项目操作可在 `tool.yaml` 中声明 `mcp: {server: ssot, tool: get_document, arguments: {project_id: 1}}`，经 `tools run` 执行并返回原结果与错误。固定标量参数拒绝覆盖。HTTP 使用 Streamable HTTP，stdio 从项目根启动，`timeoutMs` 默认 30000。凭据来自环境。记录业务查询条件、服务与证据版本。

### 领域资料

归入 `.agents/skills/<id>/references/`。有条件章节可用 `knowledge.json` 及相对路径声明。用 `references catalog|load <id> --capability <能力> --revision <可信完整提交>` 读取固定版本，按需加 `--module` 或重复 `--section`。普通 Skill 可直接引用静态资料。
