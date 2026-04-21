import { AbstractControl, UntypedFormArray, UntypedFormBuilder, UntypedFormGroup, ValidatorFn } from "@angular/forms";
import { Subscription } from "rxjs";
import * as i0 from "@angular/core";
export type FieldErrorMessage = string | ((context: {
    control: AbstractControl;
    controlName: string;
}) => string);
export type FieldErrorMessages = Record<string, FieldErrorMessage>;
export type FieldConfig = {
    value: any;
    disabled?: boolean;
    validators?: () => ValidatorFn[];
    errorMessages?: FieldErrorMessages;
};
export type FormGroupConfig = {
    type: "group";
    fields: FormConfig;
    disabled?: boolean;
    validators?: () => ValidatorFn[];
    errorMessages?: FieldErrorMessages;
};
export type FormArrayConfig = {
    type: "array";
    itemConfig: FormConfig;
    initialRows?: number;
    disabled?: boolean;
    validators?: () => ValidatorFn[];
};
export type FormModifyType = "create" | "update";
export type FormConfig = Record<string, FieldConfig | FormGroupConfig | FormArrayConfig>;
export type WatchOptions = {
    debounce?: number;
    distinctUntilChanged?: boolean;
    emitInitial?: boolean;
};
export type AddFieldsConfigOptions = {
    emitEvent?: boolean;
    updateValueAndValidity?: boolean;
    onFieldAdded?: (fieldName: string, success: boolean, error?: string) => void;
    targetPath?: string;
};
export type AddFieldsConfigResult = {
    success: boolean;
    added: string[];
    failed: Array<{
        fieldName: string;
        error: string;
    }>;
};
export type RemoveFieldsConfigOptions = {
    emitEvent?: boolean;
    onFieldRemoved?: (fieldName: string, success: boolean, error?: string) => void;
};
export type RemoveFieldsConfigResult = {
    success: boolean;
    removed: string[];
    failed: Array<{
        fieldName: string;
        error: string;
    }>;
};
export declare class AntdFormService {
    private fb;
    formStore: Record<string, UntypedFormGroup>;
    formModifyType: FormModifyType;
    private formRegisterStore;
    private labelWidth;
    private labelAlign;
    private labelObservers;
    private errorMessageStore;
    private arrayEditingRows;
    private arrayRowSnapshots;
    private arrayItemConfigs;
    private classPrefix;
    private readonly defaultErrorMessages;
    constructor(fb: UntypedFormBuilder);
    private isFormGroupConfig;
    private isFormArrayConfig;
    private getNestedFormArray;
    private createArrayRowGroup;
    private createNestedFormGroup;
    createFormGroup(name: string, config: FormConfig, options?: {
        labelWidth?: string;
        labelAlign?: string;
    }): UntypedFormGroup;
    resetFormGroup(name: string, value?: any): void;
    isFormRegistered(name: string): boolean;
    destory(names: string[]): void;
    private getNestedFormGroup;
    addFieldsConfig(formName: string, fieldsConfig: FormConfig, options?: AddFieldsConfigOptions): AddFieldsConfigResult;
    removeFieldsConfig(formName: string, fieldNames: string[], options?: RemoveFieldsConfigOptions): RemoveFieldsConfigResult;
    patchFormValues(name: string, values: Record<string, any>, options?: {
        emitEvent?: boolean;
    }): void;
    validateForm(name: string, options?: {
        emitEvent?: boolean;
        onlySelf?: boolean;
    }): boolean | Record<string, any>;
    private markAllControlsAsDirty;
    getFieldErrorMessage(name: string, controlName: string): string;
    watchFormChanges<T = any>(name: string, handler: (value: T) => void, options?: WatchOptions): Subscription | undefined;
    watchFieldChanges<T = any>(name: string, controlName: string, handler: (value: T) => void, options?: WatchOptions): Subscription | undefined;
    getFormArray(formName: string, arrayPath: string): UntypedFormArray | null;
    addArrayRow(formName: string, arrayPath: string): void;
    addArrayRowWithConfig(formName: string, arrayPath: string, itemConfig: FormConfig): void;
    removeArrayRow(formName: string, arrayPath: string, index: number): void;
    private _ensureArrayItemConfig;
    private _getArrayItemErrorMessages;
    private _ensureArrayState;
    startRowEdit(formName: string, arrayPath: string, index: number): void;
    confirmRowEdit(formName: string, arrayPath: string, index: number): Record<string, any> | false;
    cancelRowEdit(formName: string, arrayPath: string, index: number): void;
    isRowEditing(formName: string, arrayPath: string, index: number): boolean;
    getEditingRowIndices(formName: string, arrayPath: string): number[];
    getFormClassName(name: string): string;
    setCSSVariablesToTarget(name: string): void;
    private excludeInternalFields;
    private setupValueChangeSubscription;
    static ɵfac: i0.ɵɵFactoryDeclaration<AntdFormService, never>;
    static ɵprov: i0.ɵɵInjectableDeclaration<AntdFormService>;
}
