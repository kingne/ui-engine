# UI Engine 官网与组件文档

[线上官网](https://ui-engine.kingoldluck.chatgpt.site/)和[文档](https://kingne.github.io/ui-engine/#overview)共用一次构建。[快速开始](https://ui-engine.kingoldluck.chatgpt.site/#guide)默认通过 `shadcn registry add` 将官网的 [Registry](https://ui-engine.kingoldluck.chatgpt.site/r/registry.json) 注册为 `@ui-engine`。每个项目注册一次，随后就能用 `npx shadcn@latest add @ui-engine/button` 添加组件。

组件页的安装区域默认显示按名称添加的命令。展开“首次使用”可以选择官网、固定版本的 jsDelivr 或当前站点。也可以展开“免注册”直接使用条目 URL 或 [GitHub 源码](https://github.com/kingne/ui-engine)。

从工作区根目录运行 `bun install --frozen-lockfile` 和 `bun run dev`。生产构建运行 `bun run build`。如只需生成网站，可执行 `bun run --filter @ui-engine/playground build`。

构建结果在 `apps/playground/dist/`。把该目录的内容交给静态 HTTP 服务即可，页面使用哈希路由，无需为每个组件设置服务器重写。开发预览和正式构建都从同一份组件目录生成。

## 自动部署

推送到 `main` 会触发 [Verify and deploy docs](https://github.com/kingne/ui-engine/actions/workflows/pages.yml)。也可以在这个页面选择 `Run workflow`，指定 `main` 重新发布。

[npm 正式发布](../../README.md#发布后的版本同步)会等待四个包和 jsDelivr 的固定版本文件通过下载校验，再将版本变更提交到 `main` 并显式调度同一个官网工作流。预发布版和重复同步不会触发部署。

1. 按锁文件安装依赖，运行测试、类型检查和 lint。重新生成根目录 `registry.json` 并检查 Git 差异，用 shadcn CLI 校验文件引用，再验证各个安装项、示例、npm 包和 SSR。索引过期时，本地运行 `bun run registry:sync`，将更新的索引和源码一起提交。
2. 检查通过后构建官网。将站点的 `registry.json` 和 `r/` 与已经验证的 Registry 逐文件比较。只上传 `apps/playground/dist/`，不发布 npm 包。
3. 独立的部署任务将构建产物发布到 [GitHub Pages](https://kingne.github.io/ui-engine/)。原官网通过 Sites 从这个固定地址读取公开文件，保留现有页面和安装链接。无需手动上传静态快照。
4. 发布后检查两个地址的提交号、首页、Registry 索引和 Button 安装文件。[Pages 版本](https://kingne.github.io/ui-engine/revision.txt)和[官网版本](https://ui-engine.kingoldluck.chatgpt.site/revision.txt)应和工作流的提交号一致。部署前的检查失败会阻止发布。上线检查失败时，先核对两个地址和部署记录，必要时在 `main` 回退有问题的改动并推送。

仓库的 **Settings → Pages → Source** 选择 **GitHub Actions**。只有部署任务有 Pages 和 OIDC 写权限，无需配置个人访问令牌。在已初始化 shadcn 的独立项目中可以验证安装。

```sh
npx shadcn@latest registry add @ui-engine=https://kingne.github.io/ui-engine/r/{name}.json
npx shadcn@latest add @ui-engine/button
```

## 文档结构

| 位置 | 内容 |
|---|---|
| 首页 | 主题试色、组合示例和常用入口 |
| `#guide` | 安装、SSR、受控与非受控用法 |
| `#overview` | 组件目录，按平台快捷键 Ctrl K 或 ⌘ K 搜索 |
| `#themes` | 主题颜色、CSS 变量和动画 |
| `#playground` | 全部交互示例 |
| `#button`、`#button/api` | 组件页和 API 直达地址 |

## 添加文档

1. 在 [catalog.ts](src/catalog.ts) 或对应分类文件中登记名称、中文标题、说明和基础 TSX。需要导入其他部件时，在 `parts` 填写带样式的组件名，`hooks` 填写无样式入口的导出名。在 `setup` 中声明示例依赖的状态。
2. 为 [缩略预览](src/Preview.tsx) 和 [更多示例](src/examples.tsx) 提供实际渲染内容。小型演示可以在 [MoreDemos.tsx](src/MoreDemos.tsx) 中共用。预览应能与其他条目同时挂载，不要复用全局 ID 或在挂载时抢焦点。
3. [构建插件](vite.config.ts) 用 `exampleCode` 编译读者可复制的代码。[API 生成器](component-api.ts) 从组件签名读取属性类型与必填标记。新增属性时在对应说明表中添加中文释义，检查受控联合、原生属性和特殊语义。
4. 文件名使用组件名称的 kebab-case。示例需要从同一文件导入多个导出时，在 [registry-example.ts](src/registry-example.ts) 的 `owners` 中登记。组件之间使用相对导入，[生成器](registry.ts) 会跟踪本地依赖。在工作区根目录执行 `bun run registry:sync`，把更新后的 [registry.json](../../registry.json) 与源码一起提交。
5. 执行根目录的 `bun run test`、`bun run typecheck`、`bun run --filter @ui-engine/playground lint`、`bun run build`、`bun run test:package` 和 `bun run test:registry`。最后两项分别验证 npm 包示例的服务端渲染和 CLI 示例的独立编译。

## 本地验证与自托管 Registry

Vite 开发服务和官网静态构建同时提供 `/registry.json`、`/r/registry.json` 与 `/r/{name}.json`。在工作区根目录启动服务。

```sh
cd apps/playground
bun run dev --host 127.0.0.1 --port 5201 --strictPort
```

在已初始化 shadcn 的独立测试应用中注册本地地址，验证尚未发布的修改。执行命令时保持开发服务运行。

```sh
npx shadcn@latest registry add @ui-engine=http://127.0.0.1:5201/r/{name}.json
npx shadcn@latest list @ui-engine
npx shadcn@latest add @ui-engine/button
```

自托管完整官网时，保留静态目录下的 `r/` 文件夹。[安装面板](src/RegistryInstall.tsx)选择“当前站点”后，注册命令、配置示例和直装 URL 都会保留部署子目录。仅需 Registry 时，在根目录运行 `bun run build:registry` 并托管 `dist/registry/r/`。注册时使用含 `{name}.json` 的完整 URL 模板。CLI 通过模板读取组件及目录 `registry.json`。

`registry add` 会跳过已注册的同名来源。切换来源时直接更新目标项目 `components.json` 中的 `registries["@ui-engine"]`，保留其他配置。正式发布时，[包内说明](../../registry/README.md)和根目录 README 中的固定版本链接会自动更新。
