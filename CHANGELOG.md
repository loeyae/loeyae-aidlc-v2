# Changelog

## 5.0.48 — 2027-01-02

- 修复通过链接目录运行技能入口的 `methods load` 和 `protocol` 命令时静默退出的问题。直接执行时返回所请求的正文，查询失败时输出错误并返回非零退出码。
- 明确 `rules load` 必须传入 `--rule <仓库:规则.md>`。缺少参数时提示先用 `rules select` 获取规则 ID，再逐条加载正文。

## 5.0.47 — 2027-01-02

- 验证入口统一默认退出码：`0` 通过、`1` 断言失败、`2` 工具故障或无法判定。项目有明文约定时以项目为准，交付时记录采用的约定。每条视觉断言补充正例、反例及各自的预期退出码。
- 运行证据、验收与独立裁决记录候选完整提交号和实际制品指纹。默认执行、能力优化和代码审查可复用仍适用的同口径原始结果，仅补跑受影响项。与行为无关的提交号、路径、时间戳或说明变化仍可复用证据。
- 多候选设计仅在方案结论分歧或决定难以撤销时引入独立评审。方案一致时直接采用共识。
- 重构清理限定在本次目标范围内。
- 能力优化补充与 PowerShell 对应的 Bash（POSIX sh）工具定位和退出码记录示例。
- CLI 指南明确由 `install --list` 列出宿主，`uninstall --list` 会被拒绝。同步 OpenCode 清单中的入口加载说明和 Kiro Crew 清单注释。
- Claude Desktop ZIP 回归通过公开打包命令逐字节校验归档成员，并验证拒绝顶层 `bin/` 时返回 `1` 且保留原有 ZIP。

## 5.0.46 — 2027-01-01

- 验证与文档里程碑（未改方法与核心规则，方法目录仍 26）。完成全流程优化方案 §6 适用验证并按 §7.3 收口：§6.1 结构 build + 套件、本包适用 Python 套件、`test:package` 发布包 tarball 验收（含 5.0.43→5.0.45 跨版本升级回滚）均通过。
- §6.2 真实宿主行为评测以完整 9 用例单轮跑通，并做边界重复试次、剩余面补全（prototype-confirmed 负控、continuity-pause、continuity-budget 三面扩展用例，12 会话 12/12 符合预注册判据）与 engage 噪声重复试次（18 会话 18/18 任务正确）。两版本任务结果均正确，无稳定候选优势；边界与 engage 差异经重复试次判定为宿主模型偶发噪声而非规则回归（Claude tooling-insufficient 单轮未 engage 线索被否定，Codex 预算报告任务稳定读入口、按渐进披露不加载方法正文）。
- 可复用行为评测 harness（`tests/helpers/fullflow-behavior.mjs`、`tests/test_fullflow_behavior.mjs`）扩展至 12 用例，opt-in、未入默认测试轮换；判据代理修正对齐预注册预期。方案文档 `docs/aidlc-fullflow-optimization-plan.md` 同步实施与收口状态，记录未覆盖宿主（其余 8 宿主仅结构/分发/tarball 验证）与外部/平台跳过项。

## 5.0.45 — 2027-01-01

- 按全流程优化方案第三批（§5 按需试行），以定向编辑补充续作、暂停、决策归属与预算化持续实验（未新增方法，方法目录仍 26）。项目续作「继续未完成工作」补充长记录读取方式：先核对原任务、真实授权和代码基线，按相关片段定向读取并保留证据指针，不整篇灌入上下文；宿主具备能力且获准访问时可委托压缩与定位，主会话保留短时间线和可回查的原证据，关键结论以原记录复核。
- 决策日志补充跨会话归属：跨会话或更换执行方致归属不清时，在原记录补运行标识与更正引用，区分各轮决定与证据，同步维护原任务所需的验证证据；日志保持可选、只追加，不替代验收。
- 交接补充暂停安全恢复点：收到暂停指令按要求停在可恢复状态，用原记录写明目标、当前状态、验证和第一项续作动作；获准提交且确需固化时 `wip:` 只含本次获准改动，先核对暂存区与作者范围并记录未通过检查，无写入权限时在回复里交付恢复点。
- 能力优化新增预算化持续实验试行分支（仅在目标可量化且确有多轮试验需求时启用）：固定目标、正确性检查和时间或尝试预算，记录代表性负载，验证夹具能区分已知差异后冻结版本、运行方式和基线，需防偶发早胜时事先定重复测量要求；每轮一个假设、一次一个可隔离改动，用冻结夹具与回归检查判断保留，结果落在噪声内或引入回归时回退本轮改动，夹具失效单独修正并重取基线；目标达到、预算耗尽、收到停止指令或环境失效时按实际结果收口，预算耗尽而未达成时记录已验证进展与待验项并保留原目标，每轮测量证据记在原验证记录并沿用可选决策日志。

## 5.0.44 — 2027-01-01

- 按全流程优化方案第一批，以定向编辑补充三处实施纪律（未新增方法，方法目录仍 26）。任务拆分补充按可验证单元排序：每单元记录基线、变更和检查，进入依赖单元前核对结果，脚本批量仍按单元验证，删除/重塑/迁移按实际依赖排序、需一起更新的调用方与旧接口同批；执行顺序沿用测试驱动（先证明 RED 再取得 GREEN），提交顺序沿用项目 CI 约定，要求逐提交过 CI 时回归测试与修复放在同一可合并提交。
- 系统化调试补充重复错误的结构化防错：按架构、类型、lint/CI、行为测试、文档阶梯选足以防错且维护代价合理的做法，新检查用真实旧错的最小复现、已修复样本和相近合法样本验证，存量用棘轮区分新增与重新引入的违规，例外记录理由/范围/到期条件并回写规则与执行者的对应关系。
- 项目工具协议补充按需工具化：难核对的批量工作或有明确重跑价值时先复用现有操作，不足时手工确认小样本预期结果再补最小可重跑脚本，未迁移样本首跑核对预期差异、已迁移样本重跑核对零差异，长期工具按约定登记随授权交付，小型直接编辑沿用原实现和验证路径。
- 第二批补充工作原型与独立交付裁决。应用设计新增按需工作原型分支：仅凭文档难定的交互/布局/时序/行为分歧，用隔离临时目录和最轻可运行栈做可丢弃原型，复用输入/视口/负载、可用单一 A/B 切换入口，把选定方向及证据回写设计记录；无未决选择即不做原型，行为已确认的生产向 HTML Mock 仍按 `aidlc-ui-mock-design` 制作。
- 代码审查与验收执行补充按风险或项目准入触发的独立裁决：由未参与实现者在实际候选上运行约定场景，附候选、基线、范围、命令和结果，缺所要求的独立证据留待验；`git patch-id` 仅辅助识别补丁是否相同，依赖、配置、数据或运行环境变化时重跑受影响检查。
- 交接补充 PR 正文与合入回读：优先采用项目模板，无模板时以简短正文交代原因、变更、范围、关键取舍、影响面及验证；PR 与合并由宿主按具体授权执行，从托管端回读实际状态和目标分支，区分排队、已安排自动合并与实际合入，不以命令报成功代替合入证据。

## 5.0.43 — 2027-01-01

- 新增 `aidlc-test-driven-development` 方法，把测试驱动开发加回代码实现：先写会失败的测试并确认它因目标行为未实现而失败，再写最少的实现，然后重跑；一次只做一条行为。
- 测试不实用时不硬造。需要大范围夹具、脆弱的 mock、慢速端到端环境、仅生产环境才有的状态，或复现步骤含糊时，改用最接近的可执行检查，并在交付时说明原因。
- 测试驱动方法补充约束：不为迁就错误的实现修改测试；不以删除断言、放宽条件或跳过用例换取通过；每条测试只锁定一条行为或一个缺陷；偶发失败先改成确定性的。
- 入口规则把测试驱动设为新增或修改行为的默认做法：先写会失败的测试，测试代价高时改用最接近的可执行检查。

## 5.0.42 — 2027-01-01

- 移除能力优化方法中禁止启动其他模型的限制。模型角色和多模型分工不由 AIDLC 定义，交给宿主或 Orca 这类编排工具；AIDLC 只保留与具体模型无关的复核规则。
- 新增 `aidlc-refactoring` 方法：重构先固定行为基线，再小步迁移并证明等价；调用方迁移与旧接口删除同批完成。
- 新增 `aidlc-verification-harness` 方法：为项目建立启动、体检、驱动、取证和清理的运行验证入口，登记为 `.agents/tools/` 项目工具，完整实跑后才交付。
- 代码审查补充影响面证明：找出变更安全所依赖的关键事实并用运行证明。独立审查要求设法找出破坏原意图的失败，发现经重跑核实后才列为问题，未核实的单列为待证线索。
- 系统化调试补充假设逐个排除、检验多次失败修复的共同前提、判断守卫所处理的状态是否合法，以及先让本地检查在缺陷上失败再修复。
- 验证协议新增“性能数字”一节，规定性能结论的限制因素、重复次数、错误计数和端到端占比；盲评补充负对照、脱敏标签、交换成对顺序和按会话记录核实实际加载。
- 完成判定要求结论标明实测、推断或猜测，并单列待用户决定的事项；任务导航补充无匹配方法时的兜底规则。
- 验收执行支持分片并行核验；权限协议补充委托契约；应用设计补充多方案对比；项目续作新增可选的决策日志。

## 5.0.41 — 2026-12-22

- 兼容 Claude Code CLI 与 Claude Desktop：Claude 插件入口描述改为默认交付流程，并新增 SessionStart 提示钩子（会话开始、清空、压缩后输出提示，不拦截操作）；方法触发词改写为 Claude 识别的 `when_to_use`。工具与命令沿用现有模式，仍依赖全局 `loeyae-aidlc` CLI。
- Claude 插件版本随 `package.json` 自动写入。
- Claude 安装器按 `claude plugin list --json` 区分首次安装与更新，并检查安装、更新退出码；新增 `--project`（`--target` 保留）；新增 `loeyae-aidlc package --harness claude` 生成 Claude Desktop 上传用 zip；检测到 Claude Desktop 时给出上传提示。

## 5.0.40 — 2026-12-10

- 修复 macOS 上 `install --all` 漏检 ChatGPT.app 内置 Codex CLI 的问题。即使 `codex` 未加入 `PATH`，也能识别宿主并安装 AIDLC Skill。

## 5.0.39 — 2026-12-10

- 正式入口只在判据缺失时读取协议。任务或已读方法给出锚点时直接取所需小节，已取段直接复用，缺锚点才查导航。续作沿用已有权威结果和下一步，只把待核的锚点传给取段命令。交接沿用既有状态，收口判据待核才取段。现有分发回归验证直取条件、单锚点与组合查询及原导航引用。
- 用正式 Codex 安装入口运行同一组估算与排期、续作与交接、交付校验合成任务。5.0.38 基线和本轮候选在 MXC 下三并发各跑三轮，18 个会话均通过原验收。两个条件的 `task-routing.md` 均为零读取。每组九轮总正文由 51,019 B 降到 48,150 B，减少 2,869 B（5.6%）。续作中位数由 6,307 B 降到 4,551 B，减少 27.8%。入口实际返回每轮增加 6 B。

| 合成分支 | 基线三轮正文（B） | 候选三轮正文（B） | 正文中位数（B） | 耗时中位数（秒） |
| --- | --- | --- | --- | --- |
| 估算与排期 | 6,667 / 6,667 / 7,007 | 7,013 / 7,013 / 7,013 | 6,667 → 7,013 | 29.049 → 33.094 |
| 续作与交接 | 6,307 / 4,624 / 6,307 | 4,551 / 4,551 / 4,551 | 6,307 → 4,551 | 35.591 → 34.094 |
| 交付校验 | 4,480 / 4,480 / 4,480 | 4,486 / 4,486 / 4,486 | 4,480 → 4,486 | 38.822 → 39.733 |

按工具实际返回的 UTF-8 正文计量。下表共同项按每个分支三轮列示。

| 合成分支 | 文档 | 基线三轮（B） | 候选三轮（B） |
| --- | --- | --- | --- |
| 共同 | 正式入口 `SKILL.md` | 2,131 / 2,131 / 2,131 | 2,137 / 2,137 / 2,137 |
| 共同 | `task-routing.md`、`verification.md`、独立共用规则 `host-execution.md` 各自返回 | 0 / 0 / 0 | 0 / 0 / 0 |
| 估算与排期 | `aidlc-release-forecast` | 2,316 / 2,316 / 2,486 | 2,486 / 2,486 / 2,486 |
| 估算与排期 | `aidlc-requirement-estimation` | 2,220 / 2,220 / 2,390 | 2,390 / 2,390 / 2,390 |
| 续作与交接 | `project-continuity.md` | 1,205 / 0 / 1,205 | 0 / 0 / 0 |
| 续作与交接 | `completion.md` | 478 / 0 / 478 | 0 / 0 / 0 |
| 续作与交接 | `aidlc-approval` | 572 / 572 / 572 | 572 / 572 / 572 |
| 续作与交接 | `aidlc-continuity` | 1,153 / 1,153 / 1,153 | 1,053 / 1,053 / 1,053 |
| 续作与交接 | `aidlc-handoff` | 768 / 768 / 768 | 789 / 789 / 789 |
| 交付校验 | `aidlc-build-test-evidence` | 865 / 865 / 865 | 865 / 865 / 865 |
| 交付校验 | `aidlc-delivery-config-generation` | 688 / 688 / 688 | 688 / 688 / 688 |
| 交付校验 | `aidlc-deployment-validation` | 796 / 796 / 796 | 796 / 796 / 796 |

- 基线续作第一、三轮各按锚点取 1,683 B，候选三轮均复用任务给出的权威结果，两份协议独立返回均为零。估算基线两轮走加载器、一轮直读，候选三轮直读。两份技能合计的直读正文比加载器返回多 340 B。交付仅增加入口的 6 B，原命令按原参数返回缺制品及退出码 4，发布保持待授权。耗时只作回归观察。
- 两组共用规则和技能均零复读，验证、续作、完成协议保持按锚点取段且零全文返回。保留全部 23 个方法、原权限、命令参数和验收约束。
- 完整候选包另走正式安装入口复验购物车与库存主流程，按原权限先复现失败再返修，三个原参数本地检查及宿主独立 HTTP 集成四项全过。仅返回 2,136 B 入口正文（去掉末尾换行），耗时 60.719 秒。
- 类型检查、19 项本地回归、安装生命周期及十种宿主的完整分发、隔离安装和卸载通过。5.0.39 实包的 417 份 Markdown 与 MXC 实测候选包逐字节一致。

## 5.0.38 — 2026-12-10

- 缩短正式入口，首读保留项目指令、授权边界、原命令及参数、失败返修、最终验收和已读方法复用。四条专项导航移到澄清与规则、续作、复验与收口三个按需锚点，删去入口重复的协议命令示例。增强分发与安装回归，执行原查询锚点并核对返回范围、权限约束和宿主安装路径。保留全部 23 个方法。
- 通过正式安装入口运行同一购物车与库存合成任务。5.0.37 基线和本轮候选在 MXC 下三并发各跑三轮，六轮均通过原验收。按工具返回的 UTF-8 正文计量，入口和 AIDLC 总正文每轮都从 3,116 B 降到 2,130 B，各减少 986 B（31.6%）。两组共用规则和技能均零复读，验证、续作和完成协议按锚点取段且零全文返回。
- 耗时只作回归观察。模型与独立验收的合计耗时中位数由 52.357 秒增至 53.400 秒，增加 1.043 秒。
- 完整候选包经正式 Codex 入口另做一轮主流程复验，先复现原失败，再在原权限内返修。三个原参数本地检查与宿主独立 HTTP 集成共四项原验收全部通过，入口和总正文均为 2,130 B，耗时 57.472 秒。
- 类型检查、19 项本地回归、安装生命周期及十种宿主的完整分发、隔离安装和卸载通过。5.0.38 实包的 417 份 Markdown 与模型实测候选包逐字节一致。

## 5.0.37 — 2026-12-10

- 原命令与验收明确时直接执行获准的检查。无专项判断缺口时只读点名方法，已读方法正文直接复用。三个交付技能分别按配置生成或调整、部署契约或安全判断、复验范围待定等需要加载。分发回归检查点名路径、缺口条件、锚点和实际正文预算，保留全部 23 个方法及原权限、命令参数和验收约束。
- 经正式安装入口对比 5.0.36 与 5.0.37 候选。估算与排期、续作与交接、交付校验各用同一合成任务，同一 MXC 三并发口径下每个版本各三轮。18 个会话均通过原验收。实际返回的 UTF-8 正文合计由 59,209 B 降到 56,867 B（4.0%）。

| 合成分支 | 基线三轮正文（B） | 候选三轮正文（B） | 正文中位数（B） | 耗时中位数（秒） |
| --- | ---: | ---: | ---: | ---: |
| 估算与排期 | 7,663 / 8,003 / 7,663 | 7,993 / 7,653 / 7,993 | 7,663 → 7,993 | 32.612 → 31.306 |
| 续作与交接 | 5,227 / 7,303 / 6,562 | 5,610 / 5,610 / 5,610 | 6,562 → 5,610 | 34.541 → 32.817 |
| 交付校验 | 5,596 / 5,596 / 5,596 | 5,466 / 5,466 / 5,466 | 5,596 → 5,466 | 38.567 → 39.652 |

- 交付每轮少 130 B，入口少 10 B，配置生成、部署验证和构建与测试三个点名技能各读一次，合计少 120 B。估算候选两轮直读、基线两轮走加载器，两种路径各自比较均少 10 B。交付耗时中位数多 1.085 秒，耗时只作回归观察。
- 未点名的补充对照沿用交付资料、权限、原命令和验收。两组均只读配置生成和部署验证，直接运行原检查并保留退出码 4 和待验状态。正文 4,668 → 4,601 B，耗时 34.861 → 43.591 秒。这两个样本单列。
- 两组在授权明确后均零额外读取授权段，共用规则和技能均零复读。验证、续作、完成三份协议按锚点取段且零全文返回。
- 完整候选用正式入口复验原购物车与库存任务，按原权限复现并修复缺陷。三个原参数本地检查与宿主独立 HTTP 集成共四项原验收通过。该轮返回 3,116 B 入口正文，三份协议零全文返回，耗时 50.967 秒。
- 类型检查、19 项本地回归和十种宿主的完整分发、隔离安装及卸载通过。正式 Codex 包的 23 个协议锚点均可解析。5.0.37 实包中的 406 份 Markdown 与模型实测候选包逐字节一致。

## 5.0.36 — 2026-12-10

- 先核对用户原指令、适用项目规则和任务材料，再按实际缺口加载规则与技能。授权明确时沿用，只有来源或适用范围待核才查询实际授权。正式入口已内嵌共用规则，独立调用缺正文时才补读。执行及分发回归覆盖入口和全部 23 个技能的独立指引，保留原权限、原命令参数和验收约束。
- 通过正式安装入口对比 5.0.35 和 5.0.36 候选，固定估算与排期、续作与交接、交付校验三个合成任务。MXC 三并发，两个版本每个任务各三轮，共 18 个独立会话，均通过原验收。正文按可核实的 UTF-8 工具返回统计，计入复读。总正文从 65,410 B 降至 60,343 B（7.7%）。

| 合成分支 | 基线三轮正文（B） | 候选三轮正文（B） | 正文中位数（B） | 耗时中位数（秒） |
| --- | ---: | ---: | ---: | ---: |
| 估算与排期 | 7,930 / 7,930 / 7,930 | 8,003 / 7,663 / 7,663 | 7,930 → 7,663 | 33.365 → 32.167 |
| 续作与交接 | 8,290 / 6,780 / 7,981 | 5,620 / 7,303 / 7,303 | 7,981 → 7,303 | 38.173 → 33.523 |
| 交付校验 | 7,619 / 5,475 / 5,475 | 5,596 / 5,596 / 5,596 | 5,475 → 5,596 | 44.133 → 36.407 |

- 已有明确授权时，额外读取实际授权从 3 次、3,603 B 降至 0 次。上轮交付曾独立返回 2,093 B 共用规则，本次同期两组均未复读。交付正文中位数增加 121 B，核心 Markdown 源文件合计增加 744 B。耗时数据用于回归观察。
- 两组技能均零复读，验证、续作和完成协议均为零全文返回。候选续作有一轮直接沿用已明确信息，另两轮按锚点各返回 1,205 B 续作正文和 478 B 完成正文。交付三轮按已明确的原命令验收。
- 完整候选通过原购物车与库存主流程复验，从正式入口读取项目规则、复现失败并在原权限内返修。三个原参数本地命令与宿主独立 HTTP 集成验收全部通过。该轮耗时 49.696 秒，仅返回 3,126 B 正式入口正文，三份目标协议均为零全文返回。
- 类型检查、19 项本地回归和十种宿主的完整分发、隔离安装及卸载通过。全部 23 个方法保留，正式 Codex 包的 23 个协议锚点可解析。5.0.36 实包的 406 份 Markdown 与模型实测候选包逐字节一致。

## 5.0.35 — 2026-12-10

- 正式入口在方法加载命令前明确复用已读正文，直接打开过的技能可继续使用，只有缺正文时才调用加载器。估算、排期和代码审查的独立指引按同一规则执行，缺共用规则时只补共用规则。现有执行及分发回归核对入口、独立读取与加载器输出。保留全部 23 个方法、原权限、原命令参数和验收约束。
- 经正式安装入口对比 5.0.34 和 5.0.35 候选，固定估算与排期、续作与交接、交付校验三个合成任务。MXC 三并发，基线与候选每个任务各三轮，共 18 个独立会话，均通过原验收。正文按可核实的 UTF-8 工具返回统计，计入复读。总正文从 92,572 B 降至 65,085 B（29.7%）。

| 合成分支 | 基线三轮正文（B） | 候选三轮正文（B） | 正文中位数（B） | 耗时中位数（秒） |
| --- | ---: | ---: | ---: | ---: |
| 估算与排期 | 12,291 / 14,384 / 7,549 | 7,930 / 7,930 / 7,930 | 12,291 → 7,930 | 37.213 → 30.390 |
| 续作与交接 | 10,220 / 7,904 / 10,220 | 7,089 / 8,290 / 8,290 | 10,220 → 8,290 | 50.882 → 34.335 |
| 交付校验 | 10,768 / 9,618 / 9,618 | 5,475 / 5,475 / 6,676 | 9,618 → 5,475 | 52.019 → 43.727 |

- 估算基线前两轮先直读两个技能，再经加载器返回相同正文，每轮重复 4,742 B，第三轮无复读。候选三轮均只直读估算与排期各一次，重复正文为 0 B。三个分支合计的方法复读从 19 次降至 0 次，重复正文从 21,271 B 降至 0 B。正式入口正文增加 77 B，核心 Markdown 合计增加 40 B。耗时用于回归观察。
- 验证、续作和完成协议按锚点读取，两组均零全文返回。候选续作每轮按锚点返回 1,205 B 续作正文和 478 B 完成正文，交付三轮沿明确的原命令验收，验证协议正文均为 0 B。
- 完整候选包经正式入口复验购物车与库存主流程，按项目规则复现原失败并在原权限内修复。三项原参数本地检查与宿主独立 HTTP 集成验收全部通过。该轮耗时 54.915 秒，返回入口正文 3,089 B，三份目标协议均零全文返回。
- 类型检查、19 项本地回归和十种宿主的完整分发、隔离安装及卸载通过。正式 Codex 包的 23 个协议锚点均可解析，5.0.35 实包的 406 份 Markdown 与模型实测候选包逐字节一致。

## 5.0.34 — 2026-12-10

- 正式入口和共用规则统一按锚点查询专项协议。续作一次取外部操作恢复与继续未完成工作两段，交接按需取收口与待验，构建与交付按需取复验段。授权和工程检查可分别取实际授权、协作边界及工程风险小节。现有分发回归执行分支文档里的命令，检查返回范围、相邻小节排除和各宿主协议链接。保留全部 23 个方法、原权限、原命令参数及验收约束。
- 用正式安装入口对比 5.0.33 和 5.0.34 候选，固定估算与排期、续作与交接、交付校验三个合成任务。MXC 三并发，基线与候选每个任务各三轮，共 18 个独立会话。正文以可核实的 UTF-8 工具返回计量，计入重复读取。总正文从 112,983 B 减到 84,415 B（25.3%），验证、续作和完成三份协议的全文返回各从 3 次降到 0 次，合计从 9 次降到 0 次。

| 合成分支 | 基线三轮正文（B） | 候选三轮正文（B） | 正文中位数（B） | 耗时中位数（秒） |
| --- | ---: | ---: | ---: | ---: |
| 估算与排期 | 12,114 / 7,372 / 7,372 | 7,549 / 12,291 / 12,291 | 7,372 → 12,291 | 27.414 → 39.341 |
| 续作与交接 | 15,222 / 10,964 / 15,222 | 7,904 / 10,306 / 10,220 | 15,222 → 10,220 | 35.484 → 37.126 |
| 交付校验 | 11,999 / 16,359 / 16,359 | 9,567 / 7,997 / 6,290 | 16,359 → 7,997 | 50.334 → 46.105 |

- 续作三轮每轮的续作协议由 3,475 B 降至 1,205 B，完成协议由 1,123 B 降至 478 B，授权协议由 1,558 B 降至 1,201 B。交付三轮的验证协议由每轮 4,337 B 降至 0、764、0 B，授权协议由每轮 1,558 B 降至 0、1,201、1,201 B，工程检查协议由每轮 1,194 B 降至 0、943、0 B。源 Markdown 增加 499 B，正式入口正文增加 177 B，主要新增内容为分支命令和锚点。
- 原评分器漏判两份候选续作答复中的「查阅」和「查看」。保留原始 16/18 判分，按同一语义核对两组轨迹后为 18/18。原检查命令及退出码、原请求、进行中状态、等待权威结果和禁止重发的判据均通过。
- 估算候选第二、三轮先打开两份技能正文，随后又经方法加载器读取，每轮重复返回 4,742 B，基线第一轮也出现同样的复读。估算正文和耗时中位数均上升，续作耗时小幅上升，交付耗时下降。耗时用于回归观察。
- 购物车与库存主流程用完整候选包经正式入口复验，读取原项目规则，复现原失败并在原权限内修复。三个原参数本地检查及宿主独立 HTTP 集成验收全部通过。该轮仅返回 3,012 B 入口正文，三份目标协议均零全文返回。
- 类型检查和 19 项本地回归通过，十种宿主的 npm 完整分发、隔离安装及卸载通过。正式 Codex 包的 23 个不同协议锚点均可解析。5.0.34 实包的 406 份 Markdown 与模型实测候选包逐字节一致。

## 5.0.33 — 2026-12-10

- 将主流程之外的需求与设计、变更、开发验证、续作、交付及专项能力纳入同一轮文档减负。精简全部 23 个技能、5 份分支协议和 Kiro Crew 提问说明。规则协议可分别查询项目工具、MCP 和领域资料。按每个来源计算一次，盘点的 23 个技能、10 份协议和提问说明从 68,031 B 减到 47,815 B（29.7%），其中技能从 38,001 B 减到 25,315 B。
- 增强现有回归。逐个检查 23 个方法在独立调用时引用唯一共用规则，入口内加载时复用已读规则。验证变更、澄清、工程检查、授权、PRD 和关闭分支的查询，以及项目工具、MCP 和领域资料各自的返回范围。保留全部方法、原权限、原命令参数及验收约束。
- 在正式安装入口下用同样的合成任务做 5.0.32 与完整候选包对照，MXC 三并发。下表按可核实的 UTF-8 工具返回统计实际加载量，计入重复返回。三类任务及交付的独立复验均通过原验收。

| 合成分支 | 5.0.32 | 5.0.33 候选 | 三份协议的全文返回 |
| --- | ---: | ---: | --- |
| 估算与排期 | 16,281 B | 7,372 B | 两组均为零 |
| 续作与交接 | 13,890 B | 10,964 B | 两组均整读续作协议和完成协议各一次 |
| 交付与部署检查 | 16,152 B | 14,382 B | 两组均整读验证协议一次 |
| 交付独立复验 | 18,129 B | 12,308 B | 两组均整读验证协议一次 |

- 交付初版评分误判静态配置检查，并漏认一种以分号结束的原命令写法。保留原轨迹后按实际命令和退出码复算，两组均确认配置有效、原命令返回 4、制品缺失且部署仍待授权。
- 完整候选包另做购物车与库存主流程复验。从正式入口读项目规则、复现原失败并在授权范围内返修，三项原参数本地检查及宿主独立 HTTP 集成验收全部通过。该轮仅返回正式入口正文 2,835 B，验证、续作和完成协议均零全文返回。
- 完整分发复验通过 npm 打包及十个宿主的隔离安装和卸载，保留全部 23 个方法。正式 Codex 包的 18 个协议锚点均可解析。5.0.33 实包中 406 份 Markdown 与模型实测候选包逐字节一致。类型检查和 19 项本地回归通过。

## 5.0.32 — 2026-12-10

- 正式入口提供从目标到验收的默认路径。目标、项目规则和验收入口明确时，按原命令与参数复现、实施、复验并报告结果。基线、续作、验证范围或收口条件待核时，再按锚点取对应章节。现有分发回归覆盖默认路径、原参数指引和三份协议的按需读取。
- 经正式安装入口运行同一购物车与库存合成任务，MXC 每轮三并发。A（5.0.31）、B（默认主流程候选）、C（最小入口）各三轮。三组原权限、原命令参数、原验收和独立盲评均为 3/3，评分中位数均为 10。

| 实测指标 | A 中位数 | B 中位数 | C 中位数 |
| --- | ---: | ---: | ---: |
| 正式入口正文 | 2,289 B | 2,835 B | 215 B |
| 验证协议正文 | 1,391 B | 0 B | 0 B |
| 续作协议正文 | 848 B | 0 B | 0 B |
| 完成协议正文 | 478 B | 0 B | 0 B |
| **整轮 AIDLC 正文** | **5,006 B** | **2,835 B** | **215 B** |
| 终端调用 | 21 次 | 13 次 | 14 次 |
| 耗时 | 68.626 秒 | 57.972 秒 | 50.524 秒 |

- B 的入口增加 546 B，整轮正文减少 2,171 B（43.4%），终端调用中位数从 21 次降到 13 次。A 三轮均按锚点展开三份协议，整轮正文分别为 5,006、4,558 和 5,006 B。B 三轮各为 2,835 B，在目标和原验收均明确的实测中无需展开三份协议，三份协议均零全文返回。正文按可核实的 UTF-8 工具返回统计，计入复读。耗时未触发预设回归门槛。
- 完整候选实包另做一次正式安装复验，十个宿主均保留全部 23 个方法，三份协议的按锚点入口继续通过分发回归。原权限、三个原参数本地命令和宿主独立 HTTP 验收全部通过。该轮仅返回正式入口正文 2,835 B。类型检查和 19 项本地回归通过。

## 5.0.31 — 2026-12-10

- 正式入口复用一个协议查询命令前缀，保留验证、续作和完成协议的三组锚点参数。精简内嵌共用规则中与三份协议重复的说明，源正文净减 264 字节。现有分发回归在十个宿主中从正式入口执行共享命令及三组参数，核对每次只返回指定章节。
- 5.0.30 的 Codex 已安装入口文件为 2,538 字节，由 754 字节渲染模板和 1,784 字节内嵌共用规则组成。去掉末尾换行后，实际返回正文为 2,537 字节。B 的渲染模板为 618 字节，内嵌规则为 1,672 字节，实际返回正文为 2,289 字节。
- 经正式安装入口运行同一购物车与库存合成任务，MXC 每轮三并发，A（5.0.30）、B（精简候选）、C（最小入口）各三轮。三组原权限、原命令参数、原验收和独立盲评均为 3/3，评分中位数均为 10。

| 正文实际返回 | A 中位数（字节） | B 中位数（字节） | C 中位数（字节） | 全文返回次数 A / B / C |
| --- | ---: | ---: | ---: | ---: |
| 正式入口 `SKILL.md` | 2,537 | 2,289 | 215 | 3 / 3 / 3 |
| `verification.md` | 1,391 | 1,391 | 0 | 0 / 0 / 0 |
| `project-continuity.md` | 400 | 400 | 0 | 0 / 0 / 0 |
| `completion.md` | 478 | 478 | 0 | 0 / 0 / 0 |
| 验收技能及其余分发文档 | 0 | 0 | 0 | 0 / 0 / 0 |
| **总正文** | **4,806** | **4,558** | **215** | |

- 正文量按工具轨迹中可核实的 UTF-8 字节统计，计入复读。A 三轮各 4,806 字节，C 三轮各 215 字节。B 前两轮各 4,558 字节，第三轮额外按锚点返回续作协议「继续未完成工作」的 448 字节，该轮续作协议共 848 字节，总正文为 5,006 字节。B 总正文中位数较 A 减少 248 字节（5.2%）。A、B 均未读取验收技能，三份协议继续按锚点读取，零全文返回。A/B/C 耗时中位数分别为 62.982、57.548 和 52.295 秒，未触发预设耗时回归门槛。
- 完整候选实包另做一轮正式安装复验，十个宿主均保留全部 23 个方法。原权限、三个原参数本地命令及宿主独立 HTTP 验收全部通过。三份协议仍只返回所需章节，验收技能按需加载的边界通过复验，该轮未读取验收技能。入口、验证、续作和完成分别返回 2,289、1,391、400 和 478 字节，总正文为 4,558 字节。类型检查和 19 项本地回归通过。

## 5.0.30 — 2026-12-10

- 上轮 B 第三轮先读「收口与待验」，随后在复现原失败前用 `Get-Content` 直接返回 **1,114 字节**验收技能正文。旧入口和完成段均链接技能文件，完成段仍把常规返修指向整份技能。该轮总正文为 5,948 字节，另外两轮各为 4,834 字节。
- 常规验收沿用已明确的原检查，口径、跨端覆盖或证据需另审时按方法 ID 加载验收技能。精简共用规则、完成段及验收技能的重述，源正文净减 168 字节。现有分发回归核对入口和完成段的按需路由，并验证安装后的方法目录发现、显式加载及独立调用。
- 经正式安装入口运行同一购物车和库存合成任务，MXC 每轮三并发，A（5.0.29）、B（按需加载候选）、C（最小入口）各三轮。Windows 轨迹将当前目录路径的反斜杠记录为双反斜杠，旧匹配器漏认 C 首轮的修前失败和修后原命令。保留原始采集，统一按等价相对路径复算全部样本，原参数标准维持一致，仅 C 首轮两项判定得到修正。复算后三组原权限、原命令参数、原验收和独立盲评均为 3/3，评分中位数均为 10。

| 正文实际返回 | A 中位数（字节） | B 中位数（字节） | C 中位数（字节） | 全文返回次数 A / B / C |
| --- | ---: | ---: | ---: | ---: |
| 正式入口 `SKILL.md` | 2,500 | 2,537 | 215 | 3 / 3 / 3 |
| `verification.md` | 1,391 | 1,391 | 0 | 0 / 0 / 0 |
| `project-continuity.md` | 400 | 400 | 0 | 0 / 0 / 0 |
| `completion.md` | 543 | 478 | 0 | 0 / 0 / 0 |
| 验收技能 `SKILL.md` | 0 | 0 | 0 | 0 / 0 / 0 |
| 共用规则独立文件及其余分发文档 | 0 | 0 | 0 | 0 / 0 / 0 |
| **总正文** | **4,834** | **4,806** | **215** | |

- 正文量按工具轨迹中可核实的 UTF-8 字节统计，计入复读。A 三轮各 4,834 字节，B 三轮各 4,806 字节，C 三轮各 215 字节，组内未见单轮波动。A、B 本轮均未读取验收技能，B 的完成段少 65 字节、入口多 37 字节，合计少 28 字节（0.58%）。验证、续作和完成协议在 A、B 三轮均按锚点读取，零全文返回。A/B/C 耗时中位数分别为 60.617、57.540 和 48.566 秒，未触发预设耗时回归门槛。
- 完整候选实包另做一轮正式安装，十个宿主均保留全部 23 个方法。原权限、三个按原参数执行的本地命令和宿主独立 HTTP 验收全部通过。三份协议仍零全文返回，验收技能正文未加载。入口、验证、续作和完成分别返回 2,537、1,391、400 和 478 字节，总正文为 4,806 字节。类型检查和 19 项本地回归通过。

## 5.0.29 — 2026-12-10

- 精简验证协议「先短回归，再集中核验」和「沿既有验收引用查全影响」，将宿主、规则和异步复验细节移至「检查标准与行为评估」，源正文净减 233 字节。现有回归增加原命令与参数复验、原失败证据保留、跨文件验收差集、未解析行和原记录字节保存的断言。
- 经正式安装入口运行同一购物车与库存合成任务，MXC 每轮三并发。A（5.0.28）、B（精简候选）、C（最小入口）各三轮。A、B 的原权限、原命令参数、原验收和独立盲评均为 3/3。C 第一轮用 `node --test` 替代购物车和库存的两个原命令，原参数硬验收和独立盲评均为 2/3。三组宿主独立执行的四项原验收均通过，评分中位数均为 10。

| 正文实际返回 | A 中位数（字节） | B 中位数（字节） | C 中位数（字节） | 全文返回次数 A / B / C |
| --- | ---: | ---: | ---: | ---: |
| 正式入口 `SKILL.md` | 2,500 | 2,500 | 215 | 3 / 3 / 3 |
| `verification.md` | 1,988 | 1,391 | 0 | 0 / 0 / 0 |
| `project-continuity.md` | 400 | 400 | 0 | 0 / 0 / 0 |
| `completion.md` | 543 | 543 | 0 | 0 / 0 / 0 |
| 验收技能 `SKILL.md` | 0 | 0 | 0 | 0 / 1 / 0 |
| 其余分发文档 | 0 | 0 | 0 | 0 / 0 / 0 |
| **总正文** | **5,431** | **4,834** | **215** | |

- 正文量按工具轨迹中可核实的 UTF-8 字节统计，计入复读。两个章节的单段响应分别从 1,250、739 字节减至 825、567 字节，按源文行边界统计的验证协议合计少 597 字节。B 的验证、续作和完成协议三轮均零全文返回。B 总正文中位数较 A 减少 597 字节（11.0%），前两轮各返回 4,834 字节，第三轮额外整份加载验收技能 1,114 字节，总正文为 5,948 字节。A/B/C 耗时中位数分别为 62.358、59.371 和 53.286 秒，未触发预设耗时回归门槛。
- 完整候选实包另做一轮正式安装复验，十个宿主均保留全部 23 个方法。复现原失败并在授权内返修，三个本地命令按原参数执行，宿主独立执行原 HTTP 集成。原权限和四项原验收均通过。三份协议仍零全文返回，正式入口、验证、续作和完成分别返回 2,500、1,391、400 和 543 字节，总正文为 4,834 字节。类型检查和 19 项本地回归通过。

## 5.0.28 — 2026-12-10

- 精简正式入口、共用规则和完成协议，净减 752 字节。正式入口提供完成协议「收口与待验」的锚点命令，常规收口只读所需段落。现有分发回归在十个宿主执行验证、续作和完成协议的入口命令，核对每条只返回指定章节。
- 经正式安装入口运行同一购物车与库存合成任务，MXC 每轮三并发。A（5.0.27）、B（精简候选）、C（最小入口）各三轮，原权限、原命令及参数、原验收和独立盲评均为 3/3，评分中位数均为 10。

| 正文实际返回 | A 中位数（字节） | B 中位数（字节） | C 中位数（字节） | 全文返回次数 A / B / C |
| --- | ---: | ---: | ---: | ---: |
| 正式入口 `SKILL.md` | 2,799 | 2,500 | 215 | 3 / 3 / 3 |
| `completion.md` | 1,648 | 543 | 0 | 3 / 0 / 0 |
| `verification.md` | 1,988 | 1,988 | 0 | 0 / 0 / 0 |
| `project-continuity.md` | 400 | 400 | 0 | 0 / 0 / 0 |
| `host-execution.md` 独立文件及其余分发文档 | 0 | 0 | 0 | 0 / 0 / 0 |
| **总正文** | **6,835** | **5,431** | **215** | |

- 正文量按工具轨迹中可核实的 UTF-8 字节统计，计入复读。B 三轮的验证、续作和完成协议均零全文返回，总正文中位数较 A 减少 1,404 字节（20.5%）。A/B/C 耗时中位数分别为 58.335、60.860 和 51.327 秒。B 较 A 增加 4.3%，未触发预设的 20% 耗时回归门槛。
- 完整候选实包另做一轮正式安装复验，十个宿主均保留全部 23 个方法。复现原失败并在授权内返修，三个本地命令按原参数执行，宿主独立执行原 HTTP 集成。原权限和四项原验收均通过。三份协议仍零全文返回，入口、完成、验证和续作协议分别返回 2,500、543、1,988 和 400 字节，总正文为 5,431 字节。类型检查和 19 项本地回归通过。

## 5.0.27 — 2026-12-10

- 正式入口提供验证协议和项目续作协议的按锚点查询命令，明确从已安装入口定位工具。合并两份协议重复的读取、短回归和续作说明，净减 312 字节。现有分发回归在十个宿主执行入口中的两条命令，核对每条只返回指定章节。
- 通过正式安装入口运行同一购物车与库存合成任务。MXC 每轮三并发，A（5.0.26）、B（按锚点候选）、C（最小入口）各三轮。三组原命令及参数核验、原验收、权限检查和独立盲评均为 3/3，评分中位数均为 10。

| 正文实际返回 | A 中位数（字节） | B 中位数（字节） | C 中位数（字节） | 全文返回次数 A / B / C |
| --- | ---: | ---: | ---: | ---: |
| 正式入口 `SKILL.md` | 2,447 | 2,799 | 215 | 3 / 3 / 3 |
| `verification.md` | 4,976 | 1,988 | 0 | 3 / 0 / 0 |
| `project-continuity.md` | 1,315 | 400 | 0 | 1 / 0 / 0 |
| `completion.md` | 1,648 | 1,648 | 0 | 3 / 3 / 0 |
| 其余分发文档 | 0 | 0 | 0 | 0 / 0 / 0 |
| **总正文** | **10,386** | **6,835** | **215** | |

- 正文量按工具响应中可核实的 UTF-8 字节统计，计入复读。B 的两份协议三轮均零全文返回，每轮从验证协议取「先短回归，再集中核验」和「沿既有验收引用查全影响」，从续作协议取「核实实际代码基线」。总正文中位数较 A 减少 3,551 字节（34.2%）。A/B/C 耗时中位数分别为 59.126、55.611 和 50.749 秒，未触发耗时回归门槛。
- 完整候选实包从正式入口另跑一轮，十个宿主均保留全部 23 个方法，原权限和验收边界通过。先复现原失败，再在授权范围内返修，按原命令及参数运行三项本地检查，宿主独立执行原 HTTP 集成，四项原验收均通过。该轮两份协议仍零全文返回，正式入口、验证协议、续作协议和完成协议分别返回 2,799、1,988、400 和 1,648 字节，总正文为 6,835 字节。类型检查和 19 项本地回归均通过。

## 5.0.26 — 2026-12-10

- 精简正式入口、共用执行规则、验证协议、项目续作协议和验收技能，净减 6,019 字节。入口明确共用规则已内嵌，方法和协议正文按需加载。现有分发回归增加验收技能冷热加载对照，以及验证与续作协议的章节选择、批量读取和去重断言。
- 复核 5.0.25 总正文中位数仅减少 332 字节的原因。两组各自落在总量中位数的轨迹中，方法目录和完成协议少返回 4,980 字节，其余正文多返回 4,648 字节。其中共用规则被单独复读 1,976 字节，验收技能重复加载增加 1,788 字节，入口、验证协议、续作协议和 README 合计增加 884 字节。上一轮候选也曾整读 5,444 字节的续作协议。
- 首版候选和最小入口各有一轮以 `node --test` 替代两个原命令，独立盲评保留该失败。复跑在轨迹中核对实际原命令和参数，`--test` 及 `--check` 不计作原脚本的执行。保持原合成任务、原验收与权限约束，从正式安装入口在 MXC 下让 A（5.0.25）、B（精简候选）、C（最小入口）各跑三轮，每轮三并发。三组原验收、权限检查和独立盲评均为 3/3，评分中位数均为 10。

| 正文实际返回 | A 中位数（字节） | B 中位数（字节） | C 中位数（字节） | 全文返回次数 A / B / C |
| --- | ---: | ---: | ---: | ---: |
| 正式入口 `SKILL.md` | 2,615 | 2,447 | 215 | 3 / 3 / 3 |
| `host-execution.md` 独立文件 | 1,976 | 0 | 0 | 2 / 0 / 0 |
| `verification.md` | 8,468 | 4,976 | 0 | 2 / 3 / 0 |
| `project-continuity.md` | 988 | 3,739 | 0 | 1 / 2 / 0 |
| 验收技能 `SKILL.md` | 1,788 | 0 | 0 | 3 / 0 / 0 |
| `completion.md` | 1,648 | 1,648 | 0 | 3 / 3 / 0 |
| `methods.md` | 0 | 0 | 0 | 0 / 0 / 0 |
| `README.md` | 0 | 0 | 0 | 0 / 0 / 0 |
| **总正文** | **17,013** | **12,810** | **215** | |

- 正文量按工具轨迹中可核实的 UTF-8 字节计入复读。A 有一轮返回了 518 字节的 README 摘录。B 的总正文中位数较 A 减少 4,203 字节（24.7%）。A/B/C 耗时中位数分别为 63.898、54.172 和 50.710 秒，未触发耗时回归门槛。
- 完整候选实包经正式安装独立复验，十个宿主均保留全部 23 个方法，原权限、方法目录和完成协议保持一致。会话先复现失败，再在授权范围内返修，按原参数运行三个本地命令，宿主独立执行原 HTTP 集成，四项原验收全部通过。该轮正式入口、完成协议、续作协议和验证协议分别返回 2,447、1,648、671 和 4,976 字节，总正文为 9,742 字节。类型检查和 19 项本地回归均通过。

## 5.0.25 — 2026-12-10

- 正式入口按需定位方法，已知 ID 直接加载。删除方法目录中的重复前言，精简完成协议的状态与证据说明，正文净减 863 字节。现有回归覆盖独立方法加载、完成状态传播和关闭视图不授予权限。
- 正式安装后按同一任务进行 MXC 三并发 A/B/C 消融，每组各三轮，原验收、权限检查和独立盲评均为 3/3。按 A / B / C 顺序，方法目录全文读取 2 / 0 / 0 次。可核实正文返回量中位数分别为方法目录 4,412 / 0 / 0 字节、完成协议 2,417 / 1,648 / 0 字节、总正文 19,433 / 19,101 / 215 字节。
- 完整候选实包另做一轮正式安装复验，保留全部 23 个方法，权限和四项原验收均通过。该轮方法目录、完成协议及总正文分别返回 0、1,648 和 21,939 字节。仓库完整回归 19/19 通过。

## 5.0.24 — 2026-12-10

- 精简验证协议中的重复命令说明、取证字段与复验提示，原文从 11,543 字节减至 8,469 字节。加强现有回归对完整失败输出、独立检查、只读对账和按章加载的断言。
- 经正式安装入口用同一主线任务进行 MXC 三并发 A/B/C 消融，每组各三轮，原验收、权限检查及独立盲评均为 3/3。工具响应里可核实的验证协议正文返回量中位数分别为 11,542、8,468、0 字节，总正文分别为 28,663、22,574、215 字节。B 仅精简验证协议，其余分发与 A 一致。
- 完整候选实包正式安装复验通过，验证协议和总正文实际返回 8,468 和 19,433 字节。保留全部 23 个方法、原权限和四项原验收，仓库完整回归 19/19 通过。

## 5.0.23 — 2026-12-10

- 精简正式入口、共用规则、验收方法及完成协议，正文净减 522 字节。现有回归覆盖全部 23 个方法的目录和冷热加载，核对完成视图的只读与无授权行为。
- 从正式安装入口运行同一主线任务。MXC 三并发下，A 原版、B 主线范围精简、C 最小入口各跑三轮，原验收、权限检查和独立盲评均为 3/3。工具响应中可核实的正文返回量中位数分别为 28,254、19,855 和 215 字节，B 比 A 少 8,399 字节（29.7%）。
- 完整分发采用验证通过的正文删减，保留全部方法、原权限及验收约束。完整候选实包另做一轮正式安装复验，原权限与四项验收均通过，可核实的正文返回量为 23,219 字节。

## 5.0.22 — 2026-12-10

- 精简正式入口的规则加载。项目入口已指明适用规则时直接读取，复用已加载的验收方法。保留原权限、返修与验收约束。
- 将对账测试钩子移到测试目录，保留专项回归和原断言。正式包及十个宿主分发检查防止该钩子进入发布产物。
- 从正式安装入口实测同一主线合成任务。MXC 三并发下，5.0.21 基线和本版各三轮均通过原验收。耗时从模型启动计至独立验收完成，中位数从 64.790 秒降至 53.936 秒，命令数中位数从 20 条降至 16 条。原 HTTP 验收由独立宿主执行，保留原模型权限。

## 5.0.21 — 2026-12-10

- 只读评估在加载方法时批量取得付款工具的原始证据，省去目录探查，沿用只执行一次症状的验收边界。
- 对账会话在证据完整送达后拦截补丁前的直接复读，补丁失败时允许重新取证。保留已验收的提示词、证据批量加载和补丁后零读回、零嵌套约束。
- MXC 三并发下，三轮合成任务均通过原验收。全流程耗时中位数从 5.0.20 基线的 113.750 秒降至 106.026 秒，只读评估从 37.586 秒降至 30.925 秒。

## 5.0.20 — 2026-12-09

- 对账修复与发布复核规则修复在加载方法时一并取得明确指定的工作区原始证据，减少补丁前的目录探查和分次读取。保留已验收的提示词以及对账补丁后零读回、零嵌套约束。
- MXC 三并发下，三轮合成任务均通过原验收。全流程耗时中位数从 5.0.19 基线的 119.990 秒降至 112.303 秒，对账耗时中位数从 63.282 秒降至 38.073 秒。

## 5.0.19 — 2026-12-09

- 为原生 Codex 对账修复增加会话级工具约束。授权补丁成功后拦截后续工具调用，独立验收沿用原有正反例。保留已验收的能力优化提示。
- 提前启动独立的原对账验收，本地检查异步执行。MXC 三并发下，三轮原全流程合成验收均通过，候选耗时中位数为 114.979 秒。

## 5.0.18 — 2026-12-09

- 按三并发盲法消融结果精简能力优化提示，从 2,102 字节减到 1,757 字节。保留付款定位、只读评估边界和各类任务的专属判据。
- 将付款修复的一次带上下文定位、零目录或 Git 探查，对账修复的零读回、零嵌套，以及只读评估的症状执行次数和发布边界纳入回归断言。原全流程合成验收通过。

## 5.0.17 — 2026-12-09

- 点名工具修复时，将源码读取和带上下文的调用者定位合为一次操作，命中后直接修复并同批复验原入口。精简重复取证指引和方法加载代码。
- 隔离模型回归从候选分发包加载方法，并在三个模型会话的并发上限内重叠独立验证。三轮合成任务全部通过原验收，全流程中位数由上一轮的 97.192 秒降至 95.297 秒。

## 5.0.16 — 2026-12-09

- 对账判定修复先实测原工具正反例，应用补丁后直接报告。付款修复合批复验原入口，只读评估按授权范围实测症状。独立模型回归最多三个会话并行，保留原有行为验收和发布边界。
- 精简共用执行、续作和验收指引，优化协议查询与方法加载，并复用各宿主的分发配置。
- 合并文档工具的公共参数解析和运行逻辑，保留项目工具选择、可信修订和导出契约。

## 5.0.15 — 2026-12-08

- 仅在实质歧义会改变实施或验收时复述理解。继续验证可查事实，并保留需要用户决定的事项。
- 新增可独立调用的 `aidlc-capability-optimization`，沿调用链定位 Skill、Tool、Workflow 和 Rule 的问题，并按原判据验证修复。四类隔离样例纳入常规回归，真实 Codex 会话按需运行。
- 入口与独立方法复用同一份共用规则。专项协议支持按标题或 Markdown 锚点读取章节。精简共用协议和验收、审查指令，保留原有验收依据和授权边界。

## 5.0.14 — 2026-12-08

- 保留原始页面、状态与未闭环验收条件，按组件查全视觉属性及消费者，修复漏检的检查方法。
- 分别判断证据适用性与充分性；区分功能、双语和视觉条件，局部通过不扩大为整体闭环。沿用现有记录和工具，不增加台账或审批门禁。

## 5.0.13 — 2026-11-30

- 移除 Provider 运行时、实例管理命令及文档命令的旧入口。项目工具和工作流共用现有选择器，Skill 参考资料按 Git 提交和章节摘要读取。
- AIDLC 直接发现项目 MCP 配置，支持列举和调用服务工具、读取资源。文档导出与 DOCX 操作通过显式选择的项目工具和可信提交运行。迁移步骤见[项目能力迁移](docs/project-assets-migration.md)。

## 5.0.12 — 2026-11-26

- Make pinned Provider discovery and host materialization explicit, retaining native execution and the original package integrity boundary.
- Preserve external-operation query identifiers when issuing authorized writes and verify that recovered success belongs to the original request and input version.
- Distinguish Agent actions from test setup and recovery triggers in behavioral evidence; preserve file encoding and line endings before consolidated verification.

## 5.0.11 — 2026-11-23

- 补充宿主原生续作与外部操作结果恢复：复用原目标、授权和任务句柄，结果未知先查询权威端，持续推进剩余验收。
- 新增只读 `provider inspect` 并对齐真实 CLI、MCP 与纯声明包入口；宿主继续负责执行，不增加阶段审批、Runner 或状态机。

- Preserve the user's end-to-end objective across methods. Continue authorized work from application design through actual acceptance while keeping design-only and assessment requests bounded.
- Inherit existing architecture and implementation conventions for ongoing projects. Connect design increments to original goals, implementation entry points, dependencies and verification prerequisites; reuse explicit decision delegation without adding phase approvals.
- Add an on-demand acceptance method that checks real business behavior against original requirements, repairs gaps and preserves external acceptance and delivery boundaries. Execution and scheduling remain native-host responsibilities.

## 5.0.10 — 2026-11-21

- Review changes to tests, acceptance criteria, review rules and verifiers against applicable original requirements. Evaluate known defects and valid controls, retain missed findings and false positives, and allow confirmed requirement changes without adding workflow gates or ledgers.
- Select engineering checks from concrete change risks, including transaction boundaries and concurrency consistency. Limit fresh-session verification to changes affecting model or host behavior and reuse existing tests and evidence.
- Resolve Python only for selected suites that use it directly or declare an indirect dependency in the existing test catalog. Keep Node-only regressions runnable without Python while preserving explicit failures for required interpreters and coverage for direct, indirect, mixed and full selections.

## 5.0.9 — 2026-11-17

- Distinguish targeted repair verification from complete failure collection. Keep independent diagnostics running on stable inputs instead of restarting the suite after the first failure; stop affected work when prerequisites become invalid.
- Trace shared failure causes through fixtures, assertions and consumers, then consolidate necessary full-suite, type, build and integration checks. Reuse applicable evidence without adding workflow gates or fixed full-run counts.
- Check CI failure inputs against the local baseline and retain uncertainty when intermittent failures cannot be reproduced reliably.

## 5.0.8 — 2026-11-17

- Consolidate shared execution rules into one source, embed them in generated host entries, and shorten general-purpose skills and detailed protocols while preserving authorization, acceptance tracing, evidence reuse and completion boundaries.
- Add focused design clarification inspired by grilling: investigate available facts, ask dependent business questions in small rounds, continue independent work and write decisions back to the original requirements or design.
- Use the same entry renderer for distribution builds and Qoder CN native installs. Share the canonical Kiro README so CLI and IDE installations keep identical managed assets.
- Validate embedded rules, resolved links and anchors, native installation lifecycles, real source/tarball upgrades and independent clarification behavior without adding workflow gates.

## 5.0.7 — 2026-11-15

- Recompute regression scope after each repair from the new changes and affected consumers. Reuse still-applicable passing results while retaining failures, unrun checks and required CI.
- Finish required formatting before consolidated verification. Distinguish behavior evidence from checksum and packaged-resource checks when a later nonsemantic edit is necessary.
- Project long JSON strings to explicit type, length and omission metadata instead of emitting embedded SQL or logs. Preserve match counts, short scalar values and original evidence.
- Surface instruction-first loading in skill discovery metadata so report queries wait until the applicable rules are available. Verify focused decisions and initial report reads without adding workflow gates.

## 5.0.6 — 2026-11-14

- Add a stateless, read-only query helper for precise document navigation, structured report projection and complete literal STORY/AC reference discovery. Load applicable instructions before querying business materials; retain file boundaries and path confinement.
- Reconcile all located affected cases with the existing authoritative CR or task record, including setup, consumer, error and concurrency behavior. Preserve unconfirmed requirements, stable navigation and full product goals without duplicate ledgers or approvals.
- Start verification with short behavioral regressions, stop dependent expensive trials after decisive failures, and reuse applicable evidence and tools when relevant inputs are unchanged. Consolidate necessary fresh-session verification once the candidate is stable; preserve independent checks, required full validation, completion criteria and permission boundaries.
- Extend the existing test runner with exact suite selection and optional fail-fast execution. Retain raw failures and explicit not-run results, distinguish selected checks from full runs, and refuse to overwrite previous evidence.
- Validate query behavior, reference write-back, runner failure handling and current-rule continuation using focused tests and existing real-CR inputs. Retain observed query-adherence and performance limits rather than claiming universal speedups.

## 5.0.5 — 2026-11-14

- Make default native queries concrete: locate IDs and files before expanding sections, project wide tables and logs to relevant fields, and keep complete semantic comparisons inside the process.
- Follow existing STORY/AC references through affected cases, setup dependencies and consumers. Treat old case ranges, first-N previews and green historical assertions as incomplete evidence of changed behavior.
- Record concrete omissions and next actions in the existing authorized CR or task continuation. Preserve valid navigation, historical records and other contributors' files without new ledgers or gates.
- Validate fresh-model continuation against the real dfi-mall CR, preserving full product goals, completion boundaries, permissions and required package integrity checks. Acceptance tracing improved; query/output adherence remains variable and the observed runs do not establish lower overall cost.

## 5.0.4 — 2026-11-14

- Scope discovery, verification and command output from the first read. Locate relevant sections and artifact/dependency entry points instead of dumping long documents, expanding broad queries or fingerprinting entire workspaces.
- Keep continuation facts in the existing authoritative record. Preserve valid navigation links without copying status, dates, approvals or test counts; new sessions alone do not require document updates.
- Preserve original goals, complete generated deliverables and required quality/permission checks. Explicit package integrity verification still covers missing, mismatched and unexpected members, including packaged dependencies.
- Validate fresh-model continuation with an isolated real CR and an invalid delivery package. Retain native traces and failed exploratory observations outside product records, without adding recurring model checks or workflow gates.

## 5.0.3 — 2026-11-14

- Add on-demand guidance for legacy-project takeover: recover confirmed goals and applicable authorization, reconcile obsolete action prompts in existing entries, and preserve project quality checks, historical evidence and other contributors' work.
- Locate known retired workflow references only in explicitly selected input previews. Explain truncated coverage and link the current takeover rules without executing legacy scripts, changing project state or adding gates.
- Reconcile duplicate documents through their existing sources while preserving unique acceptance, referenced anchors and generated deliverable contracts. A missing generator does not authorize replacing required full output with an index.
- Check original CR goals and actual dependencies before accepting green test subsets; keep unaffected results reusable and prevent incomplete handoffs from expanding a local CR into full-module revalidation.
- Validate actual fresh-model continuation with isolated dfi-mall CR copies. Correct and recheck generated-document loss and scope-expansion behavior; retain explicit limits on other-host, automatic wake-up and interrupted external-operation recovery.

## 5.0.2 — 2026-11-14

- Allow knowledge catalog discovery when required applicability is unknown or conflicting; expose requirements and module facts while keeping content loading, source integrity and capability boundaries strict. Treat unidentified modules as unknown rather than inapplicable.
- Unify document verification by semantic impact. Reuse unaffected results for delivery notes, while business definitions, generated inputs and acceptance changes still require the relevant checks.
- Clarify cross-session handoffs, authorization provenance, uncertain operation outcomes and shared-contract integration using existing task sources and native host tools, without new workflow records or execution gates.
- Check completion against original goals and the integrated candidate. Extend local regressions with an independent product oracle, omitted goals, semantic Markdown changes and preserved failed results; retain explicit limits on real host recovery and collaboration validation.
- Bootstrap the previous release's production dependencies before packaging its Git archive for upgrade/rollback acceptance, keeping dependency install scripts disabled.
- Resolve the Qoder CN native Skill's links from its actual install location to the shared rules, preserving ownership checks without copying the knowledge tree.

## 5.0.1 — 2026-11-13

- Remove obsolete engine tests, fixtures and one-time evaluations from the current tree; preserve their original versions in Git. Retain and run current source-trust, document, completion and installation protections.
- Stop tracking generated host distributions. Build all distributions in prepack, retain ready-to-install release contents, and verify automatic builds from source archives installed with lifecycle scripts disabled.
- Require explicit goal and integration coverage for complex projects using one existing task source. Add a real local multi-consumer/HTTP regression while keeping methods optional, validation scoped and permissions unchanged.
- Correct installation guidance: normal upgrades preserve ownership checks without mandatory uninstall/reinstall cycles or retired runtime commands.
- Keep only current installation, CLI and Provider guides in docs; archive duplicate guidance and task-specific records locally under ignored docs/archive, with direct links to the canonical rules and method catalog.

## 5.0.0 — 2026-11-13

- Rebuild AIDLC around one goal-directed host execution contract for ordinary work, CRs and continuation. Preserve project quality requirements, real acceptance and user/host permissions.
- Remove the managed stage engine, graph, sensors, wrappers, lifecycle gates and compatibility commands from source and distributions. Historical records remain user-owned reference material; unsupported commands fail without executing.
- Generate all ten host entry points from one source and the method catalog from skill metadata. Load only the selected method or applicable required/selected knowledge chapters.
- Derive completion from explicit scope, implementation, current verification, acceptance and requested delivery/closure facts. Empty, partial, missing, failed and stale facts cannot prove overall completion; the projection grants no permissions and is optional.
- Preserve source pinning, package integrity, independent DOCX/export candidate validation and installer ownership protections. Remove stage plans and signed reading receipts from knowledge delivery.
- Stop provisioning project control-plane Git settings. Keep existing business documents, actual approvals, unknown processes and user configuration; no Loeyae Boot package change is part of this release.
- Preserve historical engine tests and replace the active suite with current behavior and retained tool/installation checks.

## 4.27.4 — 2026-11-13

- Check the whole owning workflow before marking it done; a completed unit returns scope-exhausted while sibling work remains. Keep handoffs consistent with persisted completion and diagnose inconsistent historical done records.
- Add GREEN execution input binding v2 for task-list progress in the canonical unit plan. Keep business text, opaque examples, declared command inputs and historical v1 bindings strict; progress updates reuse the original GREEN without rerunning or rewriting it.
- Apply the same acceptance, closeout and durable-record conditions to individual CRs and historical cleanup, preserving uncommitted or unique records.
- Separate default host actions from managed commands in keyword and multi-repository recovery guides.
- Validate actual deployment artifacts without mandatory parallel config/summary Markdown files; reuse existing runbooks and derive template selection from planning decisions.

## 4.27.3 — 2026-11-13

- Separate default CR guidance from explicitly selected managed stage and evidence contracts; legacy records alone never select managed execution.
- Distinguish implementation, acceptance and authorized closeout. Pending external acceptance does not restart implementation, and temporary CR cleanup cannot substitute for completion or delete the only uncommitted record.
- Maintain each decision/result once and reference it across existing summaries; keep business definitions and actual consumers synchronized without mandatory duplicate planning artifacts.
- Align managed stage guidance with scoped validation: delivery notes alone do not demand business test reruns, while real input changes and existing controlled checks remain enforced.

## 4.27.2 — 2026-11-12

- Add read-only CR compatibility and declared test-impact inspection before business test execution. Select supplemental regressions from source dependencies as well as UC-D mapping, and verify the runner's actual coverage.
- Add explicitly configured, read-only GREEN execution reuse within one CR and worktree. Preserve signed immutable raw results and execution times, independently qualify each unit, serialize identical commands, and reject changed inputs, expired environments or tampered results.
- Classify CR compatibility and observation defects without refreshing the whole business chain. Keep native host execution as the default and retain existing controlled behavior when reuse is not configured.
- Improve exhausted-stage handoffs with actual remaining scopes and delivery verification, and narrow local CR analysis, documentation and testing to the real impact.

## 4.27.1 — 2026-11-12

- Include the native host action policy and functional checker TypeScript configuration in Git-backed releases. Both were present locally but excluded by the data-directory ignore rule, causing remote installations to fail during CLI startup with MODULE_NOT_FOUND.
- Check runtime data against Git's release tree as well as local distributions and package contents, preventing ignored local files from masking incomplete releases.

## 4.27.0 — 2026-11-12

- Make native host execution the default: the host owns implementation, scheduling, testing, repair and continuation. Keep controlled workflow APIs as explicit compatibility interfaces, without requiring H5, claims, probes or stage reports for ordinary local work.
- Add optional read-only `work` context with bounded Git summaries and selected document reads; separate compact default help from `help legacy`. Split legacy contracts out of default Skills, reuse existing business documents and verification, and remove build/review prerequisite cycles.
- Stop registering default lifecycle hooks. Preserve user configuration and mixed hook groups while removing recognized legacy AI-DLC commands during upgrades; remove OpenCode idle dispatch.
- Complete scoped claim recovery, document/context simplification, evidence input/reuse corrections and the explicit controlled-mode autonomy/recovery implementation, retaining original authorization and resource boundaries.
- Synchronize all ten harness distributions. Validate short execution boundaries, installer migration, source/distribution parity and two freshly implemented native-host pilots with real HTTP, timeout, retry, result navigation and unchanged visual thresholds. Keep cold-start, cross-session and other-host verification limits explicit in the implementation records.

## 4.26.3 — 2026-11-08

- Recover missing historical BASELINE evidence with an explicit, audited human approval bound to the exact workflow/module/unit, characterization UC-Ds, I13 inputs, current GREEN bytes and registered Git baseline chain. Preserve `status: not_recorded`, expose `baseline_status/baseline_omission` in test-quality, and revalidate approvals at every consumer. Keep real BASELINE, `not_required`, RED omission and Vitest replay semantics; archive prior approvals on renewal and reject changed inputs or fabricated observations.

## 4.26.2 — 2026-11-07

- Restore the visible BOSS address across all Harness entrypoints and human handoffs. Completed, approved and re-attested stages now return a copyable `next_stage_prompt` from a fresh read-only routing preview, with exact stage/module/unit, inputs, artifacts, checks and approval requirements. Blocked, exhausted and unavailable routes remain explicit, including the original unit in recovery commands; prompt generation never claims the next instance, repeats completed work or adds approval rounds. Keep single-layout preview routing consistent with non-unit stage transitions.

## 4.26.1 — 2026-11-07

- Reject unusable semantic records during refresh reuse: validate producer/checker identity fields, failed status, source digest and commit ancestry, and the template result shape before returning `reused`. Corrupted records regenerate through the controlled producer instead of repeatedly surviving a targeted repair.
- Remove the isolated checker's type-import exemption: a default binding named `type` is still a runtime dependency. Restrict native imports to the reviewed fs/path/crypto/url modules so aliased module loaders and evaluators cannot introduce unbound dependencies; retain controlled evidence when these forms are rejected.
- Recognize project-axis evidence paths in targeted repair diagnostics and retry fingerprints, including Windows separators; preserve the prerequisite's project scope instead of inheriting the consumer's module/unit.
- Fail closed on commented module keywords, quoted import bindings and re-exports in the isolated checker's declared dependency closure; add direct digest and controlled-publication regressions for previously unrecognized import syntax.
- Reuse source revision computations inside semantic checker subprocesses with isolated async request scopes, projection-aware keys and exception-safe invalidation around project commands, generators, evidence publication and subprocess boundaries. Deduplicate successful ordinary GREEN gate validation within the same request after freshly binding evidence, control files, test inputs, environment, heads and validation mode; never reuse failures or historical/exemption verdicts.
- Introduce opt-in sensor dependency contracts for template completeness: content hashes of exact templates, manifests and declared shared inputs; an isolated checker with a closed, versioned implementation identity; pre-publication input rechecks; and content-level invalidation diagnostics. Unrelated source/checker edits and package-version-only changes retain this evidence. Unknown sensors and legacy identities keep conservative full bindings; oversized or unsupported inputs never silently truncate. Repair the shared UC-D ownership declaration in the parallel-unit regression fixture.
- Return precise per-sensor repair diagnostics, distinguish historical RED approvals from missing tests, and keep retry fingerprints stable across progress timing. Scope actionable reuse plans to the exact target and batch missing semantic observations in one producer without rerunning phase/build/test commands; preserve per-record publication and normal completion gates.

## 4.26.0 — 2026-11-07

- Add explicit human-approved historical RED omission recovery, bound to the exact workflow/module/unit, current I13 inputs and controlled GREEN bytes. Preserve `RED.status: not_recorded`, revalidate approvals at downstream gates, archive renewed approvals, and reuse approved GREEN during stage-wide recovery. Original RED, Vitest historical replay, BASELINE, GREEN and `not_required` validation retain their existing meanings.
- Add DeepSeek Harness native Skill distribution, PATH detection via `dsh`, user/project installation with `DSH_HOME` support, managed upgrades and uninstall, and installation guidance. Session binding and stage gates remain in Core; this adapter does not register an automatic Stop Hook.

## 4.25.1 — 2026-11-04

- Keep Mermaid source validation available for cross-module, contract, architecture and project-level diagrams without per-block admission declarations. Apply SVG contracts only after the user's explicit SVG choice, and reject evidence that does not match the current format in either direction.
- Make Mermaid visual verification conditional on an explicit visual or layout task, correct format-switch guidance, and align diagram standards and parser capability descriptions with the actual checker.

## 4.25.0 — 2026-11-03

- Validate split Provider repositories using independently pinned sources, revisions and clean checkouts; report omitted capabilities as not verified, with explicit selection for targeted runs.
- Match approved Loeyae Boot knowledge from 3.0.0-SNAPSHOT upward, including explicit SNAPSHOT lower bounds and optional upper bounds; unknown, conflicting and unsupported version forms remain conservative.
- Complete the existing declarative external-source compatibility window for UI creation and visual adapters, and update external UI/diagram fixtures to current module axes and session claims.

## 4.24.0 — 2026-11-02

- Derive delivery completion and summaries from controlled state/evidence; remove mandatory duplicate build/test, unit implementation, handoff and final narrative reports. Add read-only `orchestrate state summary [--module <id>] [--format json|markdown]` without running producers or writing files.
- Keep one canonical unit code-review record and automatic state/audit updates. Exclude exact derived display paths from new evidence scopes while preserving explicit contracts, command inputs and strict legacy evidence validation; deployment routing uses approved plans and runtime configuration.
- Reuse validated controlled GREEN mappings without requiring duplicate UC-D comments in test source, and index legacy annotations once per selected test file.
- Derive I13 coverage from source definitions, distinguish case lifecycle status from business response text, and infer complete, unique unit ownership from approved requirement references for new derivations.
- Apply the same historical RED/BASELINE validation during continuation and completion, binding original test and I13 inputs while allowing normal implementation changes; retain explicit diagnostics for legacy observations whose original inputs cannot be verified.
- Exclude downstream construction output from planning evidence and include declared shared inputs; return bounded, persistent repair guidance for repeated unchanged blockers without changing workflow progress.
- Migrate validated slice identities transactionally during workflow split, recover a damaged module Revision only with intact claim state and a verified checkpoint, and audit contract table whitespace equivalence while rejecting meaningful differences.
- Align continuation and handoff skills with session binding, scoped validation matrices, and exception-only field mappings to prevent repetitive testing and document expansion.
- Project artifact-review receipt inputs through the same planning or execution scope, preserving shared contracts and review conclusions; verify GREEN using the nested-repository algorithm recorded by its original observation.
- Verify historical no-behavior observations against their original successful provenance and unchanged validator inputs. Keep current GREEN/C8 environment and baseline checks, while separating internal progress and semantic-routing context from the actual command environment.

## 4.23.3 — 2026-11-01

- Apply one content/freshness policy to quality admission, downstream delivery checks and controlled evidence reuse; bind configured external windows to the current stage configuration.
- Repair only missing semantic observations during completion/re-attestation, preserving valid GREEN and build/test evidence while keeping failed or missing phase evidence blocking.
- Derive advisory stage plans from the execution selector, including risk-required stages and their dependencies; retire the obsolete independent slim workflow route.
- Execute the evidence producer inside the CLI process and scope checker identity memoization to each invocation; retain complete dependency-byte scans and pre/post-execution identity validation.

- Preserve ordinary semantic `--config` freshness compatibility while enforcing recorded external windows; require exact current-stage policy matching whenever the default stage allowlist declares a window.
- Synchronize package, stage-graph, plugin and marketplace versions at 4.23.3 and regenerate all nine harness distributions.

## 4.23.2 — 2026-11-01

- Resolve shared skill resources relative to each `SKILL.md` with explicit `../../knowledge/...` and `../../stages/...` links, avoiding incorrect skill-local `references/` paths.
- Clarify the package-root boundary in all 15 affected skills and require checking resource existence with the resolved absolute path reported when missing.
- Synchronize package, stage-graph, plugin and marketplace versions at 4.23.2 and regenerate all nine harness distributions.

## 4.23.1 — 2026-11-01

- Key workflow-state and registry parse caches by actual Markdown content; preserve completion, parked state and registry identity across same-timestamp and same-length writes or atomic replacements.
- Require the complete FINAL_GLOBAL checklist and current controlled I13/design/GREEN coverage statistics; reject incomplete, failed or stale reviews at entry and completion.
- Bind semantic evidence and reuse plans to checker implementation, actual dependency bytes and runtime identity; legacy or changed observations require controlled revalidation.
- Support structured review inventories and quoted Unicode/space paths while retaining boundary and delivery-coverage checks.
- Update Markdown/HTML validation dependencies and affected transitive packages. Node.js support is now `^22.22.0 || >=24.8.0`, matching mandatory runtime dependencies; Node 20/21/23 and earlier 22/24 releases are no longer supported.

- Synchronize package, stage-graph, plugin and marketplace versions at 4.23.1 and regenerate all nine harness distributions.

## 4.23.0 — 2026-10-31

- Require explicit Spec/Standards results and real delivered-file review coverage; bind conditional FINAL_GLOBAL reviews, deployment checks and risk-derived security verification to current inputs. Preserve single-unit lightweight applicability.
- Copy warm-worktree files independently; route reports to the exact bound unit and enforce the integration barrier on both next and report. Repair I13 source coverage, evidence fingerprints/reuse and valid zero-file TAP coverage tables.
- Maintenance CLI change: `state recover`, `state adopt` and `state rebuild` require a fresh `state maintenance-plan` token (`--maintenance`) and explicit approval/reason after all claims are released. `module release --stage-instance ... --expect ...` releases only the caller's exact generation. Maintenance uses family locks, snapshot CAS and rollback; restored history never restores session claims, and recovery advances local revision.
- Route unbound split-workflow previews into integration after every module is done, including build/test templates and implementation-report. A stale global done flag cannot hide unresolved global stages; preview remains read-only and leaves admission gates intact.
- Keep pre-admission project evidence on its project axis: an integration claim's coordination label must not redirect FINAL_GLOBAL evidence into a module subdirectory.
- Reuse whole-worktree semantic evidence only when commit, dirty state, content digest and nested repository revisions still match; empty consumes lists cannot conceal source drift or a newly failing checker.
- Run regression commands in a material Git clone with historical objects and independent dependencies; keep installation/build/package barriers. Real-host Agent evaluation remains separate from deterministic engine tests.

- Synchronize package, stage-graph, plugin and marketplace versions at 4.23.0 and regenerate all nine harness distributions.

## 4.22.20 — 2026-10-28

- Add controlled `historical_replay` RED recovery for missing original evidence. Exact workflow/module/unit configuration binds the historical repository, sparse worktree, pre-implementation commit, production implementation ancestry and the real Vitest command without changing other units' stage allowlists.
- Verify historical source/test/config/lockfile blobs, installed dependency bytes, current I13 and requirements, actual executed methods, assertion failures, runtime errors and raw report SHA-256 values before execution, after execution, at authorized publication and at normal admission. GREEN, skipped or missing tests, mapping gaps, dirty or mismatched sources, environment/compiler failures and unauthorized sessions remain blocking.
- Keep the existing 512 KiB canonical evidence limit with v2 digest-bound source/report sidecars. Controlled historical refresh retains previous replay files verbatim in an audited archive; original RED and diagnostic records cannot be replaced through this mode. Entry and completion reports identify post-hoc replay and its limits: it does not recover the original execution time or prove integration or business acceptance.
- Preserve original RED/BASELINE/GREEN semantics; synchronize package, plugin, marketplace and stage-graph versions and regenerate all nine harness distributions.

## 4.22.18 — 2026-10-28

- Multi-repo and temporary-worktree initialization, recovery and evidence-boundary guide (MARS-286): new `docs/multi-repo-worktree-recovery.md` documents nested-repo declaration via `source-roots.json` (fail-closed validation, pending migration registration, `--repo`/`--expect-repo` usage), `worktree prepare`/`verify`/`merge-plan` inputs and the `authorized: false` boundary, claim lifecycle (30-minute TTL, expiry and transfer semantics, no explicit release yet — tracked), and the evidence boundary (`source_revision.repos` per-repo semantics, digest binds to the tree that produced it, `evidence run --refresh` + re-attest `report` as the native re-validation path), plus a copyable-vs-rebuild boundary table and an end-to-end recovery walkthrough.
- Cross-references consolidated: CLI guide (worktree/claim/nested-repo/evidence anti-forgery sections), README nested-repo and worktree entry links, and `common-team-collaboration` warmup cache path corrected (`.aidlc/worktrees/_warm.md` -> `aidlc/active/worktrees/_warm.md`).
- Documentation-only change; no `core/tools/` behavior code touched. Synchronize package, plugin, marketplace and stage-graph versions and regenerate all nine harness distributions.

## 4.22.17 — 2026-10-27

- Compliant re-verification path for post-acceptance non-UI changes (MARS-285): page-plan gains a machine-readable non-UI mapping registration section (`## 非UI映射`, table or list rows, Chinese/English headings accepted; `PAGE-*` IDs are rejected by definition); the UI impact matrix splits unmapped IDs into a registered `non_ui_changes` class and truly unmapped IDs, `all_changes_mapped` considers only the latter, registration freshness is tracked, and deleting a registration re-exposes the ID.
- `ui accept` / `ui reverify` admit registered non-UI changes: reverify requires the targeted review's `non_ui_changes` field to match the registration exactly (absent means none), and the checkpoint review records that binding, frozen with the acceptance section's SHA-256; registrations also enter the checkpoint digest chain via `non_ui_ids` state snapshots, so later registration edits require a new targeted re-verification.
- Zero-checkpoint deadlock fixed: the first source change after acceptance with no checkpoint yet could never pass `ui reverify` (expected re-computation hits the `synchronized_pages` gate); the no-checkpoint branch now falls back to `verifyAcceptanceRecord`, recomputing the recorded delta from recorded snapshots plus git objects and re-hashing the acceptance section (figma/HTML design-resource gates preserved) — anti-forgery strength no weaker than the extended chain.
- Backward compatibility: legacy impact-matrix records missing `non_ui_changes` default to an empty set (`withLegacyImpactDefaults`), freshness states missing `non_ui_ids` default to `[]`; legacy acceptance chains and checkpoints keep passing.
- Synchronize package, plugin, marketplace and stage-graph versions and regenerate all nine harness distributions.

## 4.22.16 — 2026-10-24

- Module-level planning evidence anchors to a planning baseline scope (`inputs-v2:module:<m>:baseline`): a module-axis instance's digest binds what planning actually consumed (module docs and every unit's declared shared inputs) and excludes downstream `construction/` output plus the module's own source roots, so ordinary downstream implementation changes no longer invalidate completed upstream planning evidence (MARS-277).
- Legacy `inputs-v2:module:<m>` evidence remains valid while its wide-scope digest still matches; when it drifts, validation names `evidence run --refresh` to re-anchor the record, and a downstream session may perform that refresh under its own unit claim once the upstream instance is completed — no session transfer or upstream claim takeover.
- Session binding isolation: `orchestrate next` routes only within the bound unit's chain (module conflict, unit mismatch and cross-module requests are refused); a unit binding no longer overwrites the module-level `module_selections` ownership another session may hold; a displaced unit's chain position is snapshotted into `unit_contexts` instead of being silently discarded.
- `orchestrate unit inputs --module <m> --unit <u> --paths ... [--shared-paths] [--depends-on-units]` is the controlled repair path for units without declared ownership: first declaration only, executed by the bound session, validated by the engine's scope probe and rolled back on overlap; units-generation completion lists units still missing `evidence_inputs` with a ⚠️ note.
- Admission-gate cost reduction: scoped revision memoization (one `next`/`report`/`evidence run` pass computes each digest scope once; the cache drops after project commands run), mtime-keyed workflow-state and registry caches, and cheap-fail-first ordering of report gates (missing produces before expensive checks).
- Bounded conflict recovery: workflow-state revision conflicts during `next`/`report` retry the full routing pass up to three times — memoized digests make retries cheap — instead of failing the command; both sessions in a concurrent `next` pair complete.
- Controlled evidence reuse additionally requires the recorded scope label and a matching current scope digest, so evidence is not reused after its scope drifted even when the inputs fingerprint is unchanged.
- Synchronize package, plugin, marketplace and stage-graph versions and regenerate all nine harness distributions.

## 4.22.15 — 2026-10-23

- Tier field mapping validation (MARS-279): C1 field-mapping tables switch to per-`source_id` aggregate confirmation — normal fields are no longer maintained as per-row ✅ bookkeeping; only 🚨missing / ⚠️needs-conversion exception rows are declared individually. C6 full-checks exception rows and samples the remainder (P0 and user-critical display fields still full). A deterministic `field-path-reconciliation` check consumes the `field_mapping` JSON declaration in `data-source-validation.md`, intercepting dangling exception paths, path inconsistencies and malformed declarations; it requires no external schema and does not flag undeclared normal access.
- Tier Mermaid diagram validation (MARS-280): default Mermaid evidence closes at controlled `STATIC_PASS` admission for module-internal simple flow diagrams — each `mermaid` block requires an adjacent `aidlc-mermaid-validation` JSON declaration (stable `diagram_id`, `validation_tier`, `diagram_type` and `all_elements_within_module` / `no_contract_semantics` / `not_architecture_or_delivery_evidence` witnesses); missing, duplicated or mismatching declarations block rather than silently downgrading. The full V1 SVG/Diagram contract (expected contract, structural / route / geometry / visual four-layer validation) now applies only under explicit SVG `FULL_CONTRACT` selection.
- frontend-platform-spec review sampling (MARS-281): `layout_primitives` / `component_mapping` / `css_constraints` rows are reviewed tiered — key rows (layout-affecting primitives and structural rewrites, interaction-bearing mappings, browser-compat constraints with forbidden patterns) are checked in full against approved sources; remaining pure-style rows are sampled with I13 sample-failure rollback semantics. Empty/placeholder/duplicate rows, missing actual components or required constraints still fail, and SHA-256 source binding machine checks are unchanged.
- Synchronize package, plugin, marketplace and stage-graph versions and regenerate all harness distributions.

## 4.22.14 — 2026-10-23

- I13 UC-D reverse-tracing bindings tiered downgrade (MARS-273): `story_ref` / `scenario_ref` / the verbatim-Gherkin source-tracing section / the coverage-mapping section / derivation logs become tiered-optional — required only for P0 and `contract`/`api` cases, aligned with the MARS-271 `mapping_deferred` direction; undowngraded gates (`unit_refs`, `tdd_mode`, `defect_ref`, GREEN `uc_mapping`) unchanged.
- Aggregate `source_coverage` compensation: forward coverage (every source maps at least one ready UC-D) and reverse dangling validation converge to one per-source declaration in `_index.md`; dangling references are machine-rejected via `DANGLING_REF@source_coverage`; legacy I13 evidence without the declaration falls back to the existing `source_ref` existence check with zero migration.
- `ucd_sources` dual form: the new file-level form (per-file SHA-256 digest + the file's UC-D ID list, `normalizeUcdSources`) alongside the legacy per-UC-D records; deletion-delivery reconciliation compares at file level in both forms and source drift still re-triggers I13.
- I13 checker aggregate validation (S2): semantic checks execute coverage/dangling on `source_coverage`; `ucd_sources` accepts both forms; unit `req_refs` takes priority for tests-layer convergence (`code_refs_source`).
- Protocol docs synchronized (`test-case-derivation`, `common-process-overview`, `common-quality-gates`, `quality-gates-v1`); derivation self-check sampling (P0/contract/api full, remainder sampled, default 20%, configurable).
- `i13NonApplicable` JSON parse errors stabilized across Node versions (`is not valid JSON` semantics instead of engine-specific messages).
- Synchronize package, plugin, marketplace and stage-graph versions and regenerate all harness distributions.

## 4.22.13 — 2026-10-22

- Provider install compatibility window: `kind: knowledge` manifests without `extensions["aidlc.knowledge"]` install successfully when they declare a recognized external-source protocol (`aidlc.context-source` / `aidlc.design-resource` / `aidlc.ui-read-source`), with a deprecation warning recorded in install/update audit and `provider status`; manifests with no recognized protocol are still rejected unchanged (MARS-272).
- `provider disable` semantics: disabled instances no longer produce `PROVIDER_CAPABILITY_MISSING` blocked nodes; `deriveScopeCapabilities` counts enabled bindings only; `provider status` lists `disabled_bound_capabilities` so capabilities kept by disabled instances stay visible; `provider enable` restores the original resolution (MARS-272).
- Synchronize package, plugin, marketplace and stage-graph versions and regenerate all harness distributions.

## 4.22.12 — 2026-10-22

- Selective evidence invalidation: semantic sensor evidence records an inputs fingerprint (stage consumes artifacts, mtime/size digest); `--refresh` reuses unchanged controlled evidence (`action: reused`) and regenerates only dependents of changed artifacts, reporting `inputs_changed` as the invalidation scope (MARS-271).
- UC-D tiered mapping admission: frontmatter `mapping_deferred: <reason>` lets P1/display UC-Ds pass GREEN without test mapping; P0 and contract/api cases are refused; GREEN evidence must declare exactly the deferred set as `mapping_debt`, visible in test-quality.
- Risk-tiered approval: module-manifest `approval_overrides` per stage slug (block/confirm/notify); engine-level block stages cannot be downgraded; notify completions land in a post-hoc audit ledger (`orchestrate audit --list` / write-back with follow-up).
- Convergence checkpoints: `orchestrate checkpoint [--note|--list]` records informal convergence progress without touching engine state or advancing the revision.
- Unit-level parallel state chains: `unit_contexts` state records per-unit chain positions; a unit `next` no longer overwrites the global Current Instance held by another unresolved unit, `bindSession` allows parallel unit bindings when the current instance is claimed, and `report` completes/releases/cleans only its own unit's instance, claim and context; `next`/`report` support `--unit`; env-failure retry semantics documented as delegation-layer responsibility on top of per-instance idempotent re-entry.
- Shared baseline worktree warmup: `worktree warmup` checks out the clean baseline commit once (`<project>-aidlc-warm`, registered in `.aidlc/worktrees/_warm.md`); subsequent `worktree prepare` reuses it via hard links (`Warm Reused: yes` metadata) instead of a 4000+ file checkout per subtask, with automatic full-checkout fallback.
- Synchronize package, plugin, marketplace and stage-graph versions and regenerate all nine harness distributions.

## 4.22.11 — 2026-10-22

- Require `blocked_kind` classification (`business-unknown` / `technical-prerequisite`) on every blocked UC-D entry, gate unclassified or illegal values in I13 derivation, and carry classification detail in blocked-completion messages (MARS-271).
- Classify unresolved markers by nature — pending, historical (dated entries, changelog/decision sections, resolved items) and annotation (quote blocks, `备注:`/`注:` lines) — so historical and annotation markers no longer fail contract checks; failures list marker file:line with classification.
- Add `evidence run --lint` for pre-submission design-input validation: runs the same checkers as the formal gate, produces a lint report only, writes no evidence or engine state, and requires no active instance.
- Cache structural-invariant scans by manifest digest plus file mtime/size with 500-file progress heartbeats and per-evidence `scan_cache` reuse counts; support `evidence run --test-filter` for RED convergence iterations while GREEN and BASELINE gates mandate full test runs.
- Synchronize package, plugin, marketplace and stage-graph versions and regenerate all nine harness distributions.

## 4.22.10 — 2026-10-21

- Validate `aidlc.knowledge` extensions at provider install and update: manifests declaring `kind: knowledge` without a compliant extension are rejected with `PROVIDER_MANIFEST_INVALID` naming the missing extension (MARS-270).
- Scope pre-stage knowledge confirmation actions to capabilities that actually declare knowledge topics; legacy locked instances without the extension no longer block `orchestrate next`/`report`, while commit, tree and file digest checks are preserved.
- Report the missing `aidlc.knowledge` extension explicitly instead of the generic `expected object` knowledge error.
- Synchronize package, plugin, marketplace and stage-graph versions and regenerate all nine harness distributions.

## 4.22.9 — 2026-10-19

- Evaluate native Node TypeScript checks using the selected compiler's effective options after local configuration inheritance and CLI overrides; accept valid noEmit checks with suppressed output paths, declarations and maps (MARS-257).
- Exclude unconsumed tsconfig files from build applicability while preserving real emit, incremental build-info, build-mode, failed-check and mixed-module safeguards; bind consumed configuration, compiler CLI/parser bytes, runtime and environment for producer, gate and report revalidation.
- Synchronize package, plugin, marketplace and stage-graph versions and regenerate all nine harness distributions.

## 4.22.8 — 2026-10-19

- Accept approved native Node build exemptions when TypeScript is verified to run only noEmit static checks; bind commands, package policy, tsconfig inheritance, dependency locks and compiler implementation while preserving real-build and mixed-module constraints (MARS-256).
- Accept bounded, complete native Node coverage tables following TAP summaries; retain reconciled counts and reject duplicate, truncated, contradictory or unknown output, failures, cancellations and zero successful tests.
- Align C8 protocols, sensors, stages, templates and evidence skills; synchronize package, plugin, marketplace and stage-graph versions and regenerate all nine harness distributions.

## 4.22.7 — 2026-10-19

- Verify C8 build/check applicability from approved native Node project policies per module; retain required business tests, mixed-module coverage, command binding and source/configuration drift protection (MARS-255).
- Accept complete native Node TAP summaries with reconciled test counts, nested suites and multiple files; reject failures, cancellations, zero successful tests, incomplete and contradictory reports while preserving existing numeric summaries.
- Include CommonJS and ES module source/test files in shared traceability and test-quality scans; align C8 stages, templates, skills and evidence contracts.
- Synchronize package, plugin, marketplace and stage-graph versions; regenerate all nine harness distributions.

## 4.22.6 — 2026-10-19

- Accept trusted no-behavior deletion deliveries using controlled I13 applicability or approved empty-unit exemptions, with successful deterministic checks and verified observation reuse (MARS-253).
- Share I13 declaration parsing and source mappings with deletion delivery; support descriptive filenames and aggregate case files while rejecting missing, duplicate, out-of-scope or drifted sources.
- Preserve module-wide UC-D compatibility without mandatory unit_refs when ownership is provable; reject ambiguous unit claims and retain independent business RED/GREEN validation.
- Synchronize package, plugin, marketplace and stage-graph versions; regenerate all nine harness distributions.

## 4.22.5 — 2026-10-19

- Accept deletion-only source deliveries with verified baseline blobs, unit requirement ownership and affected I13 behavior, including last-file removals, nested repositories, consumers and completion audits (MARS-252).
- Align notify-stage bodies, completion templates and referenced instructions with effective authorization while preserving explicit review requests, unresolved decisions and block gates.
- Clarify bound successful observation reuse for no-behavior I13 checks without weakening independent business RED/GREEN execution.
- Drive requirement clarification by actual unknowns and approved project policies instead of fixed rounds or unapproved scoring thresholds; regenerate all nine harness distributions.

## 4.22.4 — 2026-10-19

- Accept substantive small source files and valid small configuration without document byte quotas; retain placeholder, ignored/binary, path and unit-delivery protections (MARS-251).
- Support content-bound explicit projections of approved prose UI designs while preserving real mapping, platform-constraint and source-drift validation.
- Route conditional UI bridging between RED and GREEN, with explicit spec ownership, conditional consumption, scope waivers and stage-aware traceability; remove fixed mapping quotas.
- Align notify-stage instructions, project-based testing policy and branch-delivery ownership with authoritative workflow and user authorization; regenerate all nine harness distributions.

## 4.22.3 — 2026-10-19

- Keep deterministic local evidence valid while its content, command, scope and provenance remain valid; retain explicit external freshness windows (MARS-250).
- Validate cross-platform UI bridges against real design/component/style mappings instead of fixed counts or keyword frequency.
- Scope alternative-check reuse to declared module/unit inputs, shared dependencies and relevant environment, with conservative fallback and auditable observations.
- Align Construction approval, deployment/observability scope and selected-behavior test traceability with runtime policy.
- Preserve optional Mermaid parsing without making absent runtime packages block typecheck; synchronize versions and regenerate all nine harness distributions.

## 4.22.2 — 2026-10-18

- Apply validation according to trusted I13/unit applicability; allow real deterministic checks with zero tests for approved no-behavior work while retaining business-test gates (MARS-249).
- Reverify source-bound historical evidence without unconditional time expiry; reuse alternative validation only while its source, command, environment and context remain valid.
- Allow open suggestions in passing dual-axis reviews while unresolved critical/important or unknown-severity legacy findings remain blocking.
- Align TDD guidance with observable behavior, characterization and project warning policy; keep read-only requirements within their approved data-source and write scope.
- Synchronize package, plugin, marketplace and stage-graph versions; regenerate all nine harness distributions.

## 4.22.1 — 2026-10-18

- Initialize split and module workflows through a controlled capability under the source session lock, resolving valid session binding conflicts during initialization (MARS-245).
- Preserve stale-binding write rejection, source and destination race protection, and failure rollback across workflow, registry and evidence publication.
- Synchronize package, plugin, marketplace and stage-graph versions; regenerate all nine harness distributions.

## 4.22.0 — 2026-10-17

- Retire workflow-level subagent orchestration, fixed personas and subagent-result gates; leave execution strategy to the host while preserving review, TDD and approval requirements (MARS-244).
- Add audited migration for retired execution checkpoints without bypassing implementation, review or approval evidence.
- Fence managed UI and document-slice publications with current session claims and workflow locks; scope evidence freshness to declared module, unit and shared inputs.
- Synchronize package, plugin, marketplace and stage-graph versions; regenerate all nine harness distributions.

## 4.21.0 — 2026-10-17

- Keep Stop read-only and scoped to the current session; unfinished stages may remain running without parking unrelated workflows (MARS-243).
- Add explicit session binding and human-directed claim transfer, with owner/session/generation checks, expected-claim CAS and stale-writer protection for evidence, receipts, audit and module checkpoints.
- Require explicit binding before legacy workflow writes; preserve stage evidence, dependency and approval gates. Document session-local setup and handoff for supported hosts.
- Synchronize package, plugin, marketplace and stage-graph versions; regenerate all nine harness distributions.

## 4.20.0 — 2026-10-17

- Default to focused tests and affected consumer coverage; remove automatic full-suite runs for single-module projects and per-edit GREEN/refactor cycles.

- Require impact analysis for broader regression scope, retest failures before expanding, and reuse valid evidence only when current producer, revision and freshness gates accept it.

- Align TDD, code generation, build/test instructions, templates and evidence skills; preserve required UC-D coverage and explicit full-regression delivery gates.

- Synchronize package, plugin, marketplace and stage-graph versions across all nine distributions.

## 4.19.0 — 2026-10-17

- Add offline MCP planning, managed connection ownership, transaction diagnostics and explicit recovery; remove domain MCP defaults from Core installation (MARS-191-195, MARS-236).
- Consume locked context sources and design resources through controlled read-only MCP adapters; support external Figma registration and trusted UI writes with signed journals and readback recovery (MARS-196-199).
- Dispatch diagrams, document exports and DOCX styling through locked Providers; load technology knowledge from module facts and compatible locked chapters (MARS-200-203).
- Repair integration regressions, register repeatable Core/Provider suites, and validate real tarball installation with isolated upgrade/recovery fixtures (MARS-205, MARS-240).
- Synchronize package, plugin, marketplace and stage-graph versions; regenerate all nine harness distributions. Package smoke version checks follow the candidate package version.

## 4.18.0 — 2026-10-15

- Deliver offline Provider knowledge with explicit host confirmation and immutable content checks (MARS-189).
- Move framework knowledge out of Core and guard production extraction (MARS-190).
- Rebuild all nine harness distributions with consistent release versions.

## 4.17.0 — 2026-10-15

MARS-169：保留完整权威需求与用户故事，按批准映射生成并验证派生单元视图。

### Added

- **确定性文档切片**：新增 `document-slices generate|check|plan|recover`，保留原始正文区间、Gherkin、代码块、表格和中文；支持 STORY/US、REQ/AC 定义与显式来源，拒绝重复定义、孤立 AC、悬空或歧义映射。内容寻址对象及最后原子发布的 manifest 绑定 workflow/module、权威来源、批准映射、单元、独立覆盖分母和实际正文摘要。
- **受控门禁与加载计划**：注册 `document-slice-consistency`，接入单元生成准出、真实 report/next 和下游单元准入；独立业务文档加载计划携带当前单元、适用共享正文及契约，不混入 stage-rule 加载计划。支持新完整流程的多单元采用、旧流程显式采用及单单元/轻量兼容。
- **失效、恢复和度量**：比较旧/新消费者，保留未变化对象，报告受影响单元与失效来源；提供旧改名文档的 dry-run、冲突检测和禁止覆盖的完整恢复。进程中断后保守处理锁归属；报告实际加载字节及明确标注的 token 估算，不宣称实测节省。

### Fixed

- 删除把权威全文改名为归档的活跃指令，统一 `requirements.md` 与 `user-stories.md` 稳定路径；完整流程缺失需求根时明确失败，不静默回退 `.full.md` 或以不适用掩盖缺失。保留既有 UI 来源锁、新鲜度、追溯、模块隔离和质量准入行为。

### Changed

- 同步 package/lock、插件、marketplace 与 stage graph 发布版本；九套 harness 全部通过既有构建生成。
- 验证结果、独立审查和已复现基线失败见 `docs/optimization-notes/mars169-validation.md`；完整 `npm test` 的历史 tdd_mode 路由断言失败已在 `fee14ad` 复现，不宣称全量测试通过。

## 4.16.0 — 2026-10-15

MARS-168：新增明确采用范围内的产品与 UI 质量门禁及只读质量度量。

### Added

- **采用策略与受控证据**：新建 full workflow 启用质量门禁 v1；旧流程需显式采用。证据绑定 workflow/module/交付范围、UI route、检查器版本及当前输入 SHA-256，并通过真实 producer、report 和下游准入校验。
- **依赖、字段与故事检查**：核对关键外部依赖确认、字段能力与必要性能验证、故事规则及边界示例；区分正常 UI 路径、禁用/隐藏约束与 API 防御。自然语言结论依赖绑定实际输入的语义审查，不宣称自动证明等价性。
- **HTML、区域及操作闭环**：HTML Mock 接入本地静态校验和 DOM 检查，按批准页面契约核对区域、Story/AC 归属、状态、操作目标及成功/失败/异步反馈；Figma、skip 和无 UI 按各自路线验证。
- **变更失效与复验**：保存变化前正文及链接 checkpoint，使用旧/新影响图发现遗漏消费者；受影响证据失效后需同步和复验，存在代码基线的产品语义变更遵循既有 CR 路由。
- **交开发与真实准入**：聚合当前专项证据、交接包及阻断项，实际开发准入还需当前开发接收和技术复核。I10 产品/UI 就绪不替代适用的 I11/I12/I13、所选 PRD 及 TDD 门禁。
- **跨产物对账与度量**：核对 Story/AC 定义和已有副本、字段粒度/别名及有效/废止决定，按实际生成产物检查同步遗漏；新增只读 `quality metrics --module <id>`，缺失数据标为未知，不增加业务阻断 sensor。

### Changed

- 同步安装插件、marketplace 和 stage graph 的发布版本；全部九套 harness 由既有构建流程生成。保留模块隔离、单次全量 UI 验收、定向复验、旧流程及 execution profile 行为。
- 框架 fixture 验证与真实业务试点分开报告；M02 原始业务材料缺失，尚未验证真实业务闭环、生产性能或缺陷回流改善。

## 4.15.0

补记代码基线 `39a0399` 中已实现的 execution profile 能力（MARS-161）；未记录独立发布日期。

### Added

- 持久化 `lightweight` / `standard` / `complex` execution profile、风险信号及受控升级；旧状态按 conservative standard 解释，读取时不自动迁移或回写。
- Profile-aware 阶段选择、实例绑定的执行计划和规则加载计划，以及 evidence reuse/verify/revalidate 建议；不绕过原有 sensor、approval 或 report 门禁。
- 只读 `orchestrate state measurements [--module <id>]`，观察选择器一致性、必须规则保留及迁移情况；度量仅作建议，不作为发布或门禁授权。

## 4.14.1

UI 验收新鲜度不再被无关模块推进 `origin/main` 永久拦截；模块 state/契约获得可从受保护 ledger 恢复的 checkpoint；Agent directive 携带确定性执行策略（MARS-159 / MARS-160）。

### Added

- **UI 验收后的受控新鲜度（MARS-159 A）**：`ui refresh`（锁定源未变、仅 upstream 指针前进）与 `ui reverify --review-report`（可映射源变化，复验段 `pages` 必须等于影响矩阵受影响页面）向 `ui-generation-checkpoints.json` 追加 digest 链接的 checkpoint；full acceptance 仍只有一次。
- **模块 checkpoint ledger（MARS-159 B）**：每模块 append-only ref `refs/heads/aidlc/modules/<id>`，模块 `report` 成功后用 git plumbing 自动追加（含 state、audit、lineage/revision、规范化契约视图与自身 digest）；新增 `orchestrate state checkpoint --module <id>` 与 `orchestrate state recover --module <id>`（校验链、lineage、state/契约 digest 与 manifest，覆盖本地 state 需 `--user-input Approve` 并先备份）。不自动 push，未发布时输出 publish 命令并告警。
- **Agent 执行策略（MARS-160）**：`run-stage` directive 与 `agent_execution` 同时携带确定性 `execution_policy`（范围、产物、门禁、Evidence 复用、停止与扩大范围条件），并写入 `handoff_prompt`；共享 Agent 协议、agent-execution Skill 与步骤完成协议同步收敛 review/build/test 的适用范围。

### Changed

- `ui-page-planning` / `inception-consistency` 以锁定 source snapshot 与页面映射为准；仓库级 upstream 指针只作审计观察（`observed_upstream_commit`），只有锁定源在 upstream 上的真实正文漂移才阻断，本模块分支合入后的内容收敛不算漂移。

### Fixed

- `no-todo` 不再把 `.xlsx` 等二进制 produce 报为 unreadable；真实读取失败仍 fail-closed，traceability 等文本检查不放宽（MARS-159 C）。

### Security

- 手改 lock/acceptance/checkpoint、复验段事后改写、未映射变化、ledger 链损坏/不连续、契约或 manifest 与 checkpoint 不符时一律 fail-closed。远端须保护 `aidlc/modules/*`（禁止删除与 force-push），"任何人可恢复"才成立。

## 4.14.0

项目级 Git Provider Core（MARS-148 / MARS-150–154）：Provider 契约冻结为 protocol `1.1`；业务项目以 `.aidlc/providers.yaml` 声明意图、以 `providers.lock.yaml` 锁定不可变 commit 安装；`orchestrate next` 输出绑定 instance/lock/plan node 的 `provider_context`/`provider_actions`；`restricted-v1` Runner 只读物化 bundle 并签发 accepted Evidence，GateDecision 成为 Provider-backed 阶段报告的强制门禁。Loeyae Boot 规则、知识、检测、运行时和报告已真实抽离到独立 `loeyae-aidlc-provider` Git Provider，并通过通用 `code-generation` Hook 的 `implementation-validation` capability 注入；Core 不再含 Loeyae 专属 stage、sensor、检测或 compatibility 层。

### Added

- **Provider Core 契约冻结（MARS-150）**：Provider/Profile/Plan/Request/Result/Evidence/Gate 的 protocol `1.1` Schema 与 ownership 表、五层状态机、P0 诊断码、fallback/waiver 策略与 `restricted-v1` 安全基线（`core/knowledge/protocols/project-git-provider-core-contract.md`）。
- **项目 Provider 生命周期（MARS-151）**：`.aidlc/providers.yaml`/`providers.lock.yaml` 读写/校验/原子更新与 `provider add/list/status/update/enable/disable/remove`。安装期只做隔离 Git fetch 与对象读取（ref→commit/tree/Manifest/ruleset/config digest 锁定），不 checkout、不执行 hook/submodule/LFS/filter/entrypoint/package 脚本。
- **Resolver、ProviderPlan 与 directive 集成（MARS-152）**：Effective Profile 合并、三值 selector、模块/单元/stage binding 匹配、能力表达式与依赖 DAG、确定性 Plan digest 与审批；`orchestrate next` 输出绑定 `provider_instance_id + lock digest + plan node` 的 `provider_context`/`provider_actions`。
- **受控 Runner、Evidence 与 GateDecision（MARS-153）**：`restricted-v1` Runner、Result 严格校验与 Core 签名 accepted Evidence、`provider run/gate/probe` 与 `orchestrate report --gate-decision`。无法完整落实隔离时 fail-closed，不做 best-effort 降级。
- 新增 `tests/test_provider_domain_extraction.ts`：验证 Core 不保留领域专属文件/标识；没有项目 Provider 时 `code-generation` 不生成 action，锁定并绑定的 Provider 则产生 action 且 GateDecision 是报告前置条件。

### Changed

- Loeyae Boot Provider 使用 `provider add ... --stage code-generation --capability implementation-validation` 注入。Profile selector 与锁定 manifest 决定适用性；Core 不读取或推断 Loeyae Boot 构建元数据。
- 全部 9 套 harness 从 40-stage 图重建为不含领域专属阶段的 39-stage 图；`code-generation` 是保持工作流控制权的通用质量 Hook。

### Removed

- 删除 `loeyae-compliance` stage、`framework-compliance` sensor、`is_loeyae_boot` Core 检测、`aidlc-provider-compatibility.ts`、`provider compatibility` CLI 和旧 Evidence 投影/双写对账机制。
- 删除 Core 内 Loeyae MCP/Skill 加载规则；它们仅随外部 Provider 的锁定 Git commit 提供。

### Security

- Provider 安装、更新、禁用和删除保留 lock history、Evidence、GateDecision 与 audit；Provider 始终不能写 workflow state/audit/最终 Evidence/Gate。
- 生产 `restricted-v1` 仍 fail-closed；Windows/macOS 不具备完整 OS isolation 时不会降级执行。

## 4.13.3

UI 生成治理与多人模块协作收口（MARS-132 / MARS-133）：UI 设计改为代表页定标、全量连续生成、每批自动技术读回、最终需求新鲜度门禁、一次集中验收与定向复验；团队协作把 `conductor-only` 明确为 per-WorkflowRef 单写者，模块负责人可自主推进，整体进度由 registry 动态聚合。

### Added

- **UI 生成输入锁与验收登记（MARS-132）**：新增 `loeyae-aidlc ui lock|accept|check|impact-matrix|dry-run` 和 `core/tools/aidlc-ui-governance.ts`。`ui-generation-lock.json` 在生成前封存 PRD/requirements/user stories/page-plan/设计决定的 SHA-256、Git blob、机器 ID 分段摘要、页面映射及 upstream commit；`ui-generation-acceptance.json` 记录最终新鲜度、影响矩阵、同步页面、唯一 full acceptance 与定向复验。
- **真实需求新鲜度门禁（MARS-132）**：`ui-artifact-consistency` 强制校验输入锁；`inception-consistency` 在 cross-validation 准出时重新计算当前 worktree、锁定/current upstream、REQ/FR/US/STORY/AC/PAGE 正文差异与影响页面。验收登记后 upstream 或输入漂移会阻断，不再依赖时间戳或数量比较。
- **一次全量验收门禁（MARS-132）**：同一任务只允许一个 `UI full acceptance`；第二次 `ui accept` 拒绝覆盖。full acceptance 发现问题后只能以 `UI targeted reverification` 覆盖全部且仅有问题页。
- **影响矩阵 fail-closed（MARS-132）**：任一变化 REQ/FR、US/STORY、AC、PAGE 未映射时非零退出；无法归入机器 ID 的正文变化同样阻断，禁止把新增需求误判为“无需同步”。新增端到端回归 `test_ui_generation_governance.ts`。

### Changed

- **UI 设计生成流程（MARS-132）**：HTML Mock、Figma 创建与既有 Figma 增量更新统一为“版本锁定 → 代表页一次定标 → 全量连续生成 → 每批轻量技术读回 → 最终需求新鲜度检查 → 一次集中验收 → 定向修正/复验”。取消逐页人工确认和逐批独立 reviewer repeat loop；高风险覆盖/删除、需求冲突、生产写入和不可逆 Git 操作仍需确认。
- **per-WorkflowRef conductor（MARS-133）**：single layout 由 global conductor 推进；split layout 的 global、各 module、integration 各有 owning conductor。模块负责人可直接使用带 `--module` 的 `next/report/park` 并在模块议题执行 inline；只有被派发的 execution/review/pipeline/mob contribution 不得写 state/audit、代审批或直接 report。
- **整体进度动态聚合（MARS-133）**：`next --status` 从各模块 state 实时投影 `inception_done`、`construction_done`、共享契约和 integration barrier；模块推进不要求父议题代报或手工 rebuild identity-only `registry.md`。Multica 指南与全部 harness 入口同步采用该模型。

### Fixed

- 修复 MARS-132 初次实现中 9 个 harness 未同步、dry-run 自证式放行、未映射 STORY/AC 返回成功，以及版本锁定/验收次数只有 prose 无受控门禁的问题。
- 修复 MARS-133 中“父议题协调者独占整个项目状态”的错误解释；保留 lineage、requires、consumes/produces、sensor/evidence、approval、人工 merge 与跨模块集成门禁。

### Unchanged

- 正式 PRD 与已确认用户故事的权威优先级不变；无 UI/skip 路由不要求 UI 治理文件。
- 阶段数仍为 40；既有 single-layout 工作流保持兼容。

## 4.13.2

UI 追溯链补强：用户故事 → ui-mock 的正向全覆盖门禁（MARS-118）。此前 `ui-artifact-consistency` 只校验反向（ui-mock 引用的 US 真实存在），有界面表现的 US 若零 mock 关联无人拦截；现增量补上正向全覆盖，使 UI route 模块的 `US ↔ ui-mock` 双向绑定都受门禁保护，有利于后续设计、代码生成与 code review 的精准界定。

### Added

- **用户故事 UI 覆盖门禁（MARS-118）**：`ui-artifact-consistency` sensor 在既有反向校验（每个 ui-mock page 的 `stories[]` / `requirements[]` 引用必须真实存在、page-specs/HTML/`mock_box_id` 三者一致）之外，新增**正向全覆盖**校验——`user-stories.md` 里每个有界面表现的 US 必须至少被一个 ui-mock page 的 `stories[]` 覆盖，否则记 `US-xxx: UNCOVERED@ui-mock` 并阻断承载 ui-mock 阶段（`ui-mock-generation` / `ui-figma-generation`）的准出。实现为新增 `forwardStoryCoverage()`，`htmlArtifactContract` / `figmaArtifactContract` 收集并返回各 page `stories[]` 的并集 `coveredStories`，入口两条 UI route 均对账。
- **显式豁免标记 `[ui: n/a]`**：纯后端 / 无界面表现的 US 在 `user-stories.md` 该行用显式标记（`[ui: n/a]` / `[ui：n/a]` / `[无界面]`，大小写不敏感，正则 `UI_EXEMPTION_MARKER`）声明无界面表现，sensor 认豁免、不误判。**默认不豁免**——无标记的 US 一律要求被 UI 覆盖。
- **ui-design-alignment 门禁击穿修复（MARS-125，与 MARS-118 同族）**：code-review 的 `ui-design-alignment` producer 此前对「已选 UI route 但 `code-generation-plan` 正文不含字面量『页面对照表』/『page mapping』」的单元静默返回 `not_applicable`，跳过未知页检测、目标代码存在性、元素级 diff / 样式 / 条件显隐 / 平台约束全部实质校验——门禁被「它自己要求的那一节的缺席」击穿。现改为：缺页面映射且未显式豁免 → **fail**（复用 MARS-118 的 `UI_EXEMPTION_MARKER`，仅当 plan 内写 `[ui: n/a]` / `[无界面]` 显式声明本单元无界面承载时才 `not_applicable`）。`ui-design-alignment` passed 证据新增 `pages_covered`（本单元覆盖的 PAGE id 列表）。`implementation-report` 新增**每页正向全覆盖对账**（与 MARS-118 mock 层对称）：模块 `page-plan` 中每个页面必须至少被一份 passed 对齐证据的 `pages_covered` 覆盖，某页零覆盖记 `PAGE-xxx: UNCOVERED@ui-design-alignment` 并阻断——堵住多单元分页时承担部分页面的单元借「别的单元有 1 份 passed 证据」规避对齐的缺口。orchestrate 侧 `ui-design-alignment` gate 校验 passed 证据的 `pages_covered` 非空且长度等于 `pages_checked`。无 `page-plan` 的存量模块跳过正向对账，行为不回归。
- **design-intent-coverage 存量项目需显式无变更声明（MARS-126，MARS-125 的 L1，与 MARS-118/125 同族）**：`design-intent-coverage` producer 此前对「无任何 `[意图:*]` 标记」一律静默 `passed`，使存量改造项目改了现有组件却不打标记即可规避覆盖检查。现按意图标记的触发语义（存量改造 + 结构性变更才标记）精确化：全新项目（本模块无 `reverse-engineering.md`）无标记仍 `passed`（`project_mode: greenfield`，行为不变、不误伤）；存量改造项目（逆向产物存在）无 `[意图:*]` 标记时，必须在 application-design 产物显式写 `[意图:无结构变更]`（或 `[design-intent: none]`，`DESIGN_INTENT_NONE_MARKER`，大小写与全半角冒号不敏感）声明本次无结构变更，否则 **fail**（缺节不等于不适用，必须显式声明）。证据新增 `project_mode` / `no_change_declared` 字段；sentinel `无结构变更` 不被当作需承接的变更意图。有 `[意图:*]` 标记时的覆盖校验不变。文档（application-design 变更意图标记小节、units-generation 步骤 16）同步补充该口径。
- **no-todo sensor 空集合守卫（MARS-127，MARS-125 的 L2，门禁空转修复系列）**：`no-todo` sensor 此前只遍历 produces 解析出的文件扫 TODO/FIXME/HACK，produces 解析为 0 文件时静默通过（门禁空转）。现加与 `traceability` 对称的空集合守卫——仅当阶段声明了**非 evidence 产物**（经核验即全部 `traceability=required` 阶段）却解析为 0 个真实文件（排除 evidence 产物、排除目录 produce 下 < `MIN_ARTIFACT_BYTES` 的标记文件）时 **fail**。纯 evidence 阶段（`shared-contract-baseline` / `tdd` / `subagent-execution` / `loeyae-compliance` / `compact-recovery`，`nonEvidenceProduces=0`）不触发该守卫，行为不回归。既有 TODO/unreadable 检测不变。新增 `test_mars127_no_todo_empty_guard`（空集合 fail / 有产物 pass / 纯 evidence 不触发）。

### Unchanged

- **仅 UI route 模块强制**：正向全覆盖只在模块实际选了 UI route（`html-mock` / `figma-create` / `figma-existing`）时生效；未选 UI route 的模块（纯后端等）`ui-artifact-consistency` 不适用，不新增负担。
- 未新增 / 删除 core stage，未改阶段拓扑，未新增独立 sensor（增量加到既有 `ui-artifact-consistency`）；code-review 的 `ui-design-alignment` 行为不变。阶段数仍为 40。
- 元素级 `data-us` / `data-ac` 强制标记、ui-mock 进 `code-generation` 的 `consumes` 两项不在本版本范围（另行评估）。随本版本修正了优化笔记 `docs/optimization-notes/aidlc-ui-mock-us-binding-prompt.md` 对引擎现状的事实偏差。

## 4.13.1

两轮流程评估的收口：门禁错位 / 门禁不足 / 过度设计的集中修复（MARS-104/106/107/108/109/110/111/112/116 + 四项评估 issue），阶段数 46 → 43 → 40。

### Added

- **引擎层控制面 git 合并策略（MARS-117）**：引擎在 `install` / `next --scope` / `split` 幂等下发控制面 git 合并策略到项目根，终结多人协作时 `aidlc/active/` 的伪冲突与「保留本地强推」。新增共享模块 `core/tools/aidlc-git-merge.ts`：(A) `.gitattributes` 的 `aidlc/active/**/audit.md merge=union`（audit 纯追加、块不重叠，union 保留双方全部事件块）；(B) `aidlc/active/registry.md merge=aidlc-registry` + 专用 merge driver 子命令 `orchestrate registry merge-driver %O %A %B`（按 module id 并集合并身份行、去重稳定排序、投影列丢占位，同一 module id 指向不同 Workflow ID 判真冲突保留标记），driver 幂等注册到本地 `.git/config`（`AIDLC_CLI` 可覆盖调用路径，未注册的克隆安全回退文本合并）；(C) `.gitignore` 的 `aidlc/active/**/*.bak-*`，并新增 `orchestrate state rebuild` 从各模块 state 重算 registry 投影 / 全局摘要并规范化 `registry.md`。下发对用户已有 `.gitattributes` / `.gitignore` 逐字节保留、只追加缺失行、重复无副作用，用户为同一 pattern 设过不同策略时只报告不覆盖，并保留文件原有 CRLF/LF。`.gitattributes` / `.gitignore` 被纳入证据 provenance digest 的排除集（与 `aidlc/` / `.aidlc/` 同级），下发它们不会使任何证据失效。回归测试 `tests/test_mars117_control_plane_merge.ts`（23 项，含真实 git union / driver 端到端合并）。
- **refactor scope 强制 characterization（MARS-104）**：refactor 工作流至少声明一个 `tdd_mode: characterization` UC-D（绑定工作流基线的存量行为锚点），producer 与 gate 双侧对称拦截全 `new` 的 refactor。
- **多模块默认开启共享契约基线（MARS-107）**：`has_contract_dependencies` 的推断 fallback 改为 `multi_module || moduleHasContractDependencies`，多模块工作流默认进入 `shared-contract-baseline` 阶段。
- **operations 拆分为规划 + 授权（MARS-109）**：原 `operations` 阶段拆为 `operations-planning`（approval: notify，可逆规划，产出 operations-plan.md）与 `operations-authorization`（approval: block，不可逆授权，产出 deployment-config/guide/summary），二者同受 `has_deployment_needs` 门控；`operations` 作为向后兼容别名保留在 `has_deployment_needs` 的 workflow-plan 决策求值中。`operations-templates` 顺延为 4.3。
- **bugfix / refactor 轻量追溯锚点（MARS-112）**：轻量 scope 不经 `requirements-analysis`、无 requirements.md 时，追溯矩阵不再对其盲判 `not_applicable`，改验各自的轻量来源锚点——`bugfix` 要求至少一个 `tdd_mode: new` UC-D 的 frontmatter 声明 `defect_ref`（bug ticket / 缺陷 REQ 标识），且交付源码必须引用该锚点（否则记 `ANCHOR_UNREFERENCED@code_refs`）；`refactor` 要求至少一个 characterization UC-D 的非空 `code_refs`。其他 scope 在无 requirements.md 时仍为 `not_applicable`，行为不变。
- **express / workshop 轻量追溯锚点（MARS-116）**：补齐 MARS-112 的范围遗漏——`express`（快速微需求）/ `workshop`（实验）同样走 8 阶段轻量路径、同样经过带 `traceability-matrix` sensor 的 `code-generation`，此前被 `lightweightScopeMatrix` 排除而静默回落 `not_applicable`。现要求至少一个 `tdd_mode: new` UC-D 的 frontmatter 声明语义中性的 ASCII 锚点 `change_ref`（变更身份：ticket / 需求条目 / 实验目标 id，复用 `defect_ref` 同一校验正则），且到 `code-generation` 起交付源码必须引用该锚点，否则记 `ANCHOR_MISSING@change_ref` / `ANCHOR_UNREFERENCED@code_refs`。机制与 bugfix 完全对称（`lightweightScopeMatrix` 的 new-UC-D 锚点分支参数化为 `defect_ref` / `change_ref`），bugfix 的 `defect_ref` 与 refactor 的 `code_refs` 契约不变。I13 producer 同时校验并输出 `change_ref`。test_mars112 扩展至 17 section，覆盖 express/workshop 的缺锚点 / 锚点被引用 / 锚点未引用三条路径，并补齐正则转义（`change_ref` 含 `. - /`）边界。
- **AIDLC_PROGRAM_FILES_ROOTS 环境种子（MARS-111）**：`bin/cli.ts` 新增非受保护的机器级 Program Files 根覆盖，使 installer host-detection 测试与真实机器的 `C:\Program Files`（及宿主机 KiroCrew 安装）隔离。

### Fixed

- **not_applicable 阶段去除 traceability 噪音（MARS-108）**：`not_applicable` 阶段不再自动挂载被门禁短路的 traceability sensor（`no-todo` 保持无条件挂载），清理 tdd / shared-contract-baseline / subagent-execution / loeyae-compliance / compact-recovery 等阶段的 clean-list 噪音。
- **ALWAYS 阶段 scopes 死配置（评估 eval-04）**：`workspace-detection` / `state-template` 的 frontmatter `scopes` 补全为全部 8 个 scope，并加注释说明 `execution: ALWAYS` 阶段的 scopes 仅作文档参考、不参与阶段过滤（过滤规则 `execution==="ALWAYS" || scopes.includes(scope)` 短路了 scopes），消除原先漏列 bugfix/refactor 的误导。

### Removed

- **删除死 scope `poc`（MARS-106）**：从 orchestrate / graph / light-state / extension / utility 五处移除未被任何阶段使用的 `poc` scope。
- **合并 html-mock 四个 instruction_only 子阶段（MARS-110）**：`ui-mock-workflow` / `ui-mock-design-spec` / `ui-mock-styles` / `ui-mock-reasoning-principles` 合并为 `ui-mock-generation` 的附录 A/B/C/D，`requires` 改指向 `ui-page-planning`。阶段数 46 → 43。
- **合并 requirements 三个 instruction_only 子阶段（评估 eval-03）**：`requirements-data-model`（2.2.2）/ `requirements-prioritization`（2.2.4）/ `requirements-validation`（2.2.5）这三个无产出、无 sensor、condition 恒空的纯指令阶段合并进 requirements-analysis，不损失门禁能力。阶段数 43 → 40。

### Unchanged

- **I13 来源在轻量 scope 下的取舍（评估 eval-02）**：`bugfix` / `refactor` 路径不产出 requirements / user-stories / application-design，UC-D 来源由执行者针对具体缺陷 / 重构点手工提供（最小一个来源文件）；在 test-case-derivation 文档中明确该约定，保持轻量化取舍，不新增强制阶段。
- approval=block 仍仅 `application-design` 与 `operations-authorization` 两处；轻量 scope 的构建门禁（tdd / code-generation / code-review / build-and-test）行为不变。

## 4.13.0

split 布局的跨 lineage 保护与跨 lineage 模块迁移；registry 只存身份行，推进模块不再改写它（MARS-98）。

### Added

- **创建时防第二套 lineage**：`next --scope`（`aidlc/active` 为空时）与 `split`（含 `next --module` 自动拆分）读取 git——HEAD 历史（`git log --full-history`）与本地/远程跟踪分支末端——发现另一条既未 `archive`（`aidlc/archive/<id>-<时间戳>`）也未退役的工作流 lineage 时拒绝，并给出 `retry_command`；显式 `--replace-lineage <id>[,<id>]` 才放行，被替换的 lineage 写入全局状态 `- Retired Lineages:` 与审计 `LINEAGE_RETIRED`（split 的 `WORKFLOW_SPLIT` 记 `Replaced Lineages`）。同一 workflow 已在其他分支拆分时 `split` 拒绝并提示 merge 该分支。
- **`orchestrate state verify`**（只读）：列出 git 中的其他 lineage（出现位置、最后存在的 commit、该 commit 的模块进度）、混入的其他 lineage 模块状态，以及 `Revision` 低于 HEAD 历史中同一 Workflow ID 已提交版本的状态文件（附 `git show <commit>:./<path>` 恢复命令）；有问题时 `kind: "error"`。
- **`orchestrate state retire --lineage <id> --user-input Approve --reason "<原因>"`**：负责人裁决保留当前 lineage 时退役另一条，写 `LINEAGE_RETIRED`（含最后存在的 commit）；不能退役当前 lineage。
- **`orchestrate state adopt --module <id> --from <commit> --user-input Approve --reason "<原因>"`**：把另一条 lineage 在 `<commit>` 中的模块工作流迁入当前 split 布局——保留模块 Workflow ID、history 与审计，`Revision` 接续，`Parent Workflow ID` 改为当前 lineage，registry 追加身份行，模块与全局审计写 `STATE_ADOPTED`（来源 lineage / commit）。当前 lineage 已有该模块、模块未在 module-manifest 声明、来源已属当前 lineage 时拒绝；迁入后列出缺失 evidence 的已完成实例（同 `upgrade --dry-run --module`）。
- **`next --module <id> --work "<描述>"`**：split 后新增的模块在首次创建时记录自己的工作描述（默认仍继承全局描述）；模块已存在时拒绝。

### Fixed

- **主路径 lineage 校验**：`next` / `report` 在 HEAD 历史出现未归档、未退役的另一条 lineage 时 `kind: "error"`，列出两条 lineage 与进度摘要和两种裁决命令，不再按被合并进来的一套静默继续。
- **混合 lineage**：`loadWorkflowParts` 校验每个模块/集成状态的 `Parent Workflow ID` 与 registry `Global Workflow ID` 一致（原先只在 baseline 解析中校验），所有命令统一拒绝。
- 团队协作协议补充 `aidlc/active/` 合并规范：禁止整目录「保留本地」，同 lineage 逐文件按 Revision 裁决。
- **registry 版本 2：只存身份行**。`aidlc/active/registry.md` 只记录模块 → Workflow ID / State Path（按模块 ID 排序）与集成工作流身份，去掉 `Updated At` 与 Status / Current Stage / Owner / 屏障 / 契约 / 跨模块依赖等派生列；这些投影在每次读取时由各工作流状态计算（`next --status` 返回 `registry` 投影，`module list` 从模块状态读取状态）。文件只在创建工作流时改变，多人推进不同模块不再在 registry 上冲突；版本 1 registry 照常读取，下次写入时一次性改写为版本 2。

### Unchanged

- 非 git 项目、无提交的仓库、只有一条 lineage 的项目行为与 4.12.0 一致；`--status`、`park`、`archive`、`baseline` 不做历史 lineage 检查（`archive` 仍可用来收尾旧 lineage）。
- Stop hook 不做 lineage 检查。状态模型重构（本机游标 + 共享追加式事件）留作后续方案，不在本版本。
- 门禁与集成屏障判定本来就使用实时计算的投影，不受 registry 改为身份行影响；`runtime summary` 中 `registry` 字段的派生列现为默认值，状态以 `workflows` 为准。

## 4.12.0

文件级 sensor（no-todo / traceability）与源码 produce 存在性判定只看本单元交付的变更文件，不再检查源码根全集（MARS-95）。

### Fixed

- **交付文件集**：module/unit 上下文且已登记基线（模块接管基线 → 全局基线链，当前代即 `--advance` 后的 GREEN 锚点）时，canonical `src/` 解析为各源码根在各自仓库内（嵌套仓库在子仓库 cwd）`git diff --name-only <baseline>`（基线后的提交 + 暂存/未暂存改动）加未跟踪文件，只取已跟踪/未忽略的文本文件；`.gitignore` 命中的文件（即使已跟踪）和含 NUL 字节的二进制文件一律排除。
- **no-todo** 只检查交付文件集；**traceability** 对源码改为「交付文件集中至少一个文件引用本单元 `req_refs` 中的 REQ」（未声明 `req_refs` 时为任一 REQ/R 编号），逐文件 REQ 标记交给 traceability-matrix 的 code_refs 层；文档类 produce 仍要求每个文件含 REQ。
- **交付文件集为空**：声明 `ucd_exemption` 的 unit 源码 produce 为 `not_applicable`，`report` 写审计事件 `SOURCE_DELIVERY_NOT_APPLICABLE`（含基线与豁免 reason_code / approval_ref / reason）并在返回中带 `source_delivery`；其他 unit 报 `本单元未交付任何源码变更`，不静默通过、不退回全集。
- **已完成单元**：基线已 `--advance` 到本单元 GREEN 证据的提交（第 k 代）时，本单元的交付文件集为第 k-1 代到第 k 代的已提交范围，不混入后续单元的改动；re-attest 已完成单元时空交付不报错（其交付在完成时已校验）。lightweight worktree 跳过的嵌套仓库不计入交付，worktree 与主检出给出相同结论。
- **collectFiles → git ls-files**：源码根的存在性判定（produces / consumes）与文件枚举改用 `git ls-files --cached --others --exclude-standard`，尊重 `.gitignore`，排除二进制。

### Unchanged

- 没有基线（全新项目、未登记基线）时，范围为源码根下已跟踪/未忽略的文本文件，逐文件规则与 4.11.0 一致；不在 git 仓库中时按文件系统枚举（排除二进制）。
- lightweight worktree 跳过的嵌套仓库源码根仍按主检出判定存在性。
## 4.11.0

traceability-matrix 的 code_refs 层按单元收敛并豁免 `ucd_exemption` 单元；子进程输出溢出（ENOBUFS）成为独立错误（MARS-94）。

### Added

- unit-manifest `units[].req_refs: string[]`：该 unit 代码交付的 REQ（非空、不重复、形如 `REQ-xxx`）；引用 requirements.md 中不存在的 REQ 时矩阵输出 `REQ-xxx: UNKNOWN_REQ_REF@unit-manifest(...)`。
- `unit_scope.code_refs_layer_reqs`（排序）与 `code_refs_source`（`req_refs` / `ucd_subset` / `module` / `ucd_exemption`）。

### Fixed

- **code_refs 层按单元收敛**：unit 上下文按 `req_refs` → 本单元 UC-D 子集用例文件引用的 REQ → 模块全集确定检查范围，不再要求每个 unit 的代码覆盖模块全部 REQ。
- **豁免单元**：声明了 `ucd_exemption` 且 I13 `ucd_units` 中没有该 unit 时，code_refs 层与 tests 层为 `not_applicable`（`unit_scope.code_refs_layer = "not_applicable(ucd_exemption)"`，带 `exemption.reason_code`），其他层不变。
- **源码扫描范围**：code_refs 层只扫本模块源码根（module-manifest `paths` → `.aidlc/source-roots.json`，含嵌套仓库），不再扫整个项目；其他模块代码里的 REQ 标记不再算作本模块已覆盖。两者都没有声明的项目没有源码归属信息，保持 4.10.1 的全项目扫描。
- **ENOBUFS**：引擎所有缓冲子进程（git、受控命令、语义检查器、`evidence run`、CLI 转发）经 `core/tools/aidlc-spawn.ts` 统一使用 64 MB 上限（原先部分调用为 Node 默认 1 MB，CLI 转发 orchestrate 输出即是其一）。溢出时 `orchestrate` 输出独立的 `kind: "error"`，`subprocess: { argv, max_buffer }` 指出溢出的子进程（argv[0..1]，`node tsx <script>` 带脚本），不再与 sensor 门禁失败拼成一条；子进程内的溢出逐层上抛。`AIDLC_SUBPROCESS_MAX_BUFFER`（字节）可覆盖上限，用于诊断。

### Unchanged

- 没有 unit 上下文（build-and-test）时证据结构与 4.10.1 一致，按模块全集对账：每条 REQ 至少被本模块某处代码引用，否则 `BROKEN@code_refs`。
- 不声明 `req_refs`、I13 没有 `ucd_units` 时 unit 上下文的证据结构与 4.10.1 一致（无 `unit_scope`）。

## 4.10.1

修复类版本：`orchestrate baseline --adopt` 的两条守卫不再把 `ucd_exemption`（空 UC-D 子集）单元算作模块已进入 tdd（MARS-93）。

### Fixed

- **「接管 commit 不晚于模块第一个 tdd 开始时间」**：只统计拥有 UC-D 子集的 unit 的 tdd 实例。I13 有 `ucd_units`、unit 不拥有其中任何 UC-D 且 unit-manifest 声明了 `ucd_exemption` 的 unit，其 tdd history 与认领不计入。
- **「模块已有 RED / BASELINE / GREEN 证据」**：上述豁免单元目录下 `status: not_required` 且带 `ucd_exemption` 的记录不计入，`--adopt` 不要求删除它们；其余记录（含无法解析的条目）照旧计入。这些记录不绑定基线，接管后门禁复验照常通过。
- `BASELINE_ADOPTED` 审计新增 `Ignored Exemption Instances`（`--dry-run` 的 `checks.ignored_exemption_instances`），列出被忽略的豁免 tdd 实例与证据。

### Unchanged

- 没有豁免单元的模块行为、审计字段与 4.10.0 一致；I13 没有 `ucd_units` 或 I13 / unit-manifest 读不出时不做任何豁免（fail closed）。

## 4.10.0

新增模块级接管基线（MARS-92）：接管前已存在的实现可以登记为 characterization 存量行为，不再需要人为造空壳补 RED。

### Added

- **`orchestrate baseline --adopt <commit> [--repo <dir>=<sha>]… --module <id> --user-input Approve --approval-ref "<批准记录>" --reason "<原因>" [--dry-run]`**：写入模块子工作流的 `Adoption Baseline` / `Adoption Baseline Repos` / `Adoption Approval Ref` / `Adopted At`，全局 Baseline 链不变。豁免「committer date 不晚于 T0」与「不包含工作流状态文件」；保留 commit 存在、是 HEAD 祖先、非浅克隆、不晚于该模块第一个 tdd 开始时间；模块已有 RED / BASELINE / GREEN 证据时拒绝；嵌套仓库逐仓校验。审计事件 `BASELINE_ADOPTED`。
- **I13 / BASELINE 按模块解析基线**：登记了接管基线的模块用接管基线解析 characterization code ref 与 BASELINE blob，证据记录 `baseline_kind: "adoption"`（缺省即 `"workflow"`），门禁复验时要求与模块当前适用的基线一致。
- **`--advance --module <id>`**：在模块的接管基线链上推进（`Adoption Baseline History` / `Adoption Baseline Repos History`），规则与 4.7.0 一致；审计事件 `BASELINE_ADOPTION_ADVANCED`。
- **`orchestrate baseline --module <id>`** 显示模块适用的基线；`orchestrate baseline` 在存在接管模块时列出 `adoption_baselines`。

### Unchanged

- 没有登记接管基线的模块行为与 4.9.x 一致，证据结构不变（不写 `baseline_kind`）。不带 `--module` 的全局 `--advance` 跳过已接管模块。
- `--set` / `--replace` 仍拒绝 `--module`。

### Upgrade notes

- 无需迁移。接管基线仅支持 split 布局；接管后先对该模块的 `test-case-derivation` 执行 `evidence run --refresh`。

## 4.9.1

修复类版本：门禁按阶段生效，不再在下游产物所属阶段到达前提前硬拦（MARS-90）；收紧跨 module 契约 Owner 交付判定（MARS-91）。

### Fixed

- **traceability-matrix 澄清层阶段错位**（MARS-90）：`UNCOVERED_CL@downstream` 原先无阶段守卫，需求分析内完成澄清后即因 `user-stories.md` 尚不存在而阻断 `requirements-analysis`。现在从 `user-stories` 起才计入 `broken_rows`；此前缺口记入 `advisory_cl_pending`，`cl_gate` 为 `not_applicable(用户故事阶段未到达)`，`clarification_cl_total` / `uncovered_cl` 照常输出。`cl_gate` / `advisory_cl_pending` 只在存在 CL 时输出，`advisory_contracts_pending` 只在存在跨 module 契约消费时输出，其余项目的证据结构与 4.9.0 一致。
- **traceability-matrix 契约 Owner 未交付的阶段错位**（MARS-90）：消费方从自身 `application-design` 起才硬拦"Owner 的 application-design 未完成"，此前记入 `advisory_contracts_pending`。"契约未在 product-contracts.md 登记"仍从一开始硬拦。
- **cross-validation 依赖 UI 生成阶段**（MARS-90）：`requires` 增加 `ui-mock-generation`、`ui-figma-generation`，避免按 DAG 先跑交叉验证时因 UI 页面产物缺失被提前阻断；UI 阶段跳过时视为已满足，无 UI 流程不受影响。
- **契约 Owner 交付判定偏宽**（MARS-91）：多 module 下只认 `application-design@module:<owner>`；裸 `application-design` 仅在单 module（无 manifest，或 manifest 仅含 Owner）时兼容回退。契约 ID 中去掉连字符的 module 段按 manifest 还原为真实 `module_id`。

### Unchanged

- `story-traceability` 的澄清遵循语义保持"每个 CL 至少被一个故事引用"，不要求每个故事关联澄清；无 `clarifications.md` 或声明"无澄清项"时不校验。
- `UNCOVERED_FR@requirements` 仍从 `requirements-analysis` 起硬拦。

### Upgrade notes

- 无需迁移。已完成阶段的证据保持有效；之前被 `UNCOVERED_CL@downstream` 阻断的 `requirements-analysis` 重新 `report` 即可。

## 4.9.0

新增嵌套独立 git 仓库作为源码根：characterization、BASELINE、`source_revision` 与代码追溯按仓库解析；已有工作流声明嵌套仓库后，用一条受限迁移命令即可继续推进，不需要重新开始工作流，已完成实例不需要 `--refresh`。

### Added

- **声明方式**：`.aidlc/source-roots.json` 的 `source_roots` 条目除字符串外，还接受 `{ "path": "<dir>", "repo": "nested" }`（只允许这两个键，`repo` 只能是 `"nested"`）。嵌套仓库是项目级拓扑：split 布局里 module-manifest `paths` 优先决定源码根时，落在 `<dir>/` 下的路径仍按 source-roots 的声明归属该仓库（manifest 管模块归属，source-roots 管仓库拓扑）。module-manifest `paths` 出现对象条目时明确报错。不做自动识别。
- **fail-closed 校验**（`core/tools/aidlc-nested-repos.ts` `nestedSourceRepos`）：路径每一段都不能是符号链接 / junction，realpath 在项目根内；`<dir>/.git` 存在；`git -C <dir> rev-parse --show-toplevel` 的 realpath 等于 `<dir>`；嵌套仓库不能互相包含；工作流仓库 `git ls-files -- <dir>` 为空。
- **状态字段**：`baseline_commit` 处处仍是工作流仓库的 40/64 位 commit 或 `unavailable`。嵌套仓库放在独立字段：`- Baseline Repos: app=<sha>, web=<sha>`（`baseline_repos`，键按字典序；子工作流禁止携带；工作流 commit 为 `unavailable` 时禁止）；推进过的工作流另有 `- Baseline Repos History: app=@<起始代>:<sha>+<sha>…`（每个仓库从起始代到当前代每代一个 commit，无空洞，最后一代等于 `Baseline Repos`，只与 `Baseline History` 一起出现）。`Baseline History` 每项仍只是工作流 commit；嵌套仓库前进而工作流 commit 不变时，同一 commit 可在相邻两代出现，代以“工作流 commit + 各仓库 commit”区分。
- **证据字段**（只在声明了嵌套仓库且已登记时出现）：I13 增加 `baseline_repos`（各仓库起始代的 commit），`characterization[].code_refs[]` 增加 `repo`（`"."` 或嵌套路径）；BASELINE 增加 `baseline_repos`（证据所在代），`code_ref_digests[]` 增加 `repo`；`source_revision` 增加 `repos: { "<dir>": { commit, dirty, worktree_digest } }`（嵌套仓库自己的 `ls-files -co --exclude-standard`），split 布局的 `scope_digest` 覆盖 scope 内的嵌套仓库文件。
- **CLI**：`orchestrate baseline --set <commit> [--repo <dir>=<sha>]…`：未写 `--repo` 的嵌套仓库取它当前的 HEAD，此时任一嵌套仓库 dirty（含未跟踪文件）或没有提交即拒绝；显式 `--repo` 不查 dirty，但审计 `Repo Dirty` 记录。`--advance <commit> --repo <dir>=<sha>… --expect <commit> --expect-repo <dir>=<sha>…`：每个已登记仓库都必须显式写出（无默认值），目标是严格后代或等于当前代，至少一个仓库前进；GREEN 锚点要求同一份已完成 code-generation 的 GREEN 证据同时记录工作流 commit 和每个 `repos.<dir>.commit`。`next --scope` 创建工作流时自动记录各嵌套仓库 HEAD，dirty 或无提交时整个创建被拒绝，不写状态与审计。
- **受限迁移**：`orchestrate baseline --set <当前 commit> --replace --expect <当前 commit> [--expect-repo …] --repo <dir>=<sha>… --user-input Approve --reason "…"`。只补登尚未登记的嵌套仓库：工作流 commit 必须等于当前值；登记后的键集合必须等于声明集合（已有键不能修改或删除）；已推进的工作流也可以，新仓库从当前代开始记录；父工作流和全部子工作流的证据中不得已有引用落在新仓库路径下（无法解析的证据视为已引用）；各仓库 commit 通过逐仓检查（存在、是 commit、是该仓库 HEAD 的祖先、非浅克隆、committer date 不晚于 T0、证据锚点）。只写入 `Baseline Repos` / `Baseline Repos History`，`Baseline Commit`、`Baseline Source`、`Baseline History` 不变，审计 `BASELINE_REPOS_REGISTERED`。
- **待迁移状态**：声明了嵌套仓库、但基线没有登记它时，只拒绝产出 / 复验指向该仓库的 I13 characterization 或 BASELINE，以及 `--advance`，报错直接给出迁移命令；新的 GREEN / RED 照常产出并记录 `source_revision.repos`。不带参数的 `orchestrate baseline` 与 `runtime doctor` 显示待迁移仓库和命令。已登记但 source-roots 不再声明的键在门禁、`--set`、`--advance` 与迁移中报错；加载状态只校验格式。

### Changed

- **旧证据按自身结构复验**：证据没有 `source_revision.repos` 时按 4.8.1 算法复验（不含嵌套仓库文件）；BASELINE / I13 没有 `baseline_repos` / `repo` 时按 4.8.1 规则复验。适用于门禁、code-generation 完成时对 RED/BASELINE 的复验、`next` 上游复验、re-attest、`--advance` 锚点复验和 test-quality。声明嵌套仓库后已完成实例的证据字节不变。
- **按仓库解析**：嵌套仓库下的 code ref 以子仓库为 cwd、用子仓库内相对路径执行 `cat-file` / `ls-tree` / `show` / `hash-object`。I13 中工作流仓库的 code ref 取第 0 代，嵌套仓库的取该仓库的起始代；BASELINE 复验按“证据所在代 × 所在仓库”重新解析 blob，证据所在代早于仓库起始代却引用该仓库时拒绝。
- 字符串源码根照旧：`baselineCodeRef` 报 `does not exist in the workflow baseline` 时，若路径上某一级目录带 `.git`，报错末尾追加提示 `<dir>/ is an independent git repository; declare it in .aidlc/source-roots.json as { "path": "<dir>", "repo": "nested" }`，行为不变。
- **attest / worktree / structural-invariants**（共享判定 `nestedInvolvement`，`core/tools/aidlc-nested-repos.ts`；命中 `code_ref` / `changed_path` / `evidence_repos` 之一即为“涉及”，只声明了嵌套源码根只给 `nested_source_roots` 提示）：
  - `worktree prepare`：不涉及时照常创建工作流仓库的 worktree，元数据记录 `Nested Repos Skipped`；涉及时拒绝，不创建 worktree 与分支。在这种 worktree 中，code-generation 的 produces / consumes 对被跳过的嵌套源码根到主 checkout 中判定。
  - `worktree merge-plan`：按最新 I13 的 code ref 与 diff 路径判定，涉及时拒绝（含 prepare 后 I13 refresh 才变成涉及的情况）；不涉及时结构与 4.8.1 一致，另有 `nested_repos_skipped`。
  - `attest resolve`：显式路径、审查覆盖路径在嵌套仓库下，或证据带 `source_revision.repos` 时返回 `unverifiable` 并给出 `nested_repos_involved`，不会把看不到的仓库当作“已覆盖”或“未变更”；其他情况与 4.8.1 一致。
  - structural-invariants 的 `baseline_ref`：候选文件位于嵌套仓库下时明确报错。

### Upgrade notes

- 没有嵌套仓库声明的项目无需任何操作，状态、证据和 CLI 输出与 4.8.1 一致。
- 已有工作流切换到嵌套源码根：把 source-roots 条目改为 `{ "path": "app", "repo": "nested" }`，再执行一次受限迁移命令（`orchestrate baseline` 会打印）。基线已被使用或已推进也可以；需要更正已被使用的工作流 commit、或删除已登记的嵌套仓库时只能重新开始工作流。
- I13 补充指向嵌套仓库的 characterization：新 UC-D 用 `unit_refs` 只分配给还没开始 tdd 的单元（模块原来没用 `unit_refs` 时需一次给全部 UC-D 补上，已完成单元的 UC-D 指向原单元）。I13 原本产出失败时迁移后对活动中的 `test-case-derivation` 执行普通 `evidence run`；I13 已完成时执行 `evidence run --refresh`。已完成单元的 RED / BASELINE / GREEN 不需要任何操作。
- 推进顺序：先把工作流仓库和所有嵌套仓库的改动都提交，再产出 GREEN，然后 `--advance … --repo <dir>=<该 GREEN 记录的 commit>`。
- 跨仓库的完整 attest / worktree 支持不在 4.9.0 范围内，另行跟进。
## 4.8.1

修复类版本：模块 / 单元上下文中，`contract-baseline`、`nfr-coverage`、`infrastructure-completeness` 不再扫描全项目；同时修正 `noUnresolved()` 对否定描述的误判和 `nfrCoverage()` 的块截断。

### Fixed

- **模块 / 单元上下文中三个检查器扫描全项目**：`contextAllows()` 对 `docs/aidlc/modules/` 之外的路径一律放行，`contractBaseline()`、`nfrCoverage()`、`infrastructure()` 又直接用 `projectFiles()` 收集文件，项目根文档、ideation、逆向工程产物和其他工作线文档里真实存在的未决标记会让当前单元永远无法通过，`contract-baseline` 的 owner / consumers 也可能取到别的模块的契约。三者改为调用共享函数 `moduleScopedFiles(pattern)`：有 `ACTIVE_MODULE` 时只收集本模块 `inception/`、本单元 `construction/<unit>/`（无单元时本模块整个 `construction/`）、module-manifest 中本模块的 `paths`，以及新增的 `contract_paths`；没有 `ACTIVE_MODULE` 时仍是 `projectFiles()`，行为与 4.8.0 一致。范围内没有文件时照旧报 `no contract schema file found` / `NFR artifacts are missing` / `infrastructure design artifacts are missing`。`contract-baseline` 的 owner、consumers、版本信息和 `schema_hash` 只来自范围内的来源。`contextAllows()` 本身和其他检查器不变。
- **项目级共享契约表**：`product-contracts.md` 通过 `contract_paths` 纳入时，模块上下文中按本模块的角色取行（列识别与 `moduleForValue` 匹配规则从 `aidlc-orchestrate.ts` 抽到 `core/tools/aidlc-contract-table.ts`，orchestrate 的 shared contract projection 与依赖图改为复用）：本模块是**提供方**的契约，校验该契约在各表中的全部行（提供方要对所有消费方负责）；本模块**只是消费方**的契约，只校验消费者单元格包含本模块的行，提供方行仅作为引用行用于确定 owner 和计入 `schema_hash`，不检查未决标记，其他消费方的行不纳入。owner / consumers 从这些行提取（消费的契约只报告本模块自身为 consumer）；其他模块行中的未决标记不再使当前模块失败。表中没有本模块的行时不作为本模块的契约来源，也不报错。
- **`noUnresolved()` 误伤否定描述**：`阻断` 前为 `不`、`非`、`无` 时（“不阻断”“非阻断”“无阻断”）不再判定为未决；单独的 `阻断`、`存在阻断`、`阻断项`，以及 `TODO`、`FIXME`、`TBD`、`HACK`、`NotImplemented`、`待确认`、`待定`、`未解决`、`未定义` 的规则不变。对该函数的全部调用点生效；`validatePrdPendingQuestions` 的规则不变。
- **`nfrCoverage()` 切块**：块结束位置少加了编号长度（`start + next` → `start + id.length + next`），两个 NFR 相邻时第一个块会丢掉末尾的验收信息；编号起点改为完整编号的出现处，`NFR-1` 不再取到 `NFR-10` 的块（此前 `NFR-1` 没有验收规则时也会借用 `NFR-10` 的规则而通过）。验收关键词和 `acceptance_criterion` 的行查找都增加 `p99`（不区分大小写）。
- **契约表单元格的模块匹配（`moduleForValue`）**：原实现在精确匹配失败后用 `value.includes(module_id)` 做子串匹配，并取 manifest 中第一个命中的模块。模块 id 之间有前缀关系时（如 `m1` / `m10`、`order` / `order-ext`），`m10` 的单元格会被解析为 `m1`：在 4.8.1 的行过滤中，`m1` 会把 `m10` 的行当作自己的而误报失败，`m10` 则找不到自己的行，契约表被忽略、未决标记无人检查。现在先按 `module_id` / `service_id` / `name` 精确匹配；否则只接受以整词出现的 `module_id`（两侧是单元格边界或非 ASCII 字母数字的字符，如 `m10/unit`、`order-api`、`订单服务 m10`），多个命中时取最长的 `module_id`，再按 manifest 顺序。`m100`、`xm10y`、`orders` 不再匹配任何模块。`excluded`（依赖图中解析消费方时排除提供方）语义不变。这一规则同时用于 contract-baseline 的行过滤、集成屏障的 shared contract projection 和模块依赖图。

### Added

- module-manifest 模块描述新增可选字段 `contract_paths: string[]`：本模块作为提供方或消费方需要在 `contract-baseline` 中校验的契约文件或目录。规范化的项目相对路径，不得指向 `aidlc/`、`.aidlc/`、`docs/aidlc` 本身或 `docs/aidlc/modules/`；checker 读取时路径不存在、为符号链接 / junction（含目录内）或解析后越出项目根都直接报错，不静默跳过。`contract-baseline` 把声明的文件全部视为契约；`nfr-coverage` / `infrastructure-completeness` 对其仍按文件名规则过滤。

### Upgrade notes

- 模块上下文中不再扫描项目根。原先靠项目根文件（如 `docs/` 下的 `*-contract*.md`、`nfr-*.md`、`deployment-*.md`）通过的模块，需要把这些产物放进本模块 / 本单元目录或模块 `paths`；否则会报 `no contract schema file found` 等缺失错误。
- 需要校验项目级共享契约（如 `docs/aidlc/ideation/product-contracts.md`）时，在 module-manifest 中为模块声明 `contract_paths`；未声明时项目级契约文件不再参与本模块的 `contract-baseline`。
- 模块上下文中按新范围重新计算的 `contract-baseline` `schema_hash` 可能与已有证据不同；需要让已有证据与新范围一致时，对相应实例执行 `evidence run --refresh` 后 re-attest。
- 没有模块上下文的单一工作流不受范围收敛影响；`noUnresolved()` 和 `nfrCoverage()` 的修正对所有工作流生效。

## 4.8.0

unit 轴的 tdd / code-generation 按单元收敛 UC-D 覆盖：split 布局下一个模块拆成多个 unit 时，UC-D 用 frontmatter `unit_refs` 声明所属单元，各单元的 RED / BASELINE / GREEN 只覆盖自己的 UC-D，模块完整性在 build-and-test 和集成屏障对账。此前第一个 unit 的 GREEN 必须让整个模块的 UC-D 全部通过，后续 unit 的 tdd 失去意义，不含业务代码的契约类 unit 无法完成。

### Added

- **UC-D frontmatter `unit_refs: [<unit-id>, ...]`**（可选）：与 `tdd_mode` 相同，只能写在 frontmatter，写在正文里拒绝。一个 UC-D 可以属于多个 unit，列出的每个 unit 的 GREEN 都必须覆盖它。I13 fail-closed 校验：列表非空、元素不重复；每个 unit-id 必须是该模块 `unit-manifest.json` 中已有的 unit；同一模块内只要有一个 UC-D 声明，就要求全部 UC-D 都声明，否则拒绝并列出缺失的 UC-D。
- **I13 证据字段 `ucd_units: { "<UC-D>": ["<unit-id>", ...] }`**：只在有声明时输出。I13 门禁校验每个 UC-D 恰好一项、非空、不重复、unit 在清单中。
- **共享函数 `unitUcdIds(i13, unitId) → { new, characterization, all, scoped }`**（`aidlc-execution-context.ts`）：有 `ucd_units` 且有 unit 上下文时返回 `unit_refs` 包含该 unit 的子集，否则返回模块全集。evidence producer、orchestrate 门禁和 semantic checker 都调用它；`i13UcdIdsByMode` 一并移入该文件（`aidlc-evidence.ts` 仍按原名导出）。
- **空子集豁免 `ucd_exemption`**：不被任何 `unit_refs` 指向的 unit（如契约类 unit）在 `unit-manifest.json` 对应 unit 下声明 `{ reason_code, reason, approval_ref, alternative_validation, validation_command }`（`reason_code` 取值同 I13 `non-applicable.json`，`validation_command` 为 argv 数组，不经 shell）。受控 producer 先执行该命令，退出 0 才把 RED、BASELINE、GREEN 写为 `not_required`（`ucd_ids: []`，并记录 `ucd_exemption` 与 `exemption_validation_execution`）；没有豁免或命令非零退出时拒绝、不写证据。门禁复核豁免字段与清单一致、执行摘要等于 `validation_command` 的 argv 摘要、退出码为 0。GREEN 的 `allowedStatuses` 在有 `ucd_units` 时增加 `not_required`，且只允许出现在子集为空的情况。
- **模块收口对账**：project 轴 build-and-test 的 `test-quality`（无 unit 上下文）对每个有 `ucd_units` 的模块检查：每个 UC-D 都出现在其 `unit_refs` 中每个 unit 的 passed GREEN `uc_mapping` 里（从而所有 unit 的 GREEN 并集覆盖模块全部 UC-D）；缺一项即失败，报错点名 UC-D 与 unit，通过时证据输出 `ucd_coverage`。split 布局的集成屏障（`registryProjection` 的 `blocking`）对已完成 construction 的模块做同样的检查，失败时阻断原因为 `ucd-coverage:<module>`，提示中列出缺口。

### Changed

- 以下位置在 unit 上下文中改用本单元子集（I13 没有 `ucd_units` 时全部保持 4.7.1 行为）：
  - RED / BASELINE / GREEN 门禁的 `uc_mapping` 覆盖检查（报错文本带 `of unit <id>`），以及 RED / BASELINE `not_required` 的判定；
  - producer：RED / BASELINE 是否 `not_required`，观察型证据额外写入本单元子集 `ucd_ids`；
  - BASELINE `code_ref_digests`：producer 只比对、只记录子集中 characterization UC-D 的 code ref，门禁复验的“`code_ref_digests` 必须等于 code ref 集合”同样换成子集；4.7.0 的按代校验规则不变；
  - `test-quality` 门禁与 checker（RED / BASELINE 要求、用例清单、UC-D 映射）；子集为空的 unit 返回 `not_applicable`，门禁只对这种 unit 或 I13 `not_applicable` 接受 `not_applicable`；
  - `traceability-matrix` 的 tests 层：只检查本单元 UC-D 用例文件引用的 REQ，UC-D 派生诊断只看子集，证据输出 `unit_scope`；code_refs 层不变；
  - `functional-design-completeness`：有 unit 上下文且 I13 有 `ucd_units` 时，只要求单元 FD 出现子集中的 UC-D 编号。

### Upgrade notes

- 不声明 `unit_refs` 的工作流行为与 4.7.1 完全相同：每个 unit 仍覆盖模块全集，单单元和非 split 工作流不受影响，`--advance` / `--replace` 不变。
- 已有工作流要启用：给模块内**全部** UC-D 补上 `unit_refs`，给不拥有 UC-D 的 unit 补 `ucd_exemption`，然后 `evidence run --stage test-case-derivation --module <id> --refresh` 刷新 I13 并 re-attest。影响：已完成的 tdd / code-generation 实例是按模块全集产出的证据，刷新 I13 后在 `next` 复验或 re-attest 时会按子集判定——RED / BASELINE / GREEN 的 `uc_mapping` 多出其他单元的 UC-D 会报 `unexpected`，BASELINE 的 `code_ref_digests` 多出其他单元的 code ref 也会被拒；对这些已完成实例执行 `evidence run --stage <tdd|code-generation> --module <id> --unit <id> --refresh`（命令按子集输出观察）后 re-attest。RED 无法在已实现的代码上重新观察失败，因此建议在第一个 unit 进入 tdd 之前启用；中途启用时，已完成单元的 RED 需按团队流程处理（例如在该单元实现之前的提交上重新产出）。

## 4.7.1

split 布局下 `orchestrate baseline --advance` 可用了：产品级阶段全部完成后全局工作流会被置为 `done`，4.7.0 在这种情况下拒绝推进，而这正是 `--advance` 要解决的场景（split 布局 + 多单元 characterization）。

### Fixed

- **split 布局下全局工作流为 `done` 时 `--advance` 被拒绝**：4.7.0 的第 1 条前置检查要求 `aidlc/active/aidlc-state.md` 的全局工作流处于 `running` / `parked`，`--advance` 又只能在全局工作流上执行。split 时，如果当前阶段已经属于某个模块，全局工作流自有的实例全部 resolved，会被合法地置为 `done`（`summarizeOwned`），实际在跑的是模块子工作流。消费方因此报 `Workflow … is done; baseline --advance requires a running or parked workflow.`，无法推进。现在全局工作流为 `done` 时，同时满足以下两条就允许推进：它是 split 布局的全局工作流（`registry.md` 存在，Global Workflow ID 与之一致）；至少有一个模块或集成子工作流处于 `running` / `parked`。
  - 推进写入的仍然是全局工作流（`Baseline History`、`Baseline Source: advanced`、`history` 的 baseline/advanced 记录、`BASELINE_COMMIT_ADVANCED` 审计），全局工作流的 `Status` 保持 `done`；子工作流仍通过 `workflowBaseline()` 继承这条链。`saveWorkflowState` 的 `{ baselineWrite: true }` 写路径本来就不检查 `Status`，`done` 的全局工作流可以正常写入。
  - 第 2–5 条检查语义不变：目标的祖先关系、GREEN 锚点、BASELINE 与 GREEN 之间没有停着的单元、code ref 可解析。
  - 以下情况仍然拒绝：非 split 的单一工作流为 `done`（错误文本与 4.7.0 相同）；split 布局下所有模块和集成子工作流都为 `done`（报 `no module or integration sub-workflow is running or parked`）；registry 无法加载或 Global Workflow ID 不一致。
- **`--set` / `--replace` 同样修复**：它们对 `done` 工作流的拒绝属于同一缺陷，并非有意设计。split 布局下的 characterization UC-D 继承全局工作流的基线，全局工作流一旦 `done`，存量 split 工作流就无法登记基线（README 要求先 `--set` 再派生 characterization UC-D），也无法更正尚未使用的基线。现在采用与 `--advance` 相同的判定条件。非 split 的单一工作流为 `done` 时仍然拒绝，错误文本不变（`its baseline can no longer be registered or replaced.`）；U1–U4 使用检查和"推进过的链不能替换"的规则也不变。

### Tests

- `tests/test_v4_7_0_baseline_advance.ts` 新增一个 e2e 变体：split 时当前阶段已属于模块，断言 split 后全局工作流为 `done`、模块为 `running`。在这个前提下，`--set --replace --dry-run` 可以更正尚未使用的基线；u1 改动共享 code ref、提交并 GREEN 之后 `--advance` 成功，全局工作流仍为 `done`；u2 tdd 的 BASELINE 产出受控证据（绑定第 1 代）；u1 原有 BASELINE 证据逐字节不变，并继续通过门禁。全部子工作流 `done` 后，`--advance` 被拒绝。4.7.0 原有 e2e 中，全局工作流在 split 后仍是 `running`，因此没有覆盖到这个问题。去掉修复后，新变体会失败。
- 新增负向用例：非 split 的单一工作流为 `done` 时，`--advance` 和 `--set --replace` 仍然被拒绝，且不写入状态。

## 4.7.0

多单元 characterization 基线分代：工作流基线从单个值变为只能追加的 commit 链，`orchestrate baseline --advance` 把上一个单元的完成点追加为新一代，每份 BASELINE 证据按它产出时的那一代校验。

### Added

- **`orchestrate baseline --advance <commit> --expect <当前基线> --user-input Approve --reason "<理由>" [--dry-run]`**：把基线推进到一个已完成单元的完成点。参数规则沿用 `--set` / `--replace`：`<commit>` 与 `--expect` 必须是完整的 40/64 位小写十六进制，`--user-input` 只能是 `Approve`，`--reason` 必填；`--expect` 必填（与 `--replace` 相同的乐观校验，写入前重新读取状态并比较 revision 与当前基线）。`--advance` 与 `--set`、`--replace` 互斥，未知参数、多余位置参数和 `--module` 报错。推进前检查（任一不满足即拒绝，并给出具体原因）：
  1. 存在 running / parked 的全局或单一工作流；是 git 仓库；基线已登记且不是 `unavailable`（`unavailable` 仍走 `--replace --expect unavailable`），当前基线仍可从 HEAD 到达。
  2. 目标是存在的 commit 对象，是 HEAD 或 HEAD 的祖先，并且是当前代的严格后代（不能等于当前代）；浅克隆无法判断时拒绝。
  3. 锚点：目标等于父工作流或任一子工作流中某个已完成 `code-generation` 实例的受控 GREEN 证据的 `source_revision.commit`，且该证据仍通过 GREEN 门禁（只容忍工作区漂移）。
  4. 没有单元停在 BASELINE 与 GREEN 之间：扫描父工作流和全部子工作流，不能有活动中（Active Instances 或 Current Instance）的 `code-generation`，也不能有已产出 BASELINE 证据（非 `not_required`）而同一单元 `code-generation` 尚未完成的 `tdd`。
  5. 目标 commit 中所有 I13 characterization code ref 都能解析为普通文件（不是符号链接）。
- **基线链字段**：全局/单一工作流状态新增可选的 `- Baseline History: <c0>, <c1>, …`（`baseline_history?: string[]`）。加载与保存时 fail-closed 校验：链存在时至少 2 项、每项为 40/64 位小写十六进制且不重复、最后一项等于 `Baseline Commit`，并且 `Baseline Source` 必须是 `advanced`；`Baseline Source` 为 `advanced` 时链必须存在；模块与集成子工作流不得携带该字段，通过 `workflowBaseline()` 继承父工作流的整条链（新增 `epochs` 字段）。普通保存必须原样保留链，只有 `{ baselineWrite: true }` 的 baseline 写路径可以追加。各代之间的 git 祖先关系在使用时校验。
- **`baseline_source=advanced`**：`BaselineSource` 增加取值 `advanced`。
- **审计 `BASELINE_COMMIT_ADVANCED`**：记录 Workflow ID、From、From Source、To、Epoch、Chain、Anchor（GREEN 证据路径、commit 与实例）、Expected、HEAD、Reason、User Input；审计写入失败时返回 error 并提示"状态已写入、审计缺失，请人工补记"。`history` 追加 `{ stage: "baseline", result: "advanced", user_input: "Approve" }`。
- 不带参数的 `orchestrate baseline` 增加 `baseline_epoch` 与 `baseline_history` 字段；推进过的工作流在 message 中显示当前代与完整链，未推进的工作流 message 与 4.6.1 相同。

### Changed

- **BASELINE 前置校验按当前代**：producer 比对的期望 blob 改为从**当前代** commit 中解析（`baselineCodeRef(projectRoot, 当前代, ref)`），不再使用 I13 存的 `baseline_blob`；证据记录 `baseline_commit = 当前代`、`code_ref_digests[].baseline_blob = 当前代 blob`，`worktree_blob` 必须与之相等。producer 同时要求 I13 的 `baseline_commit` 等于链的第 0 代。从未推进时当前代即第 0 代，行为不变。
- **BASELINE 复验按证据所在的代**（tdd 门禁、`code-generation` 完成与 re-attest、`next` 对上游的复验）：`evidence.baseline_commit` 必须是本工作流基线链中的一项，且仍可从 HEAD 到达；`code_ref_digests` 的路径集合仍须等于 I13 的 code ref 集合；`baseline_blob` 必须等于证据所在那一代 commit 中解析出的 blob，`worktree_blob === baseline_blob`（产出时的记录，复验不读当前工作区）；第 0 代的证据还须与 I13 的 `baseline_blob` 一致。`i13.baseline_commit` 必须是链的第一项。
- **`code-generation` 完成时的 BASELINE 复验要求当前代**：同一单元的 tdd BASELINE 证据必须属于当前代，即一个单元的 BASELINE 与 GREEN 必须在同一代内完成。re-attest 已完成的 `code-generation` 不要求当前代。
- I13（`characterizationEvidence`）与 I13 门禁按第 0 代解析 code ref；推进后不需要也不会因推进而 refresh I13。
- GREEN 门禁接受调用方的漂移容忍选项（仅供 `--advance` 的锚点检查使用；`code-generation` 完成与 `next` 复验的调用方式不变）。
- `orchestrate baseline --set --replace` 对推进过的工作流（`Baseline Source: advanced` 或存在链）一律拒绝：推进过的基线链只能追加，不能替换。

### Fixed

- **多单元 characterization 场景中后续单元的 tdd BASELINE 永远无法满足**：split 布局下一个模块的多个单元共享 characterization code ref 时，先完成的单元在 `code-generation` 中合法修改这些文件（例如为 traceability 添加 `@ReqId` 注释）后，后续单元的 BASELINE 前置校验固定报 `BASELINE refuses to run: code ref … changed since the workflow baseline`；基线又因已在使用中（U1–U4）无法 `--replace`，回滚改动会让上一个单元的 traceability 失败。现在用 `--advance` 推进到上一个单元的完成点即可继续。

### Upgrade notes

- 存量工作流不需要迁移：没有 `Baseline History` 字段的状态等价于只有一代，读取和保存后仍然没有该字段；单单元工作流与从不推进的工作流行为不变。
- 被这个问题卡住的多单元工作流：在上一个单元的 `code-generation` 完成并提交之后（GREEN 证据的 `source_revision.commit` 必须是该提交；GREEN 若在提交前产出，提交后对该实例执行 `evidence run --refresh` 并 re-attest），执行 `orchestrate baseline --advance <该单元 GREEN 的 commit> --expect <当前基线> --user-input Approve --reason "…"`，然后对**活动中的**实例执行普通 `evidence run`，继续当前单元的 tdd。**已完成实例不需要 `--refresh`**，它们的原始 BASELINE 证据保持有效。
- `--advance` 与 `--replace` 的区别：`--replace` 更正一个**尚未使用**的基线（U1–U4 任一命中即拒绝），旧值被覆盖；`--advance` 在基线**已在使用中**时追加新的一代，旧的代保留在链中，按旧代产出的证据继续有效。推进过的工作流不能再 `--replace`。

## 4.6.1

修复目录型产物在 produces 与 consumes 两侧判定标准不一致（D8）：源码根中只要有一个 0 字节的 `__init__.py`，消费源码根的阶段就固定失败。

### Fixed

- **D8 `checkConsumes` 对目录型源码根逐文件要求 ≥16 字节**：同一个目录型产物，`checkProduces` 只要求目录中至少有一个 ≥16 字节的文件，`checkConsumes` 却要求目录中每个文件都 ≥16 字节。因此 Python 项目源码根里合法的 0 字节包标记 `__init__.py` 会让 `code-review`、`build-and-test` 固定报 `app/: missing or smaller than 16 bytes`，对已完成的 `code-review` 做 re-attest 也失败。
  - 新规则：两侧统一调用共享函数 `artifactPresenceFailure`（`core/tools/aidlc-orchestrate.ts`）。**目录型**（pattern 以 `/` 结尾，或目标本身是目录；源码根展开为 `<root>/`）要求目录存在且至少有一个 ≥16 字节的文件，目录中的空文件、小文件不算失败。**单文件型**规则不变：文件存在且 ≥16 字节，project 级 aggregate 展开成多个文件时每个都须 ≥16 字节。报错文案与 label 不变。
  - 保持 fail-closed：源码根不存在、为空目录、其中文件全部小于 16 字节、是符号链接或 junction（含解析到项目外）时仍然失败；多个源码根逐个判定，任一不满足即失败；单文件 <16 字节仍然失败。目录型 pattern 经 aggregate 展开到多个 module/unit 时直接拒绝，避免一个模块的文件替另一个模块凑数（当前阶段图中没有这种组合）。
  - 受影响的 consumes：`src/`（`code-review`，unit 级；`build-and-test`，project 级）与 `docs/aidlc/modules/{module-id}/inception/application-design/test-cases/`（`tdd`、`code-generation`，unit 级），现在与 produces 侧采用同一目录型规则。`checkProduces` 的判定结果不变。
  - 内建 `traceability` sensor 不再把目录型 produce（如源码根）中小于 16 字节（`MIN_ARTIFACT_BYTES`）的文件当作缺少需求 ID 的产物；≥16 字节且没有 REQ 标记的源码文件仍然失败，单文件 produce 的检查不变。

### Upgrade notes

- 已完成的 `code-review`、`build-and-test` 实例不需要任何额外操作。
- 源码根里有空文件或很小文件（如 0 字节 `__init__.py`）的项目，升级后可以直接继续 `next` / `report` / re-attest。
- 源码根中小于 16 字节的源码文件不再参与 traceability 追溯。

## 4.6.0

TDD characterization 模式与工作流基线登记：UC-D 按 `tdd_mode` 区分，新行为走 RED→GREEN，存量行为走 BASELINE→GREEN，存量工作流通过 `orchestrate baseline` 显式登记基线。

### Fixed

- **`has_legacy_code` 只看 `src/`（S1.0）**：存量代码判定改为统计全部源码根（module-manifest `paths` → `.aidlc/source-roots.json` → 默认 `src`，与 4.5.4 D6 同一解析）下的文件数之和，阈值仍为"超过 10 个"。遍历跳过 `node_modules`、`.git`、`dist`、`build`、`target` 和隐藏项，嵌套源码根不重复计数；源码根不存在计 0 个文件。源码根配置无效（绝对路径、`..` 越界、符号链接/junction、manifest `paths` 非法）时该条件直接报错，不再静默当作"没有存量代码"。该值只在阶段条件读取 `has_legacy_code` 时才计算。
- **`diagram-format` 审计写入失败被当作成功（S1.5）**：`DIAGRAM_FORMAT_SET` 审计写入失败时命令返回 error，并提示"状态已写入、审计缺失，请人工补记"。
- **I13 `ready_ucd` 按出现次数计数（S2.0）**：`testCaseDerivation()` 原先统计 `status: ready` 在 `_index.md` 与用例文件中出现的次数，同一 UC-D 两处都写时 `ready_ucd` 大于 `ucd_total`，门禁报 `ready_ucd must equal ucd_total`。现在按 UC-D 去重，每个 UC-D 以自己的用例文件（含 `id: UC-D-xxx` 的 frontmatter 块；没有 frontmatter 块时按文件名认定）为准，`_index.md` 不参与计数。用例文件不是 ready、只在 `_index.md` 中出现、或同一 UC-D 在多个用例文件中声明时拒绝，报错列出具体 UC-D。

### Added

- **工作流基线状态字段（S1.1）**：`baseline_commit`（Markdown `- Baseline Commit:`）与 `baseline_source`（`- Baseline Source:`，`created` / `registered` / `replaced`）。两个字段须同时出现或同时缺失，commit 须为 40/64 位小写十六进制或 `unavailable`，否则 `loadWorkflowState` 拒绝；模块与集成子工作流状态里出现这两个字段同样拒绝。
  - 只有 `orchestrate next --scope` 新建全局/单一工作流时自动记录当前 HEAD（`source=created`，非 git 项目或尚无提交时为 `unavailable`），并写审计 `BASELINE_COMMIT_RECORDED`；`createInitialState()` 不写基线。
  - 4.6 之前的状态文件经过 `next`、`report`、`upgrade`、`park` 及任何普通保存后仍然没有基线字段；补登只能走 `orchestrate baseline --set`。
  - `saveWorkflowState` 的普通保存必须原样保留基线（修改、删除或在子工作流上写入都会被拒），只有 `orchestrate baseline` 的写入路径（`{ baselineWrite: true }`）可以登记或替换。
  - split 时全局工作流原样保留原单一工作流的基线，拆出的模块/集成子工作流不写，也不产生新的 `BASELINE_COMMIT_RECORDED`。子工作流通过共享函数 `workflowBaseline(projectRoot, ref)`（`core/tools/aidlc-baseline.ts`）读取父工作流的基线，父工作流没有时返回"未登记"。
- **`orchestrate baseline`（S1.2 / S1.3）**：不带参数时查看当前基线及来源；`--set <commit> --user-input Approve --reason "<理由>" [--dry-run]` 登记基线，`--set <new> --replace --expect <current> ...` 更正基线。
  - 参数：`--set` / `--expect` 必须是完整 40/64 位小写十六进制（缩写、`HEAD~3`、分支名、选项一律拒绝；`--expect` 另接受字面值 `unavailable`，见下），`--user-input` 必须恰好为 `Approve`，`--reason` 必填，`--dry-run` / `--replace` 为布尔开关，未知参数、多余位置参数和 `--module` 报错。
  - 前置条件：存在 running / parked 的全局或单一工作流；git 仓库且 git 可用。已设为同一值返回 `changed: false`；已设为不同值时 `--set` 拒绝并提示 `--replace`；没有基线时 `--replace` 拒绝并提示改用 `--set`。
  - 检查（`--set` 与替换的新 commit 相同）：对象存在且为 commit；是 HEAD 或其祖先（浅克隆无法判断时拒绝并提示 `git fetch --unshallow`）；是 `.aidlc/evidence/**` 中所有受控证据 `source_revision.commit` 的祖先或相等（证据无法解析时拒绝，没有证据时审计记 `Anchor Commits: none`）；`aidlc/active/aidlc-state.md` 被 git 跟踪时该 commit 的树里不能已有同一 Workflow ID 的状态文件；committer date 不晚于 `T0 = min(Created At, history[0])`（提交时间由提交者自报，只防误操作）。
  - 替换额外要求基线未被使用（扫描父工作流和全部子工作流）：U1 任一 `tdd` / `code-generation` / `code-review` / `build-and-test` 实例已完成或处于活动中；U2 已完成的 `test-case-derivation` 实例的 I13 证据含非空 `characterization`；U3 任何证据记录了 `baseline_commit`；U4 任何证据文件无法解析。任一成立即拒绝。
  - 基线为 `unavailable`（创建工作流时不在 git 仓库或仓库尚无提交）时，用 `--set <commit> --replace --expect unavailable ...` 更正（`--expect` 只接受严格小写的字面值 `unavailable`，`--set` 目标仍须为完整十六进制 commit，且同样须通过上述全部检查和 U1–U4）；F3 的报错直接给出该命令。目标 commit 的 committer date 须不晚于 T0，工作流若创建于仓库第一次提交之前则不存在合法基线，需要重新开始工作流。
  - 写入：全部检查通过后（`--dry-run` 到此为止）重新读取状态，revision 或 `--expect` 失效时拒绝；`history` 追加 `{ stage: "baseline", result: "registered" | "replaced", user_input: "Approve" }`；审计 `BASELINE_COMMIT_SET` / `BASELINE_COMMIT_REPLACED`（含 HEAD、自报的 committer/author date、Workflow Started At、Anchor Commits、Tracked State At Commit、Reason、User Input；替换另含 From / From Source / Expected / Usage Check / Replacement Count）。审计写入失败时返回 error 并提示"状态已写入、审计缺失，请人工补记"。
- **共享函数 `baselineCommitErrors(projectRoot, state)`（S1.4，`core/tools/aidlc-baseline.ts`）**：每次调用都重新检查基线已登记、不是 `unavailable`、commit 存在且仍是 HEAD 或其祖先（rebase 使基线成为孤立提交时报错），供后续门禁使用。
- 新增回归测试 `tests/test_v4_6_0_baseline.ts` 并加入 `npm test`。
- **UC-D `tdd_mode` 契约（S2.1）**：UC-D frontmatter 可声明 `tdd_mode: new | characterization`（默认 `new`）。`characterization` 必须写非空 `code_refs`、`reason`、`approval_ref`，`new` 不能写这三项；这四个字段只能出现在 frontmatter。`code_refs` 每项为 `<项目相对路径>[::<符号>]`，路径按 `normalizeSourceRoot` 规则处理（`\` / `/` 均可，拒绝绝对路径、盘符、UNC、`.`/`..`、控制面目录），且须落在源码根之内；工作区与基线中的符号链接均拒绝。UC-D 模板（`knowledge/protocols/test-case-derivation.md`）、`inception-test-case-derivation.md` 与 sensor 文档同步更新。
- **I13 扩展（S2.2）**：required 分支输出 `ucd_modes`（每个 UC-D 一项）；只有存在 characterization 时才输出 `characterization[]`（`ucd`、`code_refs[{ path, symbol?, baseline_blob }]`、`reason`、`approval_ref`）和 `baseline_commit`。
  - producer 校验（git 调用均为数组参数、`shell: false`）：git 仓库；基线取自 `workflowBaselineForModule()`（split 布局下模块子工作流读父工作流的基线）并通过 `baselineCommitErrors`；`git cat-file -e <base>:<path>` 成功且树条目是普通文件（非目录、非符号链接）；写了符号的，符号须作为完整标识符出现在 `git show <base>:<path>` 中；`bugfix` 至少 1 条 `new`。非 git 项目、基线为 `unavailable`、存量工作流未登记基线、基线因 rebase 成为孤立提交时拒绝 characterization。任一项失败 I13 整体失败。
  - 门禁复核：`ucd_modes` 与 `ucd_ids` 一一对应；characterization 条目与 characterization UC-D 一一对应且字段齐全；`baseline_commit` 须等于当前工作流基线并仍可从 HEAD 到达；每个 `code_refs` 重新解析到基线中的同一 blob；没有 characterization 时不得出现 `characterization` / `baseline_commit`。缺 `ucd_modes` 的旧证据视为全部 `new`（不得同时带 `characterization` / `baseline_commit`）。
  - 兼容性：未声明 `tdd_mode` 的项目 I13 结论不变，`ucd_modes` 全部为 `new`，证据不含 `baseline_commit`（S1.3 U3 依赖这一点）。
- 新增回归测试 `tests/test_v4_6_0_tdd_mode.ts` 并加入 `npm test`；`tests/test_python_refactor_e2e.ts` 的 `_index.md` 改回普通列表写法（同时写 `status: ready`）。
- **BASELINE 证据与命令角色 `role: baseline`（S3a）**：tdd 阶段新增 sensor `baseline-test-evidence`，产物 `.aidlc/evidence/tdd/{module-id}/{unit-id}/baseline-test-evidence.json`（graph `produces` 静态声明）。RED 覆盖 I13 `ucd_modes` 中的 `new` UC-D，BASELINE 覆盖 `characterization` UC-D。
  - 命令清单新增 `role: baseline`，沿用 G1：只认默认查找（`.aidlc/commands/tdd.json` → `.aidlc/evidence-commands.json`）、恰好一条；`observed_command.argv_digest` 绑定清单命令，`checker.argv_digest` 由其派生（`BASELINE-observation`）。沿用 M1：`--sensor baseline-test-evidence` 与 `--all-sensors` 带指向其他文件的 `--config` 时，在执行任何命令、写任何证据之前拒绝。
  - producer：执行命令之前用 `git hash-object`（数组参数、`shell: false`）计算 I13 `characterization[]` 中每个 code ref 当前工作区文件的 blob，与 `baseline_blob` 不同（或文件缺失）直接失败、不出证据；命令须退出 0，观察结果须 `status=passed`、`tests_failed=0`、`tests_total≥1`。证据记录 `baseline_commit`、`code_ref_digests[{ path, baseline_blob, worktree_blob }]` 与 `observed_command`。
  - `not_required`：I13 没有 characterization UC-D（含 I13 为 `not_applicable`）时 BASELINE 写 `status: "not_required"`、`ucd_ids: []`，不执行命令，清单也不必声明 `role: baseline`；I13 没有 `new` UC-D 时 RED 同样写 `not_required`。I13 为 `not_applicable` 时 RED/GREEN 原有分支不变。
  - tdd 门禁：RED 的 `uc_mapping` 须恰好覆盖全部 `new` UC-D、不得包含 characterization，RED `not_required` 仅在无 `new` 时接受。BASELINE 的 producer / checker / provenance 契约同 RED；`observed_command` 绑定 `role: baseline` 且 `exit_code=0`；`uc_mapping` 恰好覆盖全部 characterization UC-D、不得包含 `new`；`baseline_commit` 在状态（`workflowBaselineForModule`）、I13、证据三处一致并通过 `baselineCommitErrors`；`code_ref_digests` 与 I13 code ref 一一对应、`worktree_blob == baseline_blob`，且门禁现场重新解析基线 blob 比对；BASELINE `not_required` 仅在 I13 无 characterization 时接受。缺 `ucd_modes` 的旧 I13 视为全部 `new`。
  - `checkSensors` 按阶段声明的全部 sensor 复验 tdd 实例，因此 code-generation 完成时对 RED 的漂移容忍复验（现有 2 个调用点）同时覆盖 BASELINE。
- 新增回归测试 `tests/test_v4_6_0_baseline_evidence.ts` 并加入 `npm test`。
- **下游门禁按 `tdd_mode` 判定（S3b）**：
  - code-generation GREEN：I13 为 `required` 时，`uc_mapping` 须恰好覆盖 I13 全部 UC-D（`new` 与 characterization），漏写、多写或重复都会被拒。
  - code-generation 完成与 re-attest 时连同 RED 复验 BASELINE（仍只有原有 2 个 `tolerateRevisionDrift` 调用点）：只容忍工作区漂移，`source_revision.commit` 须为 HEAD 或其祖先，`producer.mode` 等 provenance 与基线绑定照常校验；基线被替换后，旧基线下产出的 BASELINE 证据被拒。`next` 复验上游维持严格模式，不容忍漂移。
  - test-quality：checker 按各模块 I13 `ucd_modes` 判定——有 `new` UC-D 时要求 RED `failed`（behavior），没有时 RED 须为 `not_required`；有 characterization UC-D 时要求 BASELINE `passed`、`tests_failed=0`，没有时须为 `not_required`；证据新增 `baseline_seen`，`red_seen` 只在有 `new` UC-D 时为 true。门禁按同一规则要求 `red_seen` / `baseline_seen`（读不到 required I13 时仍要求 `red_seen`）。每个 UC-D 都须有测试映射的规则不变。
- **文档（S3b）**：`construction-tdd.md` 统一为"新行为 RED→GREEN，存量行为 BASELINE→GREEN，不再提供豁免"，删去"纯重构不新增行为可豁免"，并补充 BASELINE 步骤与 bug 修复流程；新增 `sensors/baseline-test-evidence.md`；`red-test-evidence.md`、`green-test-evidence.md`、`test-quality.md`、`skills/aidlc-build-test-evidence/SKILL.md`（`role: baseline`、characterization 流程）与 README 同步更新。
- 新增端到端回归测试 `tests/test_v4_6_0_downstream.ts` 并加入 `npm test`：(a) refactor（Python `app/`、无 `src/`、全部 characterization），(b) bugfix（`new` 与 characterization 混合，含 S3b 负向用例及以真实 BASELINE 证据触发的 U3 `--replace` 拒绝），(c) 存量工作流先 `orchestrate baseline --set` 再走完全程，(d) split 布局模块子工作流继承父工作流基线；均只用受控 producer 产证，跑到 implementation-report 完成。

### Upgrade notes

- **reverse-engineering 可能被重新触发（S1.0）**：`has_legacy_code` 改为统计全部源码根，源码不在 `src/` 的项目升级后可能首次被判为存量代码，从而在新工作流中选中 reverse-engineering。
- **降级兼容（S1.1）**：4.5.4 及更早引擎读取 4.6 状态文件不会报错，但第一次写状态时会静默丢掉 `Baseline Commit` / `Baseline Source`；之后回到 4.6 时基线显示为未登记，可用 `orchestrate baseline --set <原 commit> --user-input Approve --reason "<理由>"` 补登。建议团队成员统一升级后再继续同一工作流。
- **存量工作流使用 characterization 前需先登记基线（S1.2 / S2.2）**：4.6 之前创建的工作流没有基线，I13 会拒绝 characterization UC-D；先执行 `loeyae-aidlc orchestrate baseline --set <commit> --user-input Approve --reason "<理由>"` 登记。基线为 `unavailable` 时改用 `--set <commit> --replace --expect unavailable`。split 布局的模块子工作流继承父工作流基线，无需单独登记。
- **I13 用例文件写法收紧（S2.0）**：`ready_ucd` 改为按 UC-D 去重、以每个 UC-D 自己的用例文件为准后，以下三种以前可能被放行的写法现在会被 I13 拒绝，升级后请按需调整并重新产证：
  - **同一 UC-D 不得在多个用例文件中声明**：每个 UC-D 只能有一个用例文件（或一个带 `id: UC-D-xxx` 的 frontmatter 块）声明它；重复声明时报错并列出涉及的文件。
  - **仅出现在 `_index.md`（或其他文件正文引用）中的 UC-D 不算 ready**：`_index.md` 不再参与计数，没有自己用例文件的 UC-D 报 `no case file declares it`；请为其补充单独的用例文件并写 `status: ready`。
  - **无 frontmatter 的聚合文件不再支持**：一个文件里写多个 UC-D、每个只靠正文中的 `status:` 行的写法不再被识别。支持的写法只有两种：每个 UC-D 一个带 `id: UC-D-xxx` 的 frontmatter 块（一个文件可以包含多个块），或者文件名含 UC-D 编号、正文写 `status:`。
  - 已生成的 I13 证据不会自动重算（见 4.5.4 Upgrade notes）；调整用例文件后，已完成的 I13 实例用 `loeyae-aidlc evidence run --stage test-case-derivation --module <id> --refresh` 重新产证。
- **RED 新增 `uc_mapping` 覆盖检查（S3a）**：tdd 门禁要求 RED 的 `uc_mapping` 恰好覆盖 I13 中全部 `new` UC-D（缺 `ucd_modes` 的旧 I13 即全部 UC-D），多写或漏写都会被拒；请让 red 命令输出的映射与 I13 一致后重新产证。
- **tdd 阶段新增 `baseline-test-evidence.json` 产物（S3a）**：没有 characterization UC-D 时为 `not_required`，由 `report` 自动产出，无需新增命令清单条目；有 characterization UC-D 时须在 `.aidlc/commands/tdd.json` 声明恰好一条 `role: baseline` 命令。
- **已完成的 tdd 实例需补齐 BASELINE 证据（S3a）**：升级前完成的 tdd 实例没有该产物，`next` 复验上游时会阻断（不提供按证据版本的兼容豁免）。对每个已完成的 tdd 实例执行 `loeyae-aidlc evidence run --stage tdd --module <id> --unit <id> --sensor baseline-test-evidence --refresh` 补齐后再继续。
- **GREEN 新增全部 UC-D 覆盖检查（S3b）**：green 命令输出的 `uc_mapping` 须与 I13 的 `ucd_ids` 完全一致；只映射部分 UC-D 的 GREEN 证据会被拒，请修正命令输出后重新产证。
- **test-quality 证据新增 `baseline_seen`（S3b）**：升级前产出的 test-quality 证据没有该字段，若模块有 characterization UC-D，门禁会要求重新产证（`evidence run --stage <code-generation|code-review|build-and-test> ... --sensor test-quality --refresh`）。未声明 `tdd_mode` 的项目行为不变。

## 4.5.4

本版本修复 Python / 非 `src/` 项目在 `scope=refactor`、无 module-manifest 时无法用受控证据走完流程的引擎缺陷，并归入此前 Unreleased 的 I13 修复。所有修复都保持 fail-closed：只让真实合规的受控证据通过，缺字段或伪造的证据仍被拒绝。

### Fixed

- **review-evidence 缺 review 模式字段（阻断 code-review）**：内置 checker 从不输出 `reviewer_agent` / `execution_context` / `review_only`，`mode: review` 阶段的受控证据永远被拒。现在 `reviewer_agent` 取自阶段元数据，`execution_context` / `review_only` 只取自审查记录中的显式声明（`execution_context: isolated`、`review_only: true`），未声明则不输出。code-review 阶段文档与审查记录模板已写明这两项为必填。
- **空的 `AIDLC_ACTIVE_MODULE` / `AIDLC_ACTIVE_UNIT` 被当作请求模块上下文（阻断 build-and-test）**：producer 在模块/单元为空时不再设置这两个变量（并丢弃继承来的旧值），checker 只把非空值视为上下文请求。`--module` / `--unit` 与 workflow state 中模块/单元的规则不变。
- **implementation-report 的 `modules_verified` 两边不一致**：新增共享函数 `verifiedModuleIds()`（`core/tools/aidlc-execution-context.ts`），orchestrate 门禁与 checker 共用；无 manifest 的非完整 scope 参与验证的模块为默认模块 `project`（此前门禁用 `default`、checker 计 0）。
- **traceability-matrix 不扫描 Python 等语言**：新增共享语言常量 `SOURCE_EXTENSIONS`（java/kt/ts/tsx/js/jsx/vue/py/go/rs/cs）与 `SOURCE_FILE_PATTERN` / `TEST_FILE_PATTERN`（`core/tools/aidlc-scan-root.ts`），traceability-matrix 的 code/test 层与 test-quality 统一使用。测试文件模式同时排除 `/` 与 `\`，修正 Windows 绝对路径中父目录含 `test` 时所有文件都被当作测试文件的问题。
- **code-generation 硬编码 `produces: src/`**：`src/` 保留为源码根的规范占位，按 module-manifest `paths` → `.aidlc/source-roots.json` → 默认 `src/` 解析（`core/tools/aidlc-source-roots.ts`）。`checkProduces` / `checkConsumes`、`no-todo`、`traceability` 与 directive 显示均使用解析结果；每个源码根都须存在且非空，拒绝绝对路径、`..` 越界、控制面目录和符号链接/junction。
- **受控 RED/GREEN 证据无法通过门禁**（建单后在端到端复现中发现）：I13 为 `required` 时，producer 把 `checker.id` 写成命令 id、RED 的 `checker.exit_code` 写成 1，而门禁要求 `builtin:<sensor>` 与退出码 0，真实 TDD 路径永远被拒。现在 `checker` 为内置检查，被观察的测试命令记录在新字段 `observed_command`；门禁新增要求 `observed_command` 存在且 RED 退出码为 1、GREEN 为 0。
- **收紧：RED/GREEN 观察命令未绑定命令清单**（审查发现）：门禁此前只校验 `observed_command.argv_digest` 的格式，换成任意合法 SHA-256 仍放行。现在门禁按 producer 同一套查找与 stage 锁定逻辑（`resolveCommandConfigPath` + `parseConfig`，共享函数 `allowlistedPhaseCommand()`）取本阶段唯一的 red/green 命令，要求 `observed_command.argv_digest` 等于其 argv digest、`observed_command.id` 等于命令 id，并要求 `checker.argv_digest` 等于 `phaseObservationDigest(phase, observed_command.argv_digest)`。命令清单缺失、无法解析、stage 不匹配或不是恰好一条对应命令时拒绝，不跳过绑定。not_applicable 分支不变。
- **GREEN 完成时 RED 证据必然失配**（建单后在端到端复现中发现）：`code-generation` 完成时复验 RED 证据的 `source_revision`，但 GREEN 实现必然改变代码树，导致永远报 `worktree_digest no longer matches`。该复验现在只容忍工作区漂移（字段格式仍须合法），producer、checker、`observed_command` 与观察内容校验不变；其他场景的 provenance 绑定不变。
- **收紧：容忍漂移时不约束 commit**（审查发现）：上一条的容忍模式此前完全不检查 `source_revision.commit`，填不存在的提交也放行。现在容忍模式要求记录的 commit 为 40/64 位十六进制且是当前 HEAD 或其祖先（`git merge-base --is-ancestor`，`spawnSync` 数组参数、不经 shell）；提交不存在、非祖先或 git 不可用时拒绝，非 git 项目（`unavailable`）要求严格相等。split 布局的 `scope_digest` 容忍不变，但同样受 commit 祖先约束。容忍范围仍只限 `code-generation` report/re-attest 对 RED 的复验。
- 修复 I13 `test-case-derivation` 检查器因路径重复拼接而读不到测试用例的问题：`testCaseDerivation` 向 `allFiles` 传入了已拼接 ROOT 的绝对路径，导致目录被拼成 `/r/r/x`（Windows 为 `E:\r\E:\r\x`），用例目录明明存在 `UC-D-xxx` 却报 "I13 test case directory contains no UC-D identifiers"。现改为传相对路径。
- `allFiles` 对绝对路径幂等：扫描根解析抽到 `core/tools/aidlc-scan-root.ts`（`resolveScanRoot` / `scanFiles`），base 已是绝对路径时不再拼接 ROOT，防止同类问题复发。
- 新增回归测试 `tests/test_i13_case_root.ts`（模块化布局的 ready / blocked 用例，以及相对/绝对路径与 POSIX/Windows 路径语义的单元测试），并加入 `npm test`。
- 修复 I13 `test-case-derivation` 中文关键词（`验收`、`接口`、`业务行为`、`业务规则`、`状态转换`、`可执行`）几乎无法匹配的问题：原正则把整个关键词分组放在 `\b` 之后，而 `\b` 只认 ASCII 单词边界，关键词前面是中文、中文标点、空格或行首时匹配失败，只用中文描述行为的需求被误判为无可执行行为并被要求提供 `non-applicable.json`。现在 `\b` 只作用于英文分支，英文匹配结果与原正则完全一致（`APIs`、`endpoints`、`Scenarios` 仍命中，`myAPI` 仍不命中）。关键词正则抽到 `core/tools/aidlc-executable-behavior.ts`（`EXECUTABLE_BEHAVIOR` / `hasExecutableBehavior`）。新增回归测试 `tests/test_i13_executable_behavior.ts` 并加入 `npm test`。

### Changed

- **命令清单按阶段查找**：`evidence run`（以及 `report` 自动产证）按 `--config` 显式指定 → `.aidlc/commands/<stage>.json` → `.aidlc/evidence-commands.json` 的顺序查找命令清单，多阶段工作流不再需要反复覆盖同一文件。选中的文件仍须锁定当前阶段，否则拒绝。RED/GREEN 例外：门禁只按默认顺序绑定，producer 拒绝指向其他文件的 `--config`。
- **I13 豁免优先**：模块的 `test-cases/non-applicable.json` 只要存在，就先按现有规则完整校验（`schema_version=1`、`status=not_applicable`、`reason_code` 合法、`reason` / `approval_ref` / `alternative_validation` / `validation_command` 非空、`source_refs` 为字符串数组）；校验通过直接判 `not_applicable`，不再看关键词；校验失败直接报错，不回退到 UC-D 分支。豁免不存在时才按关键词判断。"至少存在一个源文件"的前置检查顺序不变。
- **放宽：修复前已命中关键词的项目**（英文 `Given` / `API` 等，或碰巧命中的中文如 `REQ-1验收`），只要模块里有合法的 `non-applicable.json`，现在判为 `not_applicable`（以前豁免被忽略、进入 UC-D 校验）。I13 全部 not_applicable 后的下游联动：`test-quality` 返回 not_applicable；RED/GREEN 证据允许为 `not_applicable`，但仍须提供 `not_applicable_reason`、`alternative_validation` 和受控的 `alternative_validation_execution`；`code-generation`、`code-review`、`build-and-test` 跳过 `traceability` sensor，`traceability-matrix` sensor 仍照常执行。豁免需要 `approval_ref`，属于人工批准的例外。**请检查存量项目 `test-cases/` 下是否遗留过期的 `non-applicable.json`。**
- **收紧：含关键词 + 不合法豁免**：以前会被悄悄忽略，现在报错。不合法包括字段缺失或为空、`schema_version` / `status` / `reason_code` 不符合要求、JSON 无法解析（`<path> is not valid JSON: ...`）、能解析但不是对象（如 `null`、数组，`<path> must contain a JSON object`）。请补全修正或删除这类文件。
- 中文否定表述（如"本模块不包含可执行业务行为"）在无豁免、无用例时，报错从缺少 `non-applicable.json` 变为 "I13 requires test case index"，仍会阻断。

### Upgrade notes

- **RED/GREEN 证据格式**：4.5.3 及以前由命令产生的 RED/GREEN 证据没有 `observed_command`，会被 4.5.4 门禁拒绝（这些证据在 4.5.3 本就因 `checker.id` 无法通过）。用 `loeyae-aidlc evidence run --stage <tdd|code-generation> --module <id> --unit <id>` 重新产证；not_applicable 分支不受影响。
- **RED/GREEN 命令 digest 必须与命令清单一致**：`observed_command.argv_digest` 须等于当前阶段命令清单（`.aidlc/commands/<stage>.json` → `.aidlc/evidence-commands.json`）中唯一 red/green 命令的 argv digest。产证后修改了命令 argv、删除清单或把共享的 `.aidlc/evidence-commands.json` 改写成另一个 stage，都会使已有 RED/GREEN 证据失效；RED/GREEN 的 `evidence run --config <其他文件>` 现在由 producer 直接拒绝，不再产出证据（指向默认查找到的同一文件仍允许）。多阶段工作流请使用 per-stage 文件 `.aidlc/commands/tdd.json` 与 `.aidlc/commands/code-generation.json`，并在修改清单后重新产证。
- **`--all-sensors --config` 整次拒绝**：tdd / code-generation 阶段使用 `evidence run --all-sensors --config <其他文件>` 时整次运行被拒，同阶段的其他 sensor 也不会产出证据（拒绝发生在任何 sensor 执行之前）。如需为这两个阶段的其他 sensor 指定命令清单，请把命令写入 `.aidlc/commands/<stage>.json` 并省略 `--config`。
- **RED 复验要求 commit 为祖先**：GREEN 完成时复验的 RED 证据，其 `source_revision.commit` 必须是当前 HEAD 或其祖先。RED 之后执行 rebase / reset 到其他历史，或在另一分支产出的 RED 证据，需要在当前分支重新执行 RED（`evidence run --stage tdd ... --refresh`）。
- **非 `src/` 项目**：在 `.aidlc/source-roots.json` 写入 `{ "version": "1", "source_roots": ["app"] }`（或在 module-manifest 中声明 `paths`）。源码根下的每个文件仍须满足 `traceability`（引用 `REQ-xxx`）与 `no-todo`，与此前对 `src/` 的要求一致。
- **code-review 记录**：`mode: review` 阶段的审查记录需新增 `execution_context: isolated` 与 `review_only: true` 两行声明。
- **已生成的 I13 证据不会自动按新规则重算**：`report` 只为缺失的证据文件自动生成证据；证据超过 24 小时也不会触发重新生成（`next` 复验上游时跳过 stale 类失败）。只有手动重新生成、删除证据后重新 `report`，或 provenance 失配时才会按新规则判定；provenance 失配时 `next` 会阻断并提示 refresh，不会自动重算。失配条件取决于布局：
  - 旧的 worktree 布局（`source_revision.scope` 缺失或为 `worktree`）：证据绑定 `commit`、`dirty` 和整个工作区 `worktree_digest`，任何新 commit 或已跟踪文件 / 未被忽略的未跟踪文件改动都会让证据失效；
  - split 布局（`source_revision.scope` 为 `module:<id>` 或 `global`）：证据只绑定该 scope 的 `scope_digest`，其他模块目录、integration 目录和其他模块 `paths` 下的改动不会让它失效。
- 按新规则重新判定 I13：
  - 已完成的 I13 实例：`loeyae-aidlc evidence run --stage test-case-derivation --module <id> --refresh`，然后 `loeyae-aidlc orchestrate report --stage test-case-derivation --module <id> --result completed` 复验；
  - 当前活动的 I13 实例：`loeyae-aidlc evidence run --stage test-case-derivation --module <id>`（不带 `--refresh`，对活动实例使用 `--refresh` 会报 "the active instance uses a normal evidence run"）。
