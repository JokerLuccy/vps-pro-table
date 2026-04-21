# pro-table 包发布指南

## 📦 发布前准备

### 1. 更新 package.json

在发布前，需要完善 `package.json` 的发布相关字段：

```json
{
  "name": "@your-scope/pro-table",  // 如果使用私有 npm 仓库，添加 scope
  "version": "0.0.1",
  "description": "基于 Angular 和 ng-zorro-antd 的高级表格组件库",
  "keywords": ["angular", "table", "ng-zorro", "pro-table", "data-table"],
  "author": "Your Name <your.email@example.com>",
  "license": "MIT",
  "repository": {
    "type": "git",
    "url": "https://github.com/your-org/pro-table.git"
  },
  "bugs": {
    "url": "https://github.com/your-org/pro-table/issues"
  },
  "homepage": "https://github.com/your-org/pro-table#readme",
  "main": "dist/pro-table/fesm2015/pro-table.js",
  "module": "dist/pro-table/fesm2015/pro-table.js",
  "es2015": "dist/pro-table/fesm2015/pro-table.js",
  "esm2015": "dist/pro-table/esm2015/pro-table.js",
  "fesm2015": "dist/pro-table/fesm2015/pro-table.js",
  "typings": "dist/pro-table/pro-table.d.ts",
  "peerDependencies": {
    "@angular/common": "^10.2.5",
    "@angular/core": "^10.2.5",
    "@angular/forms": "^10.2.5",
    "@angular/router": "^10.2.5",
    "@angular/cdk": "^10.2.7",
    "ng-zorro-antd": "^10.2.2",
    "rxjs": "6.6.7",
    "lodash-es": "^4.17.21",
    "sortablejs": "^1.15.6"
  },
  "dependencies": {
    "tslib": "^2.0.0"
  }
}
```

### 2. 创建 .npmignore 文件（可选）

如果不想发布某些文件，可以在 `lib/pro-table/` 目录下创建 `.npmignore`：

```
# 源代码（已编译，不需要）
src/
tsconfig.*.json
karma.conf.js
tslint.json

# 测试文件
*.spec.ts
test.ts

# 开发文件
README.md
PUBLISH.md
```

### 3. 更新版本号

使用语义化版本号（Semantic Versioning）：
- `0.0.1` → `0.0.2` (补丁版本，bug 修复)
- `0.0.1` → `0.1.0` (次版本，新功能)
- `0.0.1` → `1.0.0` (主版本，重大变更)

## 🏗️ 构建库

### 开发构建（带 source maps）

```bash
ng build pro-table
```

### 生产构建（优化）

```bash
ng build pro-table --configuration production
```

构建产物将输出到 `dist/pro-table/` 目录。

## ✅ 发布前检查清单

- [ ] 更新版本号
- [ ] 完善 package.json 信息
- [ ] 运行构建命令确保无错误
- [ ] 检查 dist/pro-table/package.json 是否正确
- [ ] 测试导入和使用（可选）
- [ ] 更新 CHANGELOG.md（如果有）

## 📤 发布到 npm

### 方式1：发布到公共 npm 仓库

```bash
# 1. 构建库
ng build pro-table --configuration production

# 2. 进入构建输出目录
cd dist/pro-table

# 3. 登录 npm（如果未登录）
npm login

# 4. 发布
npm publish
```

### 方式2：发布到私有 npm 仓库

如果使用私有 npm 仓库（如公司内部仓库），需要配置 `.npmrc`：

```bash
# 在项目根目录创建 .npmrc
registry=https://your-private-npm-registry.com/
@your-scope:registry=https://your-private-npm-registry.com/
```

然后发布：

```bash
cd dist/pro-table
npm publish
```

### 方式3：发布到本地测试

```bash
# 构建
ng build pro-table --configuration production

# 打包为本地文件
cd dist/pro-table
npm pack

# 这会生成一个 .tgz 文件，可以在其他项目中安装测试
# npm install /path/to/pro-table-0.0.1.tgz
```

## 🔄 发布后验证

发布后，可以在新项目中测试安装：

```bash
npm install @your-scope/pro-table
```

然后在代码中导入：

```typescript
import { ProTableModule } from '@your-scope/pro-table';
```

## 📝 常见问题

### 1. 包名冲突

如果包名已存在，需要：
- 使用 scope：`@your-org/pro-table`
- 或更换包名

### 2. 版本已存在

如果版本号已发布，需要更新版本号后再发布。

### 3. 权限问题

确保你有发布权限：
- 公共包：需要 npm 账号
- 私有包：需要仓库权限

### 4. 构建失败

检查：
- TypeScript 编译错误
- 依赖版本兼容性
- ng-packagr 配置

## 🚀 自动化发布脚本（可选）

可以在根目录 `package.json` 添加发布脚本：

```json
{
  "scripts": {
    "build:lib": "ng build pro-table --configuration production",
    "publish:lib": "npm run build:lib && cd dist/pro-table && npm publish",
    "publish:lib:beta": "npm run build:lib && cd dist/pro-table && npm publish --tag beta"
  }
}
```

然后使用：

```bash
npm run publish:lib        # 发布正式版
npm run publish:lib:beta    # 发布 beta 版本
```

## 📚 使用示例

发布后，其他项目可以这样使用：

```bash
npm install @your-scope/pro-table
```

```typescript
// app.module.ts
import { ProTableModule } from '@your-scope/pro-table';
import { PlateInputModule } from '@your-scope/pro-table';
import { PLATE_PREFIX_LOAD_SERVICE, DefaultPlatePrefixLoadService } from '@your-scope/pro-table';

@NgModule({
  imports: [
    ProTableModule,
    PlateInputModule,
    // ...
  ],
  providers: [
    {
      provide: PLATE_PREFIX_LOAD_SERVICE,
      useClass: DefaultPlatePrefixLoadService,
    }
  ]
})
export class AppModule {}
```

