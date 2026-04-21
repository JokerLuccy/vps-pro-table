# ProTable 使用说明文档

## 简介

ProTable 是一个基于 Angular 和 ng-zorro-antd 的高级表格组件库，提供了完整的表格功能，包括搜索表单、数据展示、分页、排序等功能。

## 安装与配置

### 1. 安装依赖

确保已安装以下依赖：

```json
{
  "@angular/common": "^10.2.5",
  "@angular/core": "^10.2.5",
  "@angular/forms": "^10.2.5",
  "@angular/router": "^10.2.5",
  "@angular/cdk": "^10.2.7",
  "ng-zorro-antd": "^10.2.2",
  "rxjs": "6.6.7",
  "lodash-es": "^4.17.21",
  "sortablejs": "^1.15.6"
}
```

### 2. 导入模块

在需要使用 ProTable 的模块中导入：

```typescript
import { lastValueFrom } from 'rxjs';
import { ProTableModule } from '@yibozhang/pro-table';

@NgModule({
  imports: [
    ProTableModule,
    // ... 其他模块
  ],
})
export class YourModule {}
```

### 3. 样式配置

在组件样式(入口less文件中)中导入：

```less
@import "~ng-zorro-antd/ng-zorro-antd.less";
@import "~@yibozhang/pro-table/src/lib/styles/theme.less";
@import "~@yibozhang/pro-table/src/lib/styles/custom-antd.less";
@import "~@yibozhang/pro-table/src/lib/styles/margin.css";
```

**重要提示**：

- 必须先导入 `ng-zorro-antd.less`，再导入库的样式文件
- 库的 `theme.less` 只包含变量定义和样式覆盖，不包含完整的 ng-zorro-antd 样式

### 4. 全局注入配置

ProTable 需要两个可选的全局服务注入，用于支持动态列配置和车牌前缀加载功能。

#### 4.1 动态列配置服务 (PRO_TABLE_COLUMN_REMOTE)

如果需要在表格中使用动态列配置功能（通过 `tableName` 和 `showColumnSetting` 属性），需要实现并注入 `ProTableRemoteColumnService` 服务。

**接口定义**：

```typescript
export interface ProTableRemoteColumnService {
  /**
   * 查询当前表的列配置
   * @param tableName 表格名称
   * @param multiRow 是否多行配置（可选）
   */
  getCol: (tableName: string, multiRow?: boolean) => Promise<any>;

  /**
   * 写入列配置（可选）
   * @param tableName 表格名称
   * @param columns 列配置数组
   * @param multiRow 是否多行配置（可选）
   */
  setCol?: (
    tableName: string,
    columns: Array<{
      field: string;
      isShow: boolean;
      header: string;
      sortName?: string | null;
    }>,
    multiRow?: boolean
  ) => Promise<any> | Observable<any>;
}
```

**实现示例**：

```typescript
import { Injectable } from '@angular/core';
import { ProTableRemoteColumnService } from '@yibozhang/pro-table';
import { CommonService } from './common.service';

@Injectable()
export class CustomProtableColumnService implements ProTableRemoteColumnService {
  constructor(private commonService: CommonService) {}

  getCol(tableName: string, multiRow: boolean = false): Promise<any> {
    return this.commonService.getCol(tableName, multiRow);
  }

  setCol(
    tableName: string,
    columns: Array<{
      field: string;
      isShow: boolean;
      header: string;
      sortName?: string | null;
    }>,
    multiRow: boolean = false
  ) {
    return this.commonService.setCol(tableName, columns, multiRow);
  }
}
```

**在 AppModule 中注入**：

```typescript
import { NgModule } from '@angular/core';
import { PRO_TABLE_COLUMN_REMOTE } from '@yibozhang/pro-table';
import { CustomProtableColumnService } from './services/custom-protable-column.service';

@NgModule({
  // ...
  providers: [
    {
      provide: PRO_TABLE_COLUMN_REMOTE,
      useClass: CustomProtableColumnService,
    },
    // ... 其他 providers
  ],
})
export class AppModule {}
```

**注意**：如果不使用动态列配置功能，可以不注入此服务（组件会使用默认的 `null` 值）。

#### 4.2 车牌前缀加载服务 (PLATE_PREFIX_LOAD_SERVICE)

如果需要在搜索表单中使用车牌输入框（`valueType: 'inputPlate'`），需要实现并注入 `PlatePrefixLoadService` 服务。

**接口定义**：

```typescript
export interface PlatePrefixOption {
  label: string;
  value: string;
}

export interface PlatePrefixLoadService {
  /**
   * 加载车牌前缀选项列表
   */
  loadPrefixOptions(): Promise<PlatePrefixOption[]>;
}
```

**实现示例**：

```typescript
import { Injectable } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { PlatePrefixLoadService, PlatePrefixOption } from '@yibozhang/pro-table';
import { HttpClient } from '@angular/common/http';

@Injectable()
export class CustomPlatePrefixLoadService implements PlatePrefixLoadService {
  constructor(private http: HttpClient) {}

  async loadPrefixOptions(): Promise<PlatePrefixOption[]> {
    // 调用你的 API 获取车牌前缀列表
    const response = await lastValueFrom(
      this.http.post<string[]>('/api/plate-prefix', { dictCode: 'PlateFirstWord' })
    );

    // 转换为 PlatePrefixOption 格式
    const options: PlatePrefixOption[] = [];
    // 添加空选项
    options.push({ label: '', value: '' });
    // 添加前缀选项
    response.forEach(prefix => {
      options.push({ label: prefix, value: prefix });
    });

    return options;
  }
}
```

**在 AppModule 中注入**：

```typescript
import { NgModule } from '@angular/core';
import { PLATE_PREFIX_LOAD_SERVICE } from '@yibozhang/pro-table';
import { CustomPlatePrefixLoadService } from './services/custom-plate-prefix-load.service';

@NgModule({
  // ...
  providers: [
    {
      provide: PLATE_PREFIX_LOAD_SERVICE,
      useClass: CustomPlatePrefixLoadService,
    },
    // ... 其他 providers
  ],
})
export class AppModule {}
```

**注意**：如果不使用车牌输入框功能，可以不注入此服务。

## 基础用法

### 最简单的示例

```html
<app-pro-table
  [columns]="columns"
  [request]="request"
></app-pro-table>
```

```typescript
import { Component } from '@angular/core';
import {
  ProTableColumn,
  ProTableRequestProps,
  ProTableRequestResult,
} from '@yibozhang/pro-table';

@Component({
  selector: 'app-example',
  template: `<app-pro-table [columns]="columns" [request]="request"></app-pro-table>`,
})
export class ExampleComponent {
  // 定义列配置
  columns: ProTableColumn[] = [
    {
      prop: 'name',
      title: '姓名',
      valueType: 'input',
      fieldProps: {
        name: 'name',
        label: '姓名',
        placeHolder: '请输入姓名',
      },
    },
    {
      prop: 'age',
      title: '年龄',
    },
    {
      prop: 'email',
      title: '邮箱',
      valueType: 'input',
      fieldProps: {
        name: 'email',
        label: '邮箱',
        placeHolder: '请输入邮箱',
      },
    },
  ];

  // 定义请求方法
  request = async (
    args: ProTableRequestProps
  ): Promise<ProTableRequestResult> => {
    const { params, pageInfo } = args;
    // 调用你的 API
    const response = await lastValueFrom(
      this.yourService.getData({
        ...params,
        pageIndex: pageInfo.pageIndex,
        pageSize: pageInfo.pageSize,
      })
    );

    return {
      data: response.data || [],
      total: response.total || 0,
    };
  };
}
```

## 列配置 (ProTableColumn)

### 基础属性

每个列配置都包含以下基础属性：

| 属性                  | 类型                              | 说明                   | 默认值      |
| ------------------- | ------------------------------- | -------------------- | -------- |
| `prop`              | `string`                        | 字段名（必填）              | -        |
| `title`             | `string`                        | 列名（必填）               | -        |
| `width`             | `string`                        | 列宽                   | -        |
| `align`             | `'left' \| 'right' \| 'center'` | 列内容对齐方式              | `'left'` |
| `sorter`            | `boolean`                       | 是否启用排序               | `false`  |
| `sortName`          | `string`                        | 排序字段名（用于服务端排序）       | -        |
| `ellipsis`          | `boolean`                       | 是否开启超出省略             | `false`  |
| `hideInSearch`      | `boolean`                       | 是否在搜索表单中隐藏           | `false`  |
| `hideInTable`       | `boolean`                       | 是否在表格中隐藏             | `false`  |
| `fixedLeft`         | `boolean`                       | 是否固定在左侧              | `false`  |
| `fixedRight`        | `boolean`                       | 是否固定在右侧              | `false`  |
| `order`             | `number`                        | 搜索表单位置排序             | -        |
| `auxiliaryColumn`   | `boolean`                       | 辅助列，不依赖数据接口          | `false`  |
| `customRender`      | `string`                        | 自定义单元格渲染模板名称         | -        |
| `customLabelRender` | `string`                        | 自定义搜索表单 label 渲染模板名称 | -        |

### 搜索表单字段类型 (valueType)

ProTable 支持多种搜索表单字段类型：

#### 1. input - 输入框

```typescript
{
  prop: 'name',
  title: '姓名',
  valueType: 'input',
  fieldProps: {
    name: 'name',
    label: '姓名',
    placeHolder: '请输入姓名',
    disabled: false,
    value: '', // 默认值
  },
}
```

#### 2. inputPlate - 车牌输入框

```typescript
{
  prop: 'plateNo',
  title: '车牌号码',
  valueType: 'inputPlate',
  fieldProps: {
    name: 'plateNo',
    label: '车牌号码',
    value: '',
  },
}
```

#### 3. select - 下拉选择（单选）

```typescript
{
  prop: 'status',
  title: '状态',
  valueType: 'select',
  fieldProps: {
    name: 'status',
    label: '状态',
    placeHolder: '请选择状态',
    allowClear: true,
    options: [
      { label: '启用', value: 1 },
      { label: '禁用', value: 0 },
    ],
    // 或使用异步请求
    request: async () => {
      const res = await lastValueFrom(
        this.service.getStatusOptions()
      );
      return res.data.map(item => ({
        label: item.name,
        value: item.id,
      }));
    },
  },
}
```

#### 4. selectMultiple - 下拉选择（多选）

```typescript
{
  prop: 'tags',
  title: '标签',
  valueType: 'selectMultiple',
  fieldProps: {
    name: 'tags',
    label: '标签',
    placeHolder: '请选择标签',
    allowClear: true,
    value: [],
    options: [
      { label: '标签1', value: 'tag1' },
      { label: '标签2', value: 'tag2' },
    ],
  },
}
```

#### 5. date - 日期选择

```typescript
{
  prop: 'createTime',
  title: '创建时间',
  valueType: 'date',
  fieldProps: {
    name: 'createTime',
    label: '创建时间',
    placeHolder: '请选择日期',
    allowClear: true,
    format: 'yyyy-MM-dd',
    mode: 'date', // 'date' | 'week' | 'month' | 'year'
    showTime: false, // 是否显示时间选择
    value: null,
  },
}
```

#### 6. checkbox - 复选框

```typescript
{
  prop: 'types',
  title: '类型',
  valueType: 'checkbox',
  fieldProps: {
    name: 'types',
    label: '类型',
    value: [],
    options: [
      { label: '类型1', value: 'type1' },
      { label: '类型2', value: 'type2' },
    ],
    noStyle: false,
  },
}
```

#### 7. autoComplete - 自动完成

```typescript
{
  prop: 'keyword',
  title: '关键词',
  valueType: 'autoComplete',
  fieldProps: {
    name: 'keyword',
    label: '关键词',
    placeHolder: '请输入关键词',
    value: '',
    backFill: false,
    defaultActiveFirstOption: false,
    returnFullData: false,
    dataSource: async (event: Event) => {
      const value = (event.target as HTMLInputElement).value;
      if (!value) return [];
      const res = await lastValueFrom(
        this.service.searchKeywords(value)
      );
      return res.data.map(item => ({
        label: item.name,
        value: item.id,
      }));
    },
  },
}
```

#### 8. inputNumber - 数字输入

```typescript
{
  prop: 'age',
  title: '年龄',
  valueType: 'inputNumber',
  fieldProps: {
    name: 'age',
    label: '年龄',
    placeHolder: '请输入年龄',
    value: 0,
    min: 0,
    max: 150,
    precision: 0,
    formatterPercent: (value: number) => `${value}`,
    parserPercent: (value: string) => value,
  },
}
```

#### 9. custom - 自定义组件

```typescript
{
  prop: 'customField',
  title: '自定义字段',
  valueType: 'custom',
  fieldProps: {
    name: 'customField',
    label: '自定义字段',
    value: null,
    component: YourCustomComponent,
    componentProps: {
      // 传递给自定义组件的属性
      prop1: 'value1',
    },
  },
}
```

### 汇总行配置

支持在表格底部显示汇总行：

```typescript
{
  prop: 'amount',
  title: '金额',
  summary: {
    name: 'totalAmount', // 对应 summaryData 中的字段名
    format: (value: any) => {
      return `￥${(value || 0).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;
    },
  },
}
```

在请求结果中返回汇总数据：

```typescript
request = async (args: ProTableRequestProps): Promise<ProTableRequestResult> => {
  const response = await lastValueFrom(
    this.service.getData(args)
  );
  return {
    data: response.data || [],
    total: response.total || 0,
    summaryData: {
      totalAmount: response.summary?.totalAmount || 0,
    },
  };
};
```

## 组件属性 (Inputs)

| 属性                   | 类型                                                       | 说明                   | 默认值           |
| -------------------- | -------------------------------------------------------- | -------------------- | ------------- |
| `columns`            | `ProTableColumn[]`                                       | 列配置数组（必填）            | `[]`          |
| `request`            | `(params) => Promise<ProTableRequestResult>`             | 数据请求方法               | -             |
| `dataSource`         | `any[]`                                                  | 静态数据源（与 request 二选一） | `[]`          |
| `title`              | `string \| null`                                         | 表格标题                 | `null`        |
| `tableName`          | `string`                                                 | 表格名称，用于动态列配置         | `''`          |
| `showSearchBar`      | `boolean`                                                | 是否显示搜索栏              | `true`        |
| `showActionBar`      | `boolean`                                                | 是否显示操作栏              | `true`        |
| `showSearchBtn`      | `boolean`                                                | 是否显示查询按钮             | `true`        |
| `showClearBtn`       | `boolean`                                                | 是否显示清空按钮             | `true`        |
| `confirmBtnText`     | `string`                                                 | 查询按钮文本               | `'查询'`        |
| `clearBtnText`       | `string`                                                 | 清空按钮文本               | `'清空'`        |
| `labelWidth`         | `string`                                                 | 搜索表单 label 宽度        | `'90px'`      |
| `labelAlign`         | `'left' \| 'right' \| 'center'`                          | 搜索表单 label 对齐方式      | `'right'`     |
| `formItemWidth`      | `string`                                                 | 搜索表单每个表单项宽度（控制每个 nz-form-item 的宽度） | `'270px'`     |
| `bordered`           | `boolean`                                                | 是否显示边框               | `true`        |
| `outerBordered`      | `boolean`                                                | 是否显示外边框              | `true`        |
| `showPagination`     | `boolean`                                                | 是否显示分页               | `true`        |
| `frontPagination`    | `boolean`                                                | 是否前端分页               | `false`       |
| `scroll`             | `{ x?: string \| number; y?: string \| number } \| null` | 滚动配置                 | `null`        |
| `sortMode`           | `'local' \| 'server'`                                    | 排序模式                 | `'local'`     |
| `multipleSort`       | `boolean`                                                | 是否开启多列排序             | `false`       |
| `showColumnSetting`  | `boolean`                                                | 是否显示列设置              | `false`       |
| `showCheckbox`       | `boolean`                                                | 是否显示复选框              | `false`       |
| `rowDisabled`        | `(data: any) => boolean`                                 | 判断行是否禁用的函数           | `() => false` |
| `autoTriggerRequest` | `boolean`                                                | 是否自动触发请求             | `true`        |
| `customTableRender`  | `TemplateRef<any>`                                       | 自定义表格渲染模板            | -             |
| `summaryData`        | `Record<string, any> \| null`                            | 汇总数据                 | `null`        |

## 组件事件 (Outputs)

| 事件                        | 类型                                   | 说明            |
| ------------------------- | ------------------------------------ | ------------- |
| `onRowClick`              | `EventEmitter<any>`                  | 行点击事件         |
| `onRowDbClick`            | `EventEmitter<any>`                  | 行双击事件         |
| `onValuesChange`          | `EventEmitter<ProTableValuesChange>` | 搜索表单值变化事件     |
| `onResetFormBeforeReload` | `EventEmitter<any>`                  | 重置表单后、重新请求前触发 |

### 事件使用示例

```html
<app-pro-table
  [columns]="columns"
  [request]="request"
  (onRowClick)="handleRowClick($event)"
  (onRowDbClick)="handleRowDbClick($event)"
  (onValuesChange)="handleValuesChange($event)"
></app-pro-table>
```

```typescript
handleRowClick(data: any) {
  console.log('点击行数据:', data);
}

handleRowDbClick(data: any) {
  console.log('双击行数据:', data);
}

handleValuesChange(event: ProTableValuesChange) {
  console.log('字段名:', event.key);
  console.log('字段值:', event.value);
  console.log('所有参数:', event.params);
}
```

## 组件方法 (通过 ViewChild 访问)

通过 `@ViewChild` 获取组件实例，可以调用以下方法：

```typescript
@ViewChild('proTableRef') proTableRef!: ProTableComponent;
```

### 方法列表

#### 1. getSearchParams - 获取搜索参数

```typescript
// 获取当前表单值
const params = this.proTableRef.getSearchParams({ useSaved: false });

// 获取最近一次查询提交的参数
const savedParams = this.proTableRef.getSearchParams({ useSaved: true });
```

#### 2. reload - 重新加载数据

```typescript
// 重新加载数据
this.proTableRef.reload();

// 删除后重新请求（如果最后一页只有一个数据，删除后页面自动减1）
this.proTableRef.reload(true);
```

#### 3. setFieldsValue - 设置表单值

```typescript
this.proTableRef.setFieldsValue({
  name: '张三',
  status: 1,
  createTime: '2024-01-01',
});
```

#### 4. clearSelectedRow - 清空选中行

```typescript
this.proTableRef.clearSelectedRow();
```

#### 5. setColumns - 动态设置列配置（废弃，暂时用不到）

```typescript
this.proTableRef.setColumns(newColumns, {
  reload: true, // 是否重新加载数据，默认为 false
});
```

#### 6. getSelectedRowData - 获取选中行数据（单选）

```typescript
const selectedRow = this.proTableRef.getSelectedRowData();
```

#### 7. getCheckedRows - 获取选中行数据（多选）

```typescript
const checkedRows = this.proTableRef.getCheckedRows();
```

## 自定义模板

### 自定义单元格渲染

使用 `customRender` 属性指定模板名称：

```html
<app-pro-table [columns]="columns" [request]="request">
  <!-- 自定义序号列 -->
  <ng-template
    #index
    let-data="data"
    let-column="column"
    let-index="index"
    let-pageInfo="pageInfo"
  >
    {{ (pageInfo.pageIndex - 1) * pageInfo.pageSize + index + 1 }}
  </ng-template>

  <!-- 自定义操作列 -->
  <ng-template
    #action
    let-data="data"
    let-column="column"
    let-index="index"
  >
    <button (click)="handleEdit(data)">编辑</button>
    <button (click)="handleDelete(data)">删除</button>
  </ng-template>
</app-pro-table>
```

```typescript
columns: ProTableColumn[] = [
  {
    prop: 'index',
    title: '序号',
    customRender: 'index',
  },
  {
    prop: 'action',
    title: '操作',
    customRender: 'action',
  },
];
```

### 自定义操作栏

使用 `#actionBar` 模板：

```html
<app-pro-table [columns]="columns" [request]="request">
  <ng-template #actionBar>
    <button nz-button nzType="primary" (click)="handleAdd()">新增</button>
    <button nz-button (click)="handleExport()">导出</button>
  </ng-template>
</app-pro-table>
```

### 自定义图片操作栏

使用 `#ImgActionBar` 模板：

```html
<app-pro-table [columns]="columns" [request]="request">
  <ng-template #ImgActionBar>
    <div class="action-pic-btn" (click)="handleExport()">
      <img src="assets/images/export-icon.png" alt="导出" />
    </div>
  </ng-template>
</app-pro-table>
```

## 完整示例

### 示例 1: 基础表格

```typescript
import { Component, ViewChild } from '@angular/core';
import {
  ProTableColumn,
  ProTableRequestProps,
  ProTableRequestResult,
  ProTableComponent,
} from '@yibozhang/pro-table';

@Component({
  selector: 'app-user-list',
  template: `
    <app-pro-table
      #proTableRef
      [title]="'用户列表'"
      [columns]="columns"
      [request]="request"
      [showColumnSetting]="true"
      (onRowClick)="handleRowClick($event)"
    >
      <ng-template #actionBar>
        <button nz-button nzType="primary" (click)="handleAdd()">新增用户</button>
      </ng-template>

      <ng-template #action let-data="data">
        <button nz-button nzSize="small" (click)="handleEdit(data)">编辑</button>
        <button nz-button nzSize="small" nzDanger (click)="handleDelete(data)">删除</button>
      </ng-template>
    </app-pro-table>
  `,
})
export class UserListComponent {
  @ViewChild('proTableRef') proTableRef!: ProTableComponent;

  columns: ProTableColumn[] = [
    {
      prop: 'id',
      title: 'ID',
      width: '80px',
    },
    {
      prop: 'name',
      title: '姓名',
      valueType: 'input',
      fieldProps: {
        name: 'name',
        label: '姓名',
        placeHolder: '请输入姓名',
      },
      sorter: true,
      sortName: 'name',
    },
    {
      prop: 'email',
      title: '邮箱',
      valueType: 'input',
      fieldProps: {
        name: 'email',
        label: '邮箱',
        placeHolder: '请输入邮箱',
      },
    },
    {
      prop: 'status',
      title: '状态',
      valueType: 'select',
      fieldProps: {
        name: 'status',
        label: '状态',
        placeHolder: '请选择状态',
        options: [
          { label: '启用', value: 1 },
          { label: '禁用', value: 0 },
        ],
      },
    },
    {
      prop: 'createTime',
      title: '创建时间',
      valueType: 'date',
      fieldProps: {
        name: 'createTime',
        label: '创建时间',
        placeHolder: '请选择日期',
        format: 'yyyy-MM-dd',
      },
      sorter: true,
      sortName: 'createTime',
    },
    {
      prop: 'action',
      title: '操作',
      width: '150px',
      fixedRight: true,
      customRender: 'action',
    },
  ];

  request = async (
    args: ProTableRequestProps
  ): Promise<ProTableRequestResult> => {
    const { params, pageInfo, sort } = args;

    const requestParams = {
      ...params,
      pageIndex: pageInfo.pageIndex,
      pageSize: pageInfo.pageSize,
    };

    // 处理排序
    if (sort) {
      requestParams.sortField = sort.field;
      requestParams.sortOrder = sort.order;
    }

    const response = await lastValueFrom(
      this.userService.getUsers(requestParams)
    );

    return {
      data: response.data || [],
      total: response.total || 0,
    };
  };

  handleRowClick(data: any) {
    console.log('点击行:', data);
  }

  handleAdd() {
    // 新增用户逻辑
  }

  handleEdit(data: any) {
    // 编辑用户逻辑
  }

  handleDelete(data: any) {
    // 删除用户逻辑
  }
}
```

### 示例 2: 带复选框的表格

```typescript
@Component({
  template: `
    <app-pro-table
      #proTableRef
      [columns]="columns"
      [request]="request"
      [showCheckbox]="true"
      [rowDisabled]="rowDisabled"
    >
      <ng-template #actionBar>
        <button nz-button (click)="handleBatchDelete()">批量删除</button>
      </ng-template>
    </app-pro-table>
  `,
})
export class BatchOperationComponent {
  @ViewChild('proTableRef') proTableRef!: ProTableComponent;

  columns: ProTableColumn[] = [
    // ... 列配置
  ];

  // 禁用某些行
  rowDisabled = (data: any) => {
    return data.status === 'disabled';
  };

  handleBatchDelete() {
    const checkedRows = this.proTableRef.getCheckedRows();
    if (checkedRows.length === 0) {
      this.message.warning('请选择要删除的数据');
      return;
    }
    // 批量删除逻辑
  }
}
```

### 示例 3: 服务端排序

```typescript
@Component({
  template: `
    <app-pro-table
      [columns]="columns"
      [request]="request"
      [sortMode]="'server'"
      [multipleSort]="true"
    ></app-pro-table>
  `,
})
export class ServerSortComponent {
  columns: ProTableColumn[] = [
    {
      prop: 'name',
      title: '姓名',
      sorter: true,
      sortName: 'name',
    },
    {
      prop: 'age',
      title: '年龄',
      sorter: true,
      sortName: 'age',
    },
  ];

  request = async (args: ProTableRequestProps): Promise<ProTableRequestResult> => {
    const { sort } = args;
    // sort 包含排序信息
    // sort.field: 排序字段
    // sort.order: 'ascend' | 'descend'

    const response = await lastValueFrom(
      this.service.getData({
        ...args.params,
        sortField: sort?.field,
        sortOrder: sort?.order,
      })
    );

    return {
      data: response.data,
      total: response.total,
    };
  };
}
```

### 示例 4: 前端分页

```typescript
@Component({
  template: `
    <app-pro-table
      [columns]="columns"
      [dataSource]="dataSource"
      [frontPagination]="true"
    ></app-pro-table>
  `,
})
export class FrontPaginationComponent {
  dataSource = [
    { id: 1, name: '张三', age: 25 },
    { id: 2, name: '李四', age: 30 },
    // ... 更多数据
  ];

  columns: ProTableColumn[] = [
    { prop: 'id', title: 'ID' },
    { prop: 'name', title: '姓名' },
    { prop: 'age', title: '年龄' },
  ];
}
```

## 注意事项

1. **request 和 dataSource 二选一**：如果使用 `request`，则使用服务端分页；如果使用 `dataSource`，需要设置 `frontPagination: true` 使用前端分页。

2. **列配置中的 prop 必须唯一**：每个列的 `prop` 值必须唯一，用于标识列。

3. **自定义模板命名**：使用 `customRender` 时，模板名称必须与 `ng-template` 的引用名称一致。

4. **排序配置**：
   
   - `sortMode: 'local'` 时，排序在前端进行，不需要在 `request` 中处理排序参数
   - `sortMode: 'server'` 时，需要在 `request` 中处理 `sort` 参数

5. **汇总数据**：如果列配置了 `summary`，需要在请求结果中返回 `summaryData`。

6. **动态列配置**：如果使用 `tableName`，组件会自动请求列配置接口（需要配置 `PRO_TABLE_COLUMN_REMOTE` token）。

## 常见问题

### Q: 如何隐藏某些列的搜索表单？

A: 在列配置中设置 `hideInSearch: true`。

### Q: 如何隐藏某些列的表格显示？

A: 在列配置中设置 `hideInTable: true`。

### Q: 如何自定义搜索表单的 label？

A: 使用 `customLabelRender` 指定自定义模板。

### Q: 如何禁用某些行的复选框？

A: 使用 `rowDisabled` 属性，传入一个函数判断行是否禁用。

### Q: 如何获取当前搜索参数？

A: 通过 `@ViewChild` 获取组件实例，调用 `getSearchParams()` 方法。

### Q: 如何手动触发数据加载？

A: 设置 `autoTriggerRequest: false`，然后通过 `@ViewChild` 调用 `reload()` 方法。

## 类型定义

主要类型定义位于 `@yibozhang/pro-table` 包中：

- `ProTableColumn` - 列配置类型
- `ProTableRequestProps` - 请求参数类型
- `ProTableRequestResult` - 请求结果类型
- `ProTablePageInfo` - 分页信息类型
- `ProTableValuesChange` - 值变化事件类型
- `ProTableInstance` - 组件实例方法类型

## 设计思路与技术细节

### 模板识别与注册机制

ProTable 组件使用了一套智能的模板识别机制来处理自定义模板，确保无论模板在 DOM 中的声明顺序如何，都能正确映射到对应的列。

#### 问题背景

在早期版本中，组件使用 `@ContentChildren(TemplateRef)` 获取所有模板，并通过简单的索引映射来关联列配置和模板。这导致了一个问题：

- 特殊模板（如 `actionBar`、`ImgActionBar`）必须放在所有列模板之后
- 如果 `actionBar` 放在前面，会导致列模板映射错误

**示例问题**：

```html
<!-- ❌ 错误：actionBar 在前面会导致 index 列显示按钮 -->
<app-pro-table [columns]="columns" [request]="request">
  <ng-template #actionBar>
    <button>新建</button>
  </ng-template>
  <ng-template #index let-data="data">
    {{ data.index }}
  </ng-template>
</app-pro-table>
```

#### 根本原因

1. **引用不一致**：`@ContentChild("actionBar")` 和 `@ContentChildren(TemplateRef)` 获取的模板引用可能不是同一个对象
2. **无法过滤**：使用引用相等性（`===`）无法可靠地识别和过滤特殊模板
3. **索引错位**：特殊模板混在列模板中，导致索引计算错误

#### 解决方案

实现了一个多层次的模板识别机制：

##### 1. 多种方式查找特殊模板

```typescript
private findTemplateIndex(templates: TemplateRef<any>[], target: TemplateRef<any>): number {
  // 方法1：引用相等性（indexOf）
  let index = templates.indexOf(target);
  if (index !== -1) return index;

  // 方法2：通过 elementRef 比较
  const targetElementRef = (target as any).elementRef;
  if (targetElementRef) {
    for (let i = 0; i < templates.length; i++) {
      if ((templates[i] as any).elementRef === targetElementRef) {
        return i;
      }
    }
  }

  // 方法3：通过 Angular 内部属性比较
  const targetContainer = (target as any)._declarationTContainer;
  if (targetContainer) {
    for (let i = 0; i < templates.length; i++) {
      if ((templates[i] as any)._declarationTContainer === targetContainer) {
        return i;
      }
    }
  }

  return -1;
}
```

##### 2. 智能过滤特殊模板

```typescript
private autoRegisterTemplates() {
  const allTemplatesArray = this.allTemplates.toArray();
  
  // 识别特殊模板的索引位置
  const specialTemplateIndices = new Set<number>();
  
  if (this.actionBarTpl) {
    const index = this.findTemplateIndex(allTemplatesArray, this.actionBarTpl);
    if (index !== -1) {
      specialTemplateIndices.add(index);
    }
  }
  
  if (this.imgActionBarTpl) {
    const index = this.findTemplateIndex(allTemplatesArray, this.imgActionBarTpl);
    if (index !== -1) {
      specialTemplateIndices.add(index);
    }
  }
  
  // 提取列模板（排除特殊模板）
  const columnTemplates = allTemplatesArray.filter((_, index) => 
    !specialTemplateIndices.has(index)
  );
  
  // 按顺序注册列模板
  columnsWithCustomRender.forEach((column, index) => {
    this.customTemplates.set(column.customRender!, columnTemplates[index]);
  });
}
```

##### 3. 备用策略

如果无法通过引用找到特殊模板（极端情况），使用备用策略：

```typescript
// 假设特殊模板在最后
if (specialTemplateIndices.size === 0 && specialTemplateCount > 0) {
  for (let i = allTemplatesArray.length - specialTemplateCount; i < allTemplatesArray.length; i++) {
    specialTemplateIndices.add(i);
  }
}
```

#### 技术要点

1. **多层次识别**：使用三种方式尝试匹配模板引用，提高识别成功率
2. **索引集合**：使用 `Set<number>` 存储特殊模板的索引，避免重复
3. **过滤机制**：通过索引过滤而非引用比较，确保准确性
4. **向后兼容**：提供备用策略，确保在极端情况下仍能工作

#### 效果

现在模板可以按任意顺序声明：

```html
<!-- ✓ 所有顺序都可以正常工作 -->
<app-pro-table [columns]="columns" [request]="request">
  <ng-template #actionBar>...</ng-template>
  <ng-template #index>...</ng-template>
  <ng-template #status>...</ng-template>
</app-pro-table>

<app-pro-table [columns]="columns" [request]="request">
  <ng-template #index>...</ng-template>
  <ng-template #actionBar>...</ng-template>
  <ng-template #status>...</ng-template>
</app-pro-table>

<app-pro-table [columns]="columns" [request]="request">
  <ng-template #index>...</ng-template>
  <ng-template #status>...</ng-template>
  <ng-template #actionBar>...</ng-template>
</app-pro-table>
```

#### 注意事项

1. **模板命名**：自定义列模板的引用名称必须与 `customRender` 配置一致
2. **特殊模板**：`actionBar` 和 `ImgActionBar` 是保留名称，用于特殊功能
3. **模板数量**：自定义列模板的数量必须与配置的 `customRender` 数量一致
4. **声明顺序**：列模板之间的相对顺序必须与 `columns` 配置中的顺序一致

### 复选框与行选择机制

ProTable 支持两种行选择模式：

1. **单选模式**（默认）：点击行高亮选中，通过 `getSelectedRowData()` 获取
2. **多选模式**（`showCheckbox: true`）：显示复选框，支持跨页选中，通过 `getCheckedRows()` 获取

#### 数据驱动的复选框状态

复选框状态直接存储在数据对象的 `checked` 属性中：

```typescript
// 自动注入 checked 字段
this.dataSource = (result.data || []).map((item) => {
  const id = this.getRowId(item);
  const checked = id !== undefined ? this._selectedRowIds.has(id) : false;
  return { ...item, checked };
});
```

#### 跨页选中支持

使用 `Set<string | number>` 存储选中项的 ID，支持跨页保持选中状态：

```typescript
private _selectedRowIds = new Set<string | number>();

// 切换选中状态
toggleRowChecked(data: any, checked: boolean) {
  data.checked = checked;
  const id = this.getRowId(data);
  if (checked) {
    this._selectedRowIds.add(id);
  } else {
    this._selectedRowIds.delete(id);
  }
}
```

### 排序机制

ProTable 支持两种排序模式：

#### 1. 本地排序（`sortMode: 'local'`）

数据在前端排序，支持多列排序：

```typescript
private sortDataSourceInPlace() {
  const activeKeys = this._sortPriority.filter((k) => !!this._sortMap[k]);
  this.dataSource.sort((a, b) => {
    for (let i = activeKeys.length - 1; i >= 0; i--) {
      const field = activeKeys[i];
      const order = this._sortMap[field];
      const cmp = this.compareValues(a[field], b[field]);
      if (cmp !== 0) return order === 'ascend' ? cmp : -cmp;
    }
    return 0;
  });
}
```

#### 2. 服务端排序（`sortMode: 'server'`）

排序参数传递给后端：

```typescript
private buildServerSortPayload() {
  const activeKeys = this._sortPriority.filter((k) => !!this._sortMap[k]);
  const sorts = activeKeys.map((field) => {
    const column = this._columns.find((col) => col.prop === field);
    const sortField = column?.sortName || field;
    return { field: sortField, order: this._sortMap[field] };
  });
  return this.multipleSort ? sorts : sorts[0];
}
```

### 动态列配置

通过 `PRO_TABLE_COLUMN_REMOTE` token 注入服务，支持动态保存和加载列配置：

```typescript
private async queryDynamicColumns() {
  if (!this.tableName || !this.columnRemote) return;
  
  const res = await this.fetchRemoteColumns();
  if (res?.code === 0) {
    this._serverColumns = res.data.tabColumn.map(item => ({
      title: item.header,
      prop: item.field,
      sortName: item.sortName,
      hideInTable: !item.isShow,
    }));
    this.updateTableColumns(this._serverColumns);
  }
}
```

## 更多资源

- [ng-zorro-antd 文档](https://ng.ant.design/docs/introduce/zh)
- [Angular 文档](https://angular.io/docs)
- [ProTable 模板顺序修复详情](./TEMPLATE_ORDER_FIX.md)
