import { Injectable } from "@angular/core";
import {
  AbstractControl,
  AbstractControlOptions,
  UntypedFormArray,
  UntypedFormBuilder,
  UntypedFormGroup,
  ValidatorFn,
} from "@angular/forms";
import { Subscription } from "rxjs";
import { debounceTime, distinctUntilChanged } from "rxjs/operators";

// ==================== 类型定义 ====================

// 字段错误消息类型（字符串或函数）
export type FieldErrorMessage =
  | string
  | ((context: { control: AbstractControl; controlName: string }) => string);

// 字段错误消息集合
export type FieldErrorMessages = Record<string, FieldErrorMessage>;

// 字段配置
export type FieldConfig = {
  value: any;
  disabled?: boolean;
  validators?: () => ValidatorFn[];
  errorMessages?: FieldErrorMessages;
};

// 嵌套 FormGroup 配置
export type FormGroupConfig = {
  type: "group";
  fields: FormConfig;
  disabled?: boolean;
  validators?: () => ValidatorFn[];
  errorMessages?: FieldErrorMessages;
};

// FormArray 配置
export type FormArrayConfig = {
  type: "array";
  itemConfig: FormConfig;
  initialRows?: number;
  disabled?: boolean;
  validators?: () => ValidatorFn[];
};

// 表单修改类型
export type FormModifyType = "create" | "update";

// 表单配置（支持普通字段、嵌套 FormGroup 和 FormArray）
export type FormConfig = Record<string, FieldConfig | FormGroupConfig | FormArrayConfig>;

// 监听选项
export type WatchOptions = {
  debounce?: number;
  distinctUntilChanged?: boolean;
  emitInitial?: boolean;
};

// 批量添加字段配置选项
export type AddFieldsConfigOptions = {
  emitEvent?: boolean;
  updateValueAndValidity?: boolean;
  onFieldAdded?: (fieldName: string, success: boolean, error?: string) => void; // 每个字段添加的回调
  targetPath?: string; // 目标路径，用于在嵌套 FormGroup 内部添加字段，例如: "cardBaseInfo" 或 "userInfo.addressInfo"
};

// 批量添加字段配置结果
export type AddFieldsConfigResult = {
  success: boolean;
  added: string[]; // 成功添加的字段名列表
  failed: Array<{ fieldName: string; error: string }>; // 失败的字段及错误信息
};

// 批量删除字段配置选项
export type RemoveFieldsConfigOptions = {
  emitEvent?: boolean;
  onFieldRemoved?: (
    fieldName: string,
    success: boolean,
    error?: string
  ) => void; // 每个字段删除的回调
};

// 批量删除字段配置结果
export type RemoveFieldsConfigResult = {
  success: boolean;
  removed: string[]; // 成功删除的字段名列表
  failed: Array<{ fieldName: string; error: string }>; // 失败的字段及错误信息
};

// ==================== 服务类 ====================

@Injectable({ providedIn: "root" })
export class AntdFormService {
  // ==================== 公共属性 ====================
  formStore: Record<string, UntypedFormGroup> = {};
  formModifyType: FormModifyType = "create";

  // ==================== 私有属性 ====================
  private formRegisterStore: Record<string, boolean> = {};
  private labelWidth: string = "120px";
  private labelAlign: string = "right";
  private labelObservers: Record<string, MutationObserver> = {};
  private errorMessageStore: Record<
    string,
    Record<string, FieldErrorMessages>
  > = {};
  private arrayEditingRows: Record<string, Record<string, Set<number>>> = {};
  private arrayRowSnapshots: Record<
    string,
    Record<string, Map<number, any>>
  > = {};
  private arrayItemConfigs: Record<string, Record<string, FormConfig>> = {};
  private classPrefix = "ant-form-";
  private readonly defaultErrorMessages: FieldErrorMessages = {
    required: "该字段为必填项",
    minlength: "输入长度不足",
    maxlength: "输入长度超限",
    email: "请输入合法的邮箱地址",
    pattern: "输入格式不正确",
  };

  // ==================== 构造函数 ====================
  constructor(private fb: UntypedFormBuilder) {
    console.log('aaaaaaa');
  }

  // ==================== 表单创建和初始化 ====================

  // 判断是否为嵌套 FormGroup 配置
  private isFormGroupConfig(
    config: FieldConfig | FormGroupConfig | FormArrayConfig
  ): config is FormGroupConfig {
    return (
      typeof config === "object" &&
      config !== null &&
      "type" in config &&
      config.type === "group"
    );
  }

  // 判断是否为 FormArray 配置
  private isFormArrayConfig(
    config: FieldConfig | FormGroupConfig | FormArrayConfig
  ): config is FormArrayConfig {
    return (
      typeof config === "object" &&
      config !== null &&
      "type" in config &&
      config.type === "array"
    );
  }

  // 根据路径获取嵌套的 FormArray
  private getNestedFormArray(
    formGroup: UntypedFormGroup,
    path: string
  ): UntypedFormArray | null {
    if (!path || path.trim() === "") {
      return null;
    }

    const pathParts = path.split(".").filter((p) => p.trim() !== "");
    let current: AbstractControl | null = formGroup;

    for (let i = 0; i < pathParts.length; i++) {
      if (!current) return null;
      const part = pathParts[i];
      if (i === pathParts.length - 1) {
        const target = (current as UntypedFormGroup).get
          ? current.get(part)
          : null;
        return target instanceof UntypedFormArray ? target : null;
      } else {
        current = current instanceof UntypedFormGroup ? current.get(part) : null;
      }
    }

    return null;
  }

  // 根据 itemConfig 创建 FormArray 的单行 FormGroup
  private createArrayRowGroup(
    itemConfig: FormConfig,
    disabled?: boolean
  ): UntypedFormGroup {
    return this.createNestedFormGroup(itemConfig, disabled);
  }

  // 递归创建嵌套 FormGroup
  private createNestedFormGroup(
    fields: FormConfig,
    disabled?: boolean
  ): UntypedFormGroup {
    const groupConfig: Record<string, any> = {};

    Object.entries(fields).forEach(([key, fieldConfig]) => {
      if (this.isFormGroupConfig(fieldConfig)) {
        // 递归创建嵌套的 FormGroup
        groupConfig[key] = this.createNestedFormGroup(
          fieldConfig.fields,
          fieldConfig.disabled ?? disabled
        );
      } else if (this.isFormArrayConfig(fieldConfig)) {
        // 创建 FormArray
        const rows: UntypedFormGroup[] = [];
        const rowCount = fieldConfig.initialRows ?? 0;
        for (let i = 0; i < rowCount; i++) {
          rows.push(
            this.createArrayRowGroup(
              fieldConfig.itemConfig,
              fieldConfig.disabled ?? disabled
            )
          );
        }
        groupConfig[key] = this.fb.array(rows, fieldConfig.validators?.() ?? []);
      } else {
        // 创建普通 FormControl
        groupConfig[key] = [
          {
            value: fieldConfig.value,
            disabled: fieldConfig.disabled ?? disabled ?? false,
          },
          fieldConfig.validators?.() ?? [],
        ];
      }
    });

    return this.fb.group(groupConfig);
  }

  // 初始化表单
  createFormGroup(
    name: string,
    config: FormConfig,
    options?: { labelWidth?: string; labelAlign?: string }
  ): UntypedFormGroup {
    const groupConfig: Record<string, any> = {};
    this.errorMessageStore[name] = {};

    Object.entries(config).forEach(([key, fieldConfig]) => {
      if (this.isFormGroupConfig(fieldConfig)) {
        // 处理嵌套 FormGroup
        const nestedGroup = this.createNestedFormGroup(
          fieldConfig.fields,
          fieldConfig.disabled
        );
        groupConfig[key] = nestedGroup;

        // 存储嵌套 FormGroup 的错误消息（如果需要）
        if (fieldConfig.errorMessages) {
          this.errorMessageStore[name][key] = fieldConfig.errorMessages;
        }
      } else if (this.isFormArrayConfig(fieldConfig)) {
        // 处理 FormArray
        const rows: UntypedFormGroup[] = [];
        const rowCount = fieldConfig.initialRows ?? 0;
        for (let i = 0; i < rowCount; i++) {
          rows.push(
            this.createArrayRowGroup(fieldConfig.itemConfig, fieldConfig.disabled)
          );
        }
        groupConfig[key] = this.fb.array(rows, fieldConfig.validators?.() ?? []);
        this._ensureArrayItemConfig(name, key, fieldConfig.itemConfig);
      } else {
        // 处理普通字段
        groupConfig[key] = [
          {
            value: fieldConfig.value,
            disabled: fieldConfig.disabled ?? false,
          },
          fieldConfig.validators?.() ?? [],
        ];
        if (fieldConfig.errorMessages) {
          this.errorMessageStore[name][key] = fieldConfig.errorMessages;
        }
      }
    });

    if (options?.labelWidth) {
      this.labelWidth = options.labelWidth;
    }
    if (options?.labelAlign) {
      this.labelAlign = options.labelAlign;
    }
    this.formStore[name] = this.fb.group(groupConfig);
    this.formRegisterStore[name] = true;
    this.setCSSVariablesToTarget(name);
    return this.formStore[name];
  }

  // ==================== 表单操作 ====================

  // 重置表单
  resetFormGroup(name: string, value?: any): void {
    this.formStore[name]?.reset(value);
  }

  // 检测表单是否完成注册
  isFormRegistered(name: string): boolean {
    return this.formRegisterStore[name] ?? false;
  }

  // 销毁对应的表单
  destory(names: string[]): void {
    names.forEach((name) => {
      // 清理错误消息存储
      if (this.errorMessageStore[name]) {
        delete this.errorMessageStore[name];
      }

      // 清理表单注册标记
      if (this.formRegisterStore[name]) {
        delete this.formRegisterStore[name];
      }

      // 清理表单组（Angular 会自动处理 FormGroup 的清理）
      if (this.formStore[name]) {
        delete this.formStore[name];
      }

      // 清理 FormArray 编辑状态
      if (this.arrayEditingRows[name]) {
        delete this.arrayEditingRows[name];
      }

      // 清理 FormArray 行快照
      if (this.arrayRowSnapshots[name]) {
        delete this.arrayRowSnapshots[name];
      }

      // 清理 FormArray itemConfig 缓存
      if (this.arrayItemConfigs[name]) {
        delete this.arrayItemConfigs[name];
      }
    });
  }

  // 根据路径获取嵌套的 FormGroup
  private getNestedFormGroup(
    formGroup: UntypedFormGroup,
    path: string
  ): UntypedFormGroup | null {
    if (!path || path.trim() === "") {
      return formGroup;
    }

    const pathParts = path.split(".").filter((p) => p.trim() !== "");
    let currentGroup: AbstractControl | null = formGroup;

    for (const part of pathParts) {
      if (!currentGroup || !(currentGroup instanceof UntypedFormGroup)) {
        return null;
      }
      currentGroup = currentGroup.get(part);
      if (!currentGroup || !(currentGroup instanceof UntypedFormGroup)) {
        return null;
      }
    }

    return currentGroup instanceof UntypedFormGroup ? currentGroup : null;
  }

  // 批量添加字段配置
  addFieldsConfig(
    formName: string,
    fieldsConfig: FormConfig,
    options?: AddFieldsConfigOptions
  ): AddFieldsConfigResult {
    const result: AddFieldsConfigResult = {
      success: true,
      added: [],
      failed: [],
    };

    // 1. 验证表单是否存在
    const rootFormGroup = this.formStore[formName];
    if (!rootFormGroup) {
      // 如果表单不存在，所有字段都失败
      Object.keys(fieldsConfig).forEach((fieldName) => {
        const error = `Form "${formName}" not found`;
        result.failed.push({
          fieldName,
          error,
        });
        options?.onFieldAdded?.(fieldName, false, error);
      });
      result.success = false;
      return result;
    }

    // 2. 获取目标 FormGroup（支持嵌套路径）
    const targetPath = options?.targetPath;
    const targetFormGroup = targetPath
      ? this.getNestedFormGroup(rootFormGroup, targetPath)
      : rootFormGroup;

    if (!targetFormGroup) {
      // 如果目标 FormGroup 不存在，所有字段都失败
      Object.keys(fieldsConfig).forEach((fieldName) => {
        const error = targetPath
          ? `Target FormGroup at path "${targetPath}" not found`
          : `FormGroup not found`;
        result.failed.push({
          fieldName,
          error,
        });
        options?.onFieldAdded?.(fieldName, false, error);
      });
      result.success = false;
      return result;
    }

    // 3. 初始化 errorMessageStore（如果不存在）
    if (!this.errorMessageStore[formName]) {
      this.errorMessageStore[formName] = {};
    }

    // 4. 批量构建控件配置
    const controlsToAdd: Record<string, AbstractControl> = {};
    const errorMessagesToAdd: Record<string, FieldErrorMessages> = {};

    // 5. 遍历所有字段配置，进行验证和构建
    Object.entries(fieldsConfig).forEach(([fieldName, fieldConfig]) => {
      try {
        // 5.1 检查字段是否已存在
        if (targetFormGroup.get(fieldName)) {
          const error = `Field "${fieldName}" already exists${
            targetPath ? ` in "${targetPath}"` : ""
          }`;
          result.failed.push({
            fieldName,
            error,
          });
          options?.onFieldAdded?.(fieldName, false, error);
          return;
        }

        // 5.2 创建控件
        let control: AbstractControl;

        if (this.isFormGroupConfig(fieldConfig)) {
          // 创建嵌套 FormGroup
          control = this.createNestedFormGroup(
            fieldConfig.fields,
            fieldConfig.disabled
          );
          // 存储嵌套 FormGroup 的错误消息（如果需要）
          if (fieldConfig.errorMessages) {
            const errorMessageKey = targetPath
              ? `${targetPath}.${fieldName}`
              : fieldName;
            errorMessagesToAdd[errorMessageKey] = fieldConfig.errorMessages;
          }
        } else if (this.isFormArrayConfig(fieldConfig)) {
          // 创建 FormArray
          const rows: UntypedFormGroup[] = [];
          const rowCount = fieldConfig.initialRows ?? 0;
          for (let i = 0; i < rowCount; i++) {
            rows.push(
              this.createArrayRowGroup(
                fieldConfig.itemConfig,
                fieldConfig.disabled
              )
            );
          }
          control = this.fb.array(rows, fieldConfig.validators?.() ?? []);
          this._ensureArrayItemConfig(formName, fieldName, fieldConfig.itemConfig);
        } else {
          // 创建普通 FormControl
          const controlOptions: AbstractControlOptions = {
            validators: fieldConfig.validators?.() ?? [],
          };
          control = this.fb.control(fieldConfig.value, controlOptions);
          // 设置 disabled 状态
          if (fieldConfig.disabled) {
            control.disable();
          }
          // 存储错误消息
          if (fieldConfig.errorMessages) {
            const errorMessageKey = targetPath
              ? `${targetPath}.${fieldName}`
              : fieldName;
            errorMessagesToAdd[errorMessageKey] = fieldConfig.errorMessages;
          }
        }

        controlsToAdd[fieldName] = control;

        result.added.push(fieldName);
        options?.onFieldAdded?.(fieldName, true);
      } catch (error: any) {
        const errorMessage =
          error?.message || error?.toString() || "Unknown error";
        result.failed.push({
          fieldName,
          error: errorMessage,
        });
        options?.onFieldAdded?.(fieldName, false, errorMessage);
      }
    });

    // 6. 批量添加到目标 FormGroup
    if (Object.keys(controlsToAdd).length > 0) {
      Object.entries(controlsToAdd).forEach(([fieldName, control]) => {
        targetFormGroup.addControl(fieldName, control);
      });

      // 7. 批量存储错误消息
      Object.entries(errorMessagesToAdd).forEach(([key, messages]) => {
        this.errorMessageStore[formName][key] = messages;
      });

      // 8. 更新表单验证状态
      if (options?.updateValueAndValidity) {
        targetFormGroup.updateValueAndValidity({
          emitEvent: options?.emitEvent ?? true,
        });
      }
    }

    // 9. 判断整体是否成功
    result.success = result.failed.length === 0;

    return result;
  }

  // 批量删除字段配置
  removeFieldsConfig(
    formName: string,
    fieldNames: string[],
    options?: RemoveFieldsConfigOptions
  ): RemoveFieldsConfigResult {
    const result: RemoveFieldsConfigResult = {
      success: true,
      removed: [],
      failed: [],
    };

    // 1. 验证表单是否存在
    const formGroup = this.formStore[formName];
    if (!formGroup) {
      fieldNames.forEach((fieldName) => {
        const error = `Form "${formName}" not found`;
        result.failed.push({
          fieldName,
          error,
        });
        options?.onFieldRemoved?.(fieldName, false, error);
      });
      result.success = false;
      return result;
    }

    // 2. 批量收集需要清理的信息
    const fieldsToRemove: string[] = [];
    const errorMessageKeysToRemove: string[] = [];

    // 3. 验证每个字段并收集信息
    fieldNames.forEach((fieldName) => {
      const control = formGroup.get(fieldName);

      if (!control) {
        const error = `Field "${fieldName}" not found`;
        result.failed.push({
          fieldName,
          error,
        });
        options?.onFieldRemoved?.(fieldName, false, error);
        return;
      }

      // 收集错误消息键
      errorMessageKeysToRemove.push(fieldName);
      fieldsToRemove.push(fieldName);
    });

    // 4. 批量执行删除操作
    try {
      // 4.1 从 FormGroup 中移除控件
      fieldsToRemove.forEach((fieldName) => {
        formGroup.removeControl(fieldName);
        result.removed.push(fieldName);
        options?.onFieldRemoved?.(fieldName, true);
      });

      // 4.2 批量删除错误消息
      if (this.errorMessageStore[formName]) {
        errorMessageKeysToRemove.forEach((key) => {
          delete this.errorMessageStore[formName][key];
        });
      }
    } catch (error: any) {
      // 如果批量删除过程中出错，标记为失败
      fieldsToRemove.forEach((fieldName) => {
        if (!result.removed.includes(fieldName)) {
          const errorMessage =
            error?.message || error?.toString() || "Failed to remove field";
          result.failed.push({
            fieldName,
            error: errorMessage,
          });
          options?.onFieldRemoved?.(fieldName, false, errorMessage);
        }
      });
    }

    // 5. 判断整体是否成功
    result.success = result.failed.length === 0;

    return result;
  }

  // 局部赋值（支持 FormArray 回填：自动重建行结构）
  patchFormValues(
    name: string,
    values: Record<string, any>,
    options?: { emitEvent?: boolean }
  ): void {
    const formGroup = this.formStore[name];
    if (!formGroup) {
      console.warn(
        `[AntdFormService] patchFormValues: form "${name}" not found.`
      );
      return;
    }

    const arrayValues: Record<string, any[]> = {};
    const plainValues: Record<string, any> = {};

    // 区分 FormArray 字段和普通字段
    Object.entries(values).forEach(([key, val]) => {
      const ctrl = formGroup.get(key);
      if (ctrl instanceof UntypedFormArray && Array.isArray(val)) {
        arrayValues[key] = val;
      } else {
        plainValues[key] = val;
      }
    });

    // 处理 FormArray 回填：清空旧行，按 itemConfig 重建
    Object.entries(arrayValues).forEach(([key, rows]) => {
      const formArray = formGroup.get(key) as UntypedFormArray;
      const itemConfig = this.arrayItemConfigs[name]?.[key];

      // 清空现有行
      while (formArray.length > 0) {
        formArray.removeAt(0, { emitEvent: false });
      }

      // 清理该数组的编辑状态和快照
      this._ensureArrayState(name, key);
      this.arrayEditingRows[name][key] = new Set();
      this.arrayRowSnapshots[name][key] = new Map();

      // 按 itemConfig 创建行并回填
      rows.forEach((rowData) => {
        const newRow = itemConfig
          ? this.createArrayRowGroup(itemConfig)
          : this.fb.group({});
        if (itemConfig) {
          newRow.patchValue(rowData, { emitEvent: false });
        }
        formArray.push(newRow, { emitEvent: false });
      });

      // 统一触发一次 valueChanges
      if (options?.emitEvent !== false) {
        formArray.updateValueAndValidity({ emitEvent: true });
      }
    });

    // 处理普通字段（含嵌套 FormGroup）
    if (Object.keys(plainValues).length > 0) {
      formGroup.patchValue(plainValues, {
        emitEvent: options?.emitEvent ?? true,
      });
    }
  }

  // 表单校验（自动过滤内部字段）
  validateForm(
    name: string,
    options?: { emitEvent?: boolean; onlySelf?: boolean }
  ): boolean | Record<string, any> {
    if (this.formStore[name].valid) {
      const rawValue = this.formStore[name].getRawValue();
      return this.excludeInternalFields(rawValue);
    } else {
      // 递归校验所有控件
      this.markAllControlsAsDirty(
        this.formStore[name],
        options?.emitEvent ?? true,
        options?.onlySelf ?? false
      );
      return false;
    }
  }

  // 递归标记所有无效控件为 dirty
  private markAllControlsAsDirty(
    control: AbstractControl,
    emitEvent: boolean,
    onlySelf: boolean
  ): void {
    if (control.invalid) {
      control.markAsDirty();
      control.updateValueAndValidity({
        emitEvent,
        onlySelf,
      });
    }

    // 如果是 FormGroup，递归处理所有子控件
    if (control instanceof UntypedFormGroup) {
      Object.values(control.controls).forEach((childControl) => {
        this.markAllControlsAsDirty(childControl, emitEvent, onlySelf);
      });
    }

    // 如果是 FormArray，递归处理所有行
    if (control instanceof UntypedFormArray) {
      control.controls.forEach((childControl) => {
        this.markAllControlsAsDirty(childControl, emitEvent, onlySelf);
      });
    }
  }

  // ==================== 错误消息相关 ====================

  // 获取字段首条错误提示
  getFieldErrorMessage(name: string, controlName: string): string {
    const formGroup = this.formStore[name];
    if (!formGroup) {
      console.warn(
        `[AntdFormService] getFieldErrorMessage: form "${name}" not found.`
      );
      return "";
    }
    const control = formGroup.get(controlName);
    if (!control) {
      console.warn(
        `[AntdFormService] getFieldErrorMessage: control "${controlName}" not found in form "${name}".`
      );
      return "";
    }
    if (!control.errors) {
      return "";
    }

    // 从 errorMessageStore 获取错误消息配置，回退查找 arrayItemConfigs
    const errorMessages = this.errorMessageStore[name]?.[controlName]
      ?? this._getArrayItemErrorMessages(name, controlName);
    const mergedMessages = {
      ...this.defaultErrorMessages,
      ...(errorMessages ?? {}),
    };

    for (const errorKey of Object.keys(control.errors)) {
      const message = mergedMessages[errorKey];
      if (message) {
        // 不再支持函数形式，只返回字符串
        return typeof message === "string" ? message : "";
      }
    }
    return "";
  }

  // ==================== 监听相关 ====================

  // 监听表单所有字段变更
  watchFormChanges<T = any>(
    name: string,
    handler: (value: T) => void,
    options?: WatchOptions
  ): Subscription | undefined {
    const formGroup = this.formStore[name];
    if (!formGroup) {
      console.warn(
        `[AntdFormService] watchFormChanges: form "${name}" not found.`
      );
      return undefined;
    }

    return this.setupValueChangeSubscription(formGroup, handler, options);
  }

  // 监听指定字段变更
  watchFieldChanges<T = any>(
    name: string,
    controlName: string,
    handler: (value: T) => void,
    options?: WatchOptions
  ): Subscription | undefined {
    const formGroup = this.formStore[name];
    if (!formGroup) {
      console.warn(
        `[AntdFormService] watchFieldChanges: form "${name}" not found.`
      );
      return undefined;
    }

    const control = formGroup.get(controlName);
    if (!control) {
      console.warn(
        `[AntdFormService] watchFieldChanges: control "${controlName}" not found in form "${name}".`
      );
      return undefined;
    }

    return this.setupValueChangeSubscription(control, handler, options);
  }

  // ==================== FormArray 操作 ====================

  // 获取指定路径的 FormArray 实例（供模板 ngFor 使用）
  getFormArray(formName: string, arrayPath: string): UntypedFormArray | null {
    const formGroup = this.formStore[formName];
    if (!formGroup) {
      console.warn(
        `[AntdFormService] getFormArray: form "${formName}" not found.`
      );
      return null;
    }
    const formArray = this.getNestedFormArray(formGroup, arrayPath);
    if (!formArray) {
      console.warn(
        `[AntdFormService] getFormArray: FormArray at path "${arrayPath}" not found in form "${formName}".`
      );
    }
    return formArray;
  }

  // 向 FormArray 新增一行（自动进入编辑状态，无快照）
  addArrayRow(formName: string, arrayPath: string): void {
    const formGroup = this.formStore[formName];
    if (!formGroup) {
      console.warn(
        `[AntdFormService] addArrayRow: form "${formName}" not found.`
      );
      return;
    }
    const formArray = this.getNestedFormArray(formGroup, arrayPath);
    if (!formArray) {
      console.warn(
        `[AntdFormService] addArrayRow: FormArray at path "${arrayPath}" not found in form "${formName}".`
      );
      return;
    }

    // 取第一行的结构作为模板，若无行则无法推断 itemConfig
    // 新行默认为空 FormGroup（调用方应通过 itemConfig 传入具体结构）
    // 实际行创建通过 _addArrayRowWithConfig 完成，此处保留空行兜底
    const newRow = this.fb.group({});
    formArray.push(newRow);

    const newIndex = formArray.length - 1;
    this._ensureArrayState(formName, arrayPath);
    // 新增行无历史快照，cancelRowEdit 时直接删除
    this.arrayEditingRows[formName][arrayPath].add(newIndex);
  }

  // 向 FormArray 新增一行（指定 itemConfig）
  addArrayRowWithConfig(
    formName: string,
    arrayPath: string,
    itemConfig: FormConfig
  ): void {
    const formGroup = this.formStore[formName];
    if (!formGroup) {
      console.warn(
        `[AntdFormService] addArrayRowWithConfig: form "${formName}" not found.`
      );
      return;
    }
    const formArray = this.getNestedFormArray(formGroup, arrayPath);
    if (!formArray) {
      console.warn(
        `[AntdFormService] addArrayRowWithConfig: FormArray at path "${arrayPath}" not found in form "${formName}".`
      );
      return;
    }

    const newRow = this.createArrayRowGroup(itemConfig);
    formArray.push(newRow);

    const newIndex = formArray.length - 1;
    this._ensureArrayState(formName, arrayPath);
    // 新增行无历史快照，cancelRowEdit 时直接删除
    this.arrayEditingRows[formName][arrayPath].add(newIndex);
  }

  // 删除 FormArray 中指定行（同时清理编辑状态和快照，并重对齐索引）
  removeArrayRow(formName: string, arrayPath: string, index: number): void {
    const formGroup = this.formStore[formName];
    if (!formGroup) {
      console.warn(
        `[AntdFormService] removeArrayRow: form "${formName}" not found.`
      );
      return;
    }
    const formArray = this.getNestedFormArray(formGroup, arrayPath);
    if (!formArray) {
      console.warn(
        `[AntdFormService] removeArrayRow: FormArray at path "${arrayPath}" not found in form "${formName}".`
      );
      return;
    }
    if (index < 0 || index >= formArray.length) {
      console.warn(
        `[AntdFormService] removeArrayRow: index ${index} out of range.`
      );
      return;
    }

    formArray.removeAt(index);
    this._ensureArrayState(formName, arrayPath);

    // 清理被删行的快照
    const snapshotMap = this.arrayRowSnapshots[formName][arrayPath];
    snapshotMap.delete(index);

    // 重对齐：快照中 > index 的键全部 -1
    const newSnapshotMap = new Map<number, any>();
    snapshotMap.forEach((value, key) => {
      newSnapshotMap.set(key > index ? key - 1 : key, value);
    });
    this.arrayRowSnapshots[formName][arrayPath] = newSnapshotMap;

    // 重对齐：editingRows 中 > index 的索引全部 -1
    const editingSet = this.arrayEditingRows[formName][arrayPath];
    const newEditingSet = new Set<number>();
    editingSet.forEach((i) => {
      if (i !== index) {
        newEditingSet.add(i > index ? i - 1 : i);
      }
    });
    this.arrayEditingRows[formName][arrayPath] = newEditingSet;
  }

  // 存储 FormArray 的 itemConfig（用于回填时重建行结构）
  private _ensureArrayItemConfig(
    formName: string,
    arrayPath: string,
    itemConfig: FormConfig
  ): void {
    if (!this.arrayItemConfigs[formName]) {
      this.arrayItemConfigs[formName] = {};
    }
    this.arrayItemConfigs[formName][arrayPath] = itemConfig;
  }

  private _getArrayItemErrorMessages(
    formName: string,
    controlName: string
  ): FieldErrorMessages | undefined {
    const parts = controlName.split('.');
    if (parts.length < 3) return undefined;
    const maybeIndex = parts[parts.length - 2];
    if (!/^\d+$/.test(maybeIndex)) return undefined;
    const fieldName = parts[parts.length - 1];
    const arrayPath = parts.slice(0, -2).join('.');
    const itemConfig = this.arrayItemConfigs[formName]?.[arrayPath];
    const fieldConfig = itemConfig?.[fieldName];
    if (!fieldConfig || this.isFormGroupConfig(fieldConfig) || this.isFormArrayConfig(fieldConfig)) {
      return undefined;
    }
    return fieldConfig.errorMessages;
  }

  // 初始化 arrayEditingRows 和 arrayRowSnapshots 对应路径（若不存在则创建）
  private _ensureArrayState(formName: string, arrayPath: string): void {
    if (!this.arrayEditingRows[formName]) {
      this.arrayEditingRows[formName] = {};
    }
    if (!this.arrayEditingRows[formName][arrayPath]) {
      this.arrayEditingRows[formName][arrayPath] = new Set<number>();
    }
    if (!this.arrayRowSnapshots[formName]) {
      this.arrayRowSnapshots[formName] = {};
    }
    if (!this.arrayRowSnapshots[formName][arrayPath]) {
      this.arrayRowSnapshots[formName][arrayPath] = new Map<number, any>();
    }
  }

  // ==================== FormArray 行级编辑 ====================

  // 开启指定行的编辑模式（保存当前值为快照）
  startRowEdit(formName: string, arrayPath: string, index: number): void {
    const formArray = this.getFormArray(formName, arrayPath);
    if (!formArray) return;

    const rowControl = formArray.at(index);
    if (!rowControl) {
      console.warn(
        `[AntdFormService] startRowEdit: row ${index} not found in "${arrayPath}".`
      );
      return;
    }

    this._ensureArrayState(formName, arrayPath);

    // 保存快照（仅当快照不存在时，避免重复编辑覆盖原始值）
    const snapshotMap = this.arrayRowSnapshots[formName][arrayPath];
    if (!snapshotMap.has(index)) {
      snapshotMap.set(index, JSON.parse(JSON.stringify(rowControl.getRawValue())));
    }

    this.arrayEditingRows[formName][arrayPath].add(index);
  }

  // 确认保存指定行（验证通过则清除快照并退出编辑状态，返回行数据；否则返回 false）
  confirmRowEdit(
    formName: string,
    arrayPath: string,
    index: number
  ): Record<string, any> | false {
    const formArray = this.getFormArray(formName, arrayPath);
    if (!formArray) return false;

    const rowControl = formArray.at(index);
    if (!rowControl) {
      console.warn(
        `[AntdFormService] confirmRowEdit: row ${index} not found in "${arrayPath}".`
      );
      return false;
    }

    if (rowControl.invalid) {
      this.markAllControlsAsDirty(rowControl, true, false);
      return false;
    }

    this._ensureArrayState(formName, arrayPath);
    this.arrayRowSnapshots[formName][arrayPath].delete(index);
    this.arrayEditingRows[formName][arrayPath].delete(index);

    return this.excludeInternalFields(rowControl.getRawValue());
  }

  // 取消编辑指定行（从快照恢复值；若无快照则说明是新增行，直接删除该行）
  cancelRowEdit(formName: string, arrayPath: string, index: number): void {
    const formArray = this.getFormArray(formName, arrayPath);
    if (!formArray) return;

    this._ensureArrayState(formName, arrayPath);
    const snapshotMap = this.arrayRowSnapshots[formName][arrayPath];

    if (snapshotMap.has(index)) {
      // 已有行：从快照恢复值
      const snapshot = snapshotMap.get(index);
      const rowControl = formArray.at(index);
      if (rowControl) {
        rowControl.patchValue(snapshot);
        rowControl.markAsPristine();
        rowControl.markAsUntouched();
      }
      snapshotMap.delete(index);
      this.arrayEditingRows[formName][arrayPath].delete(index);
    } else {
      // 新增行：直接删除
      this.removeArrayRow(formName, arrayPath, index);
    }
  }

  // 查询指定行是否处于编辑状态
  isRowEditing(formName: string, arrayPath: string, index: number): boolean {
    return (
      this.arrayEditingRows[formName]?.[arrayPath]?.has(index) ?? false
    );
  }

  // 获取所有正在编辑的行索引列表
  getEditingRowIndices(formName: string, arrayPath: string): number[] {
    const editingSet = this.arrayEditingRows[formName]?.[arrayPath];
    return editingSet ? Array.from(editingSet).sort((a, b) => a - b) : [];
  }

  // ==================== 工具方法 ====================

  // 获取表单类名
  getFormClassName(name: string): string {
    return `${this.classPrefix}custom-${name} `;
  }

  // 设置 CSS 变量到目标元素（支持持久化监听动态添加的元素）
  setCSSVariablesToTarget(name: string): void {
    const formContainerSelector = `.${this.getFormClassName(name)}`;
    const formContainer = document.querySelector(
      formContainerSelector
    ) as HTMLElement;

    // 如果容器还不存在，可以用 MutationObserver 等待它出现
    if (!formContainer) {
      const observer = new MutationObserver(() => {
        const container = document.querySelector(
          formContainerSelector
        ) as HTMLElement;
        if (container) {
          container.style.setProperty("--label-width", this.labelWidth);
          container.style.setProperty("--label-align", this.labelAlign);
          observer.disconnect();
        }
      });

      observer.observe(document.body, {
        childList: true,
        subtree: true,
      });

      // 10秒后自动断开，避免内存泄漏
      setTimeout(() => observer.disconnect(), 10000);
      return;
    }

    // 在容器上设置 CSS 变量
    formContainer.style.setProperty("--label-width", this.labelWidth);
    formContainer.style.setProperty("--label-align", this.labelAlign);
  }

  // ==================== 私有方法 ====================

  // 过滤内部字段（递归处理对象和数组）
  private excludeInternalFields(value: any): any {
    if (value === null || value === undefined) {
      return value;
    }

    // 特殊处理 Date 对象，直接返回不做转换
    if (value instanceof Date) {
      return value;
    }

    if (Array.isArray(value)) {
      return value.map((item) => this.excludeInternalFields(item));
    }

    if (typeof value !== "object") {
      return value;
    }

    const filtered: any = {};
    Object.entries(value).forEach(([key, val]) => {
      // 过滤以 __ 开头的内部字段
      if (!key.startsWith("__")) {
        filtered[key] = this.excludeInternalFields(val);
      }
    });
    return filtered;
  }

  // 设置值变更订阅
  private setupValueChangeSubscription<T>(
    target: { valueChanges: any; value: any },
    handler: (value: T) => void,
    options?: WatchOptions
  ): Subscription {
    let valueChanges$ = target.valueChanges;

    if (options?.debounce != null) {
      valueChanges$ = valueChanges$.pipe(debounceTime(options.debounce));
    }

    if (options?.distinctUntilChanged !== false) {
      valueChanges$ = valueChanges$.pipe(distinctUntilChanged());
    }

    if (options?.emitInitial) {
      handler(target.value);
    }

    return valueChanges$.subscribe(handler);
  }
}
