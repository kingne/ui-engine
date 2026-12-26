<!-- codebase-memory-mcp:start -->
For structural codebase exploration, use the installed `codebase-memory` skill.
<!-- codebase-memory-mcp:end -->

## UI Engine 开发约束

修改 Core、React、Registry 或 Playground 前，阅读并遵循 [架构设计与组件开发约束](ARCHITECTURE.md)。生成和评审代码时，按文末清单检查适用项。

让状态写入、通知时机、异步边界和清理路径在局部源码中可见。保持 `Field.set()` 同步语义，不用隐式 Batch 上下文或全局 Scheduler 改变普通写入的行为。
