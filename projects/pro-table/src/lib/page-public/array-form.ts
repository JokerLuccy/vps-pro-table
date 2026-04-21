import { Injectable } from "@angular/core";
import { v4 as uuidv4 } from "uuid";

/** 字段校验结果类型 */
export type ValidationResult = string;

/** 字段校验方法类型 */
export type FieldValidator = (
  value: any,
  row: ArrayFormRow,
  fieldName: string
) => ValidationResult;

/** 字段配置接口 */
export interface FieldConfig {
  name: string;
  validator?: FieldValidator;
}

/** 数组表单行数据接口 */
export interface ArrayFormRow {
  uid?: string;
  isEdit?: boolean;
  isAdd?: boolean;
  disabled?: boolean;
  [key: string]: any;
}

/** 数组表单配置接口 */
export interface ArrayFormConfig {
  fields: FieldConfig[];
  defaultValues?: Record<string, any>;
  // 自动更新目标对象和属性名，用于触发 Angular 变化检测
  targetObject?: Record<string, any>;
  arrayPropertyName?: string;
}

/** 表单存储项接口 */
export interface ArrayFormStoreItem {
  data: ArrayFormRow[];
  config: ArrayFormConfig;
  validationResults?: Record<string, Record<string, ValidationResult>>;
  /** 初始值快照，用于自动检测字段是否被修改 */
  initialSnapshot: Record<string, Record<string, any>>;
  /** 编辑时快照，用于取消编辑时恢复数据 */
  editingSnapshot: Record<string, Record<string, any>>;
  /** 是否标记所有字段为已触碰（整个表单提交时设为 true） */
  allTouched: boolean;
  /** 每行的 touched 状态（单行保存时设为 true） */
  rowTouched: Record<string, boolean>;
}

/** 表单存储接口 */
export interface ArrayFormStore {
  [formName: string]: ArrayFormStoreItem;
}

/** 数组型数据收集基础服务 */
@Injectable({
  providedIn: "root",
})
export class ArrayFormService {
  private formStore: ArrayFormStore = {};

  constructor() {}

  /** 深度克隆值 */
  private cloneValue(value: any): any {
    if (value === null || value === undefined) {
      return value;
    }
    if (Array.isArray(value)) {
      return value.map((item) => this.cloneValue(item));
    }
    if (typeof value === "object") {
      const cloned: Record<string, any> = {};
      for (const key of Object.keys(value)) {
        cloned[key] = this.cloneValue(value[key]);
      }
      return cloned;
    }
    return value;
  }

  /** 比较两个值是否相等 */
  private isEqual(a: any, b: any): boolean {
    if (a === b) return true;
    if (a === null || b === null) return a === b;
    if (a === undefined || b === undefined) return a === b;
    if (typeof a !== typeof b) return false;

    if (Array.isArray(a) && Array.isArray(b)) {
      if (a.length !== b.length) return false;
      return a.every((item, index) => this.isEqual(item, b[index]));
    }

    if (typeof a === "object" && typeof b === "object") {
      const keysA = Object.keys(a);
      const keysB = Object.keys(b);
      if (keysA.length !== keysB.length) return false;
      return keysA.every((key) => this.isEqual(a[key], b[key]));
    }

    return false;
  }

  /** 创建行的初始值快照 */
  private createRowSnapshot(
    row: ArrayFormRow,
    fields: FieldConfig[]
  ): Record<string, any> {
    const snapshot: Record<string, any> = {};
    fields.forEach((field) => {
      snapshot[field.name] = this.cloneValue(row[field.name]);
    });
    return snapshot;
  }

  /** 初始化数组数据，添加 uid 和 isEdit 字段 */
  private initializeData(data: any[]): ArrayFormRow[] {
    return data.map((item) => this.enrichRow(item));
  }

  /** 为单行数据添加 uid 和 isEdit 字段 */
  private enrichRow(row: any): ArrayFormRow {
    return {
      ...row,
      uid: row.uid || uuidv4(),
      isEdit: row.isEdit !== undefined ? row.isEdit : false,
      disabled: row.disabled !== undefined ? row.disabled : false,
    };
  }

  /** 新增一行数据 */
  private addRow(
    data: ArrayFormRow[],
    defaultValues?: Record<string, any>
  ): ArrayFormRow {
    const newRow: ArrayFormRow = {
      ...defaultValues,
      uid: uuidv4(),
      isEdit: true,
      isAdd: true,
      disabled: false,
    };
    data.push(newRow);
    return newRow;
  }

  /** 校验单个字段 */
  private validateField(
    row: ArrayFormRow,
    fieldName: string,
    config: ArrayFormConfig
  ): ValidationResult {
    const fieldConfig = config.fields.find((f) => f.name === fieldName);

    if (!fieldConfig) {
      return "";
    }

    if (fieldConfig.validator) {
      return fieldConfig.validator(row[fieldName], row, fieldName);
    }

    return "";
  }

  /** 校验整行数据 */
  private validateRow(
    row: ArrayFormRow,
    config: ArrayFormConfig
  ): Record<string, ValidationResult> {
    const results: Record<string, ValidationResult> = {};

    config.fields.forEach((fieldConfig) => {
      results[fieldConfig.name] = this.validateField(
        row,
        fieldConfig.name,
        config
      );
    });

    return results;
  }

  /** 校验整个数组 */
  private validateData(
    data: ArrayFormRow[],
    config: ArrayFormConfig
  ): Record<string, Record<string, ValidationResult>> {
    const results: Record<string, Record<string, ValidationResult>> = {};

    data.forEach((row) => {
      results[row.uid] = this.validateRow(row, config);
    });

    return results;
  }

  /** 注册表单到存储 */
  registerForm(
    formName: string,
    data: ArrayFormRow[],
    config: ArrayFormConfig
  ): void {
    const initializedData = this.initializeData(data);

    // 记录初始值快照
    const initialSnapshot: Record<string, Record<string, any>> = {};
    initializedData.forEach((row) => {
      initialSnapshot[row.uid!] = this.createRowSnapshot(row, config.fields);
    });

    this.formStore[formName] = {
      data: initializedData,
      config,
      validationResults: {},
      initialSnapshot,
      editingSnapshot: {},
      allTouched: false,
      rowTouched: {},
    };
    // 如果配置了自动更新，立即更新一次
    this.autoUpdateArrayReference(formName);
  }

  /** 从存储中获取表单 */
  getForm(formName: string): ArrayFormStoreItem | undefined {
    return this.formStore[formName];
  }

  /** 从存储中获取表单数据 */
  getFormData(
    formName: string
  ):
    | Array<Pick<ArrayFormRow, "uid" | "isEdit" | "isAdd" | keyof ArrayFormRow>>
    | undefined {
    const form = this.formStore[formName];
    if (!form) {
      return undefined;
    }
    return form.data.map((item) => {
      delete item.isEdit;
      delete item.isAdd;
      delete item.uid;
      delete item.disabled;
      return item;
    });
  }

  /** 向表单添加行 */
  addRowToForm(
    formName: string,
    defaultValues?: Record<string, any>
  ): ArrayFormRow | undefined {
    const form = this.formStore[formName];
    if (!form) {
      return undefined;
    }
    const newRow = this.addRow(form.data, defaultValues);
    // 为新行记录初始值快照
    form.initialSnapshot[newRow.uid!] = this.createRowSnapshot(
      newRow,
      form.config.fields
    );
    // 自动更新外部数组引用
    this.autoUpdateArrayReference(formName);
    return newRow;
  }

  /** 校验表单，自动标记所有字段为已触碰 */
  validateForm(formName: string): boolean {
    const form = this.formStore[formName];
    if (!form) {
      return true;
    }
    // 标记所有字段为已触碰
    form.allTouched = true;
    const results = this.validateData(form.data, form.config);
    form.validationResults = results;

    // 检查是否有任何错误
    for (const uid of Object.keys(results)) {
      for (const fieldName of Object.keys(results[uid])) {
        if (results[uid][fieldName]) {
          return false;
        }
      }
    }
    return true;
  }

  /** 开启编辑模式，保存快照用于取消恢复 */
  enableEdit(formName: string, row: ArrayFormRow): void {
    const form = this.formStore[formName];
    if (form && row.uid) {
      // 保存编辑前的快照
      form.editingSnapshot[row.uid] = this.createRowSnapshot(
        row,
        form.config.fields
      );
    }
    row.isEdit = true;
  }

  /** 取消编辑，恢复到编辑前的数据 */
  disableEdit(formName: string, row: ArrayFormRow): void {
    const form = this.formStore[formName];
    if (form && row.uid && form.editingSnapshot[row.uid]) {
      // 恢复编辑前的数据
      const snapshot = form.editingSnapshot[row.uid];
      form.config.fields.forEach((field) => {
        row[field.name] = this.cloneValue(snapshot[field.name]);
      });
      // 更新初始快照为恢复后的值，消除 touched 状态
      form.initialSnapshot[row.uid] = this.cloneValue(snapshot);
      // 清理编辑快照和 touched 状态
      delete form.editingSnapshot[row.uid];
      delete form.rowTouched[row.uid];
      // 清理该行的校验结果
      if (form.validationResults) {
        delete form.validationResults[row.uid];
      }
    }
    row.isEdit = false;
  }

  /** 确认编辑，保留修改后的数据 */
  confirmEdit(formName: string, row: ArrayFormRow): void {
    const form = this.formStore[formName];
    if (form && row.uid) {
      // 清理编辑快照（保留当前数据）
      if (form.editingSnapshot[row.uid]) {
        delete form.editingSnapshot[row.uid];
      }
      // 更新初始快照为当前值（用于后续 touched 检测）
      form.initialSnapshot[row.uid] = this.createRowSnapshot(
        row,
        form.config.fields
      );
      // 清除 touched 状态，基于新的 initialSnapshot 重新判断
      delete form.rowTouched[row.uid];
    }
    row.isEdit = false;
    row.isAdd = false;
  }

  /** 从表单中删除指定行 */
  deleteRowFromForm(formName: string, row: ArrayFormRow): boolean {
    const form = this.formStore[formName];
    if (!form || !row.uid) {
      return false;
    }
    const index = form.data.findIndex((item) => item.uid === row.uid);
    if (index === -1) {
      return false;
    }
    form.data.splice(index, 1);
    // 清理该行的所有快照、touched 状态和校验结果
    delete form.initialSnapshot[row.uid];
    delete form.editingSnapshot[row.uid];
    delete form.rowTouched[row.uid];
    if (form.validationResults) {
      delete form.validationResults[row.uid];
    }
    // 自动更新外部数组引用
    this.autoUpdateArrayReference(formName);
    return true;
  }

  /** 检测字段是否已被触碰 */
  private isFieldTouched(
    form: ArrayFormStoreItem,
    row: ArrayFormRow,
    fieldName: string
  ): boolean {
    // 整个表单已 touched（整个表单提交时）
    if (form.allTouched) {
      return true;
    }
    // 当前行已 touched（单行保存时）
    if (form.rowTouched[row.uid!]) {
      return true;
    }
    // 检测当前值与初始值是否不同
    const initialValue = form.initialSnapshot[row.uid!]?.[fieldName];
    const currentValue = row[fieldName];
    return !this.isEqual(initialValue, currentValue);
  }

  /** 校验指定行的指定字段，未修改时不显示校验状态 */
  validateFieldInRow(
    formName: string,
    row: ArrayFormRow,
    fieldName: string
  ): "success" | "error" | "" {
    const form = this.formStore[formName];
    if (!form) {
      return "";
    }

    const fieldConfig = form.config.fields.find((f) => f.name === fieldName);
    if (!fieldConfig) {
      return "";
    }

    // 执行校验
    let result: ValidationResult = "";
    if (fieldConfig.validator) {
      result = fieldConfig.validator(row[fieldName], row, fieldName);
    }

    // 更新校验结果存储
    if (!form.validationResults) {
      form.validationResults = {};
    }
    if (!form.validationResults[row.uid!]) {
      form.validationResults[row.uid!] = {};
    }
    form.validationResults[row.uid!][fieldName] = result;

    // 如果字段未被触碰，不显示校验状态
    if (!this.isFieldTouched(form, row, fieldName)) {
      return "";
    }

    return result ? "error" : "success";
  }

  /** 获取指定行指定字段的校验错误信息 */
  getFieldErrorMessage(
    formName: string,
    row: ArrayFormRow,
    fieldName: string
  ): string {
    const form = this.formStore[formName];
    if (!form || !row.uid) {
      return "";
    }
    // 如果字段未被触碰，不显示错误信息
    if (!this.isFieldTouched(form, row, fieldName)) {
      return "";
    }
    return form.validationResults?.[row.uid]?.[fieldName] || "";
  }

  /** 校验指定行的所有字段 */
  validateRowAllFields(formName: string, row: ArrayFormRow): boolean {
    const form = this.formStore[formName];
    if (!form || !row.uid) {
      return true;
    }

    // 更新初始快照为当前值
    form.initialSnapshot[row.uid] = this.createRowSnapshot(
      row,
      form.config.fields
    );
    // 标记当前行为 touched（只影响当前行，不影响其他行）
    form.rowTouched[row.uid] = true;

    let hasError = false;

    form.config.fields.forEach((fieldConfig) => {
      const result = this.validateFieldInRow(formName, row, fieldConfig.name);
      if (result === "error") {
        hasError = true;
      }
    });

    return !hasError;
  }

  /** 自动更新外部数组引用 */
  private autoUpdateArrayReference(formName: string): void {
    const form = this.formStore[formName];
    if (!form || !form.config.targetObject || !form.config.arrayPropertyName) {
      return;
    }
    const newArray = form.data ? [...form.data] : [];
    // 更新目标对象的数组属性为新数组引用
    (form.config.targetObject as any)[form.config.arrayPropertyName] = newArray;
  }

  /** 是否有正在编辑的行 */
  hasEditingRow(formName: string): boolean {
    const form = this.formStore[formName];
    if (!form) {
      return false;
    }
    return form.data.some((item) => item.isEdit);
  }

  // 销毁对应的表单
  destory(names: string[]): void {
    names.forEach((name) => {
      if (this.formStore[name]) {
        // 清理表单数据
        delete this.formStore[name];
      }
    });
  }

  // 重置表单数组
  resetFormArray(name: string): void {
    const form = this.formStore[name];
    if (!form) {
      return;
    }

    // 1. 清空数据数组
    form.data = [];

    // 2. 清理所有快照
    form.initialSnapshot = {};
    form.editingSnapshot = {};

    // 3. 清理校验结果
    form.validationResults = {};

    // 4. 重置 touched 状态
    form.allTouched = false;
    form.rowTouched = {};

    // 5. 如果配置了自动更新，更新外部数组引用
    this.autoUpdateArrayReference(name);
  }

  /** 批量设置表单数据（用于回填数据） */
  setFormData(formName: string, data: any[]): void {
    const form = this.formStore[formName];
    if (!form) {
      return;
    }

    // 1. 初始化数据（添加 uid、isEdit 等字段）
    const initializedData = this.initializeData(data);

    // 2. 更新表单数据
    form.data = initializedData;

    // 3. 重新创建初始值快照
    form.initialSnapshot = {};
    initializedData.forEach((row) => {
      form.initialSnapshot[row.uid!] = this.createRowSnapshot(
        row,
        form.config.fields
      );
    });

    // 4. 清理编辑快照和校验结果
    form.editingSnapshot = {};
    form.validationResults = {};

    // 5. 重置 touched 状态
    form.allTouched = false;
    form.rowTouched = {};

    // 6. 如果配置了自动更新，更新外部数组引用
    this.autoUpdateArrayReference(formName);
  }
}
