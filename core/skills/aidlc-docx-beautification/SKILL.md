---
name: aidlc-docx-beautification
description: "独立 DOCX 检查与保守美化能力：只修改关系解析出的 styles Part，报告直接格式覆盖率并验证所有非样式内容不变；不负责 AI-DLC 阶段路由和完成判定。"
triggers: DOCX 美化, Word 美化, 文档美化, DOCX 检查, Word 样式, docx beautify, docx inspect, docx validate, professional-zh
---

# DOCX 保守美化能力

<!-- aidlc:standalone -->仅独立调用且缺共用规则时补读[共用规则](../../knowledge/protocols/host-execution.md)。

## 定位

独立检查或美化现有 DOCX，只调整样式。用 `tools show document.docx-style` 核对项目实现、参数和平台。原迁移工具支持 Windows x64，缺实现或平台报 `NEEDS_CAPABILITY`。inspect 和 beautify 使用项目工具与已审核完整 Git 提交，validate 用 Core OPC verifier。

## 输入与写入边界

输入为绝对路径。写入须获授权，并提供不同于源文件的绝对输出路径。已有目标仅在明确授权替换时使用 `--force`。临时产物在会话 scratch 或指定位置保留，保护源文件和业务文档。样式选 `professional-zh` preset 或允许列表内的 JSON Style Spec，二者互斥。

## 标准流程

先 inspect 查 OPC、安全、正文统计及样式/直接字体和 theme-font 引用。再 dry-run 核对角色映射、跳过角色、直接格式覆盖率及预计有效覆盖率。获准后写新文件，并用 validate 对照源文件。

```bash
docx_tool=(--project "$DOCX_PROJECT" --tool document.docx-style --revision "$DOCX_TOOL_REVISION")
loeyae-aidlc docx inspect "/absolute/path/input.docx" "${docx_tool[@]}" --json
loeyae-aidlc docx beautify "/absolute/path/input.docx" "${docx_tool[@]}" --preset professional-zh --dry-run --json
loeyae-aidlc docx beautify "/absolute/path/input.docx" "${docx_tool[@]}" --preset professional-zh --output "/absolute/path/output.docx" --json
loeyae-aidlc docx validate "/absolute/path/output.docx" --against "/absolute/path/input.docx" --json
```

自定义样式把 `--preset professional-zh` 换成 `--style-spec "/absolute/path/style-spec.json"`。禁止绕过保守变换契约、访问外部 relationship、上传文档或提交 Git。工作输出限本次操作与证据。

## 保守变换契约

只允许由主文档 relationships 解析并通过 Content Types 验证的 styles Part 变化。保留完整条目、全部非样式字节、正文和直接格式，包含修订、批注与媒体。角色依据 `w:name` 与类型。Core 校验 Style Spec、输入绑定及候选，固定实现和输入后写入，保留异常时的恢复路径。

## 状态与验收

dry-run 为 `DRY_RUN`，写入及独立校验通过为 `STATIC_PASS`。照录 coverage 与 warnings。视觉状态按 Word 或 LibreOffice 实际打开或渲染取证，未执行为 `not_run`。品牌合规和字体可用性按实际品牌包和环境取证，普通 inspect 或授权自定义样式可独立执行。

## 输出

记录输入及输出绝对路径和 SHA-256、样式来源、映射、覆盖、变更 Part、不变量、视觉状态、警告和 Git 提交状态。本操作与外部交付完成分别记录。

## 文档导出边界

`loeyae-aidlc export --tool document.render --revision <已审核完整提交>` 用于 Markdown→DOCX/PDF 及 SVG→PNG。Core 固定输入与本地依赖并校验候选。页面版式按实际打开或渲染验收。
