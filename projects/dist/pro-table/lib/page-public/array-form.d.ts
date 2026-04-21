import * as i0 from "@angular/core";
/** 字段校验结果类型 */
export type ValidationResult = string;
/** 字段校验方法类型 */
export type FieldValidator = (value: any, row: ArrayFormRow, fieldName: string) => ValidationResult;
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
export declare class ArrayFormService {
    private formStore;
    constructor();
    /** 深度克隆值 */
    private cloneValue;
    /** 比较两个值是否相等 */
    private isEqual;
    /** 创建行的初始值快照 */
    private createRowSnapshot;
    /** 初始化数组数据，添加 uid 和 isEdit 字段 */
    private initializeData;
    /** 为单行数据添加 uid 和 isEdit 字段 */
    private enrichRow;
    /** 新增一行数据 */
    private addRow;
    /** 校验单个字段 */
    private validateField;
    /** 校验整行数据 */
    private validateRow;
    /** 校验整个数组 */
    private validateData;
    /** 注册表单到存储 */
    registerForm(formName: string, data: ArrayFormRow[], config: ArrayFormConfig): void;
    /** 从存储中获取表单 */
    getForm(formName: string): ArrayFormStoreItem | undefined;
    /** 从存储中获取表单数据 */
    getFormData(formName: string): Array<Pick<ArrayFormRow, "uid" | "isEdit" | "isAdd" | keyof ArrayFormRow>> | undefined;
    /** 向表单添加行 */
    addRowToForm(formName: string, defaultValues?: Record<string, any>): ArrayFormRow | undefined;
    /** 校验表单，自动标记所有字段为已触碰 */
    validateForm(formName: string): boolean;
    /** 开启编辑模式，保存快照用于取消恢复 */
    enableEdit(formName: string, row: ArrayFormRow): void;
    /** 取消编辑，恢复到编辑前的数据 */
    disableEdit(formName: string, row: ArrayFormRow): void;
    /** 确认编辑，保留修改后的数据 */
    confirmEdit(formName: string, row: ArrayFormRow): void;
    /** 从表单中删除指定行 */
    deleteRowFromForm(formName: string, row: ArrayFormRow): boolean;
    /** 检测字段是否已被触碰 */
    private isFieldTouched;
    /** 校验指定行的指定字段，未修改时不显示校验状态 */
    validateFieldInRow(formName: string, row: ArrayFormRow, fieldName: string): "success" | "error" | "";
    /** 获取指定行指定字段的校验错误信息 */
    getFieldErrorMessage(formName: string, row: ArrayFormRow, fieldName: string): string;
    /** 校验指定行的所有字段 */
    validateRowAllFields(formName: string, row: ArrayFormRow): boolean;
    /** 自动更新外部数组引用 */
    private autoUpdateArrayReference;
    /** 是否有正在编辑的行 */
    hasEditingRow(formName: string): boolean;
    destory(names: string[]): void;
    resetFormArray(name: string): void;
    /** 批量设置表单数据（用于回填数据） */
    setFormData(formName: string, data: any[]): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<ArrayFormService, never>;
    static ɵprov: i0.ɵɵInjectableDeclaration<ArrayFormService>;
}
