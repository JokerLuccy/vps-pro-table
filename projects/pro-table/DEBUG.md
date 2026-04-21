# pro-table npm link 调试指南

本文档只保留一种本地调试方式：`npm link`。

## 适用范围

- 库包名：`@yibozhang/pro-table`
- 主应用目录：`Front/DasPMSWeb`
- 库工程目录：`Front/DasPMSWeb/lib/pro-table`
- 库构建产物目录：`Front/DasPMSWeb/dist/pro-table`

> 说明：`npm link` 的正确做法是在 `dist/pro-table`（构建产物）执行，而不是在 `lib/pro-table`（源码目录）直接执行。

---

## 一、如何开启 link

### 步骤 1：构建库

在主应用根目录（`Front/DasPMSWeb`）执行：

```bash
ng build pro-table
```

或在 `lib/pro-table` 下执行：

```bash
npm run build:lib
```

构建后会生成 `dist/pro-table`。

### 步骤 2：在构建产物目录注册全局 link

进入 `dist/pro-table` 执行：

```bash
npm link
```

### 步骤 3：在主应用中启用 link

回到主应用根目录（`Front/DasPMSWeb`）执行：

```bash
npm link @yibozhang/pro-table
```

### 步骤 4：启动主应用

```bash
npm start
```

---

## 二、如何关闭 link

### 步骤 1：在主应用解除链接

在主应用根目录执行：

```bash
npm unlink @yibozhang/pro-table
```

如需确保恢复为正常依赖版本，继续执行：

```bash
npm install
```

### 步骤 2：清理全局 link（可选）

如果不再需要本机全局 link，执行：

```bash
npm uninstall -g @yibozhang/pro-table
```

---

## 三、开发期的推荐命令

### 库侧持续构建

在 `lib/pro-table` 执行：

```bash
npm run dev
```

该命令会持续构建到 `dist/pro-table`，主应用侧使用 link 后即可拿到最新产物。

### 主应用侧运行

在 `Front/DasPMSWeb` 执行：

```bash
npm start
```

---

## 四、如何确认当前是否已 link

### 查看主应用是否链接到本地包

在 `Front/DasPMSWeb` 执行：

```bash
npm ls @yibozhang/pro-table --depth=0
```

若输出包含 `->` 指向本地路径，表示 link 生效。

### 查看全局是否存在 link 包

```bash
npm ls -g @yibozhang/pro-table --depth=0
```

---

## 五、常见问题

### 1) 改了库代码但主应用没更新

- 确认库是否正在 `npm run dev` 或已重新执行 `ng build pro-table`。
- 确认 link 是在 `dist/pro-table` 注册的，而不是 `lib/pro-table`。
- 重启主应用：`npm start`。

### 2) 命令不生效

- 命令写法必须是：`npm link @yibozhang/pro-table`（中间有空格）。
- 不要写成：`npm link@yibozhang/pro-table`。

### 3) 想完全回到非 link 状态

按“如何关闭 link”的两步执行即可（`npm unlink` + `npm install`，必要时再全局卸载）。

