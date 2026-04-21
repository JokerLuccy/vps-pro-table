# AntdFormService 使用说明文档

## 简介

`AntdFormService` 是一个基于 Angular Reactive Forms 的表单管理服务，提供统一的表单创建、验证、错误处理等功能，特别适用于与 ng-zorro-antd 表单组件配合使用。

## 特性

- 统一的表单管理（支持多个表单实例）
- 自动错误消息管理
- 表单字段动态添加/删除
- 支持嵌套 FormGroup（多层嵌套）
- 支持 FormArray（含行级编辑模式、快照恢复）
- 在嵌套 FormGroup 内部动态添加字段
- 表单值监听（支持防抖和去重）
- 自动过滤内部字段（以 `__` 开头的字段）
- 自动设置表单样式（label 宽度和对齐方式）

## 安装与导入

`AntdFormService` 已包含在 `@yibozhang/pro-table` 包中，直接导入即可使用：

```typescript
import { AntdFormService } from '@yibozhang/pro-table';
```

---

## 基础用法

在组件中注入服务，通过 `public` 修饰符暴露给模板直接调用：

```typescript
import { Component, OnInit, OnDestroy } from '@angular/core';
import { AntdFormService } from '@yibozhang/pro-table';

@Component({
  selector: 'app-user-form',
  templateUrl: './user-form.component.html',
})
export class UserFormComponent implements OnInit, OnDestroy {
  formName = 'userForm';

  constructor(public antdForm: AntdFormService) {}

  ngOnInit(): void {
    this.antdForm.createFormGroup(this.formName, {
      // 表单配置...
    });
  }

  ngOnDestroy(): void {
    this.antdForm.destory([this.formName]);
  }
}
```

---

## 表单配置类型 (FormConfig)

表单配置支持三种字段类型：

### 1. 普通字段（FieldConfig）

```typescript
type FieldConfig = {
  value: any;                          // 字段初始值
  disabled?: boolean;                  // 是否禁用
  validators?: () => ValidatorFn[];    // 验证器数组
  errorMessages?: FieldErrorMessages;  // 错误消息配置
};
```

### 2. 嵌套 FormGroup（FormGroupConfig）

```typescript
type FormGroupConfig = {
  type: "group";                        // 必需：固定值
  fields: FormConfig;                   // 必需：嵌套字段配置
  disabled?: boolean;
  validators?: () => ValidatorFn[];
  errorMessages?: FieldErrorMessages;
};
```

### 3. FormArray（FormArrayConfig）

```typescript
type FormArrayConfig = {
  type: "array";                        // 必需：固定值
  itemConfig: FormConfig;               // 必需：每行的字段结构模板
  initialRows?: number;                 // 可选：初始行数，默认 0
  disabled?: boolean;
  validators?: () => ValidatorFn[];
};
```

### FormConfig 联合类型

```typescript
type FormConfig = Record<string, FieldConfig | FormGroupConfig | FormArrayConfig>;
```

---

## API 文档

### 表单创建与初始化

#### createFormGroup

创建表单组，支持普通字段、嵌套 FormGroup 和 FormArray：

```typescript
createFormGroup(
  name: string,
  config: FormConfig,
  options?: {
    labelWidth?: string;  // label 宽度，默认 '120px'
    labelAlign?: string;  // label 对齐方式，默认 'right'
  }
): UntypedFormGroup
```

**示例：同时使用三种字段类型**

```typescript
this.antdForm.createFormGroup('myForm', {
  // ① 普通字段
  cardName: {
    value: '',
    validators: () => [Validators.required],
    errorMessages: { required: '卡名称不能为空' },
  },

  // ② 嵌套 FormGroup
  ownerInfo: {
    type: 'group',
    fields: {
      name: { value: '', validators: () => [Validators.required] },
      phone: { value: '' },
    },
  },

  // ③ FormArray
  contacts: {
    type: 'array',
    initialRows: 0,
    itemConfig: {
      contactName: {
        value: '',
        validators: () => [Validators.required],
        errorMessages: { required: '联系人姓名必填' },
      },
      contactPhone: { value: '' },
    },
  },
});
```

---

### 表单操作

#### patchFormValues（最常用）

局部更新表单值，支持普通字段、嵌套 FormGroup 和 FormArray：

```typescript
patchFormValues(
  name: string,
  values: Record<string, any>,
  options?: { emitEvent?: boolean }
): void
```

**普通字段 & 嵌套 FormGroup**：直接传入对应的值对象。

```typescript
this.antdForm.patchFormValues('myForm', {
  cardName: '黄金卡',
  ownerInfo: {
    name: '张三',
    phone: '13800000000',
  },
});
```

**FormArray 回填**：传入数组，服务会自动清空旧行并按 `itemConfig` 重建行结构，回填后所有行默认为只读态。

```typescript
this.antdForm.patchFormValues('myForm', {
  cardName: '黄金卡',
  contacts: [
    { contactName: '张三', contactPhone: '13800000000' },
    { contactName: '李四', contactPhone: '13900000000' },
  ],
});
// contacts FormArray 自动重建为 2 行，均处于只读态
```

| 场景 | 行为 |
|---|---|
| FormArray 当前为 0 行，传入 n 条数据 | 自动创建 n 行并回填 |
| FormArray 当前已有行，传入新数据 | 清除旧行，重建 n 行 |
| 回填后所有行 | 均为只读态（未调用 `startRowEdit`） |
| 传入空数组 `[]` | 清空所有行 |

#### validateForm

校验整个表单，通过则返回表单值对象，失败则返回 `false` 并自动标记所有无效字段为 dirty：

```typescript
validateForm(
  name: string,
  options?: { emitEvent?: boolean; onlySelf?: boolean }
): boolean | Record<string, any>
```

```typescript
const result = this.antdForm.validateForm('myForm');
if (result) {
  // result 即为表单值，已自动过滤 __ 开头的内部字段
  console.log(result);
}
```

#### resetFormGroup

```typescript
resetFormGroup(name: string, value?: any): void

// 示例
this.antdForm.resetFormGroup('myForm');
this.antdForm.resetFormGroup('myForm', { cardName: '默认卡名' });
```

#### isFormRegistered

```typescript
isFormRegistered(name: string): boolean
```

#### destory

在 `ngOnDestroy` 中调用，清理表单实例及 FormArray 的编辑状态与快照：

```typescript
destory(names: string[]): void

// 示例
this.antdForm.destory(['myForm']);
```

---

### 错误消息

#### getFieldErrorMessage

获取字段的首条错误消息，支持嵌套路径：

```typescript
getFieldErrorMessage(name: string, controlName: string): string
```

```html
<!-- 普通字段 -->
<nz-form-control [nzErrorTip]="antdForm.getFieldErrorMessage('myForm', 'cardName')">
  <input nz-input formControlName="cardName" />
</nz-form-control>

<!-- 嵌套 FormGroup 字段 -->
<nz-form-control [nzErrorTip]="antdForm.getFieldErrorMessage('myForm', 'ownerInfo.name')">
  <input nz-input formControlName="name" />
</nz-form-control>
```

**内置默认错误消息**（可通过 `errorMessages` 覆盖）：

```typescript
{
  required: '该字段为必填项',
  minlength: '输入长度不足',
  maxlength: '输入长度超限',
  email: '请输入合法的邮箱地址',
  pattern: '输入格式不正确',
}
```

---

### FormArray 操作

#### getFormArray

获取 FormArray 实例，主要用于模板中的 `*ngFor` 遍历：

```typescript
getFormArray(formName: string, arrayPath: string): UntypedFormArray | null
```

#### addArrayRowWithConfig（推荐）

新增一行并指定行结构，新行自动进入编辑状态（无历史快照，取消时直接删除该行）：

```typescript
addArrayRowWithConfig(
  formName: string,
  arrayPath: string,
  itemConfig: FormConfig
): void
```

#### addArrayRow

新增一个空行（无结构），适合仅需添加占位行的场景：

```typescript
addArrayRow(formName: string, arrayPath: string): void
```

#### removeArrayRow

删除指定行，同时清理编辑状态和快照，自动重对齐后续行的索引：

```typescript
removeArrayRow(formName: string, arrayPath: string, index: number): void
```

---

### FormArray 行级编辑

每一行维护独立的**编辑状态**和**值快照**，编辑状态与 Angular 的 `disable`/`enable` 无关。

#### startRowEdit

开启指定行的编辑模式，同时保存当前值为快照（首次调用时保存，重复调用不覆盖）：

```typescript
startRowEdit(formName: string, arrayPath: string, index: number): void
```

#### confirmRowEdit

确认保存指定行：校验通过则清除快照并退出编辑状态，返回行数据；校验失败返回 `false` 并触发脏值标记：

```typescript
confirmRowEdit(
  formName: string,
  arrayPath: string,
  index: number
): Record<string, any> | false
```

#### cancelRowEdit

取消编辑：
- 若有历史快照（已有行）：还原值并退出编辑状态
- 若无历史快照（新增行）：直接删除该行

```typescript
cancelRowEdit(formName: string, arrayPath: string, index: number): void
```

#### isRowEditing

查询指定行是否处于编辑状态，常用于模板条件渲染：

```typescript
isRowEditing(formName: string, arrayPath: string, index: number): boolean
```

#### getEditingRowIndices

获取所有正在编辑的行索引列表：

```typescript
getEditingRowIndices(formName: string, arrayPath: string): number[]
```

---

### 动态字段管理

#### addFieldsConfig

批量添加字段配置，支持在顶层或嵌套 FormGroup 内部添加：

```typescript
addFieldsConfig(
  formName: string,
  fieldsConfig: FormConfig,
  options?: {
    emitEvent?: boolean;
    updateValueAndValidity?: boolean;
    targetPath?: string;  // 目标路径，如 "cardBaseInfo" 或 "userInfo.addressInfo"
    onFieldAdded?: (fieldName: string, success: boolean, error?: string) => void;
  }
): AddFieldsConfigResult
```

```typescript
// 在 cardBaseInfo 嵌套 FormGroup 内部添加字段
this.antdForm.addFieldsConfig('myForm', {
  packagePrice: {
    value: '',
    validators: () => [Validators.required],
    errorMessages: { required: '套餐价格不能为空' },
  },
}, {
  targetPath: 'cardBaseInfo',
  updateValueAndValidity: true,
});
```

#### removeFieldsConfig

```typescript
removeFieldsConfig(
  formName: string,
  fieldNames: string[],
  options?: {
    emitEvent?: boolean;
    onFieldRemoved?: (fieldName: string, success: boolean, error?: string) => void;
  }
): RemoveFieldsConfigResult
```

---

### 表单监听

#### watchFieldChanges（常用）

监听指定字段的值变化，返回 Subscription，需在 `ngOnDestroy` 中取消订阅：

```typescript
watchFieldChanges<T = any>(
  name: string,
  controlName: string,
  handler: (value: T) => void,
  options?: {
    debounce?: number;              // 防抖时间（毫秒）
    distinctUntilChanged?: boolean;  // 是否去重，默认 true
    emitInitial?: boolean;           // 是否立即触发一次，默认 false
  }
): Subscription | undefined
```

```typescript
private sub?: Subscription;

ngOnInit() {
  this.sub = this.antdForm.watchFieldChanges('myForm', 'ownerInfo.name',
    (value) => console.log('车主姓名变化:', value),
    { debounce: 300 }
  );
}

ngOnDestroy() {
  this.sub?.unsubscribe();
}
```

#### watchFormChanges

监听整个表单的值变化，参数与 `watchFieldChanges` 相同。

---

### 工具方法

#### getFormClassName

获取表单 CSS 类名，配合 `[class]` 绑定使用，服务会自动为表单注入 label 样式变量：

```typescript
getFormClassName(name: string): string
// 返回格式：ant-form-custom-{formName}
```

```html
<form
  nz-form
  [formGroup]="antdForm.formStore['myForm']"
  [class]="antdForm.getFormClassName('myForm')"
>
```

---

## 公共属性

| 属性 | 类型 | 说明 |
|---|---|---|
| `formStore` | `Record<string, UntypedFormGroup>` | 所有表单实例 |
| `formModifyType` | `'create' \| 'update'` | 当前表单模式（需手动维护） |

---

## 完整示例

### 示例 1：基础表单（普通字段）

```typescript
@Component({ templateUrl: './form.component.html' })
export class BasicFormComponent implements OnInit, OnDestroy {
  formName = 'basicForm';

  constructor(public antdForm: AntdFormService) {}

  ngOnInit() {
    this.antdForm.createFormGroup(this.formName, {
      name: {
        value: '',
        validators: () => [Validators.required],
        errorMessages: { required: '请输入姓名' },
      },
      email: {
        value: '',
        validators: () => [Validators.required, Validators.email],
        errorMessages: {
          required: '请输入邮箱',
          email: '请输入合法的邮箱地址',
        },
      },
    }, { labelWidth: '120px' });
  }

  ngOnDestroy() {
    this.antdForm.destory([this.formName]);
  }

  handleSubmit() {
    const result = this.antdForm.validateForm(this.formName);
    if (result) {
      console.log('提交数据:', result);
    }
  }
}
```

```html
<form nz-form [formGroup]="antdForm.formStore[formName]" [class]="antdForm.getFormClassName(formName)">
  <nz-form-item>
    <nz-form-label nzRequired>姓名</nz-form-label>
    <nz-form-control [nzErrorTip]="antdForm.getFieldErrorMessage(formName, 'name')">
      <input nz-input formControlName="name" />
    </nz-form-control>
  </nz-form-item>

  <nz-form-item>
    <nz-form-label nzRequired>邮箱</nz-form-label>
    <nz-form-control [nzErrorTip]="antdForm.getFieldErrorMessage(formName, 'email')">
      <input nz-input formControlName="email" />
    </nz-form-control>
  </nz-form-item>

  <button nz-button nzType="primary" (click)="handleSubmit()">提交</button>
</form>
```

---

### 示例 2：嵌套 FormGroup

```typescript
ngOnInit() {
  this.antdForm.createFormGroup(this.formName, {
    cardNo: {
      value: '',
      validators: () => [Validators.required],
    },
    ownerInfo: {
      type: 'group',
      fields: {
        name: { value: '', validators: () => [Validators.required] },
        phone: { value: '' },
      },
    },
  });
}

// 回填时直接传入嵌套对象
patchData(data: any) {
  this.antdForm.patchFormValues(this.formName, {
    cardNo: data.cardNo,
    ownerInfo: {
      name: data.ownerName,
      phone: data.ownerPhone,
    },
  });
}
```

```html
<form nz-form [formGroup]="antdForm.formStore[formName]">
  <nz-form-item>
    <nz-form-label nzRequired>卡号</nz-form-label>
    <nz-form-control [nzErrorTip]="antdForm.getFieldErrorMessage(formName, 'cardNo')">
      <input nz-input formControlName="cardNo" />
    </nz-form-control>
  </nz-form-item>

  <!-- 嵌套 FormGroup 用 formGroupName 绑定 -->
  <div formGroupName="ownerInfo">
    <nz-form-item>
      <nz-form-label nzRequired>车主姓名</nz-form-label>
      <nz-form-control [nzErrorTip]="antdForm.getFieldErrorMessage(formName, 'ownerInfo.name')">
        <input nz-input formControlName="name" />
      </nz-form-control>
    </nz-form-item>

    <nz-form-item>
      <nz-form-label>手机号</nz-form-label>
      <nz-form-control>
        <input nz-input formControlName="phone" />
      </nz-form-control>
    </nz-form-item>
  </div>
</form>
```

---

### 示例 3：FormArray（含行级编辑）

#### TypeScript

```typescript
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Validators } from '@angular/forms';
import { AntdFormService, FormArrayConfig } from '@yibozhang/pro-table';

const FORM_NAME = 'contactForm';
const ARRAY_PATH = 'contacts';

const ITEM_CONFIG: FormArrayConfig['itemConfig'] = {
  contactName: {
    value: '',
    validators: () => [Validators.required],
    errorMessages: { required: '联系人姓名必填' },
  },
  contactPhone: {
    value: '',
    validators: () => [Validators.required, Validators.pattern(/^1[3-9]\d{9}$/)],
    errorMessages: {
      required: '联系电话必填',
      pattern: '请输入正确的手机号格式',
    },
  },
};

@Component({ templateUrl: './contact-form.component.html' })
export class ContactFormComponent implements OnInit, OnDestroy {
  constructor(public antdForm: AntdFormService) {}

  ngOnInit() {
    this.antdForm.createFormGroup(FORM_NAME, {
      contacts: {
        type: 'array',
        initialRows: 0,
        itemConfig: ITEM_CONFIG,
      },
    });
  }

  ngOnDestroy() {
    this.antdForm.destory([FORM_NAME]);
  }

  get formName() { return FORM_NAME; }
  get arrayPath() { return ARRAY_PATH; }

  addContact() {
    this.antdForm.addArrayRowWithConfig(FORM_NAME, ARRAY_PATH, ITEM_CONFIG);
  }

  removeContact(index: number) {
    this.antdForm.removeArrayRow(FORM_NAME, ARRAY_PATH, index);
  }

  startEdit(index: number) {
    this.antdForm.startRowEdit(FORM_NAME, ARRAY_PATH, index);
  }

  confirmEdit(index: number) {
    this.antdForm.confirmRowEdit(FORM_NAME, ARRAY_PATH, index);
  }

  cancelEdit(index: number) {
    this.antdForm.cancelRowEdit(FORM_NAME, ARRAY_PATH, index);
  }

  isRowEditing(index: number): boolean {
    return this.antdForm.isRowEditing(FORM_NAME, ARRAY_PATH, index);
  }

  handleSubmit() {
    const result = this.antdForm.validateForm(FORM_NAME);
    if (result) {
      console.log(result);
      // { contacts: [{ contactName: '张三', contactPhone: '13800000000' }] }
    }
  }
}
```

#### HTML 模板

```html
<form nz-form [formGroup]="antdForm.formStore[formName]">

  <nz-table
    [nzData]="antdForm.getFormArray(formName, arrayPath)?.controls || []"
    [nzShowPagination]="false"
    nzSize="small"
    nzBordered
  >
    <thead>
      <tr>
        <th>#</th>
        <th>联系人姓名 <span style="color:red">*</span></th>
        <th>联系电话 <span style="color:red">*</span></th>
        <th>操作</th>
      </tr>
    </thead>
    <tbody formArrayName="contacts">
      <tr
        *ngFor="let row of antdForm.getFormArray(formName, arrayPath)?.controls; let i = index"
        [formGroupName]="i"
      >
        <td>{{ i + 1 }}</td>

        <!-- 编辑态 -->
        <ng-container *ngIf="isRowEditing(i); else readonlyTpl">
          <td>
            <nz-form-item style="margin-bottom: 0">
              <nz-form-control [nzErrorTip]="antdForm.getFieldErrorMessage(formName, 'contacts.' + i + '.contactName')">
                <input nz-input formControlName="contactName" placeholder="请输入联系人姓名" />
              </nz-form-control>
            </nz-form-item>
          </td>
          <td>
            <nz-form-item style="margin-bottom: 0">
              <nz-form-control [nzErrorTip]="antdForm.getFieldErrorMessage(formName, 'contacts.' + i + '.contactPhone')">
                <input nz-input formControlName="contactPhone" placeholder="请输入联系电话" />
              </nz-form-control>
            </nz-form-item>
          </td>
          <td>
            <nz-space>
              <ng-template nzSpaceItem><a (click)="confirmEdit(i)">保存</a></ng-template>
              <ng-template nzSpaceItem><a (click)="cancelEdit(i)" style="color:gray">取消</a></ng-template>
            </nz-space>
          </td>
        </ng-container>

        <!-- 只读态 -->
        <ng-template #readonlyTpl>
          <td>{{ row.get('contactName')?.value || '-' }}</td>
          <td>{{ row.get('contactPhone')?.value || '-' }}</td>
          <td>
            <nz-space>
              <ng-template nzSpaceItem><a (click)="startEdit(i)">编辑</a></ng-template>
              <ng-template nzSpaceItem><a (click)="removeContact(i)" style="color:red">删除</a></ng-template>
            </nz-space>
          </td>
        </ng-template>
      </tr>
    </tbody>
  </nz-table>

  <button nz-button nzType="dashed" style="width:100%; margin-top:8px" (click)="addContact()">
    <span nz-icon nzType="plus"></span> 新增联系人
  </button>

  <button nz-button nzType="primary" (click)="handleSubmit()" style="margin-top:16px">
    提交
  </button>

</form>
```

---

### 示例 4：创建/编辑模式切换

```typescript
@Component({ templateUrl: './modal-form.component.html' })
export class ModalFormComponent implements OnInit, OnDestroy {
  formName = 'modalForm';
  visible = false;
  loading = false;

  constructor(public antdForm: AntdFormService) {}

  ngOnInit() {
    this.antdForm.createFormGroup(this.formName, {
      name: { value: '', validators: () => [Validators.required] },
      remark: { value: '' },
    });
  }

  ngOnDestroy() {
    this.antdForm.destory([this.formName]);
  }

  openCreate() {
    this.antdForm.formModifyType = 'create';
    this.antdForm.resetFormGroup(this.formName);
    this.visible = true;
  }

  openEdit(data: any) {
    this.antdForm.formModifyType = 'update';
    this.antdForm.patchFormValues(this.formName, {
      name: data.name,
      remark: data.remark,
    });
    this.visible = true;
  }

  handleCancel() {
    this.visible = false;
    this.antdForm.resetFormGroup(this.formName);
  }

  async handleSubmit() {
    const result = this.antdForm.validateForm(this.formName);
    if (!result) return;

    this.loading = true;
    try {
      if (this.antdForm.formModifyType === 'create') {
        // await createApi(result);
      } else {
        // await updateApi(result);
      }
      this.handleCancel();
    } finally {
      this.loading = false;
    }
  }
}
```

---

### 示例 5：表单值监听

```typescript
@Component({ ... })
export class WatchFormComponent implements OnInit, OnDestroy {
  formName = 'watchForm';
  private sub?: Subscription;

  constructor(public antdForm: AntdFormService) {}

  ngOnInit() {
    this.antdForm.createFormGroup(this.formName, {
      keyword: { value: '' },
      type: { value: null },
    });

    // 监听 keyword 字段，带 300ms 防抖
    this.sub = this.antdForm.watchFieldChanges(
      this.formName,
      'keyword',
      (value) => this.onSearch(value),
      { debounce: 300 }
    );
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
    this.antdForm.destory([this.formName]);
  }

  onSearch(keyword: string) {
    console.log('搜索:', keyword);
  }
}
```

---

## 行级编辑状态流转

```
addArrayRowWithConfig()
    └→ 创建行 FormGroup + 自动 startRowEdit(i)（无历史快照）

startRowEdit(i)
    └→ 保存快照（首次调用时） + 标记行为编辑状态

confirmRowEdit(i)
    └→ 校验该行
        ├─ valid   → 清除快照 + 退出编辑状态 → 返回行数据
        └─ invalid → markAllControlsAsDirty + 返回 false

cancelRowEdit(i)
    └→ 有历史快照（已有行）→ patchValue(快照) + 退出编辑状态
    └→ 无历史快照（新增行）→ removeArrayRow(i)

removeArrayRow(i)
    └→ FormArray.removeAt(i)
    └→ editingRows 索引重对齐（>i 的全部 -1）
    └→ 清除该行快照
```

---

## 注意事项

1. **表单名称唯一**：每个表单实例必须使用唯一的 `formName`，否则会覆盖之前的表单。

2. **资源清理**：在组件 `ngOnDestroy` 中调用 `destory()`，会同时清理表单实例、FormArray 编辑状态和快照，避免内存泄漏。

3. **订阅管理**：`watchFormChanges` / `watchFieldChanges` 返回的 `Subscription` 需在 `ngOnDestroy` 中手动 `unsubscribe()`。

4. **validateForm 的返回值**：已自动过滤以 `__` 开头的内部字段；`disabled` 状态的字段通过 `getRawValue()` 获取，仍会包含在返回值中。

5. **FormArray 行级编辑 vs 表单禁用**：
   - `isRowEditing` 是独立维护的状态，与 Angular 的 `control.disabled` 无关。
   - 不要混用两者：行级编辑用 `startRowEdit`/`confirmRowEdit`/`cancelRowEdit`；真正的禁用用 `control.disable()`。

6. **addArrayRowWithConfig vs addArrayRow**：
   - `addArrayRowWithConfig`：指定 `itemConfig` 创建结构完整的行，**推荐使用**。
   - `addArrayRow`：创建空行，适合特殊场景，通常需要配合后续手动添加控件。

7. **FormArray 回填**：`patchFormValues` 传入数组时，服务会自动清空旧行并按 `itemConfig` 重建行结构，回填后所有行默认为只读态，无需额外调用 `startRowEdit`。若只需编辑某行，调用 `startRowEdit(formName, arrayPath, index)` 即可。

8. **嵌套 FormGroup 使用规范**：
   - 声明时使用 `type: 'group' as const`（或直接写 `type: 'group'`）。
   - HTML 中使用 `formGroupName` 绑定。
   - 获取嵌套字段错误消息时使用完整路径，如 `"ownerInfo.name"`。

9. **错误消息只支持字符串**：`errorMessages` 中的值只能是字符串，函数形式已被废弃。

---

## 类型定义速查

```typescript
import type {
  FieldConfig,
  FormGroupConfig,
  FormArrayConfig,
  FormConfig,
  FieldErrorMessages,
  WatchOptions,
  AddFieldsConfigOptions,
  AddFieldsConfigResult,
  RemoveFieldsConfigOptions,
  RemoveFieldsConfigResult,
  FormModifyType,
} from '@yibozhang/pro-table';
```

---

## 更多资源

- [Angular Reactive Forms 文档](https://angular.io/guide/reactive-forms)
- [ng-zorro-antd 表单文档](https://ng.ant.design/components/form/zh)
