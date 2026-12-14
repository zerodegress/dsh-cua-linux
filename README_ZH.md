# @zerodegress/dsh-cua-linux

DeepSeek Harness 的 Linux 自动电脑操作插件，对齐官方 `@deepseek-ai/dsh-cua-macos` 提供方，底层使用 [computer-use-linux](https://github.com/agent-sh/computer-use-linux) 运行时。它注册共享的 `cua` 与 `cua_run_code` 工具，提供按应用授权、无障碍树观察、截图和桌面输入。

## 依赖

- Linux，且已安装 [computer-use-linux](https://github.com/agent-sh/computer-use-linux) 并让可执行文件位于 `PATH` 中，或者用环境变量 `DSH_COMPUTER_USE_LINUX_BIN` 或 `cua-linux` 行的 `helperPath` 指定其绝对路径。可从 [Releases 页面](https://github.com/agent-sh/computer-use-linux/releases)下载二进制，或运行 `npm install -g @avifen/computer-use-linux`。
- 桌面环境需被所安装的 `computer-use-linux` 支持到任务所需的能力。窗口截图和坐标输入依赖合成器提供窗口几何信息；缺失时 `computer-use-linux` 会返回错误，而不会猜测坐标。

## 用法

在 **插件 → 添加插件** 中安装本目录，或运行 `dsh plugin --profile <name> add /path/to/dsh-cua-linux`。新建会话后使用 `cua_run_code`（`ptc` 预设下使用 `cua`）。

`cua-linux` 行接受共享 CUA 配置，包括 `helperPath`、`agentPreset`、`blockSystemInput`、`requireSystemInputApproval`、`maxElements`、`maxDepth` 以及各项操作超时。

## 限制

不提供 `mouseMove`、`toggleMouse`、`paste`、`selectText` 和 `sendKeyEvent`。点击不支持修饰键和 `holdMs`；拖拽仅支持左键，且需要合成器提供窗口位置；无障碍动作不接受参数；窗口截图可能会置前目标窗口。未挂载共享的自动电脑操作权限页面，因此系统输入策略通过该行配置管理。当前不支持的合成器几何信息会以工具错误返回。
