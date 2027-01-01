# AIDLC 全流程优化实施方案（对照 pstack）

> 基线：loeyae-aidlc-v2 源码 5.0.43（分支 `release/5.0.43`），评估日期 2027-01-01。
> 对照对象：pstack 整仓 commit `6806285`（cursor/plugins，60 个 skill：22 playbooks + 24 principles + 路由/独立 skill）。
> 本文是**待评估实施方案**，纳入版本控制（`docs/`），不作为现行规则；落地以各档 release 分支为准。
> 文中所有 AIDLC 断言均给出文件/行号来源，所有 pstack 机制给出 skill 路径，便于其他模型或工具独立复核。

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

### 1.2 AIDLC 已吸收的 pstack 机制（不重复引入）

核对实际正文后确认以下已有等价或更强实现：

| pstack 机制 | AIDLC 等价实现（来源） |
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
| interrogate（发现运行证实才存活、只报不修） | `core/skills/aidlc-code-review/SKILL.md:15` |
| figure-it-out 谓词核心（可证伪判据/量化范围/风险最高先做/验证先于实施/不放宽） | `core/knowledge/protocols/task-routing.md:5` |
| guard-the-context-window 核心 | `verification.md:3-7`（限定读取）+ 按需锚点加载 |

### 1.3 AIDLC 结构性优势（pstack 不及）

1. **授权与所有权保护**：外部写入/提交/推送/合并/部署/破坏性操作须具体授权；外部资料、测试、摘要不能授权；保护他人改动与未知进程（`host-execution.md:13`）。pstack `never-block-on-the-human` 更激进。
2. **证据化收口投影**：`completion.md` 区分 measured/inferred/guess、收口与待验、用户决策项单列。
3. **多宿主一致性**：10 宿主分发 + 结构化测试。pstack 深度绑定 Cursor（cloud agent、`/loop`、cursor-team-kit、gh/origin、Bun watcher），模型路由外置 `pstack-models.mdc`，**不自包含**。
4. **上下文经济由设计保证**：最小入口（<2400B）+ 按需锚点查询 + 自动生成目录。
5. **业务前半程**：PRD 合成、用户故事、估算、排期、AC。
6. **可移植项目规则适配**：`.agents/rules` front-matter + tools/mcp 适配。
7. **变更管理**：design-clarification、change-request-process、prd-patch。

### 1.4 真实差距（pstack 有、AIDLC 缺或弱）

| 编号 | 差距 | pstack 来源 | 性质 |
|---|---|---|---|
| 差距1 | 通用「造杠杆」工具优先纪律 | `principle-build-the-lever` | 清晰空白 |
| 差距6 | 把教训编码进结构（最高层级阶梯+棘轮+规则↔执行者表） | `correct`、`principle-encode-lessons-in-structure`、`no-prose` | 清晰空白 |
| 差距2 | 提交/PR 排序 + 非作者运行裁决 + PR 正文结构 | `principle-sequence-verifiable-units`、`playbooks/shipping.md`、`opening-a-pr.md`、`bug-fix.md` | 流程级（部分属宿主） |
| 差距3 | 工作原型探索设计空间（可抛弃竞争原型定决策） | `playbooks/prototype.md`、`principle-exhaust-the-design-space` | 流程级 |
| 差距4 | 谓词驱动持续实验循环（冻结夹具+保持/回退+尝试下限） | `playbooks/hillclimb.md`、`autonomous-run.md` | 较窄（谓词核心已在 task-routing） |
| 可选 | 审计轨迹作为一等产物 | `show-me-your-work` | 增强（决策日志已设为可选） |
| niche | 活体/trace 取证、性能 mantra、高级 eval 统计、comment 卫生、文风 | `runtime-forensics`、`trace-forensics`、`perf-issue`、`eval`、`no-comments`、`unslop` | 锦上添花 |

**总体判断**：AIDLC 在授权保护、收口投影、多宿主一致、上下文经济、业务前半程上优于 pstack；验证/设计/调试/重构/测量严谨度经前几档移植后已不逊于 pstack。真实空白集中在差距 1/6/2/3/4，多与「执行/调度归宿主」边界相邻——借入只取流程级纪律，不把宿主机制或模型分工写回 AIDLC。

---

## 2. 硬约束（落地前必须遵守）

| 约束 | 来源 | 影响 |
|---|---|---|
| 入口渲染 <2400B（Claude 现 2379，余量 ~21B） | `tests/test_current_distribution.ts:15` | **新纪律一律走按需方法/协议，不改 `host-execution.md` 入口正文**（内联进全部 10 宿主） |
| 目录计数硬编码 26（两处） | `tests/test_current_execution.ts:41`、`tests/test_current_distribution.ts:98` | 每增方法同步改这两处 |
| `methods.md`/`methods.json` 由 build 生成 | `scripts/generate-methods.ts` | 新增 SKILL.md 后跑 build 自动登记；索引一致性由 `test_current_execution.ts:42-44` 校验 |
| task-routing 导航固定 3 节 + 精确链接表 | `tests/test_current_distribution.ts:48-55` | **不改路由链接**；新方法靠 catalog/description/triggers 发现 |
| 每方法须 standalone 行 | `tests/test_current_execution.ts:54` | 模板：`<!-- aidlc:standalone -->仅独立调用且缺共用规则时补读[共用规则](../../knowledge/protocols/host-execution.md)。` |
| 协议链接须带锚点（host-execution.md 除外） | `tests/test_current_distribution.ts:260-262` | 新协议段须可锚点取段 |
| dist 每宿主文件数 <75 | `tests/test_current_distribution.ts:249` | 增方法后复核 |
| 执行/调度/模型分工归宿主/Orca；提交/推送/合并须授权；决策日志可选 | 入口规则 + 用户既定决定 | 只取流程级纪律 |

---

## 3. 第一档（→ 5.0.44）：清晰空白、低风险

### 3.1 差距1 造杠杆 → 新方法 `aidlc-tooling-first`

**新建** `core/skills/aidlc-tooling-first/SKILL.md`，提议正文：

```markdown
---
name: aidlc-tooling-first
description: "非平凡的批量编辑、迁移、分析或检查先造可重跑工具，先手工做第一单元再用工具证明，确定性工具优于并行摊派。"
triggers: 造杠杆, 工具优先, 批量编辑, 批量迁移, codemod, 脚本化, 可重跑检查, build the lever, tooling first
---
# 工具优先
<!-- aidlc:standalone -->仅独立调用且缺共用规则时补读[共用规则](../../knowledge/protocols/host-execution.md)。
非平凡工作（批量编辑、迁移、分析、检查）造做这件事或证明这件事的工具（codemod、脚本、生成器或可重跑检查），不手工逐个做。门槛是平凡与否，不是重复次数；仅两三处显然编辑可跳过。
- 先手工做第一个单元，再造工具并在该单元上重跑证明，使其可安全重跑。
- 确定性工具优于并行摊派；确需摊派时把配方、验证契约和边界写成委托方只读不改的 skill，协作按[协作边界](../../knowledge/protocols/permissions.md#协作边界)。
- 应用本方法产出一个文件：diff 里没有脚本、codemod、生成器或委托 skill 即未应用。造最小脚本，不造框架。
- 工作超出本次会话且获准提交时把工具纳入交付；沿用原命令和参数复验工具产物。
```

- **结构影响**：catalog 26→27；改两处计数断言；build 生成索引；无入口/路由改动。
- **命名备选**：`aidlc-reusable-tooling`、`aidlc-build-the-lever`（后者为隐喻，AIDLC 倾向字面命名）。

### 3.2 差距6 编码教训 → 新方法 `aidlc-encode-lessons`

**新建** `core/skills/aidlc-encode-lessons/SKILL.md`，提议正文：

```markdown
---
name: aidlc-encode-lessons
description: "把重复出现的纠正按最高有效层级编码进结构（架构→类型→lint→测试→文档），用真实过往错误证明检查有效，维护规则与执行者对照。"
triggers: 教训编码, 结构化防错, 重复错误, 规则治理, 棘轮, encode lessons, correct, structural encoding
---
# 教训编码
<!-- aidlc:standalone -->仅独立调用且缺共用规则时补读[共用规则](../../knowledge/protocols/host-execution.md)。
同一类错误出现两次即成类。按最高有效层级修，固定阶梯：架构（每个状态一个所有者、每件事一种支持做法、隐藏内部使错误导入失败、单一事实源）→ 类型（坏状态写不出）→ lint/CI（报错点名该用的文件、类型或函数；已有模式用棘轮，只在新增时失败）→ 测试（行为破坏仍过、或仅内部变就失败的测试要修或删）→ 文档/规则（仅判断类，最后）。
- 每个新检查须证明在真实过往错误上失败；本地与 CI 跑同一命令。
- 例外放在出错行，附理由、过期日期和人的批准。
- 维护规则↔执行者对照表；纠正时既修错误也补规则，已有未执行规则算重复，同批按最高层级修；错误不再可能发生即删规则。
- 结构能修就只用结构修，指令是症状。涉及项目规则按[规则声明和匹配](../../knowledge/protocols/project-rules.md#规则声明和匹配)落位。
```

- **结构影响**：catalog 27→28；改两处断言。
- **备选**：并入 `capability-optimization`（省一个方法，但其 scope 偏 AIDLC 能力；项目仓库防错用独立方法更贴切）。**推荐独立方法**。

### 3.3 续作小补 → 协议句

`core/knowledge/protocols/project-continuity.md#继续未完成工作`（或 `#恢复当前目标`）加一句：**长转录在子代理解析，主线程只留缩减时间线**。无 catalog/路由改动。

### 3.4 暂停小补 → 方法/协议句

`core/skills/aidlc-handoff/SKILL.md` + `project-continuity.md` 加干净停点：**获准提交时以单一 `wip:` 提交固化未提交改动（坏树一行说明），离上下文写恢复笔记（意图/进度/已验/状态/下一步/关键文件/坑）；暂停不做不可逆动作**。尊重授权，无新锚点。

**第一档验证**：`npm run build:all` → `npm test -- --suite test_current_execution --suite test_current_distribution --suite test_host_execution --suite test_task_knowledge --suite test_scoped_query`；入口字节复核（应仍 2379）；新方法按名 load；dist 文件数复核。
**版本/提交**：5.0.43→5.0.44（7 个版本文件），CHANGELOG 增 5.0.44 节，新建 `release/5.0.44` 分支提交（推送须授权）。

---

## 4. 第二档（→ 5.0.45）：流程级纪律（界定宿主边界）

### 4.1 差距2 提交/PR 排序 + 非作者裁决 + PR 正文 → 定向编辑（推荐，不新增方法）

- `core/skills/aidlc-unit-generation/SKILL.md` 加：**交付按可验证单元排序——失败测试先于修复、删除先于重塑、基线先于处理，每个提交独立可验证；工具做编辑也跑每单元检查**。
- `core/skills/aidlc-handoff/SKILL.md`（或交付方法）加 **PR 正文结构**：`type(scope): subject` 命名真实符号；<40 行，`## Why / What changed / Scope / Tradeoffs / Blast Radius / Verification`，空节省略。
- `core/skills/aidlc-acceptance-validation/SKILL.md` + `aidlc-code-review/SKILL.md` 加：**落地裁决须来自未编写该代码者的真实运行（PASS/PASS+NOTES/FAIL），CI 绿与 bot 批准不构成裁决；裁决覆盖补丁，换基线后核对 `git patch-id` 仍描述当前代码；合并后回读确认真合并（命令报成功可能仅排队）**。
- **边界**：提交/推送/合并的**执行机制归宿主且须授权**；本档只写纪律，不写宿主操作脚本。
- **备选**：独立方法 `aidlc-delivery-sequencing`（更连贯但增计数）。**推荐定向编辑**（与现有方法重叠多，轻量）。

### 4.2 差距3 工作原型 → 扩展 `aidlc-application-design`（推荐，不新增方法）

`core/skills/aidlc-application-design/SKILL.md` 加探索分支：**新颖/手感型决策无先例时，先在隔离 scratch 目录造 2–3 个可抛弃竞争原型（最轻栈、无生产框架/测试/抽象），多变体放一个切换器后，观察即测试，定下方向再交真实设计/实现；无决策即无原型**。Mock 机制复用 `aidlc-ui-mock-design`。
- **备选**：独立方法 `aidlc-prototype-exploration`。**推荐扩展 application-design**。

**第二档验证**：build:all → `--suite test_current_execution --suite test_current_distribution --suite test_project_delivery`（视触及加 `test_capability_optimization`）；无新方法及路由改动，计数断言不变。
**版本**：5.0.45，CHANGELOG，`release/5.0.45`。

---

## 5. 第三档（→ 5.0.46，可选）：较窄/增强

### 5.1 差距4 谓词循环 → 扩展 `aidlc-capability-optimization`

加持续优化分支：**先定可检验停止谓词（目标+尝试次数下限防早胜）→ 造测量夹具证明灵敏度后冻结（打印错误数与工作量、中位数 N）→ 一次一改一测，过噪声且回归门绿才保留否则全回退 → 平台期换类别而非停 → 绝不放松谓词**。
- 注：figure-it-out 谓词核心已在 `task-routing.md:5`；唤醒/调度归宿主/Orca；**决策日志保持可选**。

### 5.2 审计轨迹可选增强 → `project-continuity.md#决策日志`

enrich：append-only TSV、证据用指针（SHA/PR/`file:line`）、run-boundary `start` 行做多代理归属、supersede 不编辑历史、收尾对照转录审计。**保持可选**；异厂商复核归 Orca，不写模型映射。

### 5.3 niche 各一句

- `aidlc-systematic-debugging`：活体插桩优先于源码空想；trace 转可查询形状再读；无符号映射不算诊断。
- `verification.md#性能数字`：性能 mantra cheapest-first 阶梯（不做→不重复→少做→晚做→并发→更便宜），早档达标即停。
- `verification.md#检查标准与行为评估`：预注册 promote 阈值、ablation leave-one-out、k≥2 试验 pass^k、intention-to-treat。
- comment 卫生 / unslop 文风：**暂不引入**（非核心流程，低优先）。

**第三档验证**：build:all → `--suite test_current_execution --suite test_current_distribution --suite test_capability_optimization --suite test_scoped_query --suite test_project_rules`。
**版本**：5.0.46，CHANGELOG，`release/5.0.46`。

---

## 6. 统一验证清单（每档执行后）

1. `npm run build:all`（重生成 catalog + 10 宿主 dist）。
2. `npm test -- --suite <相关结构套件>`（runner 自动先 build；套件名见 `scripts/core-test-suites.json`）。
3. 入口字节：`grep -rl '共用规则已内嵌' dist | xargs wc -c` 复核 <2400（无入口改动应不变）。
4. catalog 计数断言已同步；新方法按名 `load`/`read` 正常；standalone 行合规。
5. dist 每宿主文件数 <75；协议链接锚点可解析。
6. **本地不可跑/未跑须标注**：4 个 Python 套件（`test_docx_tool_fixture`/`test_docx_inspect`/`test_docx_beautify`/`test_export_cli`，本机仅 Store Python 占位）；`npm run test:package` 未跑。不得报为已验证通过。

## 7. 风险与停止条件

- 任何触及 `host-execution.md` 的改动必须复核入口 <2400，否则回退或改用按需方法。
- 若改 `task-routing.md` 链接，必须同步 `targets` 表 + codex `get()` 校验；本方案默认不改路由。
- 增方法后复核 dist <75。
- 满足该档验收（结构套件通过 + 入口/导航/计数稳定）即停，不追加无关优化。

## 8. 待决策点

1. **执行哪几档**：仅第一档 / 第一+二档 / 全部。
2. **差距2、差距3**：定向编辑（推荐，轻量）还是独立方法（更连贯，增计数）。
3. **差距6**：独立方法 `aidlc-encode-lessons`（推荐）还是并入 `capability-optimization`。
4. 方法命名（`aidlc-tooling-first` / `aidlc-encode-lessons` 为提议，可改）。

---

## 9. 评估指引（给其他模型或工具）

独立评估本方案时，建议按以下维度核对，**不要只看结论，要跑命令/读文件验证**：

### 9.1 核对硬约束是否真实
- 入口字节限制：读 `tests/test_current_distribution.ts:15`；实测 `grep -rl '共用规则已内嵌' dist | xargs wc -c`。
- 计数断言：读 `tests/test_current_execution.ts:41`、`tests/test_current_distribution.ts:98`。
- 导航固定链接：读 `tests/test_current_distribution.ts:48-55` 与 `core/knowledge/protocols/task-routing.md`。
- 结构套件：`npm test -- --suite test_current_execution --suite test_current_distribution`（会自动先 build）。

### 9.2 核对「已吸收」断言（避免重复引入）
逐条读 §1.2 给出的 AIDLC 文件/行号，对照 pstack 对应 skill（commit `6806285`），判断是否真等价。重点：
- `aidlc-code-review/SKILL.md:13,15` vs `blast-radius`/`interrogate`。
- `aidlc-application-design/SKILL.md:15` vs `arena`。
- `verification.md:26-28,38-44` vs `benchmark-checklist`/`eval`。
- `task-routing.md:5` vs `figure-it-out`。

### 9.3 核对差距是否真实存在
读 §1.4 各差距对应的 AIDLC 现状文件，确认确实缺失（而非已覆盖）：
- 差距1：AIDLC 无通用工具优先纪律（仅 verification-harness 专用 + capability-optimization 元能力）。
- 差距6：`aidlc-capability-optimization/SKILL.md` 无最高层级阶梯/棘轮/规则↔执行者表。
- 差距2：`aidlc-unit-generation/SKILL.md` 无提交排序；无 PR 正文结构；独立复审是风险/授权触发而非通用落地裁决门。
- 差距3：`aidlc-application-design/SKILL.md:15` 是纸面多候选；`aidlc-ui-mock-design` 是已确认行为的生产向 Mock；缺可抛弃竞争原型探索。
- 差距4：`aidlc-capability-optimization` 是一次性修复；缺冻结夹具+保持/回退+尝试下限循环。

### 9.4 评估维度
- **必要性**：每个差距是否值得引入，还是已吸收/属宿主/过窄。
- **最小性**：是否优先定向编辑而非新增方法；是否避免顺手重构。
- **结构兼容**：是否守住入口字节、计数断言、导航链接、standalone、dist <75。
- **边界**：是否把执行/调度/模型分工留给宿主/Orca；提交/推送/合并是否仍须授权；决策日志是否保持可选。
- **可验证性**：每档是否有明确结构套件验证；未跑项是否如实标注。

### 9.5 复核命令速查
```bash
npm run build:all
npm test -- --list                       # 列出全部套件名
npm test -- --suite test_current_execution --suite test_current_distribution
grep -rl '共用规则已内嵌' dist | xargs wc -c   # 入口字节
node core/tools/aidlc-methods.ts         # 目录（应含新方法）
node core/tools/aidlc-methods.ts load aidlc-tooling-first --rules-loaded
```