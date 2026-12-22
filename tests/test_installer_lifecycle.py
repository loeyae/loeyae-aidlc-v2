"""Installer ownership, transaction, and uninstall lifecycle tests."""

import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
NODE_COMMAND = os.environ.get("NODE", "node")
NODE = shutil.which(NODE_COMMAND) or NODE_COMMAND
SCRATCH_ROOT = Path(os.environ.get("KIROCREW_SCRATCH") or os.environ.get("TMPDIR") or tempfile.gettempdir())


def run_cli(home: Path, args: list, extra_env=None) -> subprocess.CompletedProcess:
    env = os.environ.copy()
    env["HOME"] = str(home)
    # Windows host CLIs (and os.homedir()) resolve the profile from USERPROFILE, not HOME. Without this a
    # real host CLI found on PATH would register test fixtures into the developer's own configuration.
    env["USERPROFILE"] = str(home)
    env["DSH_HOME"] = ""
    env["AIDLC_INSTALL_STATE_DIR"] = str(home / ".config" / "loeyae-aidlc" / "installations")
    if extra_env:
        env.update(extra_env)
    return subprocess.run(
        [NODE, str(ROOT / "bin" / "cli.js"), *args],
        cwd=ROOT,
        env=env,
        capture_output=True,
        text=True,
    )


def assert_qoder_cn_knowledge_links(home: Path) -> None:
    skill = home / ".qoder-cn" / "skills" / "loeyae-aidlc" / "SKILL.md"
    assets = home / ".config" / "loeyae-aidlc" / "host-assets" / "qoder" / "user" / "loeyae-aidlc"
    def linked_paths(document: Path) -> set:
        return {(document.parent / link.split("#", 1)[0]).resolve()
                for link in re.findall(r"\]\(([^)]+)\)", document.read_text(encoding="utf-8"))
                if not re.match(r"(?:[a-z][a-z\d+.-]*:|#)", link, re.I)}

    routing = assets / "knowledge/protocols/task-routing.md"
    entry_targets = linked_paths(skill)
    assert routing.resolve() in entry_targets
    assert (assets / "knowledge/methods.md").resolve() in entry_targets
    assert (assets / "knowledge/protocols/permissions.md").resolve() in entry_targets
    for relative in ["task-routing.md", "project-rules.md", "design-clarification.md",
                     "verification.md", "project-continuity.md", "completion.md"]:
        target = assets / "knowledge/protocols" / relative
        assert target.resolve() in entry_targets | linked_paths(routing), f"native install must resolve {relative}"
        assert target.read_bytes() == (ROOT / "core/knowledge/protocols" / relative).read_bytes()
    assert (assets / "knowledge/protocols/host-execution.md").read_bytes() == (
        ROOT / "core/knowledge/protocols/host-execution.md").read_bytes()
    def resolve_links(text: str, base: Path) -> str:
        def resolve_link(match):
            link = match.group(1)
            if re.match(r"(?:[a-z][a-z\d+.-]*:|#)", link, re.I):
                return match.group(0)
            location, marker, anchor = link.partition("#")
            return f"]({(base / location).resolve()}{marker}{anchor})"
        return re.sub(r"\]\(([^)]+)\)", resolve_link, text)
    rules = (assets / "knowledge/protocols/host-execution.md").read_text(encoding="utf-8").strip()
    rules = re.sub(r"^# ", "## ", rules, flags=re.M)
    entry = skill.read_text(encoding="utf-8")
    assert "{{" not in entry, "native installation must assemble the entry template"
    assert resolve_links(entry, skill.parent).count(resolve_links(rules, assets / "knowledge/protocols")) == 1


def write_node_stub(path: Path, body: str) -> Path:
    """Write a fake host CLI as a Node script that runs on every platform.

    The shebang is the absolute node path, so POSIX execs it directly (PATH may be isolated) and the
    installer's Windows ``hostCliInvocation`` recognises it as a node script and runs it via node.
    On Windows a ``<name>.cmd`` shim is added so PATHEXT-based discovery (``commandOnPath``) finds it.
    """
    prologue = (
        "const fs = require('fs');\n"
        "const args = process.argv.slice(2);\n"
        "const env = process.env;\n"
        "const log = (file, line) => fs.appendFileSync(file, line + '\\n');\n"
        "const read = (file) => (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null);\n"
        "const remove = (file) => fs.rmSync(file, { force: true });\n"
    )
    path.write_bytes(f"#!{NODE}\n{prologue}{body}".encode("utf-8"))
    path.chmod(0o755)
    if os.name == "nt":
        path.with_name(f"{path.name}.cmd").write_bytes(f'@"{NODE}" "%~dp0{path.name}" %*\r\n'.encode("utf-8"))
    return path


def write_fake_host_command(directory: Path, name: str, exit_code: int = 0) -> Path:
    return write_node_stub(directory / name, f"process.exit({exit_code});\n")


def isolated_host_env(root: Path, fake_bin: Path) -> dict:
    applications = root / "Applications"
    applications.mkdir(exist_ok=True)
    return {
        "PATH": f"{fake_bin}{os.pathsep}/usr/bin:/bin",
        "AIDLC_APPLICATIONS_ROOT": str(applications),
        "KIROCREW_HOME": "",
        "KIROCREW_VENV": "",
        "LOCALAPPDATA": "",
        "ProgramW6432": "",
        "ProgramFiles": "",
        "ProgramFiles(x86)": "",
        # Windows restores ProgramFiles/ProgramW6432/ProgramFiles(x86) to the live system values in every
        # child process regardless of what the parent sets, so clearing them above cannot stop the CLI
        # from seeing the real C:\Program Files (and any machine-level host installed there). This
        # non-protected override reaches the child and, when empty, suppresses machine-wide roots so
        # detection stays isolated from host state; tests that exercise machine detection set it to a
        # fake Program Files tree.
        "AIDLC_PROGRAM_FILES_ROOTS": "",
    }


def tree_digest(root: Path) -> str:
    digest = hashlib.sha256()
    for path in sorted(root.rglob("*")):
        relative = path.relative_to(root).as_posix()
        digest.update(relative.encode() + b"\0")
        if path.is_file():
            digest.update(hashlib.sha256(path.read_bytes()).digest())
    return digest.hexdigest()


def write_recognized_legacy_runtime(target: Path, note: str = "preserve legacy customization") -> Path:
    graph = target / "tools" / "data" / "stage-graph.json"
    graph.parent.mkdir(parents=True)
    graph.write_text(json.dumps({
        "version": "2.0.2",
        "stages": [{"slug": "workspace-detection"}],
    }))
    marker = target / "user-note.txt"
    marker.write_text(note)
    return marker


def write_fake_plugin_hosts(root: Path) -> dict:
    fake_bin = root / "plugin-host-bin"
    fake_bin.mkdir(exist_ok=True)
    codebuddy_log = root / "codebuddy-commands.log"
    codebuddy_market_state = root / "codebuddy-market-state"
    codebuddy_plugin_state = root / "codebuddy-plugin-state"
    codebuddy = write_node_stub(fake_bin / "codebuddy", (
        "log(env.CODEBUDDY_LOG, `${process.cwd()}|${env.CODEBUDDY_CONFIG_DIR || ''}|${args.join(' ')}`);\n"
        "const [a1, a2, a3] = args;\n"
        "if (a1 === 'plugin' && a2 === 'validate') {\n"
        "  if (env.CODEBUDDY_FORCE_HEADLESS_BUNDLE !== '1' || env.CODEBUDDY_VALIDATE_MODE === 'crash') {\n"
        "    console.error(\"Error: Cannot find module '../dist/codebuddy'\");\n"
        "    process.exit(1);\n"
        "  }\n"
        "  if (env.CODEBUDDY_VALIDATE_MODE === 'fail') {\n"
        "    console.log('\\u2718 Validation failed');\n"
        "    process.exit(0);\n"
        "  }\n"
        "  console.log('\\u2714 Validation passed');\n"
        "  process.exit(0);\n"
        "}\n"
        "if (a1 === 'plugin' && a2 === 'marketplace' && a3 === 'list') {\n"
        "  const name = read(env.CODEBUDDY_MARKET_STATE);\n"
        "  console.log(JSON.stringify(name === null ? [] : [{ name }]));\n"
        "  process.exit(0);\n"
        "}\n"
        "if (a1 === 'plugin' && a2 === 'marketplace' && a3 === 'add') fs.writeFileSync(env.CODEBUDDY_MARKET_STATE, args[5] || '');\n"
        "if (a1 === 'plugin' && a2 === 'marketplace' && a3 === 'remove') remove(env.CODEBUDDY_MARKET_STATE);\n"
        "if (a1 === 'plugin' && a2 === 'list') {\n"
        "  const ref = read(env.CODEBUDDY_PLUGIN_STATE);\n"
        "  console.log(JSON.stringify(ref === null ? [] : [ref]));\n"
        "  process.exit(0);\n"
        "}\n"
        "if (a1 === 'plugin' && a2 === 'install') fs.writeFileSync(env.CODEBUDDY_PLUGIN_STATE, a3 || '');\n"
        "if (a1 === 'plugin' && a2 === 'update' && env.CODEBUDDY_UPDATE_FAIL === '1') process.exit(31);\n"
        "if (a1 === 'plugin' && a2 === 'uninstall') remove(env.CODEBUDDY_PLUGIN_STATE);\n"
        "process.exit(0);\n"
    ))

    qoder_log = root / "qoder-commands.log"
    qoder_plugin_state = root / "qoder-plugin-state"
    qoder = write_node_stub(fake_bin / "qoder", (
        "log(env.QODER_LOG, `${process.cwd()}|${args.join(' ')}`);\n"
        "const [a1, a2] = args;\n"
        "if (a1 === 'plugins' && a2 === 'list') {\n"
        "  console.log(JSON.stringify(fs.existsSync(env.QODER_PLUGIN_STATE) ? ['loeyae-aidlc@local'] : []));\n"
        "  process.exit(0);\n"
        "}\n"
        "if (a1 === 'plugins' && a2 === 'install' && env.QODER_INSTALL_FAIL === '1') process.exit(32);\n"
        "if (a1 === 'plugins' && a2 === 'install') fs.writeFileSync(env.QODER_PLUGIN_STATE, '');\n"
        "if (a1 === 'plugins' && a2 === 'uninstall') remove(env.QODER_PLUGIN_STATE);\n"
        "process.exit(0);\n"
    ))
    return {
        "CODEBUDDY_CLI": str(codebuddy),
        "CODEBUDDY_LOG": str(codebuddy_log),
        "CODEBUDDY_MARKET_STATE": str(codebuddy_market_state),
        "CODEBUDDY_PLUGIN_STATE": str(codebuddy_plugin_state),
        "QODER_CLI": str(qoder),
        "QODER_LOG": str(qoder_log),
        "QODER_PLUGIN_STATE": str(qoder_plugin_state),
        "QODER_CONFIG_DIR": str(root / "qoder-config"),
        "QODER_CN_MCP_CONFIG": str(root / "qoder-cn" / "mcp.json"),
    }


def test_managed_upgrade_rollback_and_uninstall() -> None:
    with tempfile.TemporaryDirectory(prefix="aidlc-installer-managed-", dir=str(SCRATCH_ROOT)) as directory:
        home = Path(directory) / "home"
        home.mkdir()
        target = Path(directory) / "managed-skill"

        installed = run_cli(home, ["install", "--harness", "kiro-ide", "--target", str(target)])
        assert installed.returncode == 0, installed.stdout + installed.stderr
        assert (target / "SKILL.md").is_file()
        manifests = list((home / ".config" / "loeyae-aidlc" / "installations").glob("*.json"))
        assert len(manifests) == 1
        manifest = json.loads(manifests[0].read_text())
        assert manifest["schema_version"] == 1 and manifest["owner"] == "loeyae-aidlc:kiro-ide"
        before = tree_digest(target)

        rolled_back = run_cli(
            home,
            ["install", "--harness", "kiro-ide", "--target", str(target)],
            {"AIDLC_INSTALL_FAILPOINT": "after-backup"},
        )
        assert rolled_back.returncode != 0
        assert tree_digest(target) == before
        assert not list(target.parent.glob(".*.loeyae-stage-*"))
        assert not list(target.parent.glob(".*.loeyae-backup-*"))

        uninstall_rollback = run_cli(
            home,
            ["uninstall", "--harness", "kiro-ide", "--target", str(target)],
            {"AIDLC_INSTALL_FAILPOINT": "uninstall-after-backup"},
        )
        assert uninstall_rollback.returncode != 0
        assert tree_digest(target) == before

        skill = target / "SKILL.md"
        # Byte-exact I/O: text mode rewrites "\n" as "\r\n" on Windows, so a text "restore" would not be
        # byte-identical and the installer's (correct) digest check would keep reporting a modification.
        original = skill.read_bytes()
        skill.write_bytes(original + b"\nuser modification\n")
        refused = run_cli(home, ["install", "--harness", "kiro-ide", "--target", str(target)])
        assert refused.returncode != 0 and "was modified" in refused.stderr
        refused = run_cli(home, ["uninstall", "--harness", "kiro-ide", "--target", str(target)])
        assert refused.returncode != 0 and "was modified" in refused.stderr
        assert skill.read_bytes().endswith(b"user modification\n")

        skill.write_bytes(original)
        removed = run_cli(home, ["uninstall", "--harness", "kiro-ide", "--target", str(target)])
        assert removed.returncode == 0, removed.stdout + removed.stderr
        assert not target.exists()
        assert not manifests[0].exists()


def test_shared_kiro_global_skill_lifecycle() -> None:
    with tempfile.TemporaryDirectory(prefix="aidlc-installer-shared-kiro-", dir=str(SCRATCH_ROOT)) as directory:
        home = Path(directory) / "home"
        home.mkdir()
        shared_skill = home / ".kiro" / "skills" / "loeyae-aidlc"
        legacy_power = home / ".kiro" / "powers" / "loeyae-aidlc"
        state = home / ".config" / "loeyae-aidlc" / "installations"

        legacy_cli = run_cli(home, ["install", "--harness", "kiro-cli", "--target", str(shared_skill)])
        assert legacy_cli.returncode == 0, legacy_cli.stdout + legacy_cli.stderr
        manifests = list(state.glob("*.json"))
        assert len(manifests) == 1
        assert json.loads(manifests[0].read_text())["owner"] == "loeyae-aidlc:kiro-cli"

        adopted = run_cli(home, ["install", "--harness", "kiro-ide"])
        assert adopted.returncode == 0, adopted.stdout + adopted.stderr
        assert "Adopted legacy Kiro CLI ownership" in adopted.stdout
        assert (shared_skill / "SKILL.md").is_file()
        assert not legacy_power.exists()
        manifests = list(state.glob("*.json"))
        assert len(manifests) == 1
        manifest = json.loads(manifests[0].read_text())
        assert manifest["owner"] == "loeyae-aidlc:kiro-global-skill"
        assert manifest["assets"][0]["target"] == os.path.abspath(shared_skill)

        before = tree_digest(shared_skill)
        repeated = run_cli(home, ["install", "--harness", "kiro-cli"])
        assert repeated.returncode == 0, repeated.stdout + repeated.stderr
        assert tree_digest(shared_skill) == before
        assert len(list(state.glob("*.json"))) == 1

        removed = run_cli(home, ["uninstall", "--harness", "kiro-cli"])
        assert removed.returncode == 0, removed.stdout + removed.stderr
        assert not shared_skill.exists()
        assert not list(state.glob("*.json"))

        old_power = run_cli(home, ["install", "--harness", "kiro-ide", "--target", str(legacy_power)])
        assert old_power.returncode == 0, old_power.stdout + old_power.stderr
        assert legacy_power.is_dir()
        migrated = run_cli(home, ["install", "--harness", "kiro-ide"])
        assert migrated.returncode == 0, migrated.stdout + migrated.stderr
        assert "Removed installer-owned legacy Kiro IDE Power" in migrated.stdout
        assert not legacy_power.exists()
        assert (shared_skill / "SKILL.md").is_file()
        assert len(list(state.glob("*.json"))) == 1

        removed_all = run_cli(home, ["uninstall", "--all"])
        assert removed_all.returncode == 0, removed_all.stdout + removed_all.stderr
        assert not shared_skill.exists()
        assert not list(state.glob("*.json"))


def test_unowned_targets_and_argument_contracts() -> None:
    with tempfile.TemporaryDirectory(prefix="aidlc-installer-args-", dir=str(SCRATCH_ROOT)) as directory:
        home = Path(directory) / "home"
        home.mkdir()
        target = Path(directory) / "foreign"
        target.mkdir()
        marker = target / "source.txt"
        marker.write_text("preserve me")
        result = run_cli(home, ["install", "--harness", "kiro-cli", "--target", str(target)])
        assert result.returncode != 0 and "unowned install target" in result.stderr
        assert marker.read_text() == "preserve me"

        unknown_migration = run_cli(home, [
            "install", "--harness", "kiro-cli", "--target", str(target), "--migrate-legacy",
        ])
        assert unknown_migration.returncode != 0 and "not a recognized Loeyae AI-DLC v2 legacy install" in unknown_migration.stderr
        assert marker.read_text() == "preserve me"
        assert not list(target.parent.glob(f"{target.name}.pre-managed-backup-*"))

        legacy_target = home / ".kiro" / "skills" / "loeyae-aidlc"
        legacy_marker = write_recognized_legacy_runtime(legacy_target)
        migrated = run_cli(home, ["install", "--harness", "kiro-cli", "--migrate-legacy"])
        assert migrated.returncode == 0, migrated.stdout + migrated.stderr
        assert "Preserved legacy install backup" in migrated.stdout
        backups = list(legacy_target.parent.glob(f"{legacy_target.name}.pre-managed-backup-*"))
        assert len(backups) == 1 and (backups[0] / legacy_marker.name).read_text() == "preserve legacy customization"
        assert not (legacy_target / legacy_marker.name).exists()
        assert (legacy_target / "tools" / "aidlc-host-work.ts").is_file()

        managed_graph = legacy_target / "SKILL.md"
        managed_graph.write_text(managed_graph.read_text() + "\n")
        modified = run_cli(home, ["install", "--harness", "kiro-cli", "--migrate-legacy"])
        assert modified.returncode != 0 and "was modified" in modified.stderr
        assert len(list(legacy_target.parent.glob(f"{legacy_target.name}.pre-managed-backup-*"))) == 1

        rollback_target = Path(directory) / "rollback-skill"
        rollback_marker = write_recognized_legacy_runtime(rollback_target, "restore me")
        rolled_back = run_cli(
            home,
            ["install", "--harness", "kiro-ide", "--target", str(rollback_target), "--migrate-legacy"],
            {"AIDLC_INSTALL_FAILPOINT": "after-assets"},
        )
        assert rolled_back.returncode != 0 and "after-assets" in rolled_back.stderr
        assert rollback_marker.read_text() == "restore me"
        assert not list(rollback_target.parent.glob(f"{rollback_target.name}.pre-managed-backup-*"))
        assert not list(rollback_target.parent.glob(".*.loeyae-stage-*"))

        invalid_cases = [
            ["install", "--all", "--harness", "kiro-crew"],
            ["install", "--harness", "kiro-ide", "--target", str(target), "--project", str(target)],
            ["install", "--project", str(target)],
            ["install", "--harness", "zcode", "--project", str(target)],
            ["install", "--harness", "kiro-crew", "--harness", "kiro-cli"],
            ["install", "--list", "--migrate-legacy"],
            ["install", "--migrate-legacy", "--migrate-legacy"],
            ["uninstall", "--list"],
            ["uninstall", "--migrate-legacy"],
        ]
        for args in invalid_cases:
            result = run_cli(home, args)
            assert result.returncode != 0, args


def test_deepseek_native_skill_lifecycle() -> None:
    with tempfile.TemporaryDirectory(prefix="aidlc-deepseek-", dir=str(SCRATCH_ROOT)) as directory:
        root = Path(directory)
        home = root / "home"
        project = root / "project 中文 with spaces"
        home.mkdir()
        project.mkdir()
        target = home / ".dsh" / "skills" / "loeyae-aidlc"
        config = home / ".dsh" / "config.yaml"
        config.parent.mkdir()
        config.write_text("custom: preserve\n")

        installed = run_cli(home, ["install", "--harness", "deepseek"])
        assert installed.returncode == 0, installed.stderr
        skill = target / "SKILL.md"
        assert "name: loeyae-aidlc" in skill.read_text(encoding="utf-8")
        assert skill.read_bytes() == (ROOT / "dist" / "deepseek" / "SKILL.md").read_bytes()
        assert (target / "knowledge/protocols/host-execution.md").read_bytes() == (
            ROOT / "core/knowledge/protocols/host-execution.md").read_bytes()
        for resource in ["tools/aidlc-completion.ts", "knowledge/protocols/completion.md",
                         "knowledge/methods.json", "skills/aidlc-code-review/SKILL.md"]:
            assert (target / resource).is_file(), resource
        assert not (target / "hooks").exists()
        assert not (home / ".codex").exists()
        assert not (home / ".agents").exists()
        before = tree_digest(target)
        repeated = run_cli(home, ["install", "--harness", "deepseek"])
        assert repeated.returncode == 0, repeated.stderr
        assert tree_digest(target) == before
        failed = run_cli(home, ["install", "--harness", "deepseek"], {"AIDLC_INSTALL_FAILPOINT": "after-assets"})
        assert failed.returncode != 0
        assert tree_digest(target) == before

        project_args = ["--harness", "deepseek", "--project", str(project)]
        installed = run_cli(home, ["install", *project_args])
        assert installed.returncode == 0, installed.stderr
        project_skill = project / ".dsh" / "skills" / "loeyae-aidlc" / "SKILL.md"
        assert project_skill.is_file()
        assert tree_digest(target) == before
        removed = run_cli(home, ["uninstall", *project_args])
        assert removed.returncode == 0, removed.stderr
        assert not project_skill.exists() and skill.is_file()

        invalid = run_cli(home, ["install", "--harness", "deepseek", "--project", str(root / "missing")])
        assert invalid.returncode != 0
        assert "existing, non-symlink directory" in invalid.stderr
        assert tree_digest(target) == before
        removed = run_cli(home, ["uninstall", "--harness", "deepseek"])
        assert removed.returncode == 0, removed.stderr
        assert not target.exists()
        assert config.read_text() == "custom: preserve\n"

        # An unmanaged skill must survive both installation and uninstallation attempts.
        target.mkdir(parents=True)
        marker = target / "custom.txt"
        marker.write_text("user-owned")
        refused = run_cli(home, ["install", "--harness", "deepseek"])
        assert refused.returncode != 0
        removed = run_cli(home, ["uninstall", "--harness", "deepseek"])
        assert marker.read_text() == "user-owned"


def test_deepseek_home_and_detection() -> None:
    with tempfile.TemporaryDirectory(prefix="aidlc-deepseek-home-", dir=str(SCRATCH_ROOT)) as directory:
        root = Path(directory)
        home = root / "home"
        fake_bin = root / "bin"
        home.mkdir()
        fake_bin.mkdir()
        host_env = isolated_host_env(root, fake_bin)
        # A directory produced by our installer is not proof that dsh is installed.
        (home / ".dsh" / "skills").mkdir(parents=True)
        absent = run_cli(home, ["install", "--all"], host_env)
        assert absent.returncode == 0, absent.stderr
        assert "No supported host tools were detected" in absent.stdout

        for override, expected_home in [("   ", home / ".dsh"), ("~/custom dsh 中文", home / "custom dsh 中文"),
                                        ("~", home), (str(root / "external home 中文"), root / "external home 中文")]:
            env = {**host_env, "DSH_HOME": override}
            listed = run_cli(home, ["install", "--list"], env)
            assert listed.returncode == 0, listed.stderr
            target = expected_home / "skills" / "loeyae-aidlc"
            assert str(target) in listed.stdout
            installed = run_cli(home, ["install", "--harness", "deepseek"], env)
            assert installed.returncode == 0, installed.stderr
            assert (target / "SKILL.md").is_file()
            removed = run_cli(home, ["uninstall", "--harness", "deepseek"], env)
            assert removed.returncode == 0, removed.stderr
            assert not target.exists()

        write_fake_host_command(fake_bin, "dsh")
        detected = run_cli(home, ["install", "--all"], host_env)
        assert detected.returncode == 0, detected.stderr
        assert "deepseek (" in detected.stdout
        skill = home / ".dsh" / "skills" / "loeyae-aidlc" / "SKILL.md"
        assert skill.is_file()
        # uninstall --all follows ownership even after the host executable disappears.
        removed = run_cli(home, ["uninstall", "--all"], {**host_env, "PATH": str(root / "no-bin")})
        assert removed.returncode == 0, removed.stderr
        assert not skill.exists()


def test_opencode_multi_asset_transaction_and_uninstall() -> None:
    with tempfile.TemporaryDirectory(prefix="aidlc-installer-opencode-", dir=str(SCRATCH_ROOT)) as directory:
        home = Path(directory) / "home"
        home.mkdir()
        installed = run_cli(home, ["install", "--harness", "opencode"])
        assert installed.returncode == 0, installed.stdout + installed.stderr
        plugin = home / ".config" / "opencode" / "plugins" / "loeyae-aidlc.js"
        assets = home / ".config" / "opencode" / "loeyae-aidlc"
        assert plugin.is_file() and (assets / "tools" / "aidlc-host-work.ts").is_file()
        plugin_before = plugin.read_bytes()
        assets_before = tree_digest(assets)

        failed = run_cli(home, ["install", "--harness", "opencode"], {"AIDLC_INSTALL_FAILPOINT": "after-assets"})
        assert failed.returncode != 0
        assert plugin.read_bytes() == plugin_before and tree_digest(assets) == assets_before

        removed = run_cli(home, ["uninstall", "--harness", "opencode"])
        assert removed.returncode == 0, removed.stdout + removed.stderr
        assert not plugin.exists() and not assets.exists()


def test_claude_activation_refreshes_existing_plugin() -> None:
    """Fresh installs run only `install`; existing installs run only `update`; old CLIs fall back to both."""
    with tempfile.TemporaryDirectory(prefix="aidlc-installer-claude-", dir=str(SCRATCH_ROOT)) as directory:
        root = Path(directory)
        fake_bin = root / "bin"
        fake_bin.mkdir()
        command_log = root / "claude-commands.log"
        write_node_stub(fake_bin / "claude", (
            "log(env.CLAUDE_LOG, args.join(' '));\n"
            "if (args[1] === 'list') {\n"
            "  if (env.CLAUDE_LIST === 'unsupported') process.exit(1);\n"
            "  process.stdout.write(env.CLAUDE_LIST === 'installed'\n"
            "    ? JSON.stringify([{ id: 'loeyae-aidlc@loeyae-aidlc', version: '5.0.0', scope: 'user', enabled: true, installPath: '/x' }])\n"
            "    : '[]');\n"
            "  process.exit(0);\n"
            "}\n"
            "if (env.CLAUDE_INSTALL_FAIL === '1' && args[1] === 'install') process.exit(31);\n"
            "if (env.CLAUDE_UPDATE_FAIL === '1' && args[1] === 'update') process.exit(29);\n"
            "process.exit(0);\n"
        ))
        # Only the fake bin on PATH: prepending to the real PATH let an installed `claude` win over the stub.
        system_bin = os.path.join(os.environ.get("SystemRoot", r"C:\Windows"), "System32") if os.name == "nt" else "/usr/bin:/bin"
        path = f"{fake_bin}{os.pathsep}{system_bin}"
        plugin_ref = "loeyae-aidlc@loeyae-aidlc --scope user"

        def install(name: str, extra: dict) -> tuple:
            home = root / name
            home.mkdir()
            command_log.write_text("")
            result = run_cli(home, ["install", "--harness", "claude"], {"PATH": path, "CLAUDE_LOG": str(command_log), **extra})
            return home, result, command_log.read_text().splitlines()

        _, fresh, commands = install("fresh-home", {})
        assert fresh.returncode == 0, fresh.stdout + fresh.stderr
        assert commands[0].startswith("plugin marketplace add ")
        assert commands[1:] == ["plugin list --json", f"plugin install {plugin_ref}"], commands
        assert "plugin installed (user scope)" in fresh.stdout

        _, existing, commands = install("existing-home", {"CLAUDE_LIST": "installed"})
        assert existing.returncode == 0, existing.stdout + existing.stderr
        assert commands[1:] == ["plugin list --json", f"plugin update {plugin_ref}"], commands
        assert "plugin updated (user scope)" in existing.stdout

        _, legacy, commands = install("legacy-home", {"CLAUDE_LIST": "unsupported"})
        assert legacy.returncode == 0, legacy.stdout + legacy.stderr
        assert commands[1:] == ["plugin list --json", f"plugin install {plugin_ref}", f"plugin update {plugin_ref}"], commands

        for name, extra, message in [
            ("install-failed-home", {"CLAUDE_INSTALL_FAIL": "1"}, "plugin install failed"),
            ("update-failed-home", {"CLAUDE_LIST": "installed", "CLAUDE_UPDATE_FAIL": "1"}, "plugin update failed"),
        ]:
            failed_home, failed, _ = install(name, extra)
            assert failed.returncode != 0 and message in failed.stderr, failed.stdout + failed.stderr
            marketplace = failed_home / ".claude" / "plugins" / "loeyae-aidlc-marketplace"
            assert not (marketplace / "plugins" / "loeyae-aidlc").exists()
            assert not (marketplace / ".claude-plugin" / "marketplace.json").exists()
            state = failed_home / ".config" / "loeyae-aidlc" / "installations"
            assert not list(state.glob("*.json"))


def test_core_mcp_lifecycle() -> None:
    """Every host keeps fresh installs empty and historical/shared connections external."""
    with tempfile.TemporaryDirectory(prefix="aidlc-core-mcp-", dir=str(SCRATCH_ROOT)) as directory:
        root = Path(directory)
        home = root / "home"
        project = root / "project"
        home.mkdir()
        project.mkdir()
        host_env = write_fake_plugin_hosts(root)
        fake_bin = root / "plugin-host-bin"
        write_fake_host_command(fake_bin, "claude")
        env = {**isolated_host_env(root, fake_bin), **host_env}
        hosts = ["kiro-crew", "kiro-ide", "kiro-cli", "claude", "codebuddy", "qoder", "zcode", "codex", "opencode"]
        paths = [home / ".kiro/settings/mcp.json", home / ".claude/.mcp.json",
                 home / ".codebuddy/.mcp.json", Path(env["QODER_CONFIG_DIR"]) / "settings.json",
                 Path(env["QODER_CN_MCP_CONFIG"])]
        zcode_path = home / ".zcode/cli/config.json"
        guidance = run_cli(home, ["provider", "help"], env)
        assert guidance.returncode != 0
        assert "Unsupported command: provider" in guidance.stderr
        for host in hosts:
            args = ["--harness", host]
            if host in ("kiro-ide", "kiro-cli", "qoder", "codebuddy"):
                args += ["--project", str(project)]
            result = run_cli(home, ["install", *args], env)
            assert result.returncode == 0, result.stdout + result.stderr
            assert "MCP connections require" not in result.stdout
            assert "provider mcp-apply" not in result.stdout
            assert all(not path.exists() for path in paths)
        assert not zcode_path.exists() or "mcp" not in json.loads(zcode_path.read_text())
        assert not list(home.rglob("*.aidlc-mcp-*"))

        historical = {
            "loeyae-skills": {"type": "http", "url": "https://example.test/skills", "unknown": [1]},
            "awesome-design": {"command": "never-execute", "args": ["bridge@0.8.3"]},
            "figma": {"type": "http", "url": "https://example.test/figma", "disabled": True},
            "ssot": {"type": "http", "url": "https://example.test/ssot", "env": {"CUSTOM": "user"}},
            "chrome-devtools": {"command": "npx", "args": ["-y", "chrome-devtools-mcp@1.6.0"], "autoApprove": []},
            "custom": {"anything": True},
        }
        before = {}
        for path in paths:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes((json.dumps({"user": True, "mcpServers": historical}, indent=4) + "\r\n").encode())
            # Even sidecars belonging to another project are outside installer ownership.
            sidecar = Path(str(path) + ".aidlc-mcp-ledger.json")
            sidecar.write_bytes(b'{"other-project":"preserve verbatim"}\r\n')
            before[path] = path.read_bytes()
            before[sidecar] = sidecar.read_bytes()
        zcode = json.loads(zcode_path.read_text()) if zcode_path.exists() else {}
        zcode["mcp"] = {"servers": historical, "unknown": "keep"}
        zcode_path.parent.mkdir(parents=True, exist_ok=True)
        zcode_path.write_text(json.dumps(zcode))
        for operation in ("install", "uninstall", "install", "uninstall"):
            for host in hosts:
                args = ["--harness", host]
                if host in ("kiro-ide", "kiro-cli", "qoder", "codebuddy"):
                    args += ["--project", str(project)]
                result = run_cli(home, [operation, *args], env)
                assert result.returncode == 0, result.stdout + result.stderr
                assert all(path.read_bytes() == content for path, content in before.items())
                assert json.loads(zcode_path.read_text())["mcp"] == zcode["mcp"]
        assert not list(home.rglob("*.aidlc-mcp-lock"))
        assert not list(home.rglob("*.aidlc-mcp-journal.json"))


def test_new_plugin_host_lifecycles() -> None:
    with tempfile.TemporaryDirectory(prefix="aidlc-installer-new-hosts-", dir=str(SCRATCH_ROOT)) as directory:
        root = Path(directory)
        home = root / "home"
        project = root / "project"
        home.mkdir()
        project.mkdir()
        host_env = write_fake_plugin_hosts(root)

        zcode_config_path = home / ".zcode" / "cli" / "config.json"
        zcode_config_path.parent.mkdir(parents=True)
        custom_hook = {"hooks": [{"type": "process", "command": "user-hook", "args": []}]}
        custom_figma = {"type": "http", "url": "https://example.test/custom-figma"}
        zcode_config_path.write_text(json.dumps({
            "userSetting": "preserve",
            "hooks": {"enabled": False, "events": {"Stop": [custom_hook]}},
            "mcp": {"servers": {"figma": custom_figma}},
        }))
        qoder_mcp_config_paths = [
            Path(host_env["QODER_CONFIG_DIR"]) / "settings.json",
            Path(host_env["QODER_CN_MCP_CONFIG"]),
        ]
        for config_path in qoder_mcp_config_paths:
            config_path.parent.mkdir(parents=True)
            config_path.write_text(json.dumps({
                "userSetting": "preserve",
                "mcpServers": {"figma": custom_figma},
            }))

        for harness in ["codebuddy", "qoder", "zcode"]:
            first = run_cli(home, ["install", "--harness", harness], host_env)
            assert first.returncode == 0, first.stdout + first.stderr
            if harness == "qoder":
                assert "Qoder plugin installed and enabled for CN IDE / Desktop / CLI" in first.stdout
            second = run_cli(home, ["install", "--harness", harness], host_env)
            assert second.returncode == 0, second.stdout + second.stderr

        codebuddy_log = Path(host_env["CODEBUDDY_LOG"]).read_text().splitlines()
        assert any("plugin marketplace add " in line for line in codebuddy_log)
        assert any("plugin marketplace update loeyae-aidlc" in line for line in codebuddy_log)
        assert sum("plugin update loeyae-aidlc@loeyae-aidlc --scope user" in line for line in codebuddy_log) == 2
        assert sum("plugin enable loeyae-aidlc@loeyae-aidlc --scope user" in line for line in codebuddy_log) == 2

        qoder_log = Path(host_env["QODER_LOG"]).read_text().splitlines()
        assert sum("plugins install " in line and "--scope user" in line for line in qoder_log) == 2
        assert sum("plugins enable loeyae-aidlc --scope user" in line for line in qoder_log) == 2
        qoder_cn_skill = home / ".qoder-cn" / "skills" / "loeyae-aidlc" / "SKILL.md"
        assert qoder_cn_skill.is_file()
        assert_qoder_cn_knowledge_links(home)
        expected_qoder_mcp = {"figma"}
        for config_path in qoder_mcp_config_paths:
            config = json.loads(config_path.read_text())
            assert config["userSetting"] == "preserve"
            assert config["mcpServers"]["figma"] == custom_figma
            assert set(config["mcpServers"]) == expected_qoder_mcp

        zcode_config = json.loads(zcode_config_path.read_text())
        stop_groups = zcode_config["hooks"]["events"]["Stop"]
        assert custom_hook in stop_groups
        assert sum(
            group.get("hooks", [{}])[0].get("args") == ["hook", "--format", "zcode"]
            for group in stop_groups
        ) == 0
        assert zcode_config["hooks"]["enabled"] is False
        assert zcode_config["mcp"]["servers"]["figma"] == custom_figma
        assert set(zcode_config["mcp"]["servers"]) == {"figma"}
        assert zcode_config["userSetting"] == "preserve"

        for harness in ["codebuddy", "qoder", "zcode"]:
            removed = run_cli(home, ["uninstall", "--harness", harness], host_env)
            assert removed.returncode == 0, removed.stdout + removed.stderr

        assert not (home / ".config" / "loeyae-aidlc" / "host-assets" / "codebuddy" / "user").exists()
        assert not (home / ".config" / "loeyae-aidlc" / "host-assets" / "qoder" / "user" / "loeyae-aidlc").exists()
        assert not qoder_cn_skill.exists()
        assert not (home / ".zcode" / "skills" / "loeyae-aidlc").exists()
        zcode_after = json.loads(zcode_config_path.read_text())
        assert zcode_after["hooks"]["events"]["Stop"] == [custom_hook]
        assert set(zcode_after["mcp"]["servers"]) == {"figma"}
        for config_path in qoder_mcp_config_paths:
            config = json.loads(config_path.read_text())
            assert config["mcpServers"]["figma"] == custom_figma
            assert set(config["mcpServers"]) == expected_qoder_mcp

        for harness in ["codebuddy", "qoder"]:
            installed = run_cli(home, ["install", "--harness", harness, "--project", str(project)], host_env)
            assert installed.returncode == 0, installed.stdout + installed.stderr
        codebuddy_project_lines = Path(host_env["CODEBUDDY_LOG"]).read_text().splitlines()
        qoder_project_lines = Path(host_env["QODER_LOG"]).read_text().splitlines()
        project_cwd = str(project.resolve())
        assert any(line.startswith(f"{project_cwd}|") and "--scope project" in line for line in codebuddy_project_lines)
        assert any(line.startswith(f"{project_cwd}|") and "--scope project" in line for line in qoder_project_lines)
        assert len(list((home / ".config" / "loeyae-aidlc" / "host-assets" / "codebuddy").glob("project-*"))) == 1
        assert len(list((home / ".config" / "loeyae-aidlc" / "host-assets" / "qoder").glob("project-*"))) == 1
        assert not qoder_cn_skill.exists()

        for harness in ["codebuddy", "qoder"]:
            removed = run_cli(home, ["uninstall", "--harness", harness, "--project", str(project)], host_env)
            assert removed.returncode == 0, removed.stdout + removed.stderr

        failed_codebuddy_home = root / "failed-codebuddy-home"
        failed_codebuddy_home.mkdir()
        failed_codebuddy = run_cli(failed_codebuddy_home, ["install", "--harness", "codebuddy"], {
            **host_env,
            "CODEBUDDY_UPDATE_FAIL": "1",
        })
        assert failed_codebuddy.returncode != 0 and "install/update failed" in failed_codebuddy.stderr
        assert not (failed_codebuddy_home / ".config" / "loeyae-aidlc" / "host-assets" / "codebuddy" / "user").exists()

        failed_qoder_home = root / "failed-qoder-home"
        failed_qoder_home.mkdir()
        failed_qoder = run_cli(failed_qoder_home, ["install", "--harness", "qoder"], {
            **host_env,
            "QODER_INSTALL_FAIL": "1",
        })
        assert failed_qoder.returncode != 0 and "plugin install failed" in failed_qoder.stderr
        assert not (failed_qoder_home / ".config" / "loeyae-aidlc" / "host-assets" / "qoder" / "user" / "loeyae-aidlc").exists()
        assert not (failed_qoder_home / ".qoder-cn" / "skills" / "loeyae-aidlc").exists()


def test_workbuddy_embedded_cli_uses_workbuddy_config_dir() -> None:
    with tempfile.TemporaryDirectory(prefix="aidlc-installer-workbuddy-home-", dir=str(SCRATCH_ROOT)) as directory:
        root = Path(directory)
        home = root / "home"
        home.mkdir()
        host_env = write_fake_plugin_hosts(root)
        embedded_cli = (
            root
            / "Applications"
            / "WorkBuddy.app"
            / "Contents"
            / "Resources"
            / "app.asar.unpacked"
            / "cli"
            / "bin"
            / "codebuddy"
        )
        embedded_cli.parent.mkdir(parents=True)
        shutil.copy2(host_env["CODEBUDDY_CLI"], embedded_cli)
        host_env["CODEBUDDY_CLI"] = str(embedded_cli)

        installed = run_cli(home, ["install", "--harness", "codebuddy"], host_env)
        assert installed.returncode == 0, installed.stdout + installed.stderr
        lines = Path(host_env["CODEBUDDY_LOG"]).read_text().splitlines()
        config_dirs = {line.split("|", 2)[1] for line in lines}
        assert config_dirs == {str(home / ".workbuddy")}, lines


def test_workbuddy_bundle_selection() -> None:
    # Regression: select the shipped bundle and preserve explicit overrides.
    for lite, override, expected in [(True, "", 0), (True, "0", 1), (False, "", 0)]:
        with tempfile.TemporaryDirectory(prefix="aidlc-workbuddy-bundle-", dir=str(SCRATCH_ROOT)) as directory:
            root = Path(directory)
            home = root / "home"
            home.mkdir()
            host_env = write_fake_plugin_hosts(root)
            embedded_cli = root / "WorkBuddy" / "resources" / "app.asar.unpacked" / "cli" / "bin" / "codebuddy"
            embedded_cli.parent.mkdir(parents=True)
            original = Path(host_env["CODEBUDDY_CLI"]).read_text(encoding="utf-8")
            shebang, body = original.split("\n", 1)
            guard = (
                "const lite = require('fs').existsSync(require('path').resolve(__dirname, '../dist/codebuddy-lite-wb.mjs'));\n"
                "const selected = ['1', 'true'].includes((process.env.CODEBUDDY_FORCE_LITE_WB_BUNDLE || '').toLowerCase());\n"
                "if (lite !== selected) { console.error(\"Error: Cannot find module '../dist/codebuddy'\"); process.exit(1); }\n"
            )
            embedded_cli.write_bytes((shebang + "\n" + guard + body).encode("utf-8"))
            embedded_cli.chmod(0o755)
            if lite:
                bundle = embedded_cli.parent.parent / "dist" / "codebuddy-lite-wb.mjs"
                bundle.parent.mkdir()
                bundle.write_text("// WorkBuddy lite bundle fixture")
            host_env.update({"CODEBUDDY_CLI": str(embedded_cli), "CODEBUDDY_FORCE_LITE_WB_BUNDLE": override})
            installed = run_cli(home, ["install", "--harness", "codebuddy"], host_env)
            output = installed.stdout + installed.stderr
            assert installed.returncode == expected, output
            if expected:
                assert "CodeBuddy CLI is not executable" in output, output
            else:
                assert "Validation passed" in output, output
                removed = run_cli(home, ["uninstall", "--harness", "codebuddy"], host_env)
                assert removed.returncode == 0, removed.stdout + removed.stderr


def test_codebuddy_validation_uses_output_verdict() -> None:
    for mode, expected in (
        ("fail", "CodeBuddy plugin validation failed"),
        ("crash", "CodeBuddy CLI is not executable"),
    ):
        with tempfile.TemporaryDirectory(prefix=f"aidlc-installer-codebuddy-{mode}-", dir=str(SCRATCH_ROOT)) as directory:
            root = Path(directory)
            home = root / "home"
            home.mkdir()
            host_env = write_fake_plugin_hosts(root)
            host_env["CODEBUDDY_VALIDATE_MODE"] = mode

            installed = run_cli(home, ["install", "--harness", "codebuddy"], host_env)
            output = installed.stdout + installed.stderr
            assert installed.returncode != 0, output
            assert expected in output, output
            if mode == "crash":
                assert "validation failed" not in output, output
            commands = Path(host_env["CODEBUDDY_LOG"]).read_text().splitlines()
            assert not any("marketplace add" in line or "plugin install" in line for line in commands), commands


def test_install_all_detects_codex_bundled_with_chatgpt() -> None:
    if sys.platform != "darwin":
        return

    with tempfile.TemporaryDirectory(prefix="aidlc-installer-chatgpt-codex-", dir=str(SCRATCH_ROOT)) as directory:
        root = Path(directory)
        home = root / "home"
        fake_bin = root / "bin"
        home.mkdir()
        fake_bin.mkdir()
        env = isolated_host_env(root, fake_bin)
        chatgpt = Path(env["AIDLC_APPLICATIONS_ROOT"]) / "ChatGPT.app"
        chatgpt.mkdir()
        skill = home / ".agents" / "skills" / "loeyae-aidlc" / "SKILL.md"

        without_cli = run_cli(home, ["install", "--all"], env)
        assert without_cli.returncode == 0, without_cli.stdout + without_cli.stderr
        assert "codex (" not in without_cli.stdout, without_cli.stdout
        assert not skill.exists()

        cli_bin = chatgpt / "Contents/Resources/codex-cli/CodexCLI.app/Contents/MacOS"
        cli_bin.mkdir(parents=True)
        codex = write_fake_host_command(cli_bin, "codex")

        installed = run_cli(home, ["install", "--all"], env)
        assert installed.returncode == 0, installed.stdout + installed.stderr
        assert f"codex ({codex})" in installed.stdout, installed.stdout
        assert skill.is_file()


def test_install_all_detects_qoder_cn_desktop_without_cli() -> None:
    with tempfile.TemporaryDirectory(prefix="aidlc-installer-qoder-cn-desktop-", dir=str(SCRATCH_ROOT)) as directory:
        root = Path(directory)
        home = root / "home"
        fake_bin = root / "bin"
        local_app_data = root / "LocalAppData"
        qoder_executable = local_app_data / "Programs" / "Qoder" / "Qoder.exe"
        home.mkdir()
        fake_bin.mkdir()
        qoder_executable.parent.mkdir(parents=True)
        qoder_executable.write_text("fake Qoder CN Desktop executable")
        qoder_cn_config = home / ".qoder-cn" / "mcp.json"
        env = isolated_host_env(root, fake_bin)
        env.update({
            "LOCALAPPDATA": str(local_app_data),
            "QODER_CONFIG_DIR": str(home / ".qoder"),
            "QODER_CN_MCP_CONFIG": str(qoder_cn_config),
        })

        installed = run_cli(home, ["install", "--all"], env)
        assert installed.returncode == 0, installed.stdout + installed.stderr
        output = installed.stdout + installed.stderr
        detected_line = next(line for line in output.splitlines() if "Detected supported hosts:" in line)
        assert f"qoder ({qoder_executable})" in detected_line
        assert "Qoder CN Desktop detected without qoder CLI" in output
        assert not qoder_cn_config.exists()
        assert not (home / ".qoder" / "settings.json").exists()
        qoder_assets = home / ".config" / "loeyae-aidlc" / "host-assets" / "qoder" / "user" / "loeyae-aidlc"
        qoder_cn_skill = home / ".qoder-cn" / "skills" / "loeyae-aidlc" / "SKILL.md"
        assert not (qoder_assets / "mcp-cn.json").exists()
        assert qoder_cn_skill.is_file()
        assert_qoder_cn_knowledge_links(home)

        repeated = run_cli(home, ["install", "--all"], env)
        assert repeated.returncode == 0, repeated.stdout + repeated.stderr
        assert "MCP connections require" not in repeated.stdout
        assert "provider mcp-apply" not in repeated.stdout

        project = root / "project"
        project.mkdir()
        project_install = run_cli(home, ["install", "--harness", "qoder", "--project", str(project)], env)
        assert project_install.returncode != 0
        assert "project-scope installation requires the qoder CLI" in project_install.stderr

        removed = run_cli(home, ["uninstall", "--all"], env)
        assert removed.returncode == 0, removed.stdout + removed.stderr
        assert not qoder_assets.exists()
        assert not qoder_cn_skill.exists()
        assert not qoder_cn_config.exists()


def test_install_all_detects_qoder_cn_profile_without_cli() -> None:
    with tempfile.TemporaryDirectory(prefix="aidlc-installer-qoder-cn-profile-", dir=str(SCRATCH_ROOT)) as directory:
        root = Path(directory)
        home = root / "home"
        fake_bin = root / "bin"
        qoder_cn_config = home / ".qoder-cn" / "mcp.json"
        home.mkdir()
        fake_bin.mkdir()
        qoder_cn_config.parent.mkdir(parents=True)
        qoder_cn_config.write_text(json.dumps({"preserved": True, "mcpServers": {}}))
        env = isolated_host_env(root, fake_bin)
        env.update({
            "USERPROFILE": str(home),
            "QODER_CONFIG_DIR": str(home / ".qoder"),
            "QODER_CN_MCP_CONFIG": str(qoder_cn_config),
        })

        installed = run_cli(home, ["install", "--all"], env)
        assert installed.returncode == 0, installed.stdout + installed.stderr
        output = installed.stdout + installed.stderr
        detected_line = next(line for line in output.splitlines() if "Detected supported hosts:" in line)
        assert f"qoder ({qoder_cn_config})" in detected_line
        assert "Qoder CN Desktop detected without qoder CLI" in output
        config = json.loads(qoder_cn_config.read_text())
        assert config["preserved"] is True
        assert config["mcpServers"] == {}
        assert (home / ".qoder-cn" / "skills" / "loeyae-aidlc" / "SKILL.md").is_file()


def test_qoder_cn_native_skill_migration() -> None:
    with tempfile.TemporaryDirectory(prefix="aidlc-installer-qoder-cn-skill-migration-", dir=str(SCRATCH_ROOT)) as directory:
        root = Path(directory)
        home = root / "home"
        fake_bin = root / "bin"
        native_skill = home / ".qoder-cn" / "skills" / "loeyae-aidlc"
        home.mkdir()
        fake_bin.mkdir()
        native_skill.mkdir(parents=True)
        # A real old-format fixture, independent of the current generated entry.
        native_skill.joinpath("SKILL.md").write_text(
            "---\nname: loeyae-aidlc\ndescription: Markdown state/audit\n---\n"
            "loeyae-aidlc orchestrate next\nmanual-probe-copy\n"
        )
        env = isolated_host_env(root, fake_bin)
        env.update({
            "QODER_CONFIG_DIR": str(home / ".qoder"),
            "QODER_CN_MCP_CONFIG": str(home / ".qoder-cn" / "mcp.json"),
        })

        blocked = run_cli(home, ["install", "--harness", "qoder"], env)
        assert blocked.returncode != 0
        assert "rerun install with --migrate-legacy" in blocked.stderr
        assert "manual-probe-copy" in native_skill.joinpath("SKILL.md").read_text()
        assert not (home / ".config" / "loeyae-aidlc" / "host-assets" / "qoder" / "user" / "loeyae-aidlc").exists()

        installed = run_cli(home, ["install", "--harness", "qoder", "--migrate-legacy"], env)
        assert installed.returncode == 0, installed.stdout + installed.stderr
        assert "Installed Qoder CN user Skill" in installed.stdout
        assert "manual-probe-copy" not in native_skill.joinpath("SKILL.md").read_text()
        backups = list(native_skill.parent.glob("loeyae-aidlc.pre-managed-backup-*"))
        assert len(backups) == 1
        assert "manual-probe-copy" in backups[0].joinpath("SKILL.md").read_text()

        removed = run_cli(home, ["uninstall", "--harness", "qoder"], env)
        assert removed.returncode == 0, removed.stdout + removed.stderr
        assert not native_skill.exists()
        assert backups[0].is_dir()


def test_install_all_detects_machine_wide_windows_kiro_crew() -> None:
    with tempfile.TemporaryDirectory(prefix="aidlc-installer-windows-crew-", dir=str(SCRATCH_ROOT)) as directory:
        root = Path(directory)
        home = root / "home"
        fake_bin = root / "bin"
        program_files = root / "Program Files"
        kiro_crew_executable = program_files / "KiroCrew" / "KiroCrew.exe"
        home.mkdir()
        fake_bin.mkdir()
        kiro_crew_executable.parent.mkdir(parents=True)
        kiro_crew_executable.write_text("fake machine-wide Windows KiroCrew executable")
        env = isolated_host_env(root, fake_bin)
        # Windows synthesizes ProgramFiles/ProgramW6432/ProgramFiles(x86) in every child process from the
        # live system values and discards any override passed in the child env block, so setting
        # env["ProgramFiles"] here cannot redirect detection (the CLI would still see the real
        # C:\\Program Files and, on a host with a machine-level KiroCrew install, detect the real
        # executable). AIDLC_PROGRAM_FILES_ROOTS is the non-protected seam that reaches the child.
        env["AIDLC_PROGRAM_FILES_ROOTS"] = str(program_files)

        installed = run_cli(home, ["install", "--all"], env)
        assert installed.returncode == 0, installed.stdout + installed.stderr
        detected_line = next(line for line in installed.stdout.splitlines() if "Detected supported hosts:" in line)
        assert f"kiro-crew ({kiro_crew_executable})" in detected_line
        assert (home / ".kiro" / "crew" / "skills" / "loeyae-aidlc").is_dir()
        state = home / ".config" / "loeyae-aidlc" / "installations"
        assert len(list(state.glob("*.json"))) == 1


def test_install_all_detects_hosts_and_uninstall_all_uses_ownership() -> None:
    with tempfile.TemporaryDirectory(prefix="aidlc-installer-detected-all-", dir=str(SCRATCH_ROOT)) as directory:
        root = Path(directory)
        home = root / "home"
        fake_bin = root / "bin"
        home.mkdir()
        fake_bin.mkdir()
        local_app_data = root / "LocalAppData"
        kiro_crew_executable = local_app_data / "Programs" / "KiroCrew" / "KiroCrew.exe"
        kiro_crew_executable.parent.mkdir(parents=True)
        kiro_crew_executable.write_text("fake Windows KiroCrew desktop executable")
        for command in ["claude", "kiro", "kiro-cli"]:
            write_fake_host_command(fake_bin, command)
        env = isolated_host_env(root, fake_bin)
        env["LOCALAPPDATA"] = str(local_app_data)

        installed = run_cli(home, ["install", "--all"], env)
        assert installed.returncode == 0, installed.stdout + installed.stderr
        output = installed.stdout + installed.stderr
        detected_line = next(line for line in output.splitlines() if "Detected supported hosts:" in line)
        assert all(harness in detected_line for harness in ["kiro-crew", "kiro-ide", "kiro-cli", "claude"])
        assert f"kiro-crew ({kiro_crew_executable})" in detected_line
        assert all(harness not in detected_line for harness in ["opencode", "codex", "codebuddy", "qoder", "zcode"])
        assert "Skipping unavailable hosts:" in output
        assert (home / ".kiro" / "crew" / "skills" / "loeyae-aidlc").is_dir()
        assert not (home / ".kiro" / "powers" / "loeyae-aidlc").exists()
        assert (home / ".kiro" / "skills" / "loeyae-aidlc" / "SKILL.md").is_file()
        assert (home / ".claude" / "plugins" / "loeyae-aidlc-marketplace" / "plugins" / "loeyae-aidlc").is_dir()
        assert not (home / ".config" / "opencode" / "plugins" / "loeyae-aidlc.js").exists()
        assert not (home / ".agents" / "skills" / "loeyae-aidlc").exists()
        assert not (home / ".config" / "loeyae-aidlc" / "host-assets").exists()
        assert not (home / ".zcode" / "skills" / "loeyae-aidlc").exists()
        state = home / ".config" / "loeyae-aidlc" / "installations"
        assert len(list(state.glob("*.json"))) == 3

        removed = run_cli(home, ["uninstall", "--all"], env)
        assert removed.returncode == 0, removed.stdout + removed.stderr
        removed_output = removed.stdout + removed.stderr
        assert "Installer-owned global installations: kiro-crew, kiro-ide, claude" in removed_output
        assert "Uninstalled 3 installer-owned global platform installations" in removed_output
        assert not (home / ".kiro" / "crew" / "skills" / "loeyae-aidlc").exists()
        assert not (home / ".kiro" / "powers" / "loeyae-aidlc").exists()
        assert not (home / ".kiro" / "skills" / "loeyae-aidlc").exists()
        assert not (home / ".claude" / "plugins" / "loeyae-aidlc-marketplace" / "plugins" / "loeyae-aidlc").exists()
        assert not list(state.glob("*.json"))

        empty = run_cli(home, ["uninstall", "--all"], env)
        assert empty.returncode == 0, empty.stdout + empty.stderr
        assert "No installer-owned global platform installations were found" in empty.stdout


def test_install_all_aggregates_failures_and_continues() -> None:
    with tempfile.TemporaryDirectory(prefix="aidlc-installer-all-", dir=str(SCRATCH_ROOT)) as directory:
        root = Path(directory)
        home = root / "home"
        fake_bin = root / "bin"
        home.mkdir()
        fake_bin.mkdir()
        legacy_target = home / ".kiro" / "skills" / "loeyae-aidlc"
        legacy_marker = write_recognized_legacy_runtime(legacy_target, "all migration backup")
        for command in ["kiro", "opencode", "codex", "zcode"]:
            write_fake_host_command(fake_bin, command)
        write_fake_host_command(fake_bin, "claude", 23)
        path_env = isolated_host_env(root, fake_bin)
        host_env = write_fake_plugin_hosts(root)
        result = run_cli(home, ["install", "--all", "--migrate-legacy"], {
            **path_env,
            **host_env,
        })
        assert result.returncode != 0
        assert "install --all failed" in result.stderr
        assert "claude" in result.stderr
        output = result.stdout + result.stderr
        build_messages = output.count("Using current prebuilt harness set") + output.count("Harness set requires rebuild; building all once")
        assert build_messages == 1
        assert "Prebuilt harness is stale; rebuilding" not in output
        backups = list(legacy_target.parent.glob(f"{legacy_target.name}.pre-managed-backup-*"))
        assert len(backups) == 1 and (backups[0] / legacy_marker.name).read_text() == "all migration backup"
        # Later platforms still ran after the Claude failure.
        assert (home / ".config" / "opencode" / "plugins" / "loeyae-aidlc.js").is_file()
        assert (home / ".agents" / "skills" / "loeyae-aidlc").is_dir()
        assert (home / ".config" / "loeyae-aidlc" / "host-assets" / "codebuddy" / "user").is_dir()
        assert (home / ".config" / "loeyae-aidlc" / "host-assets" / "qoder" / "user" / "loeyae-aidlc").is_dir()
        assert (home / ".zcode" / "skills" / "loeyae-aidlc").is_dir()


if __name__ == "__main__":
    test_deepseek_native_skill_lifecycle()
    test_deepseek_home_and_detection()
    test_managed_upgrade_rollback_and_uninstall()
    test_shared_kiro_global_skill_lifecycle()
    test_unowned_targets_and_argument_contracts()
    test_opencode_multi_asset_transaction_and_uninstall()
    test_claude_activation_refreshes_existing_plugin()
    test_core_mcp_lifecycle()
    test_new_plugin_host_lifecycles()
    test_workbuddy_embedded_cli_uses_workbuddy_config_dir()
    test_workbuddy_bundle_selection()
    test_codebuddy_validation_uses_output_verdict()
    test_install_all_detects_codex_bundled_with_chatgpt()
    test_install_all_detects_qoder_cn_desktop_without_cli()
    test_install_all_detects_qoder_cn_profile_without_cli()
    test_qoder_cn_native_skill_migration()
    test_install_all_detects_machine_wide_windows_kiro_crew()
    test_install_all_detects_hosts_and_uninstall_all_uses_ownership()
    test_install_all_aggregates_failures_and_continues()
    print("Installer lifecycle tests passed")
