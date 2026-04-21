import { Injectable } from "@angular/core";
import { UntypedFormArray, UntypedFormGroup, } from "@angular/forms";
import { debounceTime, distinctUntilChanged } from "rxjs/operators";
import * as i0 from "@angular/core";
import * as i1 from "@angular/forms";
// ==================== 服务类 ====================
export class AntdFormService {
    // ==================== 构造函数 ====================
    constructor(fb) {
        this.fb = fb;
        // ==================== 公共属性 ====================
        this.formStore = {};
        this.formModifyType = "create";
        // ==================== 私有属性 ====================
        this.formRegisterStore = {};
        this.labelWidth = "120px";
        this.labelAlign = "right";
        this.labelObservers = {};
        this.errorMessageStore = {};
        this.arrayEditingRows = {};
        this.arrayRowSnapshots = {};
        this.arrayItemConfigs = {};
        this.classPrefix = "ant-form-";
        this.defaultErrorMessages = {
            required: "该字段为必填项",
            minlength: "输入长度不足",
            maxlength: "输入长度超限",
            email: "请输入合法的邮箱地址",
            pattern: "输入格式不正确",
        };
    }
    // ==================== 表单创建和初始化 ====================
    // 判断是否为嵌套 FormGroup 配置
    isFormGroupConfig(config) {
        return (typeof config === "object" &&
            config !== null &&
            "type" in config &&
            config.type === "group");
    }
    // 判断是否为 FormArray 配置
    isFormArrayConfig(config) {
        return (typeof config === "object" &&
            config !== null &&
            "type" in config &&
            config.type === "array");
    }
    // 根据路径获取嵌套的 FormArray
    getNestedFormArray(formGroup, path) {
        if (!path || path.trim() === "") {
            return null;
        }
        const pathParts = path.split(".").filter((p) => p.trim() !== "");
        let current = formGroup;
        for (let i = 0; i < pathParts.length; i++) {
            if (!current)
                return null;
            const part = pathParts[i];
            if (i === pathParts.length - 1) {
                const target = current.get
                    ? current.get(part)
                    : null;
                return target instanceof UntypedFormArray ? target : null;
            }
            else {
                current = current instanceof UntypedFormGroup ? current.get(part) : null;
            }
        }
        return null;
    }
    // 根据 itemConfig 创建 FormArray 的单行 FormGroup
    createArrayRowGroup(itemConfig, disabled) {
        return this.createNestedFormGroup(itemConfig, disabled);
    }
    // 递归创建嵌套 FormGroup
    createNestedFormGroup(fields, disabled) {
        const groupConfig = {};
        Object.entries(fields).forEach(([key, fieldConfig]) => {
            if (this.isFormGroupConfig(fieldConfig)) {
                // 递归创建嵌套的 FormGroup
                groupConfig[key] = this.createNestedFormGroup(fieldConfig.fields, fieldConfig.disabled ?? disabled);
            }
            else if (this.isFormArrayConfig(fieldConfig)) {
                // 创建 FormArray
                const rows = [];
                const rowCount = fieldConfig.initialRows ?? 0;
                for (let i = 0; i < rowCount; i++) {
                    rows.push(this.createArrayRowGroup(fieldConfig.itemConfig, fieldConfig.disabled ?? disabled));
                }
                groupConfig[key] = this.fb.array(rows, fieldConfig.validators?.() ?? []);
            }
            else {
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
    createFormGroup(name, config, options) {
        const groupConfig = {};
        this.errorMessageStore[name] = {};
        Object.entries(config).forEach(([key, fieldConfig]) => {
            if (this.isFormGroupConfig(fieldConfig)) {
                // 处理嵌套 FormGroup
                const nestedGroup = this.createNestedFormGroup(fieldConfig.fields, fieldConfig.disabled);
                groupConfig[key] = nestedGroup;
                // 存储嵌套 FormGroup 的错误消息（如果需要）
                if (fieldConfig.errorMessages) {
                    this.errorMessageStore[name][key] = fieldConfig.errorMessages;
                }
            }
            else if (this.isFormArrayConfig(fieldConfig)) {
                // 处理 FormArray
                const rows = [];
                const rowCount = fieldConfig.initialRows ?? 0;
                for (let i = 0; i < rowCount; i++) {
                    rows.push(this.createArrayRowGroup(fieldConfig.itemConfig, fieldConfig.disabled));
                }
                groupConfig[key] = this.fb.array(rows, fieldConfig.validators?.() ?? []);
                this._ensureArrayItemConfig(name, key, fieldConfig.itemConfig);
            }
            else {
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
    resetFormGroup(name, value) {
        this.formStore[name]?.reset(value);
    }
    // 检测表单是否完成注册
    isFormRegistered(name) {
        return this.formRegisterStore[name] ?? false;
    }
    // 销毁对应的表单
    destory(names) {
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
    getNestedFormGroup(formGroup, path) {
        if (!path || path.trim() === "") {
            return formGroup;
        }
        const pathParts = path.split(".").filter((p) => p.trim() !== "");
        let currentGroup = formGroup;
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
    addFieldsConfig(formName, fieldsConfig, options) {
        const result = {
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
        const controlsToAdd = {};
        const errorMessagesToAdd = {};
        // 5. 遍历所有字段配置，进行验证和构建
        Object.entries(fieldsConfig).forEach(([fieldName, fieldConfig]) => {
            try {
                // 5.1 检查字段是否已存在
                if (targetFormGroup.get(fieldName)) {
                    const error = `Field "${fieldName}" already exists${targetPath ? ` in "${targetPath}"` : ""}`;
                    result.failed.push({
                        fieldName,
                        error,
                    });
                    options?.onFieldAdded?.(fieldName, false, error);
                    return;
                }
                // 5.2 创建控件
                let control;
                if (this.isFormGroupConfig(fieldConfig)) {
                    // 创建嵌套 FormGroup
                    control = this.createNestedFormGroup(fieldConfig.fields, fieldConfig.disabled);
                    // 存储嵌套 FormGroup 的错误消息（如果需要）
                    if (fieldConfig.errorMessages) {
                        const errorMessageKey = targetPath
                            ? `${targetPath}.${fieldName}`
                            : fieldName;
                        errorMessagesToAdd[errorMessageKey] = fieldConfig.errorMessages;
                    }
                }
                else if (this.isFormArrayConfig(fieldConfig)) {
                    // 创建 FormArray
                    const rows = [];
                    const rowCount = fieldConfig.initialRows ?? 0;
                    for (let i = 0; i < rowCount; i++) {
                        rows.push(this.createArrayRowGroup(fieldConfig.itemConfig, fieldConfig.disabled));
                    }
                    control = this.fb.array(rows, fieldConfig.validators?.() ?? []);
                    this._ensureArrayItemConfig(formName, fieldName, fieldConfig.itemConfig);
                }
                else {
                    // 创建普通 FormControl
                    const controlOptions = {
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
            }
            catch (error) {
                const errorMessage = error?.message || error?.toString() || "Unknown error";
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
    removeFieldsConfig(formName, fieldNames, options) {
        const result = {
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
        const fieldsToRemove = [];
        const errorMessageKeysToRemove = [];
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
        }
        catch (error) {
            // 如果批量删除过程中出错，标记为失败
            fieldsToRemove.forEach((fieldName) => {
                if (!result.removed.includes(fieldName)) {
                    const errorMessage = error?.message || error?.toString() || "Failed to remove field";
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
    patchFormValues(name, values, options) {
        const formGroup = this.formStore[name];
        if (!formGroup) {
            console.warn(`[AntdFormService] patchFormValues: form "${name}" not found.`);
            return;
        }
        const arrayValues = {};
        const plainValues = {};
        // 区分 FormArray 字段和普通字段
        Object.entries(values).forEach(([key, val]) => {
            const ctrl = formGroup.get(key);
            if (ctrl instanceof UntypedFormArray && Array.isArray(val)) {
                arrayValues[key] = val;
            }
            else {
                plainValues[key] = val;
            }
        });
        // 处理 FormArray 回填：清空旧行，按 itemConfig 重建
        Object.entries(arrayValues).forEach(([key, rows]) => {
            const formArray = formGroup.get(key);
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
    validateForm(name, options) {
        if (this.formStore[name].valid) {
            const rawValue = this.formStore[name].getRawValue();
            return this.excludeInternalFields(rawValue);
        }
        else {
            // 递归校验所有控件
            this.markAllControlsAsDirty(this.formStore[name], options?.emitEvent ?? true, options?.onlySelf ?? false);
            return false;
        }
    }
    // 递归标记所有无效控件为 dirty
    markAllControlsAsDirty(control, emitEvent, onlySelf) {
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
    getFieldErrorMessage(name, controlName) {
        const formGroup = this.formStore[name];
        if (!formGroup) {
            console.warn(`[AntdFormService] getFieldErrorMessage: form "${name}" not found.`);
            return "";
        }
        const control = formGroup.get(controlName);
        if (!control) {
            console.warn(`[AntdFormService] getFieldErrorMessage: control "${controlName}" not found in form "${name}".`);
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
    watchFormChanges(name, handler, options) {
        const formGroup = this.formStore[name];
        if (!formGroup) {
            console.warn(`[AntdFormService] watchFormChanges: form "${name}" not found.`);
            return undefined;
        }
        return this.setupValueChangeSubscription(formGroup, handler, options);
    }
    // 监听指定字段变更
    watchFieldChanges(name, controlName, handler, options) {
        const formGroup = this.formStore[name];
        if (!formGroup) {
            console.warn(`[AntdFormService] watchFieldChanges: form "${name}" not found.`);
            return undefined;
        }
        const control = formGroup.get(controlName);
        if (!control) {
            console.warn(`[AntdFormService] watchFieldChanges: control "${controlName}" not found in form "${name}".`);
            return undefined;
        }
        return this.setupValueChangeSubscription(control, handler, options);
    }
    // ==================== FormArray 操作 ====================
    // 获取指定路径的 FormArray 实例（供模板 ngFor 使用）
    getFormArray(formName, arrayPath) {
        const formGroup = this.formStore[formName];
        if (!formGroup) {
            console.warn(`[AntdFormService] getFormArray: form "${formName}" not found.`);
            return null;
        }
        const formArray = this.getNestedFormArray(formGroup, arrayPath);
        if (!formArray) {
            console.warn(`[AntdFormService] getFormArray: FormArray at path "${arrayPath}" not found in form "${formName}".`);
        }
        return formArray;
    }
    // 向 FormArray 新增一行（自动进入编辑状态，无快照）
    addArrayRow(formName, arrayPath) {
        const formGroup = this.formStore[formName];
        if (!formGroup) {
            console.warn(`[AntdFormService] addArrayRow: form "${formName}" not found.`);
            return;
        }
        const formArray = this.getNestedFormArray(formGroup, arrayPath);
        if (!formArray) {
            console.warn(`[AntdFormService] addArrayRow: FormArray at path "${arrayPath}" not found in form "${formName}".`);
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
    addArrayRowWithConfig(formName, arrayPath, itemConfig) {
        const formGroup = this.formStore[formName];
        if (!formGroup) {
            console.warn(`[AntdFormService] addArrayRowWithConfig: form "${formName}" not found.`);
            return;
        }
        const formArray = this.getNestedFormArray(formGroup, arrayPath);
        if (!formArray) {
            console.warn(`[AntdFormService] addArrayRowWithConfig: FormArray at path "${arrayPath}" not found in form "${formName}".`);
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
    removeArrayRow(formName, arrayPath, index) {
        const formGroup = this.formStore[formName];
        if (!formGroup) {
            console.warn(`[AntdFormService] removeArrayRow: form "${formName}" not found.`);
            return;
        }
        const formArray = this.getNestedFormArray(formGroup, arrayPath);
        if (!formArray) {
            console.warn(`[AntdFormService] removeArrayRow: FormArray at path "${arrayPath}" not found in form "${formName}".`);
            return;
        }
        if (index < 0 || index >= formArray.length) {
            console.warn(`[AntdFormService] removeArrayRow: index ${index} out of range.`);
            return;
        }
        formArray.removeAt(index);
        this._ensureArrayState(formName, arrayPath);
        // 清理被删行的快照
        const snapshotMap = this.arrayRowSnapshots[formName][arrayPath];
        snapshotMap.delete(index);
        // 重对齐：快照中 > index 的键全部 -1
        const newSnapshotMap = new Map();
        snapshotMap.forEach((value, key) => {
            newSnapshotMap.set(key > index ? key - 1 : key, value);
        });
        this.arrayRowSnapshots[formName][arrayPath] = newSnapshotMap;
        // 重对齐：editingRows 中 > index 的索引全部 -1
        const editingSet = this.arrayEditingRows[formName][arrayPath];
        const newEditingSet = new Set();
        editingSet.forEach((i) => {
            if (i !== index) {
                newEditingSet.add(i > index ? i - 1 : i);
            }
        });
        this.arrayEditingRows[formName][arrayPath] = newEditingSet;
    }
    // 存储 FormArray 的 itemConfig（用于回填时重建行结构）
    _ensureArrayItemConfig(formName, arrayPath, itemConfig) {
        if (!this.arrayItemConfigs[formName]) {
            this.arrayItemConfigs[formName] = {};
        }
        this.arrayItemConfigs[formName][arrayPath] = itemConfig;
    }
    _getArrayItemErrorMessages(formName, controlName) {
        const parts = controlName.split('.');
        if (parts.length < 3)
            return undefined;
        const maybeIndex = parts[parts.length - 2];
        if (!/^\d+$/.test(maybeIndex))
            return undefined;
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
    _ensureArrayState(formName, arrayPath) {
        if (!this.arrayEditingRows[formName]) {
            this.arrayEditingRows[formName] = {};
        }
        if (!this.arrayEditingRows[formName][arrayPath]) {
            this.arrayEditingRows[formName][arrayPath] = new Set();
        }
        if (!this.arrayRowSnapshots[formName]) {
            this.arrayRowSnapshots[formName] = {};
        }
        if (!this.arrayRowSnapshots[formName][arrayPath]) {
            this.arrayRowSnapshots[formName][arrayPath] = new Map();
        }
    }
    // ==================== FormArray 行级编辑 ====================
    // 开启指定行的编辑模式（保存当前值为快照）
    startRowEdit(formName, arrayPath, index) {
        const formArray = this.getFormArray(formName, arrayPath);
        if (!formArray)
            return;
        const rowControl = formArray.at(index);
        if (!rowControl) {
            console.warn(`[AntdFormService] startRowEdit: row ${index} not found in "${arrayPath}".`);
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
    confirmRowEdit(formName, arrayPath, index) {
        const formArray = this.getFormArray(formName, arrayPath);
        if (!formArray)
            return false;
        const rowControl = formArray.at(index);
        if (!rowControl) {
            console.warn(`[AntdFormService] confirmRowEdit: row ${index} not found in "${arrayPath}".`);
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
    cancelRowEdit(formName, arrayPath, index) {
        const formArray = this.getFormArray(formName, arrayPath);
        if (!formArray)
            return;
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
        }
        else {
            // 新增行：直接删除
            this.removeArrayRow(formName, arrayPath, index);
        }
    }
    // 查询指定行是否处于编辑状态
    isRowEditing(formName, arrayPath, index) {
        return (this.arrayEditingRows[formName]?.[arrayPath]?.has(index) ?? false);
    }
    // 获取所有正在编辑的行索引列表
    getEditingRowIndices(formName, arrayPath) {
        const editingSet = this.arrayEditingRows[formName]?.[arrayPath];
        return editingSet ? Array.from(editingSet).sort((a, b) => a - b) : [];
    }
    // ==================== 工具方法 ====================
    // 获取表单类名
    getFormClassName(name) {
        return `${this.classPrefix}custom-${name} `;
    }
    // 设置 CSS 变量到目标元素（支持持久化监听动态添加的元素）
    setCSSVariablesToTarget(name) {
        const formContainerSelector = `.${this.getFormClassName(name)}`;
        const formContainer = document.querySelector(formContainerSelector);
        // 如果容器还不存在，可以用 MutationObserver 等待它出现
        if (!formContainer) {
            const observer = new MutationObserver(() => {
                const container = document.querySelector(formContainerSelector);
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
    excludeInternalFields(value) {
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
        const filtered = {};
        Object.entries(value).forEach(([key, val]) => {
            // 过滤以 __ 开头的内部字段
            if (!key.startsWith("__")) {
                filtered[key] = this.excludeInternalFields(val);
            }
        });
        return filtered;
    }
    // 设置值变更订阅
    setupValueChangeSubscription(target, handler, options) {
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
    static { this.ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: AntdFormService, deps: [{ token: i1.UntypedFormBuilder }], target: i0.ɵɵFactoryTarget.Injectable }); }
    static { this.ɵprov = i0.ɵɵngDeclareInjectable({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: AntdFormService, providedIn: "root" }); }
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: AntdFormService, decorators: [{
            type: Injectable,
            args: [{ providedIn: "root" }]
        }], ctorParameters: function () { return [{ type: i1.UntypedFormBuilder }]; } });
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYW50ZC1mb3JtLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vLi4vcHJvLXRhYmxlL3NyYy9saWIvcGFnZS1wdWJsaWMvYW50ZC1mb3JtLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUFBLE9BQU8sRUFBRSxVQUFVLEVBQUUsTUFBTSxlQUFlLENBQUM7QUFDM0MsT0FBTyxFQUdMLGdCQUFnQixFQUVoQixnQkFBZ0IsR0FFakIsTUFBTSxnQkFBZ0IsQ0FBQztBQUV4QixPQUFPLEVBQUUsWUFBWSxFQUFFLG9CQUFvQixFQUFFLE1BQU0sZ0JBQWdCLENBQUM7OztBQW1GcEUsZ0RBQWdEO0FBR2hELE1BQU0sT0FBTyxlQUFlO0lBNkIxQixpREFBaUQ7SUFDakQsWUFBb0IsRUFBc0I7UUFBdEIsT0FBRSxHQUFGLEVBQUUsQ0FBb0I7UUE3QjFDLGlEQUFpRDtRQUNqRCxjQUFTLEdBQXFDLEVBQUUsQ0FBQztRQUNqRCxtQkFBYyxHQUFtQixRQUFRLENBQUM7UUFFMUMsaURBQWlEO1FBQ3pDLHNCQUFpQixHQUE0QixFQUFFLENBQUM7UUFDaEQsZUFBVSxHQUFXLE9BQU8sQ0FBQztRQUM3QixlQUFVLEdBQVcsT0FBTyxDQUFDO1FBQzdCLG1CQUFjLEdBQXFDLEVBQUUsQ0FBQztRQUN0RCxzQkFBaUIsR0FHckIsRUFBRSxDQUFDO1FBQ0MscUJBQWdCLEdBQWdELEVBQUUsQ0FBQztRQUNuRSxzQkFBaUIsR0FHckIsRUFBRSxDQUFDO1FBQ0MscUJBQWdCLEdBQStDLEVBQUUsQ0FBQztRQUNsRSxnQkFBVyxHQUFHLFdBQVcsQ0FBQztRQUNqQix5QkFBb0IsR0FBdUI7WUFDMUQsUUFBUSxFQUFFLFNBQVM7WUFDbkIsU0FBUyxFQUFFLFFBQVE7WUFDbkIsU0FBUyxFQUFFLFFBQVE7WUFDbkIsS0FBSyxFQUFFLFlBQVk7WUFDbkIsT0FBTyxFQUFFLFNBQVM7U0FDbkIsQ0FBQztJQUlGLENBQUM7SUFFRCxxREFBcUQ7SUFFckQsdUJBQXVCO0lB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RyxDQUFDLEdBQUcsSUFBSSxDQUFDLHFCQUFxQixDQUFDLEdBQUcsQ0FBQyxDQUFDO2FBQ2pEO1FBQ0gsQ0FBQyxDQUFDLENBQUM7UUFDSCxPQUFPLFFBQVEsQ0FBQztJQUNsQixDQUFDO0lBRUQsVUFBVTtJQUNGLDRCQUE0QixDQUNsQyxNQUF5QyxFQUN6QyxPQUEyQixFQUMzQixPQUFzQjtRQUV0QixJQUFJLGFBQWEsR0FBRyxNQUFNLENBQUMsWUFBWSxDQUFDO1FBRXhDLElBQUksT0FBTyxFQUFFLFFBQVEsSUFBSSxJQUFJLEVBQUU7WUFDN0IsYUFBYSxHQUFHLGFBQWEsQ0FBQyxJQUFJLENBQUMsWUFBWSxDQUFDLE9BQU8sQ0FBQyxRQUFRLENBQUMsQ0FBQyxDQUFDO1NBQ3BFO1FBRUQsSUFBSSxPQUFPLEVBQUUsb0JBQW9CLEtBQUssS0FBSyxFQUFFO1lBQzNDLGFBQWEsR0FBRyxhQUFhLENBQUMsSUFBSSxDQUFDLG9CQUFvQixFQUFFLENBQUMsQ0FBQztTQUM1RDtRQUVELElBQUksT0FBTyxFQUFFLFdBQVcsRUFBRTtZQUN4QixPQUFPLENBQUMsTUFBTSxDQUFDLEtBQUssQ0FBQyxDQUFDO1NBQ3ZCO1FBRUQsT0FBTyxhQUFhLENBQUMsU0FBUyxDQUFDLE9BQU8sQ0FBQyxDQUFDO0lBQzFDLENBQUM7K0dBdmpDVSxlQUFlO21IQUFmLGVBQWUsY0FERixNQUFNOzs0RkFDbkIsZUFBZTtrQkFEM0IsVUFBVTttQkFBQyxFQUFFLFVBQVUsRUFBRSxNQUFNLEVBQUUiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSBcIkBhbmd1bGFyL2NvcmVcIjtcclxuaW1wb3J0IHtcclxuICBBYnN0cmFjdENvbnRyb2wsXHJcbiAgQWJzdHJhY3RDb250cm9sT3B0aW9ucyxcclxuICBVbnR5cGVkRm9ybUFycmF5LFxyXG4gIFVudHlwZWRGb3JtQnVpbGRlcixcclxuICBVbnR5cGVkRm9ybUdyb3VwLFxyXG4gIFZhbGlkYXRvckZuLFxyXG59IGZyb20gXCJAYW5ndWxhci9mb3Jtc1wiO1xyXG5pbXBvcnQgeyBTdWJzY3JpcHRpb24gfSBmcm9tIFwicnhqc1wiO1xyXG5pbXBvcnQgeyBkZWJvdW5jZVRpbWUsIGRpc3RpbmN0VW50aWxDaGFuZ2VkIH0gZnJvbSBcInJ4anMvb3BlcmF0b3JzXCI7XHJcblxyXG4vLyA9PT09PT09PT09PT09PT09PT09PSDnsbvlnovlrprkuYkgPT09PT09PT09PT09PT09PT09PT1cclxuXHJcbi8vIOWtl+autemUmeivr+a2iOaBr+exu+Wei++8iOWtl+espuS4suaIluWHveaVsO+8iVxyXG5leHBvcnQgdHlwZSBGaWVsZEVycm9yTWVzc2FnZSA9XHJcbiAgfCBzdHJpbmdcclxuICB8ICgoY29udGV4dDogeyBjb250cm9sOiBBYnN0cmFjdENvbnRyb2w7IGNvbnRyb2xOYW1lOiBzdHJpbmcgfSkgPT4gc3RyaW5nKTtcclxuXHJcbi8vIOWtl+autemUmeivr+a2iOaBr+mbhuWQiFxyXG5leHBvcnQgdHlwZSBGaWVsZEVycm9yTWVzc2FnZXMgPSBSZWNvcmQ8c3RyaW5nLCBGaWVsZEVycm9yTWVzc2FnZT47XHJcblxyXG4vLyDlrZfmrrXphY3nva5cclxuZXhwb3J0IHR5cGUgRmllbGRDb25maWcgPSB7XHJcbiAgdmFsdWU6IGFueTtcclxuICBkaXNhYmxlZD86IGJvb2xlYW47XHJcbiAgdmFsaWRhdG9ycz86ICgpID0+IFZhbGlkYXRvckZuW107XHJcbiAgZXJyb3JNZXNzYWdlcz86IEZpZWxkRXJyb3JNZXNzYWdlcztcclxufTtcclxuXHJcbi8vIOW1jOWllyBGb3JtR3JvdXAg6YWN572uXHJcbmV4cG9ydCB0eXBlIEZvcm1Hcm91cENvbmZpZyA9IHtcclxuICB0eXBlOiBcImdyb3VwXCI7XHJcbiAgZmllbGRzOiBGb3JtQ29uZmlnO1xyXG4gIGRpc2FibGVkPzogYm9vbGVhbjtcclxuICB2YWxpZGF0b3JzPzogKCkgPT4gVmFsaWRhdG9yRm5bXTtcclxuICBlcnJvck1lc3NhZ2VzPzogRmllbGRFcnJvck1lc3NhZ2VzO1xyXG59O1xyXG5cclxuLy8gRm9ybUFycmF5IOmFjee9rlxyXG5leHBvcnQgdHlwZSBGb3JtQXJyYXlDb25maWcgPSB7XHJcbiAgdHlwZTogXCJhcnJheVwiO1xyXG4gIGl0ZW1Db25maWc6IEZvcm1Db25maWc7XHJcbiAgaW5pdGlhbFJvd3M/OiBudW1iZXI7XHJcbiAgZGlzYWJsZWQ/OiBib29sZWFuO1xyXG4gIHZhbGlkYXRvcnM/OiAoKSA9PiBWYWxpZGF0b3JGbltdO1xyXG59O1xyXG5cclxuLy8g6KGo5Y2V5L+u5pS557G75Z6LXHJcbmV4cG9ydCB0eXBlIEZvcm1Nb2RpZnlUeXBlID0gXCJjcmVhdGVcIiB8IFwidXBkYXRlXCI7XHJcblxyXG4vLyDooajljZXphY3nva7vvIjmlK/mjIHmma7pgJrlrZfmrrXjgIHltYzlpZcgRm9ybUdyb3VwIOWSjCBGb3JtQXJyYXnvvIlcclxuZXhwb3J0IHR5cGUgRm9ybUNvbmZpZyA9IFJlY29yZDxzdHJpbmcsIEZpZWxkQ29uZmlnIHwgRm9ybUdyb3VwQ29uZmlnIHwgRm9ybUFycmF5Q29uZmlnPjtcclxuXHJcbi8vIOebkeWQrOmAiemhuVxyXG5leHBvcnQgdHlwZSBXYXRjaE9wdGlvbnMgPSB7XHJcbiAgZGVib3VuY2U/OiBudW1iZXI7XHJcbiAgZGlzdGluY3RVbnRpbENoYW5nZWQ/OiBib29sZWFuO1xyXG4gIGVtaXRJbml0aWFsPzogYm9vbGVhbjtcclxufTtcclxuXHJcbi8vIOaJuemHj+a3u+WKoOWtl+autemFjee9rumAiemhuVxyXG5leHBvcnQgdHlwZSBBZGRGaWVsZHNDb25maWdPcHRpb25zID0ge1xyXG4gIGVtaXRFdmVudD86IGJvb2xlYW47XHJcbiAgdXBkYXRlVmFsdWVBbmRWYWxpZGl0eT86IGJvb2xlYW47XHJcbiAgb25GaWVsZEFkZGVkPzogKGZpZWxkTmFtZTogc3RyaW5nLCBzdWNjZXNzOiBib29sZWFuLCBlcnJvcj86IHN0cmluZykgPT4gdm9pZDsgLy8g5q+P5Liq5a2X5q615re75Yqg55qE5Zue6LCDXHJcbiAgdGFyZ2V0UGF0aD86IHN0cmluZzsgLy8g55uu5qCH6Lev5b6E77yM55So5LqO5Zyo5bWM5aWXIEZvcm1Hcm91cCDlhoXpg6jmt7vliqDlrZfmrrXvvIzkvovlpoI6IFwiY2FyZEJhc2VJbmZvXCIg5oiWIFwidXNlckluZm8uYWRkcmVzc0luZm9cIlxyXG59O1xyXG5cclxuLy8g5om56YeP5re75Yqg5a2X5q616YWN572u57uT5p6cXHJcbmV4cG9ydCB0eXBlIEFkZEZpZWxkc0NvbmZpZ1Jlc3VsdCA9IHtcclxuICBzdWNjZXNzOiBib29sZWFuO1xyXG4gIGFkZGVkOiBzdHJpbmdbXTsgLy8g5oiQ5Yqf5re75Yqg55qE5a2X5q615ZCN5YiX6KGoXHJcbiAgZmFpbGVkOiBBcnJheTx7IGZpZWxkTmFtZTogc3RyaW5nOyBlcnJvcjogc3RyaW5nIH0+OyAvLyDlpLHotKXnmoTlrZfmrrXlj4rplJnor6/kv6Hmga9cclxufTtcclxuXHJcbi8vIOaJuemHj+WIoOmZpOWtl+autemFjee9rumAiemhuVxyXG5leHBvcnQgdHlwZSBSZW1vdmVGaWVsZHNDb25maWdPcHRpb25zID0ge1xyXG4gIGVtaXRFdmVudD86IGJvb2xlYW47XHJcbiAgb25GaWVsZFJlbW92ZWQ/OiAoXHJcbiAgICBmaWVsZE5hbWU6IHN0cmluZyxcclxuICAgIHN1Y2Nlc3M6IGJvb2xlYW4sXHJcbiAgICBlcnJvcj86IHN0cmluZ1xyXG4gICkgPT4gdm9pZDsgLy8g5q+P5Liq5a2X5q615Yig6Zmk55qE5Zue6LCDXHJcbn07XHJcblxyXG4vLyDmibnph4/liKDpmaTlrZfmrrXphY3nva7nu5PmnpxcclxuZXhwb3J0IHR5cGUgUmVtb3ZlRmllbGRzQ29uZmlnUmVzdWx0ID0ge1xyXG4gIHN1Y2Nlc3M6IGJvb2xlYW47XHJcbiAgcmVtb3ZlZDogc3RyaW5nW107IC8vIOaIkOWKn+WIoOmZpOeahOWtl+auteWQjeWIl+ihqFxyXG4gIGZhaWxlZDogQXJyYXk8eyBmaWVsZE5hbWU6IHN0cmluZzsgZXJyb3I6IHN0cmluZyB9PjsgLy8g5aSx6LSl55qE5a2X5q615Y+K6ZSZ6K+v5L+h5oGvXHJcbn07XHJcblxyXG4vLyA9PT09PT09PT09PT09PT09PT09PSDmnI3liqHnsbsgPT09PT09PT09PT09PT09PT09PT1cclxuXHJcbkBJbmplY3RhYmxlKHsgcHJvdmlkZWRJbjogXCJyb290XCIgfSlcclxuZXhwb3J0IGNsYXNzIEFudGRGb3JtU2VydmljZSB7XHJcbiAgLy8gPT09PT09PT09PT09PT09PT09PT0g5YWs5YWx5bGe5oCnID09PT09PT09PT09PT09PT09PT09XHJcbiAgZm9ybVN0b3JlOiBSZWNvcmQ8c3RyaW5nLCBVbnR5cGVkRm9ybUdyb3VwPiA9IHt9O1xyXG4gIGZvcm1Nb2RpZnlUeXBlOiBGb3JtTW9kaWZ5VHlwZSA9IFwiY3JlYXRlXCI7XHJcblxyXG4gIC8vID09PT09PT09PT09PT09PT09PT09IOengeacieWxnuaApyA9PT09PT09PT09PT09PT09PT09PVxyXG4gIHByaXZhdGUgZm9ybVJlZ2lzdGVyU3RvcmU6IFJlY29yZDxzdHJpbmcsIGJvb2xlYW4+ID0ge307XHJcbiAgcHJpdmF0ZSBsYWJlbFdpZHRoOiBzdHJpbmcgPSBcIjEyMHB4XCI7XHJcbiAgcHJpdmF0ZSBsYWJlbEFsaWduOiBzdHJpbmcgPSBcInJpZ2h0XCI7XHJcbiAgcHJpdmF0ZSBsYWJlbE9ic2VydmVyczogUmVjb3JkPHN0cmluZywgTXV0YXRpb25PYnNlcnZlcj4gPSB7fTtcclxuICBwcml2YXRlIGVycm9yTWVzc2FnZVN0b3JlOiBSZWNvcmQ8XHJcbiAgICBzdHJpbmcsXHJcbiAgICBSZWNvcmQ8c3RyaW5nLCBGaWVsZEVycm9yTWVzc2FnZXM+XHJcbiAgPiA9IHt9O1xyXG4gIHByaXZhdGUgYXJyYXlFZGl0aW5nUm93czogUmVjb3JkPHN0cmluZywgUmVjb3JkPHN0cmluZywgU2V0PG51bWJlcj4+PiA9IHt9O1xyXG4gIHByaXZhdGUgYXJyYXlSb3dTbmFwc2hvdHM6IFJlY29yZDxcclxuICAgIHN0cmluZyxcclxuICAgIFJlY29yZDxzdHJpbmcsIE1hcDxudW1iZXIsIGFueT4+XHJcbiAgPiA9IHt9O1xyXG4gIHByaXZhdGUgYXJyYXlJdGVtQ29uZmlnczogUmVjb3JkPHN0cmluZywgUmVjb3JkPHN0cmluZywgRm9ybUNvbmZpZz4+ID0ge307XHJcbiAgcHJpdmF0ZSBjbGFzc1ByZWZpeCA9IFwiYW50LWZvcm0tXCI7XHJcbiAgcHJpdmF0ZSByZWFkb25seSBkZWZhdWx0RXJyb3JNZXNzYWdlczogRmllbGRFcnJvck1lc3NhZ2VzID0ge1xyXG4gICAgcmVxdWlyZWQ6IFwi6K+l5a2X5q615Li65b+F5aGr6aG5XCIsXHJcbiAgICBtaW5sZW5ndGg6IFwi6L6T5YWl6ZW/5bqm5LiN6LazXCIsXHJcbiAgICBtYXhsZW5ndGg6IFwi6L6T5YWl6ZW/5bqm6LaF6ZmQXCIsXHJcbiAgICBlbWFpbDogXCLor7fovpPlhaXlkIjms5XnmoTpgq7nrrHlnLDlnYBcIixcclxuICAgIHBhdHRlcm46IFwi6L6T5YWl5qC85byP5LiN5q2j56GuXCIsXHJcbiAgfTtcclxuXHJcbiAgLy8gPT09PT09PT09PT09PT09PT09PT0g5p6E6YCg5Ye95pWwID09PT09PT09PT09PT09PT09PT09XHJcbiAgY29uc3RydWN0b3IocHJpdmF0ZSBmYjogVW50eXBlZEZvcm1CdWlsZGVyKSB7XHJcbiAgfVxyXG5cclxuICAvLyA9PT09PT09PT09PT09PT09PT09PSDooajljZXliJvlu7rlkozliJ3lp4vljJYgPT09PT09PT09PT09PT09PT09PT1cclxuXHJcbiAgLy8g5Yik5pat5piv5ZCm5Li65bWM5aWXIEZvcm1Hcm91cCDphY3nva5cclxuICBwcml2YXRlIGlzRm9ybUdyb3VwQ29uZmlnKFxyXG4gICAgY29uZmlnOiBGaWVsZENvbmZpZyB8IEZvcm1Hcm91cENvbmZpZyB8IEZvcm1BcnJheUNvbmZpZ1xyXG4gICk6IGNvbmZpZyBpcyBGb3JtR3JvdXBDb25maWcge1xyXG4gICAgcmV0dXJuIChcclxuICAgICAgdHlwZW9mIGNvbmZpZyA9PT0gXCJvYmplY3RcIiAmJlxyXG4gICAgICBjb25maWcgIT09IG51bGwgJiZcclxuICAgICAgXCJ0eXBlXCIgaW4gY29uZmlnICYmXHJcbiAgICAgIGNvbmZpZy50eXBlID09PSBcImdyb3VwXCJcclxuICAgICk7XHJcbiAgfVxyXG5cclxuICAvLyDliKTmlq3mmK/lkKbkuLogRm9ybUFycmF5IOmFjee9rlxyXG4gIHByaXZhdGUgaXNGb3JtQXJyYXlDb25maWcoXHJcbiAgICBjb25maWc6IEZpZWxkQ29uZmlnIHwgRm9ybUdyb3VwQ29uZmlnIHwgRm9ybUFycmF5Q29uZmlnXHJcbiAgKTogY29uZmlnIGlzIEZvcm1BcnJheUNvbmZpZyB7XHJcbiAgICByZXR1cm4gKFxyXG4gICAgICB0eXBlb2YgY29uZmlnID09PSBcIm9iamVjdFwiICYmXHJcbiAgICAgIGNvbmZpZyAhPT0gbnVsbCAmJlxyXG4gICAgICBcInR5cGVcIiBpbiBjb25maWcgJiZcclxuICAgICAgY29uZmlnLnR5cGUgPT09IFwiYXJyYXlcIlxyXG4gICAgKTtcclxuICB9XHJcblxyXG4gIC8vIOagueaNrui3r+W+hOiOt+WPluW1jOWll+eahCBGb3JtQXJyYXlcclxuICBwcml2YXRlIGdldE5lc3RlZEZvcm1BcnJheShcclxuICAgIGZvcm1Hcm91cDogVW50eXBlZEZvcm1Hcm91cCxcclxuICAgIHBhdGg6IHN0cmluZ1xyXG4gICk6IFVudHlwZWRGb3JtQXJyYXkgfCBudWxsIHtcclxuICAgIGlmICghcGF0aCB8fCBwYXRoLnRyaW0oKSA9PT0gXCJcIikge1xyXG4gICAgICByZXR1cm4gbnVsbDtcclxuICAgIH1cclxuXHJcbiAgICBjb25zdCBwYXRoUGFydHMgPSBwYXRoLnNwbGl0KFwiLlwiKS5maWx0ZXIoKHApID0+IHAudHJpbSgpICE9PSBcIlwiKTtcclxuICAgIGxldCBjdXJyZW50OiBBYnN0cmFjdENvbnRyb2wgfCBudWxsID0gZm9ybUdyb3VwO1xyXG5cclxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcGF0aFBhcnRzLmxlbmd0aDsgaSsrKSB7XHJcbiAgICAgIGlmICghY3VycmVudCkgcmV0dXJuIG51bGw7XHJcbiAgICAgIGNvbnN0IHBhcnQgPSBwYXRoUGFydHNbaV07XHJcbiAgICAgIGlmIChpID09PSBwYXRoUGFydHMubGVuZ3RoIC0gMSkge1xyXG4gICAgICAgIGNvbnN0IHRhcmdldCA9IChjdXJyZW50IGFzIFVudHlwZWRGb3JtR3JvdXApLmdldFxyXG4gICAgICAgICAgPyBjdXJyZW50LmdldChwYXJ0KVxyXG4gICAgICAgICAgOiBudWxsO1xyXG4gICAgICAgIHJldHVybiB0YXJnZXQgaW5zdGFuY2VvZiBVbnR5cGVkRm9ybUFycmF5ID8gdGFyZ2V0IDogbnVsbDtcclxuICAgICAgfSBlbHNlIHtcclxuICAgICAgICBjdXJyZW50ID0gY3VycmVudCBpbnN0YW5jZW9mIFVudHlwZWRGb3JtR3JvdXAgPyBjdXJyZW50LmdldChwYXJ0KSA6IG51bGw7XHJcbiAgICAgIH1cclxuICAgIH1cclxuXHJcbiAgICByZXR1cm4gbnVsbDtcclxuICB9XHJcblxyXG4gIC8vIOagueaNriBpdGVtQ29uZmlnIOWIm+W7uiBGb3JtQXJyYXkg55qE5Y2V6KGMIEZvcm1Hcm91cFxyXG4gIHByaXZhdGUgY3JlYXRlQXJyYXlSb3dHcm91cChcclxuICAgIGl0ZW1Db25maWc6IEZvcm1Db25maWcsXHJcbiAgICBkaXNhYmxlZD86IGJvb2xlYW5cclxuICApOiBVbnR5cGVkRm9ybUdyb3VwIHtcclxuICAgIHJldHVybiB0aGlzLmNyZWF0ZU5lc3RlZEZvcm1Hcm91cChpdGVtQ29uZmlnLCBkaXNhYmxlZCk7XHJcbiAgfVxyXG5cclxuICAvLyDpgJLlvZLliJvlu7rltYzlpZcgRm9ybUdyb3VwXHJcbiAgcHJpdmF0ZSBjcmVhdGVOZXN0ZWRGb3JtR3JvdXAoXHJcbiAgICBmaWVsZHM6IEZvcm1Db25maWcsXHJcbiAgICBkaXNhYmxlZD86IGJvb2xlYW5cclxuICApOiBVbnR5cGVkRm9ybUdyb3VwIHtcclxuICAgIGNvbnN0IGdyb3VwQ29uZmlnOiBSZWNvcmQ8c3RyaW5nLCBhbnk+ID0ge307XHJcblxyXG4gICAgT2JqZWN0LmVudHJpZXMoZmllbGRzKS5mb3JFYWNoKChba2V5LCBmaWVsZENvbmZpZ10pID0+IHtcclxuICAgICAgaWYgKHRoaXMuaXNGb3JtR3JvdXBDb25maWcoZmllbGRDb25maWcpKSB7XHJcbiAgICAgICAgLy8g6YCS5b2S5Yib5bu65bWM5aWX55qEIEZvcm1Hcm91cFxyXG4gICAgICAgIGdyb3VwQ29uZmlnW2tleV0gPSB0aGlzLmNyZWF0ZU5lc3RlZEZvcm1Hcm91cChcclxuICAgICAgICAgIGZpZWxkQ29uZmlnLmZpZWxkcyxcclxuICAgICAgICAgIGZpZWxkQ29uZmlnLmRpc2FibGVkID8/IGRpc2FibGVkXHJcbiAgICAgICAgKTtcclxuICAgICAgfSBlbHNlIGlmICh0aGlzLmlzRm9ybUFycmF5Q29uZmlnKGZpZWxkQ29uZmlnKSkge1xyXG4gICAgICAgIC8vIOWIm+W7uiBGb3JtQXJyYXlcclxuICAgICAgICBjb25zdCByb3dzOiBVbnR5cGVkRm9ybUdyb3VwW10gPSBbXTtcclxuICAgICAgICBjb25zdCByb3dDb3VudCA9IGZpZWxkQ29uZmlnLmluaXRpYWxSb3dzID8/IDA7XHJcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCByb3dDb3VudDsgaSsrKSB7XHJcbiAgICAgICAgICByb3dzLnB1c2goXHJcbiAgICAgICAgICAgIHRoaXMuY3JlYXRlQXJyYXlSb3dHcm91cChcclxuICAgICAgICAgICAgICBmaWVsZENvbmZpZy5pdGVtQ29uZmlnLFxyXG4gICAgICAgICAgICAgIGZpZWxkQ29uZmlnLmRpc2FibGVkID8/IGRpc2FibGVkXHJcbiAgICAgICAgICAgIClcclxuICAgICAgICAgICk7XHJcbiAgICAgICAgfVxyXG4gICAgICAgIGdyb3VwQ29uZmlnW2tleV0gPSB0aGlzLmZiLmFycmF5KHJvd3MsIGZpZWxkQ29uZmlnLnZhbGlkYXRvcnM/LigpID8/IFtdKTtcclxuICAgICAgfSBlbHNlIHtcclxuICAgICAgICAvLyDliJvlu7rmma7pgJogRm9ybUNvbnRyb2xcclxuICAgICAgICBncm91cENvbmZpZ1trZXldID0gW1xyXG4gICAgICAgICAge1xyXG4gICAgICAgICAgICB2YWx1ZTogZmllbGRDb25maWcudmFsdWUsXHJcbiAgICAgICAgICAgIGRpc2FibGVkOiBmaWVsZENvbmZpZy5kaXNhYmxlZCA/PyBkaXNhYmxlZCA/PyBmYWxzZSxcclxuICAgICAgICAgIH0sXHJcbiAgICAgICAgICBmaWVsZENvbmZpZy52YWxpZGF0b3JzPy4oKSA/PyBbXSxcclxuICAgICAgICBdO1xyXG4gICAgICB9XHJcbiAgICB9KTtcclxuXHJcbiAgICByZXR1cm4gdGhpcy5mYi5ncm91cChncm91cENvbmZpZyk7XHJcbiAgfVxyXG5cclxuICAvLyDliJ3lp4vljJbooajljZVcclxuICBjcmVhdGVGb3JtR3JvdXAoXHJcbiAgICBuYW1lOiBzdHJpbmcsXHJcbiAgICBjb25maWc6IEZvcm1Db25maWcsXHJcbiAgICBvcHRpb25zPzogeyBsYWJlbFdpZHRoPzogc3RyaW5nOyBsYWJlbEFsaWduPzogc3RyaW5nIH1cclxuICApOiBVbnR5cGVkRm9ybUdyb3VwIHtcclxuICAgIGNvbnN0IGdyb3VwQ29uZmlnOiBSZWNvcmQ8c3RyaW5nLCBhbnk+ID0ge307XHJcbiAgICB0aGlzLmVycm9yTWVzc2FnZVN0b3JlW25hbWVdID0ge307XHJcblxyXG4gICAgT2JqZWN0LmVudHJpZXMoY29uZmlnKS5mb3JFYWNoKChba2V5LCBmaWVsZENvbmZpZ10pID0+IHtcclxuICAgICAgaWYgKHRoaXMuaXNGb3JtR3JvdXBDb25maWcoZmllbGRDb25maWcpKSB7XHJcbiAgICAgICAgLy8g5aSE55CG5bWM5aWXIEZvcm1Hcm91cFxyXG4gICAgICAgIGNvbnN0IG5lc3RlZEdyb3VwID0gdGhpcy5jcmVhdGVOZXN0ZWRGb3JtR3JvdXAoXHJcbiAgICAgICAgICBmaWVsZENvbmZpZy5maWVsZHMsXHJcbiAgICAgICAgICBmaWVsZENvbmZpZy5kaXNhYmxlZFxyXG4gICAgICAgICk7XHJcbiAgICAgICAgZ3JvdXBDb25maWdba2V5XSA9IG5lc3RlZEdyb3VwO1xyXG5cclxuICAgICAgICAvLyDlrZjlgqjltYzlpZcgRm9ybUdyb3VwIOeahOmUmeivr+a2iOaBr++8iOWmguaenOmcgOimge+8iVxyXG4gICAgICAgIGlmIChmaWVsZENvbmZpZy5lcnJvck1lc3NhZ2VzKSB7XHJcbiAgICAgICAgICB0aGlzLmVycm9yTWVzc2FnZVN0b3JlW25hbWVdW2tleV0gPSBmaWVsZENvbmZpZy5lcnJvck1lc3NhZ2VzO1xyXG4gICAgICAgIH1cclxuICAgICAgfSBlbHNlIGlmICh0aGlzLmlzRm9ybUFycmF5Q29uZmlnKGZpZWxkQ29uZmlnKSkge1xyXG4gICAgICAgIC8vIOWkhOeQhiBGb3JtQXJyYXlcclxuICAgICAgICBjb25zdCByb3dzOiBVbnR5cGVkRm9ybUdyb3VwW10gPSBbXTtcclxuICAgICAgICBjb25zdCByb3dDb3VudCA9IGZpZWxkQ29uZmlnLmluaXRpYWxSb3dzID8/IDA7XHJcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCByb3dDb3VudDsgaSsrKSB7XHJcbiAgICAgICAgICByb3dzLnB1c2goXHJcbiAgICAgICAgICAgIHRoaXMuY3JlYXRlQXJyYXlSb3dHcm91cChmaWVsZENvbmZpZy5pdGVtQ29uZmlnLCBmaWVsZENvbmZpZy5kaXNhYmxlZClcclxuICAgICAgICAgICk7XHJcbiAgICAgICAgfVxyXG4gICAgICAgIGdyb3VwQ29uZmlnW2tleV0gPSB0aGlzLmZiLmFycmF5KHJvd3MsIGZpZWxkQ29uZmlnLnZhbGlkYXRvcnM/LigpID8/IFtdKTtcclxuICAgICAgICB0aGlzLl9lbnN1cmVBcnJheUl0ZW1Db25maWcobmFtZSwga2V5LCBmaWVsZENvbmZpZy5pdGVtQ29uZmlnKTtcclxuICAgICAgfSBlbHNlIHtcclxuICAgICAgICAvLyDlpITnkIbmma7pgJrlrZfmrrVcclxuICAgICAgICBncm91cENvbmZpZ1trZXldID0gW1xyXG4gICAgICAgICAge1xyXG4gICAgICAgICAgICB2YWx1ZTogZmllbGRDb25maWcudmFsdWUsXHJcbiAgICAgICAgICAgIGRpc2FibGVkOiBmaWVsZENvbmZpZy5kaXNhYmxlZCA/PyBmYWxzZSxcclxuICAgICAgICAgIH0sXHJcbiAgICAgICAgICBmaWVsZENvbmZpZy52YWxpZGF0b3JzPy4oKSA/PyBbXSxcclxuICAgICAgICBdO1xyXG4gICAgICAgIGlmIChmaWVsZENvbmZpZy5lcnJvck1lc3NhZ2VzKSB7XHJcbiAgICAgICAgICB0aGlzLmVycm9yTWVzc2FnZVN0b3JlW25hbWVdW2tleV0gPSBmaWVsZENvbmZpZy5lcnJvck1lc3NhZ2VzO1xyXG4gICAgICAgIH1cclxuICAgICAgfVxyXG4gICAgfSk7XHJcblxyXG4gICAgaWYgKG9wdGlvbnM/LmxhYmVsV2lkdGgpIHtcclxuICAgICAgdGhpcy5sYWJlbFdpZHRoID0gb3B0aW9ucy5sYWJlbFdpZHRoO1xyXG4gICAgfVxyXG4gICAgaWYgKG9wdGlvbnM/LmxhYmVsQWxpZ24pIHtcclxuICAgICAgdGhpcy5sYWJlbEFsaWduID0gb3B0aW9ucy5sYWJlbEFsaWduO1xyXG4gICAgfVxyXG4gICAgdGhpcy5mb3JtU3RvcmVbbmFtZV0gPSB0aGlzLmZiLmdyb3VwKGdyb3VwQ29uZmlnKTtcclxuICAgIHRoaXMuZm9ybVJlZ2lzdGVyU3RvcmVbbmFtZV0gPSB0cnVlO1xyXG4gICAgdGhpcy5zZXRDU1NWYXJpYWJsZXNUb1RhcmdldChuYW1lKTtcclxuICAgIHJldHVybiB0aGlzLmZvcm1TdG9yZVtuYW1lXTtcclxuICB9XHJcblxyXG4gIC8vID09PT09PT09PT09PT09PT09PT09IOihqOWNleaTjeS9nCA9PT09PT09PT09PT09PT09PT09PVxyXG5cclxuICAvLyDph43nva7ooajljZVcclxuICByZXNldEZvcm1Hcm91cChuYW1lOiBzdHJpbmcsIHZhbHVlPzogYW55KTogdm9pZCB7XHJcbiAgICB0aGlzLmZvcm1TdG9yZVtuYW1lXT8ucmVzZXQodmFsdWUpO1xyXG4gIH1cclxuXHJcbiAgLy8g5qOA5rWL6KGo5Y2V5piv5ZCm5a6M5oiQ5rOo5YaMXHJcbiAgaXNGb3JtUmVnaXN0ZXJlZChuYW1lOiBzdHJpbmcpOiBib29sZWFuIHtcclxuICAgIHJldHVybiB0aGlzLmZvcm1SZWdpc3RlclN0b3JlW25hbWVdID8/IGZhbHNlO1xyXG4gIH1cclxuXHJcbiAgLy8g6ZSA5q+B5a+55bqU55qE6KGo5Y2VXHJcbiAgZGVzdG9yeShuYW1lczogc3RyaW5nW10pOiB2b2lkIHtcclxuICAgIG5hbWVzLmZvckVhY2goKG5hbWUpID0+IHtcclxuICAgICAgLy8g5riF55CG6ZSZ6K+v5raI5oGv5a2Y5YKoXHJcbiAgICAgIGlmICh0aGlzLmVycm9yTWVzc2FnZVN0b3JlW25hbWVdKSB7XHJcbiAgICAgICAgZGVsZXRlIHRoaXMuZXJyb3JNZXNzYWdlU3RvcmVbbmFtZV07XHJcbiAgICAgIH1cclxuXHJcbiAgICAgIC8vIOa4heeQhuihqOWNleazqOWGjOagh+iusFxyXG4gICAgICBpZiAodGhpcy5mb3JtUmVnaXN0ZXJTdG9yZVtuYW1lXSkge1xyXG4gICAgICAgIGRlbGV0ZSB0aGlzLmZvcm1SZWdpc3RlclN0b3JlW25hbWVdO1xyXG4gICAgICB9XHJcblxyXG4gICAgICAvLyDmuIXnkIbooajljZXnu4TvvIhBbmd1bGFyIOS8muiHquWKqOWkhOeQhiBGb3JtR3JvdXAg55qE5riF55CG77yJXHJcbiAgICAgIGlmICh0aGlzLmZvcm1TdG9yZVtuYW1lXSkge1xyXG4gICAgICAgIGRlbGV0ZSB0aGlzLmZvcm1TdG9yZVtuYW1lXTtcclxuICAgICAgfVxyXG5cclxuICAgICAgLy8g5riF55CGIEZvcm1BcnJheSDnvJbovpHnirbmgIFcclxuICAgICAgaWYgKHRoaXMuYXJyYXlFZGl0aW5nUm93c1tuYW1lXSkge1xyXG4gICAgICAgIGRlbGV0ZSB0aGlzLmFycmF5RWRpdGluZ1Jvd3NbbmFtZV07XHJcbiAgICAgIH1cclxuXHJcbiAgICAgIC8vIOa4heeQhiBGb3JtQXJyYXkg6KGM5b+r54WnXHJcbiAgICAgIGlmICh0aGlzLmFycmF5Um93U25hcHNob3RzW25hbWVdKSB7XHJcbiAgICAgICAgZGVsZXRlIHRoaXMuYXJyYXlSb3dTbmFwc2hvdHNbbmFtZV07XHJcbiAgICAgIH1cclxuXHJcbiAgICAgIC8vIOa4heeQhiBGb3JtQXJyYXkgaXRlbUNvbmZpZyDnvJPlrZhcclxuICAgICAgaWYgKHRoaXMuYXJyYXlJdGVtQ29uZmlnc1tuYW1lXSkge1xyXG4gICAgICAgIGRlbGV0ZSB0aGlzLmFycmF5SXRlbUNvbmZpZ3NbbmFtZV07XHJcbiAgICAgIH1cclxuICAgIH0pO1xyXG4gIH1cclxuXHJcbiAgLy8g5qC55o2u6Lev5b6E6I635Y+W5bWM5aWX55qEIEZvcm1Hcm91cFxyXG4gIHByaXZhdGUgZ2V0TmVzdGVkRm9ybUdyb3VwKFxyXG4gICAgZm9ybUdyb3VwOiBVbnR5cGVkRm9ybUdyb3VwLFxyXG4gICAgcGF0aDogc3RyaW5nXHJcbiAgKTogVW50eXBlZEZvcm1Hcm91cCB8IG51bGwge1xyXG4gICAgaWYgKCFwYXRoIHx8IHBhdGgudHJpbSgpID09PSBcIlwiKSB7XHJcbiAgICAgIHJldHVybiBmb3JtR3JvdXA7XHJcbiAgICB9XHJcblxyXG4gICAgY29uc3QgcGF0aFBhcnRzID0gcGF0aC5zcGxpdChcIi5cIikuZmlsdGVyKChwKSA9PiBwLnRyaW0oKSAhPT0gXCJcIik7XHJcbiAgICBsZXQgY3VycmVudEdyb3VwOiBBYnN0cmFjdENvbnRyb2wgfCBudWxsID0gZm9ybUdyb3VwO1xyXG5cclxuICAgIGZvciAoY29uc3QgcGFydCBvZiBwYXRoUGFydHMpIHtcclxuICAgICAgaWYgKCFjdXJyZW50R3JvdXAgfHwgIShjdXJyZW50R3JvdXAgaW5zdGFuY2VvZiBVbnR5cGVkRm9ybUdyb3VwKSkge1xyXG4gICAgICAgIHJldHVybiBudWxsO1xyXG4gICAgICB9XHJcbiAgICAgIGN1cnJlbnRHcm91cCA9IGN1cnJlbnRHcm91cC5nZXQocGFydCk7XHJcbiAgICAgIGlmICghY3VycmVudEdyb3VwIHx8ICEoY3VycmVudEdyb3VwIGluc3RhbmNlb2YgVW50eXBlZEZvcm1Hcm91cCkpIHtcclxuICAgICAgICByZXR1cm4gbnVsbDtcclxuICAgICAgfVxyXG4gICAgfVxyXG5cclxuICAgIHJldHVybiBjdXJyZW50R3JvdXAgaW5zdGFuY2VvZiBVbnR5cGVkRm9ybUdyb3VwID8gY3VycmVudEdyb3VwIDogbnVsbDtcclxuICB9XHJcblxyXG4gIC8vIOaJuemHj+a3u+WKoOWtl+autemFjee9rlxyXG4gIGFkZEZpZWxkc0NvbmZpZyhcclxuICAgIGZvcm1OYW1lOiBzdHJpbmcsXHJcbiAgICBmaWVsZHNDb25maWc6IEZvcm1Db25maWcsXHJcbiAgICBvcHRpb25zPzogQWRkRmllbGRzQ29uZmlnT3B0aW9uc1xyXG4gICk6IEFkZEZpZWxkc0NvbmZpZ1Jlc3VsdCB7XHJcbiAgICBjb25zdCByZXN1bHQ6IEFkZEZpZWxkc0NvbmZpZ1Jlc3VsdCA9IHtcclxuICAgICAgc3VjY2VzczogdHJ1ZSxcclxuICAgICAgYWRkZWQ6IFtdLFxyXG4gICAgICBmYWlsZWQ6IFtdLFxyXG4gICAgfTtcclxuXHJcbiAgICAvLyAxLiDpqozor4HooajljZXmmK/lkKblrZjlnKhcclxuICAgIGNvbnN0IHJvb3RGb3JtR3JvdXAgPSB0aGlzLmZvcm1TdG9yZVtmb3JtTmFtZV07XHJcbiAgICBpZiAoIXJvb3RGb3JtR3JvdXApIHtcclxuICAgICAgLy8g5aaC5p6c6KGo5Y2V5LiN5a2Y5Zyo77yM5omA5pyJ5a2X5q616YO95aSx6LSlXHJcbiAgICAgIE9iamVjdC5rZXlzKGZpZWxkc0NvbmZpZykuZm9yRWFjaCgoZmllbGROYW1lKSA9PiB7XHJcbiAgICAgICAgY29uc3QgZXJyb3IgPSBgRm9ybSBcIiR7Zm9ybU5hbWV9XCIgbm90IGZvdW5kYDtcclxuICAgICAgICByZXN1bHQuZmFpbGVkLnB1c2goe1xyXG4gICAgICAgICAgZmllbGROYW1lLFxyXG4gICAgICAgICAgZXJyb3IsXHJcbiAgICAgICAgfSk7XHJcbiAgICAgICAgb3B0aW9ucz8ub25GaWVsZEFkZGVkPy4oZmllbGROYW1lLCBmYWxzZSwgZXJyb3IpO1xyXG4gICAgICB9KTtcclxuICAgICAgcmVzdWx0LnN1Y2Nlc3MgPSBmYWxzZTtcclxuICAgICAgcmV0dXJuIHJlc3VsdDtcclxuICAgIH1cclxuXHJcbiAgICAvLyAyLiDojrflj5bnm67moIcgRm9ybUdyb3Vw77yI5pSv5oyB5bWM5aWX6Lev5b6E77yJXHJcbiAgICBjb25zdCB0YXJnZXRQYXRoID0gb3B0aW9ucz8udGFyZ2V0UGF0aDtcclxuICAgIGNvbnN0IHRhcmdldEZvcm1Hcm91cCA9IHRhcmdldFBhdGhcclxuICAgICAgPyB0aGlzLmdldE5lc3RlZEZvcm1Hcm91cChyb290Rm9ybUdyb3VwLCB0YXJnZXRQYXRoKVxyXG4gICAgICA6IHJvb3RGb3JtR3JvdXA7XHJcblxyXG4gICAgaWYgKCF0YXJnZXRGb3JtR3JvdXApIHtcclxuICAgICAgLy8g5aaC5p6c55uu5qCHIEZvcm1Hcm91cCDkuI3lrZjlnKjvvIzmiYDmnInlrZfmrrXpg73lpLHotKVcclxuICAgICAgT2JqZWN0LmtleXMoZmllbGRzQ29uZmlnKS5mb3JFYWNoKChmaWVsZE5hbWUpID0+IHtcclxuICAgICAgICBjb25zdCBlcnJvciA9IHRhcmdldFBhdGhcclxuICAgICAgICAgID8gYFRhcmdldCBGb3JtR3JvdXAgYXQgcGF0aCBcIiR7dGFyZ2V0UGF0aH1cIiBub3QgZm91bmRgXHJcbiAgICAgICAgICA6IGBGb3JtR3JvdXAgbm90IGZvdW5kYDtcclxuICAgICAgICByZXN1bHQuZmFpbGVkLnB1c2goe1xyXG4gICAgICAgICAgZmllbGROYW1lLFxyXG4gICAgICAgICAgZXJyb3IsXHJcbiAgICAgICAgfSk7XHJcbiAgICAgICAgb3B0aW9ucz8ub25GaWVsZEFkZGVkPy4oZmllbGROYW1lLCBmYWxzZSwgZXJyb3IpO1xyXG4gICAgICB9KTtcclxuICAgICAgcmVzdWx0LnN1Y2Nlc3MgPSBmYWxzZTtcclxuICAgICAgcmV0dXJuIHJlc3VsdDtcclxuICAgIH1cclxuXHJcbiAgICAvLyAzLiDliJ3lp4vljJYgZXJyb3JNZXNzYWdlU3RvcmXvvIjlpoLmnpzkuI3lrZjlnKjvvIlcclxuICAgIGlmICghdGhpcy5lcnJvck1lc3NhZ2VTdG9yZVtmb3JtTmFtZV0pIHtcclxuICAgICAgdGhpcy5lcnJvck1lc3NhZ2VTdG9yZVtmb3JtTmFtZV0gPSB7fTtcclxuICAgIH1cclxuXHJcbiAgICAvLyA0LiDmibnph4/mnoTlu7rmjqfku7bphY3nva5cclxuICAgIGNvbnN0IGNvbnRyb2xzVG9BZGQ6IFJlY29yZDxzdHJpbmcsIEFic3RyYWN0Q29udHJvbD4gPSB7fTtcclxuICAgIGNvbnN0IGVycm9yTWVzc2FnZXNUb0FkZDogUmVjb3JkPHN0cmluZywgRmllbGRFcnJvck1lc3NhZ2VzPiA9IHt9O1xyXG5cclxuICAgIC8vIDUuIOmBjeWOhuaJgOacieWtl+autemFjee9ru+8jOi/m+ihjOmqjOivgeWSjOaehOW7ulxyXG4gICAgT2JqZWN0LmVudHJpZXMoZmllbGRzQ29uZmlnKS5mb3JFYWNoKChbZmllbGROYW1lLCBmaWVsZENvbmZpZ10pID0+IHtcclxuICAgICAgdHJ5IHtcclxuICAgICAgICAvLyA1LjEg5qOA5p+l5a2X5q615piv5ZCm5bey5a2Y5ZyoXHJcbiAgICAgICAgaWYgKHRhcmdldEZvcm1Hcm91cC5nZXQoZmllbGROYW1lKSkge1xyXG4gICAgICAgICAgY29uc3QgZXJyb3IgPSBgRmllbGQgXCIke2ZpZWxkTmFtZX1cIiBhbHJlYWR5IGV4aXN0cyR7XHJcbiAgICAgICAgICAgIHRhcmdldFBhdGggPyBgIGluIFwiJHt0YXJnZXRQYXRofVwiYCA6IFwiXCJcclxuICAgICAgICAgIH1gO1xyXG4gICAgICAgICAgcmVzdWx0LmZhaWxlZC5wdXNoKHtcclxuICAgICAgICAgICAgZmllbGROYW1lLFxyXG4gICAgICAgICAgICBlcnJvcixcclxuICAgICAgICAgIH0pO1xyXG4gICAgICAgICAgb3B0aW9ucz8ub25GaWVsZEFkZGVkPy4oZmllbGROYW1lLCBmYWxzZSwgZXJyb3IpO1xyXG4gICAgICAgICAgcmV0dXJuO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgLy8gNS4yIOWIm+W7uuaOp+S7tlxyXG4gICAgICAgIGxldCBjb250cm9sOiBBYnN0cmFjdENvbnRyb2w7XHJcblxyXG4gICAgICAgIGlmICh0aGlzLmlzRm9ybUdyb3VwQ29uZmlnKGZpZWxkQ29uZmlnKSkge1xyXG4gICAgICAgICAgLy8g5Yib5bu65bWM5aWXIEZvcm1Hcm91cFxyXG4gICAgICAgICAgY29udHJvbCA9IHRoaXMuY3JlYXRlTmVzdGVkRm9ybUdyb3VwKFxyXG4gICAgICAgICAgICBmaWVsZENvbmZpZy5maWVsZHMsXHJcbiAgICAgICAgICAgIGZpZWxkQ29uZmlnLmRpc2FibGVkXHJcbiAgICAgICAgICApO1xyXG4gICAgICAgICAgLy8g5a2Y5YKo5bWM5aWXIEZvcm1Hcm91cCDnmoTplJnor6/mtojmga/vvIjlpoLmnpzpnIDopoHvvIlcclxuICAgICAgICAgIGlmIChmaWVsZENvbmZpZy5lcnJvck1lc3NhZ2VzKSB7XHJcbiAgICAgICAgICAgIGNvbnN0IGVycm9yTWVzc2FnZUtleSA9IHRhcmdldFBhdGhcclxuICAgICAgICAgICAgICA/IGAke3RhcmdldFBhdGh9LiR7ZmllbGROYW1lfWBcclxuICAgICAgICAgICAgICA6IGZpZWxkTmFtZTtcclxuICAgICAgICAgICAgZXJyb3JNZXNzYWdlc1RvQWRkW2Vycm9yTWVzc2FnZUtleV0gPSBmaWVsZENvbmZpZy5lcnJvck1lc3NhZ2VzO1xyXG4gICAgICAgICAgfVxyXG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5pc0Zvcm1BcnJheUNvbmZpZyhmaWVsZENvbmZpZykpIHtcclxuICAgICAgICAgIC8vIOWIm+W7uiBGb3JtQXJyYXlcclxuICAgICAgICAgIGNvbnN0IHJvd3M6IFVudHlwZWRGb3JtR3JvdXBbXSA9IFtdO1xyXG4gICAgICAgICAgY29uc3Qgcm93Q291bnQgPSBmaWVsZENvbmZpZy5pbml0aWFsUm93cyA/PyAwO1xyXG4gICAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCByb3dDb3VudDsgaSsrKSB7XHJcbiAgICAgICAgICAgIHJvd3MucHVzaChcclxuICAgICAgICAgICAgICB0aGlzLmNyZWF0ZUFycmF5Um93R3JvdXAoXHJcbiAgICAgICAgICAgICAgICBmaWVsZENvbmZpZy5pdGVtQ29uZmlnLFxyXG4gICAgICAgICAgICAgICAgZmllbGRDb25maWcuZGlzYWJsZWRcclxuICAgICAgICAgICAgICApXHJcbiAgICAgICAgICAgICk7XHJcbiAgICAgICAgICB9XHJcbiAgICAgICAgICBjb250cm9sID0gdGhpcy5mYi5hcnJheShyb3dzLCBmaWVsZENvbmZpZy52YWxpZGF0b3JzPy4oKSA/PyBbXSk7XHJcbiAgICAgICAgICB0aGlzLl9lbnN1cmVBcnJheUl0ZW1Db25maWcoZm9ybU5hbWUsIGZpZWxkTmFtZSwgZmllbGRDb25maWcuaXRlbUNvbmZpZyk7XHJcbiAgICAgICAgfSBlbHNlIHtcclxuICAgICAgICAgIC8vIOWIm+W7uuaZrumAmiBGb3JtQ29udHJvbFxyXG4gICAgICAgICAgY29uc3QgY29udHJvbE9wdGlvbnM6IEFic3RyYWN0Q29udHJvbE9wdGlvbnMgPSB7XHJcbiAgICAgICAgICAgIHZhbGlkYXRvcnM6IGZpZWxkQ29uZmlnLnZhbGlkYXRvcnM/LigpID8/IFtdLFxyXG4gICAgICAgICAgfTtcclxuICAgICAgICAgIGNvbnRyb2wgPSB0aGlzLmZiLmNvbnRyb2woZmllbGRDb25maWcudmFsdWUsIGNvbnRyb2xPcHRpb25zKTtcclxuICAgICAgICAgIC8vIOiuvue9riBkaXNhYmxlZCDnirbmgIFcclxuICAgICAgICAgIGlmIChmaWVsZENvbmZpZy5kaXNhYmxlZCkge1xyXG4gICAgICAgICAgICBjb250cm9sLmRpc2FibGUoKTtcclxuICAgICAgICAgIH1cclxuICAgICAgICAgIC8vIOWtmOWCqOmUmeivr+a2iOaBr1xyXG4gICAgICAgICAgaWYgKGZpZWxkQ29uZmlnLmVycm9yTWVzc2FnZXMpIHtcclxuICAgICAgICAgICAgY29uc3QgZXJyb3JNZXNzYWdlS2V5ID0gdGFyZ2V0UGF0aFxyXG4gICAgICAgICAgICAgID8gYCR7dGFyZ2V0UGF0aH0uJHtmaWVsZE5hbWV9YFxyXG4gICAgICAgICAgICAgIDogZmllbGROYW1lO1xyXG4gICAgICAgICAgICBlcnJvck1lc3NhZ2VzVG9BZGRbZXJyb3JNZXNzYWdlS2V5XSA9IGZpZWxkQ29uZmlnLmVycm9yTWVzc2FnZXM7XHJcbiAgICAgICAgICB9XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICBjb250cm9sc1RvQWRkW2ZpZWxkTmFtZV0gPSBjb250cm9sO1xyXG5cclxuICAgICAgICByZXN1bHQuYWRkZWQucHVzaChmaWVsZE5hbWUpO1xyXG4gICAgICAgIG9wdGlvbnM/Lm9uRmllbGRBZGRlZD8uKGZpZWxkTmFtZSwgdHJ1ZSk7XHJcbiAgICAgIH0gY2F0Y2ggKGVycm9yOiBhbnkpIHtcclxuICAgICAgICBjb25zdCBlcnJvck1lc3NhZ2UgPVxyXG4gICAgICAgICAgZXJyb3I/Lm1lc3NhZ2UgfHwgZXJyb3I/LnRvU3RyaW5nKCkgfHwgXCJVbmtub3duIGVycm9yXCI7XHJcbiAgICAgICAgcmVzdWx0LmZhaWxlZC5wdXNoKHtcclxuICAgICAgICAgIGZpZWxkTmFtZSxcclxuICAgICAgICAgIGVycm9yOiBlcnJvck1lc3NhZ2UsXHJcbiAgICAgICAgfSk7XHJcbiAgICAgICAgb3B0aW9ucz8ub25GaWVsZEFkZGVkPy4oZmllbGROYW1lLCBmYWxzZSwgZXJyb3JNZXNzYWdlKTtcclxuICAgICAgfVxyXG4gICAgfSk7XHJcblxyXG4gICAgLy8gNi4g5om56YeP5re75Yqg5Yiw55uu5qCHIEZvcm1Hcm91cFxyXG4gICAgaWYgKE9iamVjdC5rZXlzKGNvbnRyb2xzVG9BZGQpLmxlbmd0aCA+IDApIHtcclxuICAgICAgT2JqZWN0LmVudHJpZXMoY29udHJvbHNUb0FkZCkuZm9yRWFjaCgoW2ZpZWxkTmFtZSwgY29udHJvbF0pID0+IHtcclxuICAgICAgICB0YXJnZXRGb3JtR3JvdXAuYWRkQ29udHJvbChmaWVsZE5hbWUsIGNvbnRyb2wpO1xyXG4gICAgICB9KTtcclxuXHJcbiAgICAgIC8vIDcuIOaJuemHj+WtmOWCqOmUmeivr+a2iOaBr1xyXG4gICAgICBPYmplY3QuZW50cmllcyhlcnJvck1lc3NhZ2VzVG9BZGQpLmZvckVhY2goKFtrZXksIG1lc3NhZ2VzXSkgPT4ge1xyXG4gICAgICAgIHRoaXMuZXJyb3JNZXNzYWdlU3RvcmVbZm9ybU5hbWVdW2tleV0gPSBtZXNzYWdlcztcclxuICAgICAgfSk7XHJcblxyXG4gICAgICAvLyA4LiDmm7TmlrDooajljZXpqozor4HnirbmgIFcclxuICAgICAgaWYgKG9wdGlvbnM/LnVwZGF0ZVZhbHVlQW5kVmFsaWRpdHkpIHtcclxuICAgICAgICB0YXJnZXRGb3JtR3JvdXAudXBkYXRlVmFsdWVBbmRWYWxpZGl0eSh7XHJcbiAgICAgICAgICBlbWl0RXZlbnQ6IG9wdGlvbnM/LmVtaXRFdmVudCA/PyB0cnVlLFxyXG4gICAgICAgIH0pO1xyXG4gICAgICB9XHJcbiAgICB9XHJcblxyXG4gICAgLy8gOS4g5Yik5pat5pW05L2T5piv5ZCm5oiQ5YqfXHJcbiAgICByZXN1bHQuc3VjY2VzcyA9IHJlc3VsdC5mYWlsZWQubGVuZ3RoID09PSAwO1xyXG5cclxuICAgIHJldHVybiByZXN1bHQ7XHJcbiAgfVxyXG5cclxuICAvLyDmibnph4/liKDpmaTlrZfmrrXphY3nva5cclxuICByZW1vdmVGaWVsZHNDb25maWcoXHJcbiAgICBmb3JtTmFtZTogc3RyaW5nLFxyXG4gICAgZmllbGROYW1lczogc3RyaW5nW10sXHJcbiAgICBvcHRpb25zPzogUmVtb3ZlRmllbGRzQ29uZmlnT3B0aW9uc1xyXG4gICk6IFJlbW92ZUZpZWxkc0NvbmZpZ1Jlc3VsdCB7XHJcbiAgICBjb25zdCByZXN1bHQ6IFJlbW92ZUZpZWxkc0NvbmZpZ1Jlc3VsdCA9IHtcclxuICAgICAgc3VjY2VzczogdHJ1ZSxcclxuICAgICAgcmVtb3ZlZDogW10sXHJcbiAgICAgIGZhaWxlZDogW10sXHJcbiAgICB9O1xyXG5cclxuICAgIC8vIDEuIOmqjOivgeihqOWNleaYr+WQpuWtmOWcqFxyXG4gICAgY29uc3QgZm9ybUdyb3VwID0gdGhpcy5mb3JtU3RvcmVbZm9ybU5hbWVdO1xyXG4gICAgaWYgKCFmb3JtR3JvdXApIHtcclxuICAgICAgZmllbGROYW1lcy5mb3JFYWNoKChmaWVsZE5hbWUpID0+IHtcclxuICAgICAgICBjb25zdCBlcnJvciA9IGBGb3JtIFwiJHtmb3JtTmFtZX1cIiBub3QgZm91bmRgO1xyXG4gICAgICAgIHJlc3VsdC5mYWlsZWQucHVzaCh7XHJcbiAgICAgICAgICBmaWVsZE5hbWUsXHJcbiAgICAgICAgICBlcnJvcixcclxuICAgICAgICB9KTtcclxuICAgICAgICBvcHRpb25zPy5vbkZpZWxkUmVtb3ZlZD8uKGZpZWxkTmFtZSwgZmFsc2UsIGVycm9yKTtcclxuICAgICAgfSk7XHJcbiAgICAgIHJlc3VsdC5zdWNjZXNzID0gZmFsc2U7XHJcbiAgICAgIHJldHVybiByZXN1bHQ7XHJcbiAgICB9XHJcblxyXG4gICAgLy8gMi4g5om56YeP5pS26ZuG6ZyA6KaB5riF55CG55qE5L+h5oGvXHJcbiAgICBjb25zdCBmaWVsZHNUb1JlbW92ZTogc3RyaW5nW10gPSBbXTtcclxuICAgIGNvbnN0IGVycm9yTWVzc2FnZUtleXNUb1JlbW92ZTogc3RyaW5nW10gPSBbXTtcclxuXHJcbiAgICAvLyAzLiDpqozor4Hmr4/kuKrlrZfmrrXlubbmlLbpm4bkv6Hmga9cclxuICAgIGZpZWxkTmFtZXMuZm9yRWFjaCgoZmllbGROYW1lKSA9PiB7XHJcbiAgICAgIGNvbnN0IGNvbnRyb2wgPSBmb3JtR3JvdXAuZ2V0KGZpZWxkTmFtZSk7XHJcblxyXG4gICAgICBpZiAoIWNvbnRyb2wpIHtcclxuICAgICAgICBjb25zdCBlcnJvciA9IGBGaWVsZCBcIiR7ZmllbGROYW1lfVwiIG5vdCBmb3VuZGA7XHJcbiAgICAgICAgcmVzdWx0LmZhaWxlZC5wdXNoKHtcclxuICAgICAgICAgIGZpZWxkTmFtZSxcclxuICAgICAgICAgIGVycm9yLFxyXG4gICAgICAgIH0pO1xyXG4gICAgICAgIG9wdGlvbnM/Lm9uRmllbGRSZW1vdmVkPy4oZmllbGROYW1lLCBmYWxzZSwgZXJyb3IpO1xyXG4gICAgICAgIHJldHVybjtcclxuICAgICAgfVxyXG5cclxuICAgICAgLy8g5pS26ZuG6ZSZ6K+v5raI5oGv6ZSuXHJcbiAgICAgIGVycm9yTWVzc2FnZUtleXNUb1JlbW92ZS5wdXNoKGZpZWxkTmFtZSk7XHJcbiAgICAgIGZpZWxkc1RvUmVtb3ZlLnB1c2goZmllbGROYW1lKTtcclxuICAgIH0pO1xyXG5cclxuICAgIC8vIDQuIOaJuemHj+aJp+ihjOWIoOmZpOaTjeS9nFxyXG4gICAgdHJ5IHtcclxuICAgICAgLy8gNC4xIOS7jiBGb3JtR3JvdXAg5Lit56e76Zmk5o6n5Lu2XHJcbiAgICAgIGZpZWxkc1RvUmVtb3ZlLmZvckVhY2goKGZpZWxkTmFtZSkgPT4ge1xyXG4gICAgICAgIGZvcm1Hcm91cC5yZW1vdmVDb250cm9sKGZpZWxkTmFtZSk7XHJcbiAgICAgICAgcmVzdWx0LnJlbW92ZWQucHVzaChmaWVsZE5hbWUpO1xyXG4gICAgICAgIG9wdGlvbnM/Lm9uRmllbGRSZW1vdmVkPy4oZmllbGROYW1lLCB0cnVlKTtcclxuICAgICAgfSk7XHJcblxyXG4gICAgICAvLyA0LjIg5om56YeP5Yig6Zmk6ZSZ6K+v5raI5oGvXHJcbiAgICAgIGlmICh0aGlzLmVycm9yTWVzc2FnZVN0b3JlW2Zvcm1OYW1lXSkge1xyXG4gICAgICAgIGVycm9yTWVzc2FnZUtleXNUb1JlbW92ZS5mb3JFYWNoKChrZXkpID0+IHtcclxuICAgICAgICAgIGRlbGV0ZSB0aGlzLmVycm9yTWVzc2FnZVN0b3JlW2Zvcm1OYW1lXVtrZXldO1xyXG4gICAgICAgIH0pO1xyXG4gICAgICB9XHJcbiAgICB9IGNhdGNoIChlcnJvcjogYW55KSB7XHJcbiAgICAgIC8vIOWmguaenOaJuemHj+WIoOmZpOi/h+eoi+S4reWHuumUme+8jOagh+iusOS4uuWksei0pVxyXG4gICAgICBmaWVsZHNUb1JlbW92ZS5mb3JFYWNoKChmaWVsZE5hbWUpID0+IHtcclxuICAgICAgICBpZiAoIXJlc3VsdC5yZW1vdmVkLmluY2x1ZGVzKGZpZWxkTmFtZSkpIHtcclxuICAgICAgICAgIGNvbnN0IGVycm9yTWVzc2FnZSA9XHJcbiAgICAgICAgICAgIGVycm9yPy5tZXNzYWdlIHx8IGVycm9yPy50b1N0cmluZygpIHx8IFwiRmFpbGVkIHRvIHJlbW92ZSBmaWVsZFwiO1xyXG4gICAgICAgICAgcmVzdWx0LmZhaWxlZC5wdXNoKHtcclxuICAgICAgICAgICAgZmllbGROYW1lLFxyXG4gICAgICAgICAgICBlcnJvcjogZXJyb3JNZXNzYWdlLFxyXG4gICAgICAgICAgfSk7XHJcbiAgICAgICAgICBvcHRpb25zPy5vbkZpZWxkUmVtb3ZlZD8uKGZpZWxkTmFtZSwgZmFsc2UsIGVycm9yTWVzc2FnZSk7XHJcbiAgICAgICAgfVxyXG4gICAgICB9KTtcclxuICAgIH1cclxuXHJcbiAgICAvLyA1LiDliKTmlq3mlbTkvZPmmK/lkKbmiJDlip9cclxuICAgIHJlc3VsdC5zdWNjZXNzID0gcmVzdWx0LmZhaWxlZC5sZW5ndGggPT09IDA7XHJcblxyXG4gICAgcmV0dXJuIHJlc3VsdDtcclxuICB9XHJcblxyXG4gIC8vIOWxgOmDqOi1i+WAvO+8iOaUr+aMgSBGb3JtQXJyYXkg5Zue5aGr77ya6Ieq5Yqo6YeN5bu66KGM57uT5p6E77yJXHJcbiAgcGF0Y2hGb3JtVmFsdWVzKFxyXG4gICAgbmFtZTogc3RyaW5nLFxyXG4gICAgdmFsdWVzOiBSZWNvcmQ8c3RyaW5nLCBhbnk+LFxyXG4gICAgb3B0aW9ucz86IHsgZW1pdEV2ZW50PzogYm9vbGVhbiB9XHJcbiAgKTogdm9pZCB7XHJcbiAgICBjb25zdCBmb3JtR3JvdXAgPSB0aGlzLmZvcm1TdG9yZVtuYW1lXTtcclxuICAgIGlmICghZm9ybUdyb3VwKSB7XHJcbiAgICAgIGNvbnNvbGUud2FybihcclxuICAgICAgICBgW0FudGRGb3JtU2VydmljZV0gcGF0Y2hGb3JtVmFsdWVzOiBmb3JtIFwiJHtuYW1lfVwiIG5vdCBmb3VuZC5gXHJcbiAgICAgICk7XHJcbiAgICAgIHJldHVybjtcclxuICAgIH1cclxuXHJcbiAgICBjb25zdCBhcnJheVZhbHVlczogUmVjb3JkPHN0cmluZywgYW55W10+ID0ge307XHJcbiAgICBjb25zdCBwbGFpblZhbHVlczogUmVjb3JkPHN0cmluZywgYW55PiA9IHt9O1xyXG5cclxuICAgIC8vIOWMuuWIhiBGb3JtQXJyYXkg5a2X5q615ZKM5pmu6YCa5a2X5q61XHJcbiAgICBPYmplY3QuZW50cmllcyh2YWx1ZXMpLmZvckVhY2goKFtrZXksIHZhbF0pID0+IHtcclxuICAgICAgY29uc3QgY3RybCA9IGZvcm1Hcm91cC5nZXQoa2V5KTtcclxuICAgICAgaWYgKGN0cmwgaW5zdGFuY2VvZiBVbnR5cGVkRm9ybUFycmF5ICYmIEFycmF5LmlzQXJyYXkodmFsKSkge1xyXG4gICAgICAgIGFycmF5VmFsdWVzW2tleV0gPSB2YWw7XHJcbiAgICAgIH0gZWxzZSB7XHJcbiAgICAgICAgcGxhaW5WYWx1ZXNba2V5XSA9IHZhbDtcclxuICAgICAgfVxyXG4gICAgfSk7XHJcblxyXG4gICAgLy8g5aSE55CGIEZvcm1BcnJheSDlm57loavvvJrmuIXnqbrml6fooYzvvIzmjIkgaXRlbUNvbmZpZyDph43lu7pcclxuICAgIE9iamVjdC5lbnRyaWVzKGFycmF5VmFsdWVzKS5mb3JFYWNoKChba2V5LCByb3dzXSkgPT4ge1xyXG4gICAgICBjb25zdCBmb3JtQXJyYXkgPSBmb3JtR3JvdXAuZ2V0KGtleSkgYXMgVW50eXBlZEZvcm1BcnJheTtcclxuICAgICAgY29uc3QgaXRlbUNvbmZpZyA9IHRoaXMuYXJyYXlJdGVtQ29uZmlnc1tuYW1lXT8uW2tleV07XHJcblxyXG4gICAgICAvLyDmuIXnqbrnjrDmnInooYxcclxuICAgICAgd2hpbGUgKGZvcm1BcnJheS5sZW5ndGggPiAwKSB7XHJcbiAgICAgICAgZm9ybUFycmF5LnJlbW92ZUF0KDAsIHsgZW1pdEV2ZW50OiBmYWxzZSB9KTtcclxuICAgICAgfVxyXG5cclxuICAgICAgLy8g5riF55CG6K+l5pWw57uE55qE57yW6L6R54q25oCB5ZKM5b+r54WnXHJcbiAgICAgIHRoaXMuX2Vuc3VyZUFycmF5U3RhdGUobmFtZSwga2V5KTtcclxuICAgICAgdGhpcy5hcnJheUVkaXRpbmdSb3dzW25hbWVdW2tleV0gPSBuZXcgU2V0KCk7XHJcbiAgICAgIHRoaXMuYXJyYXlSb3dTbmFwc2hvdHNbbmFtZV1ba2V5XSA9IG5ldyBNYXAoKTtcclxuXHJcbiAgICAgIC8vIOaMiSBpdGVtQ29uZmlnIOWIm+W7uuihjOW5tuWbnuWhq1xyXG4gICAgICByb3dzLmZvckVhY2goKHJvd0RhdGEpID0+IHtcclxuICAgICAgICBjb25zdCBuZXdSb3cgPSBpdGVtQ29uZmlnXHJcbiAgICAgICAgICA/IHRoaXMuY3JlYXRlQXJyYXlSb3dHcm91cChpdGVtQ29uZmlnKVxyXG4gICAgICAgICAgOiB0aGlzLmZiLmdyb3VwKHt9KTtcclxuICAgICAgICBpZiAoaXRlbUNvbmZpZykge1xyXG4gICAgICAgICAgbmV3Um93LnBhdGNoVmFsdWUocm93RGF0YSwgeyBlbWl0RXZlbnQ6IGZhbHNlIH0pO1xyXG4gICAgICAgIH1cclxuICAgICAgICBmb3JtQXJyYXkucHVzaChuZXdSb3csIHsgZW1pdEV2ZW50OiBmYWxzZSB9KTtcclxuICAgICAgfSk7XHJcblxyXG4gICAgICAvLyDnu5/kuIDop6blj5HkuIDmrKEgdmFsdWVDaGFuZ2VzXHJcbiAgICAgIGlmIChvcHRpb25zPy5lbWl0RXZlbnQgIT09IGZhbHNlKSB7XHJcbiAgICAgICAgZm9ybUFycmF5LnVwZGF0ZVZhbHVlQW5kVmFsaWRpdHkoeyBlbWl0RXZlbnQ6IHRydWUgfSk7XHJcbiAgICAgIH1cclxuICAgIH0pO1xyXG5cclxuICAgIC8vIOWkhOeQhuaZrumAmuWtl+aute+8iOWQq+W1jOWllyBGb3JtR3JvdXDvvIlcclxuICAgIGlmIChPYmplY3Qua2V5cyhwbGFpblZhbHVlcykubGVuZ3RoID4gMCkge1xyXG4gICAgICBmb3JtR3JvdXAucGF0Y2hWYWx1ZShwbGFpblZhbHVlcywge1xyXG4gICAgICAgIGVtaXRFdmVudDogb3B0aW9ucz8uZW1pdEV2ZW50ID8/IHRydWUsXHJcbiAgICAgIH0pO1xyXG4gICAgfVxyXG4gIH1cclxuXHJcbiAgLy8g6KGo5Y2V5qCh6aqM77yI6Ieq5Yqo6L+H5ruk5YaF6YOo5a2X5q6177yJXHJcbiAgdmFsaWRhdGVGb3JtKFxyXG4gICAgbmFtZTogc3RyaW5nLFxyXG4gICAgb3B0aW9ucz86IHsgZW1pdEV2ZW50PzogYm9vbGVhbjsgb25seVNlbGY/OiBib29sZWFuIH1cclxuICApOiBib29sZWFuIHwgUmVjb3JkPHN0cmluZywgYW55PiB7XHJcbiAgICBpZiAodGhpcy5mb3JtU3RvcmVbbmFtZV0udmFsaWQpIHtcclxuICAgICAgY29uc3QgcmF3VmFsdWUgPSB0aGlzLmZvcm1TdG9yZVtuYW1lXS5nZXRSYXdWYWx1ZSgpO1xyXG4gICAgICByZXR1cm4gdGhpcy5leGNsdWRlSW50ZXJuYWxGaWVsZHMocmF3VmFsdWUpO1xyXG4gICAgfSBlbHNlIHtcclxuICAgICAgLy8g6YCS5b2S5qCh6aqM5omA5pyJ5o6n5Lu2XHJcbiAgICAgIHRoaXMubWFya0FsbENvbnRyb2xzQXNEaXJ0eShcclxuICAgICAgICB0aGlzLmZvcm1TdG9yZVtuYW1lXSxcclxuICAgICAgICBvcHRpb25zPy5lbWl0RXZlbnQgPz8gdHJ1ZSxcclxuICAgICAgICBvcHRpb25zPy5vbmx5U2VsZiA/PyBmYWxzZVxyXG4gICAgICApO1xyXG4gICAgICByZXR1cm4gZmFsc2U7XHJcbiAgICB9XHJcbiAgfVxyXG5cclxuICAvLyDpgJLlvZLmoIforrDmiYDmnInml6DmlYjmjqfku7bkuLogZGlydHlcclxuICBwcml2YXRlIG1hcmtBbGxDb250cm9sc0FzRGlydHkoXHJcbiAgICBjb250cm9sOiBBYnN0cmFjdENvbnRyb2wsXHJcbiAgICBlbWl0RXZlbnQ6IGJvb2xlYW4sXHJcbiAgICBvbmx5U2VsZjogYm9vbGVhblxyXG4gICk6IHZvaWQge1xyXG4gICAgaWYgKGNvbnRyb2wuaW52YWxpZCkge1xyXG4gICAgICBjb250cm9sLm1hcmtBc0RpcnR5KCk7XHJcbiAgICAgIGNvbnRyb2wudXBkYXRlVmFsdWVBbmRWYWxpZGl0eSh7XHJcbiAgICAgICAgZW1pdEV2ZW50LFxyXG4gICAgICAgIG9ubHlTZWxmLFxyXG4gICAgICB9KTtcclxuICAgIH1cclxuXHJcbiAgICAvLyDlpoLmnpzmmK8gRm9ybUdyb3Vw77yM6YCS5b2S5aSE55CG5omA5pyJ5a2Q5o6n5Lu2XHJcbiAgICBpZiAoY29udHJvbCBpbnN0YW5jZW9mIFVudHlwZWRGb3JtR3JvdXApIHtcclxuICAgICAgT2JqZWN0LnZhbHVlcyhjb250cm9sLmNvbnRyb2xzKS5mb3JFYWNoKChjaGlsZENvbnRyb2wpID0+IHtcclxuICAgICAgICB0aGlzLm1hcmtBbGxDb250cm9sc0FzRGlydHkoY2hpbGRDb250cm9sLCBlbWl0RXZlbnQsIG9ubHlTZWxmKTtcclxuICAgICAgfSk7XHJcbiAgICB9XHJcblxyXG4gICAgLy8g5aaC5p6c5pivIEZvcm1BcnJhee+8jOmAkuW9kuWkhOeQhuaJgOacieihjFxyXG4gICAgaWYgKGNvbnRyb2wgaW5zdGFuY2VvZiBVbnR5cGVkRm9ybUFycmF5KSB7XHJcbiAgICAgIGNvbnRyb2wuY29udHJvbHMuZm9yRWFjaCgoY2hpbGRDb250cm9sKSA9PiB7XHJcbiAgICAgICAgdGhpcy5tYXJrQWxsQ29udHJvbHNBc0RpcnR5KGNoaWxkQ29udHJvbCwgZW1pdEV2ZW50LCBvbmx5U2VsZik7XHJcbiAgICAgIH0pO1xyXG4gICAgfVxyXG4gIH1cclxuXHJcbiAgLy8gPT09PT09PT09PT09PT09PT09PT0g6ZSZ6K+v5raI5oGv55u45YWzID09PT09PT09PT09PT09PT09PT09XHJcblxyXG4gIC8vIOiOt+WPluWtl+autemmluadoemUmeivr+aPkOekulxyXG4gIGdldEZpZWxkRXJyb3JNZXNzYWdlKG5hbWU6IHN0cmluZywgY29udHJvbE5hbWU6IHN0cmluZyk6IHN0cmluZyB7XHJcbiAgICBjb25zdCBmb3JtR3JvdXAgPSB0aGlzLmZvcm1TdG9yZVtuYW1lXTtcclxuICAgIGlmICghZm9ybUdyb3VwKSB7XHJcbiAgICAgIGNvbnNvbGUud2FybihcclxuICAgICAgICBgW0FudGRGb3JtU2VydmljZV0gZ2V0RmllbGRFcnJvck1lc3NhZ2U6IGZvcm0gXCIke25hbWV9XCIgbm90IGZvdW5kLmBcclxuICAgICAgKTtcclxuICAgICAgcmV0dXJuIFwiXCI7XHJcbiAgICB9XHJcbiAgICBjb25zdCBjb250cm9sID0gZm9ybUdyb3VwLmdldChjb250cm9sTmFtZSk7XHJcbiAgICBpZiAoIWNvbnRyb2wpIHtcclxuICAgICAgY29uc29sZS53YXJuKFxyXG4gICAgICAgIGBbQW50ZEZvcm1TZXJ2aWNlXSBnZXRGaWVsZEVycm9yTWVzc2FnZTogY29udHJvbCBcIiR7Y29udHJvbE5hbWV9XCIgbm90IGZvdW5kIGluIGZvcm0gXCIke25hbWV9XCIuYFxyXG4gICAgICApO1xyXG4gICAgICByZXR1cm4gXCJcIjtcclxuICAgIH1cclxuICAgIGlmICghY29udHJvbC5lcnJvcnMpIHtcclxuICAgICAgcmV0dXJuIFwiXCI7XHJcbiAgICB9XHJcblxyXG4gICAgLy8g5LuOIGVycm9yTWVzc2FnZVN0b3JlIOiOt+WPlumUmeivr+a2iOaBr+mFjee9ru+8jOWbnumAgOafpeaJviBhcnJheUl0ZW1Db25maWdzXHJcbiAgICBjb25zdCBlcnJvck1lc3NhZ2VzID0gdGhpcy5lcnJvck1lc3NhZ2VTdG9yZVtuYW1lXT8uW2NvbnRyb2xOYW1lXVxyXG4gICAgICA/PyB0aGlzLl9nZXRBcnJheUl0ZW1FcnJvck1lc3NhZ2VzKG5hbWUsIGNvbnRyb2xOYW1lKTtcclxuICAgIGNvbnN0IG1lcmdlZE1lc3NhZ2VzID0ge1xyXG4gICAgICAuLi50aGlzLmRlZmF1bHRFcnJvck1lc3NhZ2VzLFxyXG4gICAgICAuLi4oZXJyb3JNZXNzYWdlcyA/PyB7fSksXHJcbiAgICB9O1xyXG5cclxuICAgIGZvciAoY29uc3QgZXJyb3JLZXkgb2YgT2JqZWN0LmtleXMoY29udHJvbC5lcnJvcnMpKSB7XHJcbiAgICAgIGNvbnN0IG1lc3NhZ2UgPSBtZXJnZWRNZXNzYWdlc1tlcnJvcktleV07XHJcbiAgICAgIGlmIChtZXNzYWdlKSB7XHJcbiAgICAgICAgLy8g5LiN5YaN5pSv5oyB5Ye95pWw5b2i5byP77yM5Y+q6L+U5Zue5a2X56ym5LiyXHJcbiAgICAgICAgcmV0dXJuIHR5cGVvZiBtZXNzYWdlID09PSBcInN0cmluZ1wiID8gbWVzc2FnZSA6IFwiXCI7XHJcbiAgICAgIH1cclxuICAgIH1cclxuICAgIHJldHVybiBcIlwiO1xyXG4gIH1cclxuXHJcbiAgLy8gPT09PT09PT09PT09PT09PT09PT0g55uR5ZCs55u45YWzID09PT09PT09PT09PT09PT09PT09XHJcblxyXG4gIC8vIOebkeWQrOihqOWNleaJgOacieWtl+auteWPmOabtFxyXG4gIHdhdGNoRm9ybUNoYW5nZXM8VCA9IGFueT4oXHJcbiAgICBuYW1lOiBzdHJpbmcsXHJcbiAgICBoYW5kbGVyOiAodmFsdWU6IFQpID0+IHZvaWQsXHJcbiAgICBvcHRpb25zPzogV2F0Y2hPcHRpb25zXHJcbiAgKTogU3Vic2NyaXB0aW9uIHwgdW5kZWZpbmVkIHtcclxuICAgIGNvbnN0IGZvcm1Hcm91cCA9IHRoaXMuZm9ybVN0b3JlW25hbWVdO1xyXG4gICAgaWYgKCFmb3JtR3JvdXApIHtcclxuICAgICAgY29uc29sZS53YXJuKFxyXG4gICAgICAgIGBbQW50ZEZvcm1TZXJ2aWNlXSB3YXRjaEZvcm1DaGFuZ2VzOiBmb3JtIFwiJHtuYW1lfVwiIG5vdCBmb3VuZC5gXHJcbiAgICAgICk7XHJcbiAgICAgIHJldHVybiB1bmRlZmluZWQ7XHJcbiAgICB9XHJcblxyXG4gICAgcmV0dXJuIHRoaXMuc2V0dXBWYWx1ZUNoYW5nZVN1YnNjcmlwdGlvbihmb3JtR3JvdXAsIGhhbmRsZXIsIG9wdGlvbnMpO1xyXG4gIH1cclxuXHJcbiAgLy8g55uR5ZCs5oyH5a6a5a2X5q615Y+Y5pu0XHJcbiAgd2F0Y2hGaWVsZENoYW5nZXM8VCA9IGFueT4oXHJcbiAgICBuYW1lOiBzdHJpbmcsXHJcbiAgICBjb250cm9sTmFtZTogc3RyaW5nLFxyXG4gICAgaGFuZGxlcjogKHZhbHVlOiBUKSA9PiB2b2lkLFxyXG4gICAgb3B0aW9ucz86IFdhdGNoT3B0aW9uc1xyXG4gICk6IFN1YnNjcmlwdGlvbiB8IHVuZGVmaW5lZCB7XHJcbiAgICBjb25zdCBmb3JtR3JvdXAgPSB0aGlzLmZvcm1TdG9yZVtuYW1lXTtcclxuICAgIGlmICghZm9ybUdyb3VwKSB7XHJcbiAgICAgIGNvbnNvbGUud2FybihcclxuICAgICAgICBgW0FudGRGb3JtU2VydmljZV0gd2F0Y2hGaWVsZENoYW5nZXM6IGZvcm0gXCIke25hbWV9XCIgbm90IGZvdW5kLmBcclxuICAgICAgKTtcclxuICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcclxuICAgIH1cclxuXHJcbiAgICBjb25zdCBjb250cm9sID0gZm9ybUdyb3VwLmdldChjb250cm9sTmFtZSk7XHJcbiAgICBpZiAoIWNvbnRyb2wpIHtcclxuICAgICAgY29uc29sZS53YXJuKFxyXG4gICAgICAgIGBbQW50ZEZvcm1TZXJ2aWNlXSB3YXRjaEZpZWxkQ2hhbmdlczogY29udHJvbCBcIiR7Y29udHJvbE5hbWV9XCIgbm90IGZvdW5kIGluIGZvcm0gXCIke25hbWV9XCIuYFxyXG4gICAgICApO1xyXG4gICAgICByZXR1cm4gdW5kZWZpbmVkO1xyXG4gICAgfVxyXG5cclxuICAgIHJldHVybiB0aGlzLnNldHVwVmFsdWVDaGFuZ2VTdWJzY3JpcHRpb24oY29udHJvbCwgaGFuZGxlciwgb3B0aW9ucyk7XHJcbiAgfVxyXG5cclxuICAvLyA9PT09PT09PT09PT09PT09PT09PSBGb3JtQXJyYXkg5pON5L2cID09PT09PT09PT09PT09PT09PT09XHJcblxyXG4gIC8vIOiOt+WPluaMh+Wumui3r+W+hOeahCBGb3JtQXJyYXkg5a6e5L6L77yI5L6b5qih5p2/IG5nRm9yIOS9v+eUqO+8iVxyXG4gIGdldEZvcm1BcnJheShmb3JtTmFtZTogc3RyaW5nLCBhcnJheVBhdGg6IHN0cmluZyk6IFVudHlwZWRGb3JtQXJyYXkgfCBudWxsIHtcclxuICAgIGNvbnN0IGZvcm1Hcm91cCA9IHRoaXMuZm9ybVN0b3JlW2Zvcm1OYW1lXTtcclxuICAgIGlmICghZm9ybUdyb3VwKSB7XHJcbiAgICAgIGNvbnNvbGUud2FybihcclxuICAgICAgICBgW0FudGRGb3JtU2VydmljZV0gZ2V0Rm9ybUFycmF5OiBmb3JtIFwiJHtmb3JtTmFtZX1cIiBub3QgZm91bmQuYFxyXG4gICAgICApO1xyXG4gICAgICByZXR1cm4gbnVsbDtcclxuICAgIH1cclxuICAgIGNvbnN0IGZvcm1BcnJheSA9IHRoaXMuZ2V0TmVzdGVkRm9ybUFycmF5KGZvcm1Hcm91cCwgYXJyYXlQYXRoKTtcclxuICAgIGlmICghZm9ybUFycmF5KSB7XHJcbiAgICAgIGNvbnNvbGUud2FybihcclxuICAgICAgICBgW0FudGRGb3JtU2VydmljZV0gZ2V0Rm9ybUFycmF5OiBGb3JtQXJyYXkgYXQgcGF0aCBcIiR7YXJyYXlQYXRofVwiIG5vdCBmb3VuZCBpbiBmb3JtIFwiJHtmb3JtTmFtZX1cIi5gXHJcbiAgICAgICk7XHJcbiAgICB9XHJcbiAgICByZXR1cm4gZm9ybUFycmF5O1xyXG4gIH1cclxuXHJcbiAgLy8g5ZCRIEZvcm1BcnJheSDmlrDlop7kuIDooYzvvIjoh6rliqjov5vlhaXnvJbovpHnirbmgIHvvIzml6Dlv6vnhafvvIlcclxuICBhZGRBcnJheVJvdyhmb3JtTmFtZTogc3RyaW5nLCBhcnJheVBhdGg6IHN0cmluZyk6IHZvaWQge1xyXG4gICAgY29uc3QgZm9ybUdyb3VwID0gdGhpcy5mb3JtU3RvcmVbZm9ybU5hbWVdO1xyXG4gICAgaWYgKCFmb3JtR3JvdXApIHtcclxuICAgICAgY29uc29sZS53YXJuKFxyXG4gICAgICAgIGBbQW50ZEZvcm1TZXJ2aWNlXSBhZGRBcnJheVJvdzogZm9ybSBcIiR7Zm9ybU5hbWV9XCIgbm90IGZvdW5kLmBcclxuICAgICAgKTtcclxuICAgICAgcmV0dXJuO1xyXG4gICAgfVxyXG4gICAgY29uc3QgZm9ybUFycmF5ID0gdGhpcy5nZXROZXN0ZWRGb3JtQXJyYXkoZm9ybUdyb3VwLCBhcnJheVBhdGgpO1xyXG4gICAgaWYgKCFmb3JtQXJyYXkpIHtcclxuICAgICAgY29uc29sZS53YXJuKFxyXG4gICAgICAgIGBbQW50ZEZvcm1TZXJ2aWNlXSBhZGRBcnJheVJvdzogRm9ybUFycmF5IGF0IHBhdGggXCIke2FycmF5UGF0aH1cIiBub3QgZm91bmQgaW4gZm9ybSBcIiR7Zm9ybU5hbWV9XCIuYFxyXG4gICAgICApO1xyXG4gICAgICByZXR1cm47XHJcbiAgICB9XHJcblxyXG4gICAgLy8g5Y+W56ys5LiA6KGM55qE57uT5p6E5L2c5Li65qih5p2/77yM6Iul5peg6KGM5YiZ5peg5rOV5o6o5patIGl0ZW1Db25maWdcclxuICAgIC8vIOaWsOihjOm7mOiupOS4uuepuiBGb3JtR3JvdXDvvIjosIPnlKjmlrnlupTpgJrov4cgaXRlbUNvbmZpZyDkvKDlhaXlhbfkvZPnu5PmnoTvvIlcclxuICAgIC8vIOWunumZheihjOWIm+W7uumAmui/hyBfYWRkQXJyYXlSb3dXaXRoQ29uZmlnIOWujOaIkO+8jOatpOWkhOS/neeVmeepuuihjOWFnOW6lVxyXG4gICAgY29uc3QgbmV3Um93ID0gdGhpcy5mYi5ncm91cCh7fSk7XHJcbiAgICBmb3JtQXJyYXkucHVzaChuZXdSb3cpO1xyXG5cclxuICAgIGNvbnN0IG5ld0luZGV4ID0gZm9ybUFycmF5Lmxlbmd0aCAtIDE7XHJcbiAgICB0aGlzLl9lbnN1cmVBcnJheVN0YXRlKGZvcm1OYW1lLCBhcnJheVBhdGgpO1xyXG4gICAgLy8g5paw5aKe6KGM5peg5Y6G5Y+y5b+r54Wn77yMY2FuY2VsUm93RWRpdCDml7bnm7TmjqXliKDpmaRcclxuICAgIHRoaXMuYXJyYXlFZGl0aW5nUm93c1tmb3JtTmFtZV1bYXJyYXlQYXRoXS5hZGQobmV3SW5kZXgpO1xyXG4gIH1cclxuXHJcbiAgLy8g5ZCRIEZvcm1BcnJheSDmlrDlop7kuIDooYzvvIjmjIflrpogaXRlbUNvbmZpZ++8iVxyXG4gIGFkZEFycmF5Um93V2l0aENvbmZpZyhcclxuICAgIGZvcm1OYW1lOiBzdHJpbmcsXHJcbiAgICBhcnJheVBhdGg6IHN0cmluZyxcclxuICAgIGl0ZW1Db25maWc6IEZvcm1Db25maWdcclxuICApOiB2b2lkIHtcclxuICAgIGNvbnN0IGZvcm1Hcm91cCA9IHRoaXMuZm9ybVN0b3JlW2Zvcm1OYW1lXTtcclxuICAgIGlmICghZm9ybUdyb3VwKSB7XHJcbiAgICAgIGNvbnNvbGUud2FybihcclxuICAgICAgICBgW0FudGRGb3JtU2VydmljZV0gYWRkQXJyYXlSb3dXaXRoQ29uZmlnOiBmb3JtIFwiJHtmb3JtTmFtZX1cIiBub3QgZm91bmQuYFxyXG4gICAgICApO1xyXG4gICAgICByZXR1cm47XHJcbiAgICB9XHJcbiAgICBjb25zdCBmb3JtQXJyYXkgPSB0aGlzLmdldE5lc3RlZEZvcm1BcnJheShmb3JtR3JvdXAsIGFycmF5UGF0aCk7XHJcbiAgICBpZiAoIWZvcm1BcnJheSkge1xyXG4gICAgICBjb25zb2xlLndhcm4oXHJcbiAgICAgICAgYFtBbnRkRm9ybVNlcnZpY2VdIGFkZEFycmF5Um93V2l0aENvbmZpZzogRm9ybUFycmF5IGF0IHBhdGggXCIke2FycmF5UGF0aH1cIiBub3QgZm91bmQgaW4gZm9ybSBcIiR7Zm9ybU5hbWV9XCIuYFxyXG4gICAgICApO1xyXG4gICAgICByZXR1cm47XHJcbiAgICB9XHJcblxyXG4gICAgY29uc3QgbmV3Um93ID0gdGhpcy5jcmVhdGVBcnJheVJvd0dyb3VwKGl0ZW1Db25maWcpO1xyXG4gICAgZm9ybUFycmF5LnB1c2gobmV3Um93KTtcclxuXHJcbiAgICBjb25zdCBuZXdJbmRleCA9IGZvcm1BcnJheS5sZW5ndGggLSAxO1xyXG4gICAgdGhpcy5fZW5zdXJlQXJyYXlTdGF0ZShmb3JtTmFtZSwgYXJyYXlQYXRoKTtcclxuICAgIC8vIOaWsOWinuihjOaXoOWOhuWPsuW/q+eFp++8jGNhbmNlbFJvd0VkaXQg5pe255u05o6l5Yig6ZmkXHJcbiAgICB0aGlzLmFycmF5RWRpdGluZ1Jvd3NbZm9ybU5hbWVdW2FycmF5UGF0aF0uYWRkKG5ld0luZGV4KTtcclxuICB9XHJcblxyXG4gIC8vIOWIoOmZpCBGb3JtQXJyYXkg5Lit5oyH5a6a6KGM77yI5ZCM5pe25riF55CG57yW6L6R54q25oCB5ZKM5b+r54Wn77yM5bm26YeN5a+56b2Q57Si5byV77yJXHJcbiAgcmVtb3ZlQXJyYXlSb3coZm9ybU5hbWU6IHN0cmluZywgYXJyYXlQYXRoOiBzdHJpbmcsIGluZGV4OiBudW1iZXIpOiB2b2lkIHtcclxuICAgIGNvbnN0IGZvcm1Hcm91cCA9IHRoaXMuZm9ybVN0b3JlW2Zvcm1OYW1lXTtcclxuICAgIGlmICghZm9ybUdyb3VwKSB7XHJcbiAgICAgIGNvbnNvbGUud2FybihcclxuICAgICAgICBgW0FudGRGb3JtU2VydmljZV0gcmVtb3ZlQXJyYXlSb3c6IGZvcm0gXCIke2Zvcm1OYW1lfVwiIG5vdCBmb3VuZC5gXHJcbiAgICAgICk7XHJcbiAgICAgIHJldHVybjtcclxuICAgIH1cclxuICAgIGNvbnN0IGZvcm1BcnJheSA9IHRoaXMuZ2V0TmVzdGVkRm9ybUFycmF5KGZvcm1Hcm91cCwgYXJyYXlQYXRoKTtcclxuICAgIGlmICghZm9ybUFycmF5KSB7XHJcbiAgICAgIGNvbnNvbGUud2FybihcclxuICAgICAgICBgW0FudGRGb3JtU2VydmljZV0gcmVtb3ZlQXJyYXlSb3c6IEZvcm1BcnJheSBhdCBwYXRoIFwiJHthcnJheVBhdGh9XCIgbm90IGZvdW5kIGluIGZvcm0gXCIke2Zvcm1OYW1lfVwiLmBcclxuICAgICAgKTtcclxuICAgICAgcmV0dXJuO1xyXG4gICAgfVxyXG4gICAgaWYgKGluZGV4IDwgMCB8fCBpbmRleCA+PSBmb3JtQXJyYXkubGVuZ3RoKSB7XHJcbiAgICAgIGNvbnNvbGUud2FybihcclxuICAgICAgICBgW0FudGRGb3JtU2VydmljZV0gcmVtb3ZlQXJyYXlSb3c6IGluZGV4ICR7aW5kZXh9IG91dCBvZiByYW5nZS5gXHJcbiAgICAgICk7XHJcbiAgICAgIHJldHVybjtcclxuICAgIH1cclxuXHJcbiAgICBmb3JtQXJyYXkucmVtb3ZlQXQoaW5kZXgpO1xyXG4gICAgdGhpcy5fZW5zdXJlQXJyYXlTdGF0ZShmb3JtTmFtZSwgYXJyYXlQYXRoKTtcclxuXHJcbiAgICAvLyDmuIXnkIbooqvliKDooYznmoTlv6vnhadcclxuICAgIGNvbnN0IHNuYXBzaG90TWFwID0gdGhpcy5hcnJheVJvd1NuYXBzaG90c1tmb3JtTmFtZV1bYXJyYXlQYXRoXTtcclxuICAgIHNuYXBzaG90TWFwLmRlbGV0ZShpbmRleCk7XHJcblxyXG4gICAgLy8g6YeN5a+56b2Q77ya5b+r54Wn5LitID4gaW5kZXgg55qE6ZSu5YWo6YOoIC0xXHJcbiAgICBjb25zdCBuZXdTbmFwc2hvdE1hcCA9IG5ldyBNYXA8bnVtYmVyLCBhbnk+KCk7XHJcbiAgICBzbmFwc2hvdE1hcC5mb3JFYWNoKCh2YWx1ZSwga2V5KSA9PiB7XHJcbiAgICAgIG5ld1NuYXBzaG90TWFwLnNldChrZXkgPiBpbmRleCA/IGtleSAtIDEgOiBrZXksIHZhbHVlKTtcclxuICAgIH0pO1xyXG4gICAgdGhpcy5hcnJheVJvd1NuYXBzaG90c1tmb3JtTmFtZV1bYXJyYXlQYXRoXSA9IG5ld1NuYXBzaG90TWFwO1xyXG5cclxuICAgIC8vIOmHjeWvuem9kO+8mmVkaXRpbmdSb3dzIOS4rSA+IGluZGV4IOeahOe0ouW8leWFqOmDqCAtMVxyXG4gICAgY29uc3QgZWRpdGluZ1NldCA9IHRoaXMuYXJyYXlFZGl0aW5nUm93c1tmb3JtTmFtZV1bYXJyYXlQYXRoXTtcclxuICAgIGNvbnN0IG5ld0VkaXRpbmdTZXQgPSBuZXcgU2V0PG51bWJlcj4oKTtcclxuICAgIGVkaXRpbmdTZXQuZm9yRWFjaCgoaSkgPT4ge1xyXG4gICAgICBpZiAoaSAhPT0gaW5kZXgpIHtcclxuICAgICAgICBuZXdFZGl0aW5nU2V0LmFkZChpID4gaW5kZXggPyBpIC0gMSA6IGkpO1xyXG4gICAgICB9XHJcbiAgICB9KTtcclxuICAgIHRoaXMuYXJyYXlFZGl0aW5nUm93c1tmb3JtTmFtZV1bYXJyYXlQYXRoXSA9IG5ld0VkaXRpbmdTZXQ7XHJcbiAgfVxyXG5cclxuICAvLyDlrZjlgqggRm9ybUFycmF5IOeahCBpdGVtQ29uZmln77yI55So5LqO5Zue5aGr5pe26YeN5bu66KGM57uT5p6E77yJXHJcbiAgcHJpdmF0ZSBfZW5zdXJlQXJyYXlJdGVtQ29uZmlnKFxyXG4gICAgZm9ybU5hbWU6IHN0cmluZyxcclxuICAgIGFycmF5UGF0aDogc3RyaW5nLFxyXG4gICAgaXRlbUNvbmZpZzogRm9ybUNvbmZpZ1xyXG4gICk6IHZvaWQge1xyXG4gICAgaWYgKCF0aGlzLmFycmF5SXRlbUNvbmZpZ3NbZm9ybU5hbWVdKSB7XHJcbiAgICAgIHRoaXMuYXJyYXlJdGVtQ29uZmlnc1tmb3JtTmFtZV0gPSB7fTtcclxuICAgIH1cclxuICAgIHRoaXMuYXJyYXlJdGVtQ29uZmlnc1tmb3JtTmFtZV1bYXJyYXlQYXRoXSA9IGl0ZW1Db25maWc7XHJcbiAgfVxyXG5cclxuICBwcml2YXRlIF9nZXRBcnJheUl0ZW1FcnJvck1lc3NhZ2VzKFxyXG4gICAgZm9ybU5hbWU6IHN0cmluZyxcclxuICAgIGNvbnRyb2xOYW1lOiBzdHJpbmdcclxuICApOiBGaWVsZEVycm9yTWVzc2FnZXMgfCB1bmRlZmluZWQge1xyXG4gICAgY29uc3QgcGFydHMgPSBjb250cm9sTmFtZS5zcGxpdCgnLicpO1xyXG4gICAgaWYgKHBhcnRzLmxlbmd0aCA8IDMpIHJldHVybiB1bmRlZmluZWQ7XHJcbiAgICBjb25zdCBtYXliZUluZGV4ID0gcGFydHNbcGFydHMubGVuZ3RoIC0gMl07XHJcbiAgICBpZiAoIS9eXFxkKyQvLnRlc3QobWF5YmVJbmRleCkpIHJldHVybiB1bmRlZmluZWQ7XHJcbiAgICBjb25zdCBmaWVsZE5hbWUgPSBwYXJ0c1twYXJ0cy5sZW5ndGggLSAxXTtcclxuICAgIGNvbnN0IGFycmF5UGF0aCA9IHBhcnRzLnNsaWNlKDAsIC0yKS5qb2luKCcuJyk7XHJcbiAgICBjb25zdCBpdGVtQ29uZmlnID0gdGhpcy5hcnJheUl0ZW1Db25maWdzW2Zvcm1OYW1lXT8uW2FycmF5UGF0aF07XHJcbiAgICBjb25zdCBmaWVsZENvbmZpZyA9IGl0ZW1Db25maWc/LltmaWVsZE5hbWVdO1xyXG4gICAgaWYgKCFmaWVsZENvbmZpZyB8fCB0aGlzLmlzRm9ybUdyb3VwQ29uZmlnKGZpZWxkQ29uZmlnKSB8fCB0aGlzLmlzRm9ybUFycmF5Q29uZmlnKGZpZWxkQ29uZmlnKSkge1xyXG4gICAgICByZXR1cm4gdW5kZWZpbmVkO1xyXG4gICAgfVxyXG4gICAgcmV0dXJuIGZpZWxkQ29uZmlnLmVycm9yTWVzc2FnZXM7XHJcbiAgfVxyXG5cclxuICAvLyDliJ3lp4vljJYgYXJyYXlFZGl0aW5nUm93cyDlkowgYXJyYXlSb3dTbmFwc2hvdHMg5a+55bqU6Lev5b6E77yI6Iul5LiN5a2Y5Zyo5YiZ5Yib5bu677yJXHJcbiAgcHJpdmF0ZSBfZW5zdXJlQXJyYXlTdGF0ZShmb3JtTmFtZTogc3RyaW5nLCBhcnJheVBhdGg6IHN0cmluZyk6IHZvaWQge1xyXG4gICAgaWYgKCF0aGlzLmFycmF5RWRpdGluZ1Jvd3NbZm9ybU5hbWVdKSB7XHJcbiAgICAgIHRoaXMuYXJyYXlFZGl0aW5nUm93c1tmb3JtTmFtZV0gPSB7fTtcclxuICAgIH1cclxuICAgIGlmICghdGhpcy5hcnJheUVkaXRpbmdSb3dzW2Zvcm1OYW1lXVthcnJheVBhdGhdKSB7XHJcbiAgICAgIHRoaXMuYXJyYXlFZGl0aW5nUm93c1tmb3JtTmFtZV1bYXJyYXlQYXRoXSA9IG5ldyBTZXQ8bnVtYmVyPigpO1xyXG4gICAgfVxyXG4gICAgaWYgKCF0aGlzLmFycmF5Um93U25hcHNob3RzW2Zvcm1OYW1lXSkge1xyXG4gICAgICB0aGlzLmFycmF5Um93U25hcHNob3RzW2Zvcm1OYW1lXSA9IHt9O1xyXG4gICAgfVxyXG4gICAgaWYgKCF0aGlzLmFycmF5Um93U25hcHNob3RzW2Zvcm1OYW1lXVthcnJheVBhdGhdKSB7XHJcbiAgICAgIHRoaXMuYXJyYXlSb3dTbmFwc2hvdHNbZm9ybU5hbWVdW2FycmF5UGF0aF0gPSBuZXcgTWFwPG51bWJlciwgYW55PigpO1xyXG4gICAgfVxyXG4gIH1cclxuXHJcbiAgLy8gPT09PT09PT09PT09PT09PT09PT0gRm9ybUFycmF5IOihjOe6p+e8lui+kSA9PT09PT09PT09PT09PT09PT09PVxyXG5cclxuICAvLyDlvIDlkK/mjIflrprooYznmoTnvJbovpHmqKHlvI/vvIjkv53lrZjlvZPliY3lgLzkuLrlv6vnhafvvIlcclxuICBzdGFydFJvd0VkaXQoZm9ybU5hbWU6IHN0cmluZywgYXJyYXlQYXRoOiBzdHJpbmcsIGluZGV4OiBudW1iZXIpOiB2b2lkIHtcclxuICAgIGNvbnN0IGZvcm1BcnJheSA9IHRoaXMuZ2V0Rm9ybUFycmF5KGZvcm1OYW1lLCBhcnJheVBhdGgpO1xyXG4gICAgaWYgKCFmb3JtQXJyYXkpIHJldHVybjtcclxuXHJcbiAgICBjb25zdCByb3dDb250cm9sID0gZm9ybUFycmF5LmF0KGluZGV4KTtcclxuICAgIGlmICghcm93Q29udHJvbCkge1xyXG4gICAgICBjb25zb2xlLndhcm4oXHJcbiAgICAgICAgYFtBbnRkRm9ybVNlcnZpY2VdIHN0YXJ0Um93RWRpdDogcm93ICR7aW5kZXh9IG5vdCBmb3VuZCBpbiBcIiR7YXJyYXlQYXRofVwiLmBcclxuICAgICAgKTtcclxuICAgICAgcmV0dXJuO1xyXG4gICAgfVxyXG5cclxuICAgIHRoaXMuX2Vuc3VyZUFycmF5U3RhdGUoZm9ybU5hbWUsIGFycmF5UGF0aCk7XHJcblxyXG4gICAgLy8g5L+d5a2Y5b+r54Wn77yI5LuF5b2T5b+r54Wn5LiN5a2Y5Zyo5pe277yM6YG/5YWN6YeN5aSN57yW6L6R6KaG55uW5Y6f5aeL5YC877yJXHJcbiAgICBjb25zdCBzbmFwc2hvdE1hcCA9IHRoaXMuYXJyYXlSb3dTbmFwc2hvdHNbZm9ybU5hbWVdW2FycmF5UGF0aF07XHJcbiAgICBpZiAoIXNuYXBzaG90TWFwLmhhcyhpbmRleCkpIHtcclxuICAgICAgc25hcHNob3RNYXAuc2V0KGluZGV4LCBKU09OLnBhcnNlKEpTT04uc3RyaW5naWZ5KHJvd0NvbnRyb2wuZ2V0UmF3VmFsdWUoKSkpKTtcclxuICAgIH1cclxuXHJcbiAgICB0aGlzLmFycmF5RWRpdGluZ1Jvd3NbZm9ybU5hbWVdW2FycmF5UGF0aF0uYWRkKGluZGV4KTtcclxuICB9XHJcblxyXG4gIC8vIOehruiupOS/neWtmOaMh+WumuihjO+8iOmqjOivgemAmui/h+WImea4hemZpOW/q+eFp+W5tumAgOWHuue8lui+keeKtuaAge+8jOi/lOWbnuihjOaVsOaNru+8m+WQpuWImei/lOWbniBmYWxzZe+8iVxyXG4gIGNvbmZpcm1Sb3dFZGl0KFxyXG4gICAgZm9ybU5hbWU6IHN0cmluZyxcclxuICAgIGFycmF5UGF0aDogc3RyaW5nLFxyXG4gICAgaW5kZXg6IG51bWJlclxyXG4gICk6IFJlY29yZDxzdHJpbmcsIGFueT4gfCBmYWxzZSB7XHJcbiAgICBjb25zdCBmb3JtQXJyYXkgPSB0aGlzLmdldEZvcm1BcnJheShmb3JtTmFtZSwgYXJyYXlQYXRoKTtcclxuICAgIGlmICghZm9ybUFycmF5KSByZXR1cm4gZmFsc2U7XHJcblxyXG4gICAgY29uc3Qgcm93Q29udHJvbCA9IGZvcm1BcnJheS5hdChpbmRleCk7XHJcbiAgICBpZiAoIXJvd0NvbnRyb2wpIHtcclxuICAgICAgY29uc29sZS53YXJuKFxyXG4gICAgICAgIGBbQW50ZEZvcm1TZXJ2aWNlXSBjb25maXJtUm93RWRpdDogcm93ICR7aW5kZXh9IG5vdCBmb3VuZCBpbiBcIiR7YXJyYXlQYXRofVwiLmBcclxuICAgICAgKTtcclxuICAgICAgcmV0dXJuIGZhbHNlO1xyXG4gICAgfVxyXG5cclxuICAgIGlmIChyb3dDb250cm9sLmludmFsaWQpIHtcclxuICAgICAgdGhpcy5tYXJrQWxsQ29udHJvbHNBc0RpcnR5KHJvd0NvbnRyb2wsIHRydWUsIGZhbHNlKTtcclxuICAgICAgcmV0dXJuIGZhbHNlO1xyXG4gICAgfVxyXG5cclxuICAgIHRoaXMuX2Vuc3VyZUFycmF5U3RhdGUoZm9ybU5hbWUsIGFycmF5UGF0aCk7XHJcbiAgICB0aGlzLmFycmF5Um93U25hcHNob3RzW2Zvcm1OYW1lXVthcnJheVBhdGhdLmRlbGV0ZShpbmRleCk7XHJcbiAgICB0aGlzLmFycmF5RWRpdGluZ1Jvd3NbZm9ybU5hbWVdW2FycmF5UGF0aF0uZGVsZXRlKGluZGV4KTtcclxuXHJcbiAgICByZXR1cm4gdGhpcy5leGNsdWRlSW50ZXJuYWxGaWVsZHMocm93Q29udHJvbC5nZXRSYXdWYWx1ZSgpKTtcclxuICB9XHJcblxyXG4gIC8vIOWPlua2iOe8lui+keaMh+WumuihjO+8iOS7juW/q+eFp+aBouWkjeWAvO+8m+iLpeaXoOW/q+eFp+WImeivtOaYjuaYr+aWsOWinuihjO+8jOebtOaOpeWIoOmZpOivpeihjO+8iVxyXG4gIGNhbmNlbFJvd0VkaXQoZm9ybU5hbWU6IHN0cmluZywgYXJyYXlQYXRoOiBzdHJpbmcsIGluZGV4OiBudW1iZXIpOiB2b2lkIHtcclxuICAgIGNvbnN0IGZvcm1BcnJheSA9IHRoaXMuZ2V0Rm9ybUFycmF5KGZvcm1OYW1lLCBhcnJheVBhdGgpO1xyXG4gICAgaWYgKCFmb3JtQXJyYXkpIHJldHVybjtcclxuXHJcbiAgICB0aGlzLl9lbnN1cmVBcnJheVN0YXRlKGZvcm1OYW1lLCBhcnJheVBhdGgpO1xyXG4gICAgY29uc3Qgc25hcHNob3RNYXAgPSB0aGlzLmFycmF5Um93U25hcHNob3RzW2Zvcm1OYW1lXVthcnJheVBhdGhdO1xyXG5cclxuICAgIGlmIChzbmFwc2hvdE1hcC5oYXMoaW5kZXgpKSB7XHJcbiAgICAgIC8vIOW3suacieihjO+8muS7juW/q+eFp+aBouWkjeWAvFxyXG4gICAgICBjb25zdCBzbmFwc2hvdCA9IHNuYXBzaG90TWFwLmdldChpbmRleCk7XHJcbiAgICAgIGNvbnN0IHJvd0NvbnRyb2wgPSBmb3JtQXJyYXkuYXQoaW5kZXgpO1xyXG4gICAgICBpZiAocm93Q29udHJvbCkge1xyXG4gICAgICAgIHJvd0NvbnRyb2wucGF0Y2hWYWx1ZShzbmFwc2hvdCk7XHJcbiAgICAgICAgcm93Q29udHJvbC5tYXJrQXNQcmlzdGluZSgpO1xyXG4gICAgICAgIHJvd0NvbnRyb2wubWFya0FzVW50b3VjaGVkKCk7XHJcbiAgICAgIH1cclxuICAgICAgc25hcHNob3RNYXAuZGVsZXRlKGluZGV4KTtcclxuICAgICAgdGhpcy5hcnJheUVkaXRpbmdSb3dzW2Zvcm1OYW1lXVthcnJheVBhdGhdLmRlbGV0ZShpbmRleCk7XHJcbiAgICB9IGVsc2Uge1xyXG4gICAgICAvLyDmlrDlop7ooYzvvJrnm7TmjqXliKDpmaRcclxuICAgICAgdGhpcy5yZW1vdmVBcnJheVJvdyhmb3JtTmFtZSwgYXJyYXlQYXRoLCBpbmRleCk7XHJcbiAgICB9XHJcbiAgfVxyXG5cclxuICAvLyDmn6Xor6LmjIflrprooYzmmK/lkKblpITkuo7nvJbovpHnirbmgIFcclxuICBpc1Jvd0VkaXRpbmcoZm9ybU5hbWU6IHN0cmluZywgYXJyYXlQYXRoOiBzdHJpbmcsIGluZGV4OiBudW1iZXIpOiBib29sZWFuIHtcclxuICAgIHJldHVybiAoXHJcbiAgICAgIHRoaXMuYXJyYXlFZGl0aW5nUm93c1tmb3JtTmFtZV0/LlthcnJheVBhdGhdPy5oYXMoaW5kZXgpID8/IGZhbHNlXHJcbiAgICApO1xyXG4gIH1cclxuXHJcbiAgLy8g6I635Y+W5omA5pyJ5q2j5Zyo57yW6L6R55qE6KGM57Si5byV5YiX6KGoXHJcbiAgZ2V0RWRpdGluZ1Jvd0luZGljZXMoZm9ybU5hbWU6IHN0cmluZywgYXJyYXlQYXRoOiBzdHJpbmcpOiBudW1iZXJbXSB7XHJcbiAgICBjb25zdCBlZGl0aW5nU2V0ID0gdGhpcy5hcnJheUVkaXRpbmdSb3dzW2Zvcm1OYW1lXT8uW2FycmF5UGF0aF07XHJcbiAgICByZXR1cm4gZWRpdGluZ1NldCA/IEFycmF5LmZyb20oZWRpdGluZ1NldCkuc29ydCgoYSwgYikgPT4gYSAtIGIpIDogW107XHJcbiAgfVxyXG5cclxuICAvLyA9PT09PT09PT09PT09PT09PT09PSDlt6Xlhbfmlrnms5UgPT09PT09PT09PT09PT09PT09PT1cclxuXHJcbiAgLy8g6I635Y+W6KGo5Y2V57G75ZCNXHJcbiAgZ2V0Rm9ybUNsYXNzTmFtZShuYW1lOiBzdHJpbmcpOiBzdHJpbmcge1xyXG4gICAgcmV0dXJuIGAke3RoaXMuY2xhc3NQcmVmaXh9Y3VzdG9tLSR7bmFtZX0gYDtcclxuICB9XHJcblxyXG4gIC8vIOiuvue9riBDU1Mg5Y+Y6YeP5Yiw55uu5qCH5YWD57Sg77yI5pSv5oyB5oyB5LmF5YyW55uR5ZCs5Yqo5oCB5re75Yqg55qE5YWD57Sg77yJXHJcbiAgc2V0Q1NTVmFyaWFibGVzVG9UYXJnZXQobmFtZTogc3RyaW5nKTogdm9pZCB7XHJcbiAgICBjb25zdCBmb3JtQ29udGFpbmVyU2VsZWN0b3IgPSBgLiR7dGhpcy5nZXRGb3JtQ2xhc3NOYW1lKG5hbWUpfWA7XHJcbiAgICBjb25zdCBmb3JtQ29udGFpbmVyID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvcihcclxuICAgICAgZm9ybUNvbnRhaW5lclNlbGVjdG9yXHJcbiAgICApIGFzIEhUTUxFbGVtZW50O1xyXG5cclxuICAgIC8vIOWmguaenOWuueWZqOi/mOS4jeWtmOWcqO+8jOWPr+S7peeUqCBNdXRhdGlvbk9ic2VydmVyIOetieW+heWug+WHuueOsFxyXG4gICAgaWYgKCFmb3JtQ29udGFpbmVyKSB7XHJcbiAgICAgIGNvbnN0IG9ic2VydmVyID0gbmV3IE11dGF0aW9uT2JzZXJ2ZXIoKCkgPT4ge1xyXG4gICAgICAgIGNvbnN0IGNvbnRhaW5lciA9IGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3IoXHJcbiAgICAgICAgICBmb3JtQ29udGFpbmVyU2VsZWN0b3JcclxuICAgICAgICApIGFzIEhUTUxFbGVtZW50O1xyXG4gICAgICAgIGlmIChjb250YWluZXIpIHtcclxuICAgICAgICAgIGNvbnRhaW5lci5zdHlsZS5zZXRQcm9wZXJ0eShcIi0tbGFiZWwtd2lkdGhcIiwgdGhpcy5sYWJlbFdpZHRoKTtcclxuICAgICAgICAgIGNvbnRhaW5lci5zdHlsZS5zZXRQcm9wZXJ0eShcIi0tbGFiZWwtYWxpZ25cIiwgdGhpcy5sYWJlbEFsaWduKTtcclxuICAgICAgICAgIG9ic2VydmVyLmRpc2Nvbm5lY3QoKTtcclxuICAgICAgICB9XHJcbiAgICAgIH0pO1xyXG5cclxuICAgICAgb2JzZXJ2ZXIub2JzZXJ2ZShkb2N1bWVudC5ib2R5LCB7XHJcbiAgICAgICAgY2hpbGRMaXN0OiB0cnVlLFxyXG4gICAgICAgIHN1YnRyZWU6IHRydWUsXHJcbiAgICAgIH0pO1xyXG5cclxuICAgICAgLy8gMTDnp5LlkI7oh6rliqjmlq3lvIDvvIzpgb/lhY3lhoXlrZjms4TmvI9cclxuICAgICAgc2V0VGltZW91dCgoKSA9PiBvYnNlcnZlci5kaXNjb25uZWN0KCksIDEwMDAwKTtcclxuICAgICAgcmV0dXJuO1xyXG4gICAgfVxyXG5cclxuICAgIC8vIOWcqOWuueWZqOS4iuiuvue9riBDU1Mg5Y+Y6YePXHJcbiAgICBmb3JtQ29udGFpbmVyLnN0eWxlLnNldFByb3BlcnR5KFwiLS1sYWJlbC13aWR0aFwiLCB0aGlzLmxhYmVsV2lkdGgpO1xyXG4gICAgZm9ybUNvbnRhaW5lci5zdHlsZS5zZXRQcm9wZXJ0eShcIi0tbGFiZWwtYWxpZ25cIiwgdGhpcy5sYWJlbEFsaWduKTtcclxuICB9XHJcblxyXG4gIC8vID09PT09PT09PT09PT09PT09PT09IOengeacieaWueazlSA9PT09PT09PT09PT09PT09PT09PVxyXG5cclxuICAvLyDov4fmu6TlhoXpg6jlrZfmrrXvvIjpgJLlvZLlpITnkIblr7nosaHlkozmlbDnu4TvvIlcclxuICBwcml2YXRlIGV4Y2x1ZGVJbnRlcm5hbEZpZWxkcyh2YWx1ZTogYW55KTogYW55IHtcclxuICAgIGlmICh2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XHJcbiAgICAgIHJldHVybiB2YWx1ZTtcclxuICAgIH1cclxuXHJcbiAgICAvLyDnibnmrorlpITnkIYgRGF0ZSDlr7nosaHvvIznm7TmjqXov5Tlm57kuI3lgZrovazmjaJcclxuICAgIGlmICh2YWx1ZSBpbnN0YW5jZW9mIERhdGUpIHtcclxuICAgICAgcmV0dXJuIHZhbHVlO1xyXG4gICAgfVxyXG5cclxuICAgIGlmIChBcnJheS5pc0FycmF5KHZhbHVlKSkge1xyXG4gICAgICByZXR1cm4gdmFsdWUubWFwKChpdGVtKSA9PiB0aGlzLmV4Y2x1ZGVJbnRlcm5hbEZpZWxkcyhpdGVtKSk7XHJcbiAgICB9XHJcblxyXG4gICAgaWYgKHR5cGVvZiB2YWx1ZSAhPT0gXCJvYmplY3RcIikge1xyXG4gICAgICByZXR1cm4gdmFsdWU7XHJcbiAgICB9XHJcblxyXG4gICAgY29uc3QgZmlsdGVyZWQ6IGFueSA9IHt9O1xyXG4gICAgT2JqZWN0LmVudHJpZXModmFsdWUpLmZvckVhY2goKFtrZXksIHZhbF0pID0+IHtcclxuICAgICAgLy8g6L+H5ruk5LulIF9fIOW8gOWktOeahOWGhemDqOWtl+autVxyXG4gICAgICBpZiAoIWtleS5zdGFydHNXaXRoKFwiX19cIikpIHtcclxuICAgICAgICBmaWx0ZXJlZFtrZXldID0gdGhpcy5leGNsdWRlSW50ZXJuYWxGaWVsZHModmFsKTtcclxuICAgICAgfVxyXG4gICAgfSk7XHJcbiAgICByZXR1cm4gZmlsdGVyZWQ7XHJcbiAgfVxyXG5cclxuICAvLyDorr7nva7lgLzlj5jmm7TorqLpmIVcclxuICBwcml2YXRlIHNldHVwVmFsdWVDaGFuZ2VTdWJzY3JpcHRpb248VD4oXHJcbiAgICB0YXJnZXQ6IHsgdmFsdWVDaGFuZ2VzOiBhbnk7IHZhbHVlOiBhbnkgfSxcclxuICAgIGhhbmRsZXI6ICh2YWx1ZTogVCkgPT4gdm9pZCxcclxuICAgIG9wdGlvbnM/OiBXYXRjaE9wdGlvbnNcclxuICApOiBTdWJzY3JpcHRpb24ge1xyXG4gICAgbGV0IHZhbHVlQ2hhbmdlcyQgPSB0YXJnZXQudmFsdWVDaGFuZ2VzO1xyXG5cclxuICAgIGlmIChvcHRpb25zPy5kZWJvdW5jZSAhPSBudWxsKSB7XHJcbiAgICAgIHZhbHVlQ2hhbmdlcyQgPSB2YWx1ZUNoYW5nZXMkLnBpcGUoZGVib3VuY2VUaW1lKG9wdGlvbnMuZGVib3VuY2UpKTtcclxuICAgIH1cclxuXHJcbiAgICBpZiAob3B0aW9ucz8uZGlzdGluY3RVbnRpbENoYW5nZWQgIT09IGZhbHNlKSB7XHJcbiAgICAgIHZhbHVlQ2hhbmdlcyQgPSB2YWx1ZUNoYW5nZXMkLnBpcGUoZGlzdGluY3RVbnRpbENoYW5nZWQoKSk7XHJcbiAgICB9XHJcblxyXG4gICAgaWYgKG9wdGlvbnM/LmVtaXRJbml0aWFsKSB7XHJcbiAgICAgIGhhbmRsZXIodGFyZ2V0LnZhbHVlKTtcclxuICAgIH1cclxuXHJcbiAgICByZXR1cm4gdmFsdWVDaGFuZ2VzJC5zdWJzY3JpYmUoaGFuZGxlcik7XHJcbiAgfVxyXG59XHJcbiJdfQ==