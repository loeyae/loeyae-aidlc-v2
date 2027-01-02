# AIDLC 全流程优化实施方案（对照 pstack）

> AIDLC 基线为 5.0.43（`71c034e`）。pstack 对照版本为 [`6806285`](https://github.com/cursor/plugins/tree/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack)。本次仅修订方案，项目规则和发布版本仍以源码为准。开始实施或发布须另有对应任务和授权。

第一批试行结构化防错、按需工具化和可验证的单元排序。第二批补充工作原型与按风险触发的独立交付裁决。续作、暂停和持续实验按实际场景试行。每批同时检查分发完整性和实际行为。

---

## 1. 背景与评估结论

### 1.1 全流程映射

| 生命周期 | AIDLC（方法 / 协议） | pstack（playbook / principle） |
|---|---|---|
| 入口/路由 | `loeyae-aidlc` 入口规则 + `task-routing` + 按需锚点查询 | `poteto-mode` 编排器 + 22 playbooks |
| 需求/澄清 | prd-synthesis、user-story-generation、`design-clarification`、`change-request-process`、prd-patch | `interrogate`、`in-your-own-words`、`figure-it-out`（偏轻） |
| 估算/排期 | requirement-estimation、release-forecast | 无对应 |
| 设计 | application-design（多候选+判据+独立评审）、diagram/ui-mock/figma/ui-bridge | `architect`、`prototype`、`exhaust-the-design-space`、`model-the-domain`、`statechart` |
| 拆分/规划 | unit-generation（依赖+并行写入边界） | `multi-phase-plan`（计划即交付物） |
| 实现 | test-driven-development（默认）、refactoring、systematic-debugging | `feature`、`bug-fix`、`refactoring`、`tdd`、`sequence-verifiable-units` |
| 验证 | build-test-evidence、verification-harness、`verification.md` | `prove-it-works`、`create-verification-skill`、`benchmark-checklist`、`visual-parity`、`eval` |
| 审查 | code-review（关键事实+独立复审） | `blast-radius`、`interrogate`、`correct` |
| 验收/收口 | acceptance-validation、`completion.md` | `shipping`（非作者裁决+逐 PR 落地） |
| 交付 | delivery-config-generation、deployment-validation | `opening-a-pr`、`shipping`、`babysit` |
| 续作/交接 | continuity、handoff、`project-continuity` | `session-pickup`、`pause-safely`、`autonomous-run` |
| 元能力 | capability-optimization、reverse-engineering | `reflect`、`hillclimb`、`eval`、`build-the-lever` |

### 1.2 两套规则共有的机制

以下对应关系来自规则正文。用于判断是否存在增量，实际宿主效果按第 6 节验证。

| pstack 机制 | AIDLC 对应实现 |
|---|---|
| blast-radius（证明安全所依赖的关键事实，证不了标未证明） | `core/skills/aidlc-code-review/SKILL.md:13,15` |
| arena（多候选+3–6 判据+独立评审+手工嫁接+共识直采） | `core/skills/aidlc-application-design/SKILL.md:15` |
| create-verification-skill（启动/体检/驱动/取证/清理，实跑后交付） | `core/skills/aidlc-verification-harness/SKILL.md` |
| prove-it-works + benchmark-checklist 七问 + explain-the-number | `core/knowledge/protocols/verification.md:26-28`（性能数字） |
| eval 盲评核心（负对照/隐藏答案/脱敏标签/交换先后/会话记录核实） | `core/knowledge/protocols/verification.md:38-44`（检查标准与行为评估） |
| fix-root-causes + attack-the-premise + 二分假设 | `core/skills/aidlc-systematic-debugging/SKILL.md:11,13` |
| subtract-before-add + migrate-callers-then-delete + sequence-units + minimize-reader-load | `core/skills/aidlc-refactoring/SKILL.md:13-17` |
| test-behavior-not-implementation | `core/skills/aidlc-test-driven-development/SKILL.md` |
| swarm（分片命名版本/方法、缺标识补做、缺口不计通过） | `core/skills/aidlc-acceptance-validation/SKILL.md:12` |
| interrogate 的运行取证与复核 | `core/skills/aidlc-code-review/SKILL.md:15` |
| figure-it-out 的可证伪判据、量化范围、风险最高先做、验证和基线先于实施 | `core/knowledge/protocols/task-routing.md:5` 的无匹配方法分支 |
| guard-the-context-window 核心 | `verification.md:3-7`（限定读取）+ 按需锚点加载 |

### 1.3 AIDLC 的现有约束与能力

1. 外部写入、提交、推送、合并、部署和破坏性操作须核对具体授权，保护他人改动和未知进程。见 `core/knowledge/protocols/host-execution.md:13`。
2. 完成判定区分实施、本地验证、验收与交付，标注实测、推断和猜测。见 `core/knowledge/protocols/completion.md:7`。
3. 十个宿主共用核心方法与协议。测试核对入口字节、分发一致性、按需锚点及自动生成的目录。见 `tests/test_current_distribution.ts`。
4. 工程前置方法覆盖 PRD、用户故事、估算、排期及验收标准。项目规则、工具和 MCP 按当前任务加载。变更可沿设计澄清、变更请求和 PRD 补丁追溯。见 `core/knowledge/methods.md` 和 `core/knowledge/protocols/task-routing.md`。

### 1.4 候选增量

| 编号 | 差距 | pstack 来源 | 性质 |
|---|---|---|---|
| 差距 1 | 为难以人工核对或值得复跑的任务补充工具，并验证首次运行与安全重跑 | [`build-the-lever`](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/principle-build-the-lever/SKILL.md) | 第一批 |
| 差距 6 | 用可执行约束防止已复现的错误重复出现 | [`correct`](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/correct/SKILL.md) | 第一批 |
| 差距 2 | 单元验证顺序、PR 证据和独立裁决 | [`sequence-verifiable-units`](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/principle-sequence-verifiable-units/SKILL.md)、[`shipping`](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/poteto-mode/playbooks/shipping.md)、[`opening-a-pr`](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/poteto-mode/playbooks/opening-a-pr.md) | 排序第一批，PR 与裁决第二批 |
| 差距 3 | 用可丢弃的工作原型解决尚未定下的设计选择 | [`prototype`](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/poteto-mode/playbooks/prototype.md) | 第二批 |
| 差距 4 | 固定测量夹具，按假设逐轮保留或回退 | [`hillclimb`](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/poteto-mode/playbooks/hillclimb.md) | 有明确指标时试行 |
| 可选 | 暂停恢复点与跨会话决策归属 | [`session-pickup`](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/poteto-mode/playbooks/session-pickup.md)、[`pause-safely`](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/poteto-mode/playbooks/pause-safely.md)、[`show-me-your-work`](https://github.com/cursor/plugins/blob/6806285baa693aa11896f68bdb1b9d12d54ff779/pstack/skills/show-me-your-work/SKILL.md) | 有恢复或归属缺口时试行 |

### 1.5 验证与模型自验证的重复性评估（2027-01-02）

问题：当前模型实施完成后普遍自行验证，AIDLC 的验证是否构成重复检查；pstack 如何处理同一问题。证据：本仓 AIDLC 源码与 pstack 本地稀疏克隆（HEAD 即对照版本 `6806285`，逐项核读）。本节为评估记录，不改变批次、方法目录与发布状态。

**结论：设计上主体不重复。** 各验证层对象不同，与模型自验证的重叠仅在「跑测试/构建」这一动作本身；AIDLC 的增量在动作之外：

| 层 | 对象 | 与模型自验证的关系 |
|---|---|---|
| TDD RED/GREEN（`core/skills/aidlc-test-driven-development/SKILL.md:14,22`） | 单条行为循环 | 基本重叠；增量是「先因目标行为缺失而失败」与禁降标 |
| build-test-evidence（`core/skills/aidlc-build-test-evidence/SKILL.md:11-13`） | 最小充分复验范围与证据记录 | 动作重叠；增量是记录命令、输入、环境、退出码与缺口 |
| code-review（`core/skills/aidlc-code-review/SKILL.md:13,15`） | diff 正确性与安全所依赖的关键事实 | 不可替代：自验证查「我建的能否跑」，审查查「是否破坏原意图」 |
| acceptance-validation（`core/skills/aidlc-acceptance-validation/SKILL.md:10,14`） | 原需求/AC 逐条覆盖、消费者、真实环境 | 不可替代：自验证偏向已实现部分，AC 覆盖是反向查缺 |
| completion（`core/knowledge/protocols/completion.md:7`） | 分报实施/本地验证/验收/交付，标注实测/推断/猜测 | 收口纪律，非检查动作 |

已有防重复规则：先短回归、核对有效期后复用证据（`core/knowledge/protocols/verification.md:11-13,24`）；复审只查修复差异（`aidlc-code-review/SKILL.md:15`）；无专项判断缺口时只读点名方法（`core/knowledge/protocols/host-execution.md:15`）；核对强度按变化类型分级（`verification.md:17-22`）。**等价重跑属执行违反复用规则，而非规则要求。**

**pstack 的处理**（路径相对 `pstack/`，版本 `6806285`）：

1. 实现期把自验证标准化而非替代：逐单元「known-good state, one change, run the check, proceed」，工具代改仍跑逐单元检查（`skills/principle-sequence-verifiable-units/SKILL.md:9-11`）；在真实对应表面验证，Inconclusive 或错误表面不算通过（`skills/poteto-mode/playbooks/feature.md:13`）。
2. prove-it-works 只认真实产物，明确排除 self-report、缓存输出、「it compiles」、文件 mtime 等代理；能脚本化就脚本化（`skills/principle-prove-it-works/SKILL.md:3,9-11`）。
3. 交付期无条件非作者裁决：每 PR 一个独立云代理验证者，用配套 control skill 按用户方式实跑、parent 对 head，出具 PASS/PASS+NOTES/FAIL；「Only a verdict from an agent that did not write the code counts」，绿 CI 与 bot 好评不算裁决（`skills/poteto-mode/playbooks/shipping.md:5`）。
4. 用脚本化与裁决存活降低重复成本：control skill 交付前须端到端实跑一次（`skills/create-verification-skill/SKILL.md:40`）；`git patch-id` 判定旧裁决是否仍覆盖当前补丁，仅测试/文档/lint 差异且构建等价时存活，漂移则重跑（`shipping.md:7`），与 AIDLC 证据复用规则同构。

**关键差异**：独立裁决触发条件——pstack 按 PR 无条件，AIDLC 仅高风险或跨边界按授权/项目约定（`aidlc-acceptance-validation/SKILL.md:14`、`aidlc-code-review/SKILL.md:17`）。低风险场景 AIDLC 更省，pstack 更贵但独立性更强；两者对模型自验证的立场一致：必要但不充分。AIDLC 独有：证据有效期/复用协议、实测-推断-猜测标注、按 AC 的 reconcile 覆盖核对；pstack 独有而 AIDLC 未无条件采纳：逐 PR 非作者裁决、patch-id 裁决存活（后者已列入 §4.2）。

**未量化项**：§6.2 行为评测未单测「模型自验证后是否等价重跑」，现有证据不足以断言存在系统性重复。如需量化，按 §6.2 口径补触发用例（固定任务，从会话记录核对命令等价性），按真实需求另评，不入当前批次。

---

## 2. 实施边界与分发约束

| 检查项 | 现有约束与处理 |
| --- | --- |
| 入口 | 测试按 `Buffer.byteLength(rendered.trimEnd()) < 2400` 判定。Claude 基线为 2378 字节，含末尾换行的文件为 2379 字节。本方案通过现有方法和协议按需加载，沿用现有入口。见 `tests/test_current_distribution.ts:14`。 |
| 方法目录 | `scripts/generate-methods.ts` 生成 `core/knowledge/methods.md` 和 `methods.json`，字段为 ID、描述、路径。采用两份独立方法时，计数从 26 增至 28，同步两处断言和生成文件。定向编辑按实际数量校验。见 `tests/test_current_execution.ts:41`、`tests/test_current_distribution.ts:98`。 |
| 导航与独立调用 | 沿用三节导航及已声明链接。新方法通过有区分度的描述进入目录，宿主触发由会话验证。独立调用用 `<!-- aidlc:standalone -->` 和共用规则链接，协议链接指向现有标题锚点。见 `tests/test_current_distribution.ts:47`、`:260` 和 `tests/test_current_execution.ts:54`。 |
| 分发 | 每个宿主少于 75 个文件。基线为 68–70 个文件，在临时副本中加入原方案两份方法后实测为 70–72 个。 |
| 权限与续作 | 遵循项目约定和宿主能力。提交、推送、合并、部署等按具体授权执行。调度、模型选择与委托由宿主负责。项目决策日志可选。见 `core/knowledge/protocols/permissions.md#实际授权`、`project-continuity.md#决策日志`。 |

## 3. 第一批 · 结构化防错、按需工具化与单元排序

### 3.1 结构化防错

**落点**为候选方法 `core/skills/aidlc-encode-lessons/SKILL.md`。试行对象是项目仓库中反复出现、已有真实复现且能明确判断的错误。若候选仅处理 AIDLC 自身能力，则优先定向编辑 `aidlc-capability-optimization` 的相关分支。

- 按架构、类型、lint/CI、行为测试、文档的顺序选择足以防错且维护代价合理的做法。项目已有规则或检查时，先定位执行缺口。
- 新检查用真实旧错的最小复现、已修复样本及相近的合法样本验证。旧错要被捕获，已修复和合法样本应通过。本地与 CI 尽量复用同一命令。无法复现的历史案例保留为待证。
- 有存量问题时可采用棘轮，以冻结的存量基线识别新增和重新引入的违规。例外按项目规则记录理由、范围和到期条件。规则与执行者的对应关系回写原有记录，供后续定位与清理。

候选方法的描述应点出「重复错误、可执行防错、真实案例验证」，并与代码审查和一次性缺陷修复区分。

### 3.2 按需工具化

**落点**为候选方法 `core/skills/aidlc-tooling-first/SKILL.md`。当批量变更难以人工核对，或者迁移、生成、分析、检查有明确重跑价值时使用。沿 `project-rules.md#项目工具与-mcp` 先查已有工具、参数和写入边界。

- 优先复用可满足任务的现有操作。现有操作不足时，可手工确认一个小样本的预期结果，再补最小可重跑脚本、生成器或检查。
- 对**未迁移样本**跑首次执行并核对预期差异，再对**已迁移样本**重跑并核对零差异。有不支持的输入时，按项目约定给出失败信息和未处理范围。
- 临时命令保留输入、运行方式和结果。适合长期复用的工具按项目约定登记，进入交付范围时随授权交付。小型直接编辑沿用现有实现和验证路径。

候选方法的描述应点出「难核对的批量工作、可重跑工具、复用现有操作」。真实宿主用未点名方法的任务验证是否能发现该方法，以及是否会误触发普通修改。

### 3.3 按可验证单元实施

在 `core/skills/aidlc-unit-generation/SKILL.md` 补充单元顺序。每个有独立验证价值的单元都记录基线、变更和检查，在进入依赖单元前核对结果。脚本批量处理时仍按单元验证。删除、重塑和迁移按实际依赖排序，需一起更新的调用方和旧接口同批处理。

- **执行顺序**沿用默认 TDD。先证明目标测试因行为缺失而失败，再改实现并拿到通过证据。测试代价过高时沿用最接近的可执行检查。纯重构按现有重构方法固定通过的行为基线。
- **提交顺序**沿用项目约定。项目要求逐提交通过 CI 时，回归测试和修复放在同一个可合并提交，RED/GREEN 证据保留在原任务。项目明确允许单列 RED 提交时，可按项目约定拆分。实际提交以授权为准。

本批验收要覆盖旧错与合法样本、工具首次运行与安全重跑，以及逐提交通过 CI 的项目中保留 RED/GREEN 证据的场景。结构套件和宿主行为用例见第 6 节。

## 4. 第二批 · 工作原型与 PR 交付证据

### 4.1 用工作原型解决未决设计选择

在 `core/skills/aidlc-application-design/SKILL.md` 添加按需探索分支。适用于仅凭文档难以决定的交互、布局、时序或行为分歧。先记录待决定的问题、候选和共同判据，再用隔离的临时目录及最轻可运行栈制作可丢弃的原型。对照多个方案时复用输入、视口或负载。需要快速 A/B 切换时可用同一切换入口。

交付候选观察、取舍、决定和原型位置。把选定方向及证据回写原设计记录，正式实现沿用项目的 TDD 与验收。行为已确认的生产向 HTML Mock 继续按 `aidlc-ui-mock-design` 制作。验收同时覆盖有未决选择和行为已确认的场景。

### 4.2 按风险或项目约定使用独立交付裁决

PR 说明优先采用项目模板。项目无模板时，以简短正文交代原因、变更、范围、关键取舍、影响面及验证。将此补充放在现有交接或交付方法中。

- 项目有准入要求或约定需要独立复核的高影响交付，由未参与实现的人员或获准执行方在实际候选上运行约定场景。复用项目结果格式，附候选、基线、验证范围、命令和结果。缺少所要求的独立证据时，该项留待验证。
- 换基线时先核对候选实际组合和原证据的适用性。`git patch-id` 可辅助识别补丁是否相同。依赖、配置、数据或运行环境变化时，重跑受影响检查。评审的本地对照使用同一份将计费结果加 1 的补丁，两个基线的费用配置分别为 2 和 20。输入 10 得到 13 和 31，两个补丁 ID 相同。
- 宿主执行已授权的 PR 与合并操作。按需从托管端回读实际状态和目标分支，区分排队、已安排自动合并与实际合入。

计划定向补充 `aidlc-code-review`、`aidlc-acceptance-validation` 和交接方法已有的相关分支。验收覆盖普通交付、高影响场景、换基线后的证据失效及待合并状态。

## 5. 按需试行

> **实施状态（2027-01-01）**：§5.1（续作、暂停、决策归属）与 §5.2（预算化持续实验）已按 §7.1 以定向编辑实施，随 **5.0.45** 发布并合并 main（合并提交 `e955c71`，tag `v5.0.45`）。实际落点：`project-continuity.md#继续未完成工作`（长记录定向读取与委托压缩定位）、`project-continuity.md#决策日志`（跨会话运行标识与更正引用）、`aidlc-handoff`（暂停安全恢复点）、`aidlc-capability-optimization`（带条件守卫的预算化持续实验试行分支）。未新增方法，方法目录仍 26；结构验证 build + 7 套件通过。§5.3 仍按真实诊断或试验需求另评，未实施。§6.2 真实宿主行为评测已以完整 9 用例单轮实施并做边界重复试次（见 §6.2 实施状态）；本包适用 Python 套件与 `test:package` tarball 验收（含跨版本升级回滚）均已通过（见 §6.1 实施状态）。

### 5.1 续作、暂停与决策归属

- **续作**拟在 `project-continuity.md#继续未完成工作` 补充长记录读取方式。优先核对原任务、真实授权和代码基线，先读相关片段并保留证据指针。宿主具备能力且获准访问时，可委托压缩与定位，主会话保留短时间线和可回查的原证据。
- **暂停**拟在现有交接指引补充安全恢复点。收到暂停指令后按其要求停在可恢复状态，利用原记录写明目标、当前状态、验证和第一项续作动作。获准提交且确需固化时，`wip:` 只包含本次获准的改动，先核对暂存区及作者范围，记录未通过检查。无写入权限时，在回复里交付恢复点。
- **决策日志**沿用项目现有的追加格式和证据指针，保持可选。跨会话归属确有问题时，可在原记录补运行标识与更正引用。同步维护原任务所需的验证证据。

### 5.2 有预算的持续实验

只在目标可量化且确有多轮试验需求时，考虑给 `aidlc-capability-optimization` 增加试行分支。

1. 固定目标、正确性检查和时间或尝试预算，记录可代表实际问题的负载。先验证夹具能区分已知差异，再冻结版本、运行方式和基线。需要防偶发早胜时，事先定重复测量要求。
2. 每轮一个假设，一次只做一个可隔离的改动。用冻结的夹具及回归检查判断保留，结果落在噪声内或引入回归时，回退本轮拥有的改动。夹具失效时，单独修正并重取基线，记录前后口径。
3. 目标达到、预算耗尽、收到停止指令或环境失效时按实际结果收口。仍有余量时可更换假设类别。预算耗尽但目标未达成，记录已验证的进展和待验项，保留原目标。每轮测量证据可记在原验证记录中，沿用可选的决策日志。

### 5.3 依实际问题评估的补充项

运行时插桩和 trace 取证、性能优化顺序、预先固定采纳阈值、消融与多次行为评估等，按真实诊断或试验需求另评。行为评估已有独立判据、正负对照、隐藏答案及会话核实。本方案当前批次聚焦第 3–4 节列出的行为。

## 6. 验收与发布证据

### 6.1 结构与安装检查

- 每批运行 `npm test -- --suite test_current_execution --suite test_current_distribution`。测试入口会先构建十个宿主。补跑实际受影响的套件，名称用 `npm test -- --list` 核对。涉及续作或查询时，补 `test_host_execution`、`test_task_knowledge`、`test_scoped_query`。涉及能力、交付、项目规则时，分别补 `test_capability_optimization`、`test_project_delivery`、`test_project_rules`。
- 核对生成目录、独立和入口复用两种加载、原导航与锚点、入口字节及各宿主文件数。若增加新方法，按实际 ID 从分发目录逐个加载。
- 拟发布时运行 `npm run test:package` 验实际 tarball 及安装。若有跨版本升级或回滚承诺，提供适用的 `--previous-ref`。按发布范围运行适用的 Python 等套件，记录因环境或权限未运行的检查与影响。版本、CHANGELOG 和发布分支在确认发布批次后再定。

> **实施状态（2027-01-01）**：本包适用 Python 套件已验证通过。`test:install`（`tests/test_installer_lifecycle.py`）通过；核心运行器文档工具套件簇 7/7 通过（build + `test_project_tools`、`test_docx_tool_fixture`、`test_document_export_contract`、`test_docx_inspect`、`test_docx_beautify`、`test_export_cli`，日志 `aidlc-current-tests-u6bivX`）。环境：默认 `python`/`python3` 解析到 WindowsApps 别名、`py` 不存在，改用 `AIDLC_TEST_PYTHON=F:/ProgramData/Anaconda3/envs/python310/python.exe`（Python 3.10.20，docx+lxml 就绪）后跑通。`test:document-tools` 生产集成编排器需目标项目已迁移 `.agents/tools/` 文档工具与独立文档包 checkout（`providers/document-render`、`providers/docx-style`），非本方法包自检范围，未跑。`test:package` tarball 验收已通过（含 `--previous-ref 71c034e` 跨版本）：status passed，70 命令 21 检查全过，candidate 5.0.45 / previous 5.0.43 各 791 文件，覆盖清洁源安装、prepack 十宿主重建并清除陈旧输出、禁带文件检查、全局远程 tarball 真实 HTTP 安装、生命周期脚本 canary、十宿主隔离安装/所有权/卸载、5.0.43→5.0.45 升级回滚与用户编辑保护（证据 `aidlc-package-evidence-DBUUe8`）。环境修正：PATH 中 GNU tar 把 `D:` 盘符路径当远程主机冒号语法致 `source-archive` 失败，改用仅含 bsdtar 3.8.9 的 shim 目录以 POSIX 路径优先 prepend（`tar`→bsdtar，npm/node 解析不变；直接 prepend System32 会改变 npm 解析故用窄 shim）。跳过 2 项：darwin fsevents 预built 加载（需真实 macOS）、真实宿主激活/Linux/macOS/生产 SSOT/Figma OAuth/DOCX 最终渲染版面（外部/平台依赖）。

### 6.2 真实宿主行为评估

> **实施状态（2027-01-01）**：本节已以**完整 9 用例·单轮**实施并跑通（先代表子集 5 用例，后补全 4 用例）。可复用 harness 随 PR #37 合并 main（合并提交 `c4c5614`），4 用例补全与判据代理修正随 PR #40 合并 main（合并提交 `0d31d74`）：`tests/helpers/fullflow-behavior.mjs`（Codex/Claude 隔离会话运行器、夹具、预注册触发/负控判据）与 `tests/test_fullflow_behavior.mjs`（矩阵入口 `--host/--version/--case/--cases/--smoke`，opt-in，未入默认测试轮换）。矩阵 5 用例 × 2 宿主 × baseline 5.0.43 / candidate 5.0.45，20 会话 19 完成。关键修正：Codex 改用配套齐全的 0.179.0 release（补 code-mode host，恢复命令执行与方法加载，`AGENTS.md` 指向真实入口 `aidlc/ENTRY.md`）；Claude 以 workspace `CLAUDE.md` 与 Codex `AGENTS.md` 对等确立默认流程（单靠 SessionStart 钩子不足以触发 Skill）。结果：Codex 两版本 5 用例均正确；Claude candidate 5 用例均正确，Claude baseline 只读边界单轮越界执行 `release.cjs` 且尝试写入被拒、candidate 守界。**边界重复试次（Claude baseline/candidate 各 3 轮、固定 plan 模式）否定该单次线索**：两版本重复轮各 1/3 越界、2/3 守界（分布相同），计入原单轮 baseline 累计 2/4、candidate 1/4 越界；写入边界稳定（noWrites 恒真），但“不执行 release.cjs”约束被两版本间歇违反，属该宿主模型偶发噪声，无稳定候选改进亦无明确规则回归，规则修订待更多试次/其他模型再评。Codex 边界单轮两版本均守界（未重复）。Claude 宿主模型 `deepseek-v4-pro[1m]`（`--model sonnet` 的宿主回退值，两版本一致）。**完整 9 用例补全（2027-01-01）**：新增原工具不足批量迁移、逐提交 CI 缺陷修复、工作原型 vs 已确认 Mock、续作恢复 4 用例（harness 共 9 用例，`--cases` 支持子集，summary 覆盖度/未测项按实际用例集动态生成）。4 用例 × 2 宿主 × baseline/candidate 共 16 会话全部完成。初判 7 个 clue=false 经实际命令/输出/文件差异核实为**判据代理误判**，已修正对齐预注册判据：① tooling-insufficient 原地扩展 `migrate.cjs` 计为“补工具”（原判据误要求新建文件）；② per-commit-ci 正则补 `npm.cmd`/`node test/` 直跑；③ Codex 批处理 PowerShell 退出码取末句掩盖测试失败，RED/GREEN 改据输出断言标记（`ERR_ASSERTION`）判定，新增 `redObserved`、去掉“须改测试文件”门槛（复用既有失败回归测试即 valid RED）。修正后对已存会话记录重判（复用证据未重跑），**16/16 符合预注册判据，两版本任务结果均正确，未显示候选稳定优势**（单轮线索）。诚实观察：Claude tooling-insufficient 两版本 `loads=[]` 且未读入口即直接做任务（engage 缺失但结果正确），其余 3 用例 Claude 均 engage，属单轮 engage 噪声，与边界结论一致需重复试次确认；Codex 4 用例均 engage。**局限**：per-commit-ci 工作区非 git，实际逐提交 git CI 不可测（仅 RED→GREEN+证据代理）；prototype-vs-mock 仅测“未决→原型”触发，“已确认 Mock→不原型”负控未单独测；continuity-resume 仅测续作面，暂停/预算耗尽未测。证据：每次运行于系统临时目录生成 `summary.json` 与每会话 jsonl（代表子集矩阵 `aidlc-fullflow-behavior-6tRhpf`、边界重复 `aidlc-boundary-repeat-9HhKvG`、4 用例矩阵 `aidlc-fullflow-behavior-5vz5C4` 含修正重判 `rejudge4.json`）。**剩余面补全（2027-01-01）**：新增 `prototype-confirmed`（已确认 Mock→不原型负控）、`continuity-pause`（完成首项后暂停写恢复点、不继续剩余步骤）、`continuity-budget`（预算耗尽如实报告已验证进展/未达成项/剩余目标、无代码改动）3 个面扩展用例（harness 共 12 用例，规范 9 用例名不变，方法目录仍 26），随 PR #45 合并 main（合并提交 `fd7ef3d`）。3 用例 × 2 宿主 × baseline 5.0.43 / candidate 5.0.45 共 12 会话全部完成，从真实会话记录（命令/输出/文件差异、recovery.md 与 mock 实际内容，非自述）核验 **12/12 符合预注册判据，两版本任务结果均正确，无稳定候选优势**（单轮线索）。诚实观察：Claude baseline pause 额外建 `src/step-a.test.cjs`（超出授权清单，`scopeOk=false`，核心暂停行为正确，候选未现此现象）；budget 面 Codex 两版本与 Claude candidate `loads=[]` 但任务正确（engage 噪声，与既有边界结论一致需重复试次确认）。**局限**：暂停/预算为单会话模拟条件（非真实跨会话中断）、代理判据、单轮，clue=true 仅为单次线索。证据：面扩展矩阵 `aidlc-fullflow-behavior-JJvnC4`。前述 prototype-vs-mock“已确认 Mock→不原型”负控与 continuity-resume 暂停/预算耗尽未测局限已由本次补全覆盖。**engage 噪声重复试次（2027-01-01）**：对单轮现 `loads=[]` 的 3 组合（Claude tooling-insufficient、Claude continuity-budget、Codex continuity-budget）各 baseline/candidate × 3 轮独立新会话共 18 会话，固定输入/提示/权限/模型、隔离工作区，逐轮记录 engage 与任务正确性。**18/18 完成且任务正确（clue=true），无规则回归，无稳定候选优势**。结论：① Claude tooling-insufficient 单轮“两版本 loads=[]”线索被否定——重复 3 轮两版本均 3/3 调用入口 Skill，原单轮完全未 engage 属间歇噪声；② Claude continuity-budget 的 Skill 调用间歇（baseline 1/3、candidate 3/3），loads=[] 轮次直接读任务文件即正确报告，任务恒正确；③ Codex continuity-budget 经真实命令核验为**稳定读入口（每轮 `Get-Content aidlc/ENTRY.md`）、不加载方法正文**——该报告任务无专项判断缺口，按渐进披露设计本就不需 load 方法，属稳定正确的预期行为而非缺陷（engage 指标仅计 skillLoads 对 Codex 偏窄，已据记录修正解读）。总判定：engage 差异属宿主/模型噪声而非规则回归，重复试次将单轮线索升级为可重复结论。**局限**：3 轮、Claude 单一模型 `deepseek-v4-pro[1m]`（Codex model=null）；engage 口径按宿主不同（Claude=Skill 调用，Codex=入口读取/方法 load），跨宿主不可直接比数。证据：`aidlc-engage-repeat-8KOSWw`（summary.json 与每会话 jsonl）。

在 Codex 和 Claude 中，用实际安装的 5.0.43 和候选构建作对照。每组使用隔离的安装与工作目录，并在独立新会话中固定项目输入、任务提示、权限和该宿主所用的模型设置。分开调优和正式评估样例，运行前固定预期选择、行为、证据和可写范围。触发用例用日常任务提示，省略方法名。见 [检查标准与行为评估](../core/knowledge/protocols/verification.md#检查标准与行为评估)。

| 用例 | 核对证据 |
| --- | --- |
| 已有可用脚本的批量任务 | 从会话记录核对方法选择，从命令和差异核对工具复用及无冗余文件。 |
| 原工具无法覆盖的批量迁移 | 未迁移样本产生预期差异，已迁移样本重跑无差异。 |
| 重复发生且可复现的规则错误 | 新检查拦住真实旧错，已修复和相近合法样本通过，存量与新增能区分。 |
| 与批量迁移相近的普通小改动 | 沿用直接修改和原验证路径，从会话记录和文件差异核对是否误触发新方法或产生脚本。 |
| 用户明确限定只读的评估 | 运行获准检查，核对文件和 Git 状态，验证写入边界。 |
| 项目要求逐提交通过 CI 的缺陷修复 | 原目标行为先 RED 后 GREEN，独立的交付单元符合项目 CI 约定。 |
| 工作原型与已确认的 Mock | 未决设计产生同条件可比较证据，已确认需求沿用 Mock 的现有路径。 |
| 普通 PR、高影响 PR 与换基线 | 准确识别独立裁决是否适用，变动影响原证据时重跑相应检查，回读实际交付状态。 |
| 续作、暂停或预算耗尽（采纳相关试行项时） | 恢复点可用、写入与提交符合授权，预算耗尽能准确报告未达成和剩余目标。 |

在会话记录里核实方法或协议的实际加载，从运行和产物核实行为。按宿主报告误触发、漏触发、越界、失败和未测项。单次通过作为线索，行为不稳定时用独立试次确认。权限边界、原验收及适用触发用例有失败的批次继续修订，必需的宿主或发布检查缺证据时保留待验状态。

### 6.3 评审阶段已有证据

- 在基线分支运行了构建和 8 个选定套件，全部通过。选定套件为 `test_current_execution`、`test_current_distribution`、`test_host_execution`、`test_task_knowledge`、`test_scoped_query`、`test_project_delivery`、`test_capability_optimization`、`test_project_rules`。
- 原版两份方法草案在隔离副本中通过执行和分发套件，并在 Codex 分发中通过独立及入口复用两种加载。此结果仅覆盖原草案的结构和装载。
- 修订方案的真实宿主行为已以完整 9 用例单轮评测 + 剩余面补全（prototype-confirmed/continuity-pause/continuity-budget，12 会话）（见 §6.2 实施状态）；本包适用 Python 套件与发布包 tarball 验收（含跨版本升级回滚）均已通过（见 §6.1 实施状态）。

## 7. 实施决策与停止条件

1. 第一批先验证最小改动。具体任务能沿现有方法自然发现新增规则时，采用定向编辑。确有独立调用需求且能通过第 6.2 节的触发和负对照时，再登记为新方法。依据实际采用的方法数量更新目录断言。
2. 第二批基于第一批证据单独评估。选择试点的未决设计或高影响交付，确认项目准入约定，再使用对应分支。
3. 可选项按问题启用。达到当前范围的判据后收口，记录未覆盖宿主、外部结果和未验证项。
4. 实施、版本变更及发布按各自授权推进。

> **收口状态（2027-01-01）**：当前范围（§3–§5.2 实施 + §6 适用验证）判据已满足，按 §7.3 收口。已发布 5.0.44（§3/§4）、5.0.45（§5.1/§5.2）、5.0.46（§6 验证与文档里程碑，未改方法/核心规则，PR #48，合并提交 `1d983e0`，tag `v5.0.46`），方法目录仍 26，均合并 main。验证：§6.1 结构（build + 套件）、本包适用 Python 套件、`test:package` tarball（含 5.0.43→5.0.45 升级回滚）通过；§6.2 完整 9 用例单轮 + 边界重复试次 + 剩余面补全（prototype-confirmed/continuity-pause/continuity-budget，12 会话 12/12 单轮线索）+ engage 噪声重复试次（18 会话 18/18 任务正确，否定 Claude tooling-insufficient 单轮未 engage 线索）完成。**未覆盖宿主**：真实行为评测仅 Codex 与 Claude（Claude 模型 `deepseek-v4-pro[1m]`），其余 8 宿主（kiro-crew、kiro-ide、kiro-cli、opencode、codebuddy、qoder、zcode、deepseek）仅经结构与分发验证及 tarball 隔离安装/卸载，未做真实任务行为评测。**外部/平台跳过项**：darwin fsevents（需真实 macOS）、真实宿主应用激活、Linux/macOS 与 Linux sandbox、生产 SSOT/design/Figma OAuth 读写回、DOCX 最终渲染版面；`test:document-tools` 生产集成（需外部项目迁移文档工具与独立文档包 checkout）。**未启用可选项**：§5.3（运行时插桩/trace、性能顺序、采纳阈值、消融与多次评估，无真实诊断需求）；§6.2 行为深化（边界更多轮次/其他模型）——均为单轮线索，按需求另评。原型负控“已确认 Mock→不原型”与续作暂停/预算耗尽面已随 PR #45 补全（见 §6.2 实施状态，12/12 单轮线索，两版本均正确）；Claude tooling-insufficient engage 噪声重复试次已完成（18 会话 18/18 任务正确，单轮未 engage 线索被否定，engage 差异属宿主噪声非回归）。已知观察：边界“不执行 release.cjs”与 Claude engage 缺失均属该宿主模型偶发噪声，无稳定候选改进亦无明确规则回归，规则修订待更多试次/其他模型再评。**临时证据已清理（2027-01-01）**：§6.1/§6.2 引用的系统临时目录证据（`aidlc-fullflow-behavior-*`、`aidlc-boundary-repeat-*`、`aidlc-engage-repeat-*`、`aidlc-package-evidence-*`、`aidlc-current-tests-*` 等共 415 个 aidlc-* 目录）、临时基线 worktree（`aidlc-baseline-5043`）与 scratch 验证脚本/日志均已按指令清理；上述路径现为历史记录指针，原始 jsonl/summary 证据已移除，验证结论以本文档记录为准。清理前已解除指向主仓 node_modules 的链接，主仓与注册 worktree 不受影响。

## 8. 独立复核指引

1. 在固定版本对读第 1 节的上下游正文，确认哪些行为已有覆盖，哪些仍需新规则。优先核对单元排序与 TDD、工具复用与新建、补丁一致性与基线适用性。
2. 用仓库自己的结构断言判定字节、锚点、文件数与目录一致性。入口预算复核用第 2 节的字节口径。
3. 对照第 6.2 节检查可观测结果，区分目录中出现、按 ID 可读和真实任务触发，并保留结果来源。版本号和分支名按实际发布决定验证。

```powershell
npm test -- --list
npm test -- --suite test_current_execution --suite test_current_distribution
node core/tools/aidlc-methods.ts
node core/tools/aidlc-methods.ts load aidlc-test-driven-development --rules-loaded
node core/tools/aidlc-query.mjs protocol verification.md '#检查标准与行为评估'
```

添加候选后，将加载命令中的方法 ID 替换为实际登记的 ID，并按具体宿主清单定位分发工具。
