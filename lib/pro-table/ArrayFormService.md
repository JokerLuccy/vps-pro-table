# ArrayFormService 使用说明文档

## 简介

`ArrayFormService` 是一个用于管理数组型表单数据的服务，特别适用于表格形式的动态数据录入场景。它提供了行级别的编辑、验证、添加、删除等功能，并支持自动检测字段是否被修改。

## 特性

- ✅ 数组型数据管理（支持多行数据）
- ✅ 行级别编辑模式（支持编辑/查看模式切换）
- ✅ 自动字段验证（支持自定义验证器）
- ✅ 智能 touched 检测（未修改的字段不显示验证状态）
- ✅ 编辑快照机制（支持取消编辑恢复数据）
- ✅ 自动更新外部数组引用（触发 Angular 变化检测）

## 安装与导入

`ArrayFormService` 已包含在 `@yibozhang/pro-table` 包中，直接导入即可使用：

```typescript
import { lastValueFrom } from 'rxjs';
import { ArrayFormService, ArrayFormConfig, ArrayFormRow } from '@yibozhang/pro-table';
```

## 基础用法

### 注入服务

在组件中注入 `ArrayFormService`：

```typescript
import { Component, OnInit } from '@angular/core';
import { ArrayFormService, ArrayFormConfig, ArrayFormRow } from '@yibozhang/pro-table';

@Component({
  selector: 'app-array-form',
  templateUrl: './array-form.component.html',
})
export class ArrayFormComponent implements OnInit {
  arrayFormName = 'myArrayForm';
  dataList: ArrayFormRow[] = [];

  constructor(public arrayFormService: ArrayFormService) {}

  ngOnInit(): void {
    this.initArrayForm();
  }

  private initArrayForm(): void {
    const initialData = [
      { name: '张三', age: 25, email: 'zhangsan@example.com' },
      { name: '李四', age: 30, email: 'lisi@example.com' },
    ];

    const config: ArrayFormConfig = {
      fields: [
        { name: 'name' },
        { name: 'age' },
        { name: 'email' },
      ],
      defaultValues: {
        name: '',
        age: 0,
        email: '',
      },
      // 可选：自动更新外部数组引用
      targetObject: this,
      arrayPropertyName: 'dataList',
    };

    this.arrayFormService.registerForm(this.arrayFormName, initialData, config);
  }
}
```

## 类型定义

### ArrayFormRow

数组表单行数据接口：

```typescript
interface ArrayFormRow {
  uid?: string;        // 唯一标识（自动生成）
  isEdit: boolean;    // 是否处于编辑模式
  isAdd?: boolean;    // 是否为新增行
  disabled?: boolean; // 是否禁用
  [key: string]: any; // 其他字段
}
```

### ArrayFormConfig

数组表单配置接口：

```typescript
interface ArrayFormConfig {
  fields: FieldConfig[];                    // 字段配置数组
  defaultValues?: Record<string, any>;       // 新增行的默认值
  targetObject?: Record<string, any>;       // 自动更新的目标对象
  arrayPropertyName?: string;                // 目标对象的数组属性名
}
```

### FieldConfig

字段配置接口：

```typescript
interface FieldConfig {
  name: string;                              // 字段名
  validator?: FieldValidator;                 // 字段验证器（可选）
}

// 验证器函数类型
type FieldValidator = (
  value: any,        // 字段值
  row: ArrayFormRow, // 当前行数据
  fieldName: string  // 字段名
) => ValidationResult; // 返回错误消息字符串，空字符串表示验证通过
```

## API 文档

### 表单注册和管理

#### registerForm

注册表单到存储：

```typescript
registerForm(
  formName: string,
  data: ArrayFormRow[],
  config: ArrayFormConfig
): void
```

**示例**：

```typescript
const config: ArrayFormConfig = {
  fields: [
    { name: 'name' },
    { name: 'age' },
    { name: 'email' },
  ],
  defaultValues: {
    name: '',
    age: 0,
    email: '',
  },
  // 可选：自动更新外部数组引用
  targetObject: this,
  arrayPropertyName: 'dataList',
};

this.arrayFormService.registerForm('myForm', initialData, config);
```

#### getForm

从存储中获取表单：

```typescript
getForm(formName: string): ArrayFormStoreItem | undefined
```

**示例**：

```typescript
const form = this.arrayFormService.getForm('myForm');
if (form) {
  console.log('表单数据:', form.data);
  console.log('表单配置:', form.config);
}
```

#### getFormData

获取表单数据（去除内部字段）：

```typescript
getFormData(formName: string): Array<Pick<ArrayFormRow, "uid" | "isEdit" | "isAdd" | keyof ArrayFormRow>> | undefined
```

**返回值**：去除 `uid`、`isEdit`、`isAdd` 字段后的纯数据数组。

**示例**：

```typescript
const data = this.arrayFormService.getFormData('myForm');
// 返回的数据不包含 uid、isEdit、isAdd 等内部字段
console.log('纯数据:', data);
```

### 行操作

#### addRowToForm

向表单添加一行：

```typescript
addRowToForm(
  formName: string,
  defaultValues?: Record<string, any>
): ArrayFormRow | undefined
```

**示例**：

```typescript
// 使用默认值添加行
const newRow = this.arrayFormService.addRowToForm('myForm');

// 使用自定义默认值添加行
const newRow = this.arrayFormService.addRowToForm('myForm', {
  name: '新用户',
  age: 18,
  email: '',
});
```

#### deleteRowFromForm

从表单中删除指定行：

```typescript
deleteRowFromForm(formName: string, row: ArrayFormRow): boolean
```

**返回值**：删除成功返回 `true`，失败返回 `false`。

**示例**：

```typescript
const success = this.arrayFormService.deleteRowFromForm('myForm', row);
if (success) {
  console.log('删除成功');
}
```

### 编辑模式管理

#### enableEdit

开启编辑模式（保存快照用于取消恢复）：

```typescript
enableEdit(formName: string, row: ArrayFormRow): void
```

**示例**：

```typescript
// 开启编辑模式
this.arrayFormService.enableEdit('myForm', row);
// row.isEdit 会被设置为 true
```

#### disableEdit

取消编辑，恢复到编辑前的数据：

```typescript
disableEdit(formName: string, row: ArrayFormRow): void
```

**示例**：

```typescript
// 取消编辑，恢复数据
this.arrayFormService.disableEdit('myForm', row);
// row.isEdit 会被设置为 false，数据恢复到编辑前的状态
```

#### confirmEdit

确认编辑，保留修改后的数据：

```typescript
confirmEdit(formName: string, row: ArrayFormRow): void
```

**示例**：

```typescript
// 确认编辑，保留修改
this.arrayFormService.confirmEdit('myForm', row);
// row.isEdit 会被设置为 false，row.isAdd 会被设置为 false
```

### 验证相关

#### validateForm

校验整个表单，自动标记所有字段为已触碰：

```typescript
validateForm(formName: string): boolean
```

**返回值**：验证通过返回 `true`，失败返回 `false`。

**示例**：

```typescript
const isValid = this.arrayFormService.validateForm('myForm');
if (!isValid) {
  console.log('表单验证失败');
}
```

#### validateRowAllFields

校验指定行的所有字段：

```typescript
validateRowAllFields(formName: string, row: ArrayFormRow): boolean
```

**返回值**：验证通过返回 `true`，失败返回 `false`。该方法会标记当前行为 touched。

**示例**：

```typescript
const isValid = this.arrayFormService.validateRowAllFields('myForm', row);
if (!isValid) {
  console.log('行验证失败');
}
```

#### validateFieldInRow

校验指定行的指定字段：

```typescript
validateFieldInRow(
  formName: string,
  row: ArrayFormRow,
  fieldName: string
): "success" | "error" | ""
```

**返回值**：

- `"success"` - 验证通过且字段已被触碰
- `"error"` - 验证失败且字段已被触碰
- `""` - 字段未被触碰（不显示验证状态）

**示例**：

```html
<nz-form-control
  [nzValidateStatus]="arrayFormService.validateFieldInRow(formName, row, 'email')"
  [nzErrorTip]="arrayFormService.getFieldErrorMessage(formName, row, 'email')"
>
  <input nz-input [(ngModel)]="row.email" [ngModelOptions]="{ standalone: true }" />
</nz-form-control>
```

#### getFieldErrorMessage

获取指定行指定字段的校验错误信息：

```typescript
getFieldErrorMessage(
  formName: string,
  row: ArrayFormRow,
  fieldName: string
): string
```

**返回值**：如果字段未被触碰，返回空字符串；否则返回错误消息。

**示例**：

```html
<nz-form-control
  [nzErrorTip]="arrayFormService.getFieldErrorMessage(formName, row, 'email')"
>
  <input nz-input [(ngModel)]="row.email" [ngModelOptions]="{ standalone: true }" />
</nz-form-control>
```

### 工具方法

#### hasEditingRow

检查是否有正在编辑的行：

```typescript
hasEditingRow(formName: string): boolean
```

**示例**：

```typescript
if (this.arrayFormService.hasEditingRow('myForm')) {
  this.message.warning('请先保存当前编辑的行');
}
```

#### resetFormArray

重置表单数组（清空所有数据并清理相关状态）：

```typescript
resetFormArray(name: string): void
```

**说明**：
- 清空数据数组
- 清理所有快照（初始快照和编辑快照）
- 清理校验结果
- 重置 touched 状态
- 如果配置了自动更新，会更新外部数组引用

**示例**：

```typescript
// 重置表单数组
this.arrayFormService.resetFormArray('myForm');
```

#### setFormData

批量设置表单数据（用于回填数据）：

```typescript
setFormData(formName: string, data: any[]): void
```

**参数说明**：
- `formName`: 表单名称
- `data`: 需要回填的数据数组（不需要包含 `uid`、`isEdit`、`isAdd` 等内部字段）

**说明**：
- 会对传入数据进行初始化（自动补齐内部字段，如 `uid`、`isEdit` 等）
- 会重建“初始值快照”（用于后续判断字段是否被修改、取消编辑恢复等）
- 会清理编辑快照与校验结果
- 会重置 touched 状态（避免回填后立即显示校验状态）
- 如果配置了 `targetObject` / `arrayPropertyName`，会更新外部数组引用以触发 Angular 变化检测

**示例**：

```typescript
// 接口加载完成后回填
const list = await lastValueFrom(
  this.service.queryList()
);
this.arrayFormService.setFormData(this.arrayFormName, list.data || []);
```

#### destory

销毁指定的表单（清理表单实例和相关资源）：

```typescript
destory(names: string[]): void
```

**参数说明**：
- `names`: 要销毁的表单名称数组

**示例**：

```typescript
// 销毁单个表单
this.arrayFormService.destory(['myForm']);

// 销毁多个表单
this.arrayFormService.destory(['userForm', 'productForm']);
```

**注意**：通常在组件的 `ngOnDestroy` 生命周期钩子中调用，用于清理资源。

## 完整示例

### 示例 1: 基础数组表单

```typescript
import { Component, OnInit } from '@angular/core';
import { ArrayFormService, ArrayFormConfig, ArrayFormRow } from '@yibozhang/pro-table';
import { NzMessageService } from 'ng-zorro-antd/message';

@Component({
  selector: 'app-user-list',
  templateUrl: './user-list.component.html',
})
export class UserListComponent implements OnInit {
  arrayFormName = 'userListForm';
  userList: ArrayFormRow[] = [];

  constructor(
    public arrayFormService: ArrayFormService,
    private message: NzMessageService
  ) {}

  ngOnInit(): void {
    this.initArrayForm();
  }

  private initArrayForm(): void {
    const initialData = [
      { name: '张三', age: 25, email: 'zhangsan@example.com' },
      { name: '李四', age: 30, email: 'lisi@example.com' },
    ];

    const config: ArrayFormConfig = {
      fields: [
        {
          name: 'name',
          validator: (value) => {
            if (!value || value.trim() === '') {
              return '请输入姓名';
            }
            return '';
          },
        },
        {
          name: 'age',
          validator: (value) => {
            if (!value || value < 18 || value > 100) {
              return '年龄必须在18-100之间';
            }
            return '';
          },
        },
        {
          name: 'email',
          validator: (value) => {
            if (!value || !value.includes('@')) {
              return '请输入合法的邮箱地址';
            }
            return '';
          },
        },
      ],
      defaultValues: {
        name: '',
        age: 0,
        email: '',
      },
      targetObject: this,
      arrayPropertyName: 'userList',
    };

    this.arrayFormService.registerForm(this.arrayFormName, initialData, config);
  }

  // 添加行
  addRow(): void {
    this.arrayFormService.addRowToForm(this.arrayFormName);
  }

  // 编辑行
  editRow(row: ArrayFormRow): void {
    if (this.arrayFormService.hasEditingRow(this.arrayFormName)) {
      this.message.warning('请先保存当前编辑的行');
      return;
    }
    this.arrayFormService.enableEdit(this.arrayFormName, row);
  }

  // 保存行
  saveRow(row: ArrayFormRow): void {
    const isValid = this.arrayFormService.validateRowAllFields(this.arrayFormName, row);
    if (!isValid) {
      this.message.error('请检查输入数据');
      return;
    }
    this.arrayFormService.confirmEdit(this.arrayFormName, row);
    this.message.success('保存成功');
  }

  // 取消编辑
  cancelRow(row: ArrayFormRow): void {
    if (row.isAdd) {
      // 如果是新增行，直接删除
      this.arrayFormService.deleteRowFromForm(this.arrayFormName, row);
    } else {
      // 如果是编辑行，恢复数据
      this.arrayFormService.disableEdit(this.arrayFormName, row);
    }
  }

  // 删除行
  deleteRow(row: ArrayFormRow): void {
    this.arrayFormService.deleteRowFromForm(this.arrayFormName, row);
    this.message.success('删除成功');
  }

  // 提交表单
  handleSubmit(): void {
    const isValid = this.arrayFormService.validateForm(this.arrayFormName);
    if (!isValid) {
      this.message.error('请检查表单数据');
      return;
    }

    if (this.arrayFormService.hasEditingRow(this.arrayFormName)) {
      this.message.warning('请先保存当前编辑的行');
      return;
    }

    const data = this.arrayFormService.getFormData(this.arrayFormName);
    console.log('提交数据:', data);
    this.message.success('提交成功');
  }
}
```

**HTML 模板**：

```html
<div>
  <button nz-button nzType="primary" (click)="addRow()">添加</button>
  <button nz-button (click)="handleSubmit()">提交</button>
</div>

<nz-table [nzData]="userList" [nzShowPagination]="false">
  <thead>
    <tr>
      <th>姓名</th>
      <th>年龄</th>
      <th>邮箱</th>
      <th>操作</th>
    </tr>
  </thead>
  <tbody>
    <tr *ngFor="let row of userList">
      <td>
        <nz-form-control
          *ngIf="row.isEdit"
          [nzValidateStatus]="arrayFormService.validateFieldInRow(arrayFormName, row, 'name')"
          [nzErrorTip]="arrayFormService.getFieldErrorMessage(arrayFormName, row, 'name')"
        >
          <input
            nz-input
            [(ngModel)]="row.name"
            [ngModelOptions]="{ standalone: true }"
            placeholder="请输入姓名"
          />
        </nz-form-control>
        <span *ngIf="!row.isEdit">{{ row.name }}</span>
      </td>
      <td>
        <nz-form-control
          *ngIf="row.isEdit"
          [nzValidateStatus]="arrayFormService.validateFieldInRow(arrayFormName, row, 'age')"
          [nzErrorTip]="arrayFormService.getFieldErrorMessage(arrayFormName, row, 'age')"
        >
          <nz-input-number
            [(ngModel)]="row.age"
            [ngModelOptions]="{ standalone: true }"
            [nzMin]="0"
            [nzMax]="150"
          ></nz-input-number>
        </nz-form-control>
        <span *ngIf="!row.isEdit">{{ row.age }}</span>
      </td>
      <td>
        <nz-form-control
          *ngIf="row.isEdit"
          [nzValidateStatus]="arrayFormService.validateFieldInRow(arrayFormName, row, 'email')"
          [nzErrorTip]="arrayFormService.getFieldErrorMessage(arrayFormName, row, 'email')"
        >
          <input
            nz-input
            [(ngModel)]="row.email"
            [ngModelOptions]="{ standalone: true }"
            placeholder="请输入邮箱"
          />
        </nz-form-control>
        <span *ngIf="!row.isEdit">{{ row.email }}</span>
      </td>
      <td>
        <button
          *ngIf="!row.isEdit"
          nz-button
          nzSize="small"
          (click)="editRow(row)"
        >
          编辑
        </button>
        <button
          *ngIf="row.isEdit"
          nz-button
          nzSize="small"
          nzType="primary"
          (click)="saveRow(row)"
        >
          保存
        </button>
        <button
          *ngIf="row.isEdit"
          nz-button
          nzSize="small"
          (click)="cancelRow(row)"
        >
          取消
        </button>
        <button
          *ngIf="!row.isEdit"
          nz-button
          nzSize="small"
          nzDanger
          (click)="deleteRow(row)"
        >
          删除
        </button>
      </td>
    </tr>
  </tbody>
</nz-table>
```

### 示例 2: 带复杂验证的数组表单

```typescript
import { Component, OnInit } from '@angular/core';
import { ArrayFormService, ArrayFormConfig, ArrayFormRow } from '@yibozhang/pro-table';

@Component({
  selector: 'app-product-list',
  templateUrl: './product-list.component.html',
})
export class ProductListComponent implements OnInit {
  arrayFormName = 'productListForm';
  productList: ArrayFormRow[] = [];

  constructor(public arrayFormService: ArrayFormService) {}

  ngOnInit(): void {
    this.initArrayForm();
  }

  private initArrayForm(): void {
    const config: ArrayFormConfig = {
      fields: [
        {
          name: 'productName',
          validator: (value) => {
            if (!value || value.trim() === '') {
              return '请输入产品名称';
            }
            if (value.length < 2) {
              return '产品名称至少2个字符';
            }
            return '';
          },
        },
        {
          name: 'price',
          validator: (value, row) => {
            if (!value || value <= 0) {
              return '价格必须大于0';
            }
            // 可以访问整行数据进行复杂验证
            if (row.discount && value < row.discount) {
              return '价格不能小于折扣金额';
            }
            return '';
          },
        },
        {
          name: 'discount',
          validator: (value, row) => {
            if (value && value < 0) {
              return '折扣不能为负数';
            }
            if (value && row.price && value >= row.price) {
              return '折扣必须小于价格';
            }
            return '';
          },
        },
        {
          name: 'stock',
          validator: (value) => {
            if (value === null || value === undefined) {
              return '请输入库存';
            }
            if (value < 0) {
              return '库存不能为负数';
            }
            return '';
          },
        },
      ],
      defaultValues: {
        productName: '',
        price: 0,
        discount: 0,
        stock: 0,
      },
      targetObject: this,
      arrayPropertyName: 'productList',
    };

    this.arrayFormService.registerForm(this.arrayFormName, [], config);
  }

  addRow(): void {
    this.arrayFormService.addRowToForm(this.arrayFormName);
  }

  saveRow(row: ArrayFormRow): void {
    const isValid = this.arrayFormService.validateRowAllFields(this.arrayFormName, row);
    if (!isValid) {
      return;
    }
    this.arrayFormService.confirmEdit(this.arrayFormName, row);
  }

  cancelRow(row: ArrayFormRow): void {
    if (row.isAdd) {
      this.arrayFormService.deleteRowFromForm(this.arrayFormName, row);
    } else {
      this.arrayFormService.disableEdit(this.arrayFormName, row);
    }
  }

  deleteRow(row: ArrayFormRow): void {
    this.arrayFormService.deleteRowFromForm(this.arrayFormName, row);
  }
}
```

## 注意事项

1. **表单名称必须唯一**：每个表单必须使用唯一的 `formName`，否则会覆盖之前的表单。

2. **自动更新数组引用**：如果配置了 `targetObject` 和 `arrayPropertyName`，服务会自动更新外部数组引用，触发 Angular 变化检测。

3. **touched 检测机制**：
   
   - 字段值改变时自动检测是否与初始值不同
   - 调用 `validateForm` 时，所有字段都会被标记为 touched
   - 调用 `validateRowAllFields` 时，只有当前行会被标记为 touched
   - 未 touched 的字段不会显示验证状态

4. **编辑快照机制**：
   
   - `enableEdit` 会保存编辑前的快照
   - `disableEdit` 会恢复到编辑前的数据
   - `confirmEdit` 会保留当前数据并更新初始快照

5. **新增行处理**：
   
   - 新增行的 `isAdd` 为 `true`
   - 取消新增行时，应该调用 `deleteRowFromForm` 删除
   - 保存新增行时，调用 `confirmEdit` 会将 `isAdd` 设置为 `false`

6. **数据获取**：
   
   - 使用 `getFormData` 获取纯数据（不包含内部字段）
   - 使用 `getForm` 获取完整表单信息（包含内部字段）

7. **同时只能编辑一行（可选，也可同时编辑多行）**：在编辑一行之前，应该检查是否有其他行正在编辑，可以使用 `hasEditingRow` 方法。

8. **资源清理**：在组件的 `ngOnDestroy` 生命周期钩子中调用 `destory` 方法清理表单资源，避免内存泄漏。

9. **重置表单**：使用 `resetFormArray` 方法可以清空表单数组并清理所有相关状态，适用于需要完全重置表单的场景。

## 类型定义

主要类型定义：

```typescript
// 验证结果类型
type ValidationResult = string;

// 字段验证器类型
type FieldValidator = (
  value: any,
  row: ArrayFormRow,
  fieldName: string
) => ValidationResult;

// 字段配置
interface FieldConfig {
  name: string;
  validator?: FieldValidator;
}

// 数组表单行数据
interface ArrayFormRow {
  uid?: string;
  isEdit: boolean;
  isAdd?: boolean;
  disabled?: boolean;
  [key: string]: any;
}

// 数组表单配置
interface ArrayFormConfig {
  fields: FieldConfig[];
  defaultValues?: Record<string, any>;
  targetObject?: Record<string, any>;
  arrayPropertyName?: string;
}
```

## 更多资源

- [AntdFormService 文档](./AntdFormService.md)
- [ProTable 文档](./ProTable.md)
