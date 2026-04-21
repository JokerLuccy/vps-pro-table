import { Injectable } from "@angular/core";
import { v4 as uuidv4 } from "uuid";
import * as i0 from "@angular/core";
/** 数组型数据收集基础服务 */
export class ArrayFormService {
    constructor() {
        this.formStore = {};
    }
    /** 深度克隆值 */
    cloneValue(value) {
        if (value === null || value === undefined) {
            return value;
        }
        if (Array.isArray(value)) {
            return value.map((item) => this.cloneValue(item));
        }
        if (typeof value === "object") {
            const cloned = {};
            for (const key of Object.keys(value)) {
                cloned[key] = this.cloneValue(value[key]);
            }
            return cloned;
        }
        return value;
    }
    /** 比较两个值是否相等 */
    isEqual(a, b) {
        if (a === b)
            return true;
        if (a === null || b === null)
            return a === b;
        if (a === undefined || b === undefined)
            return a === b;
        if (typeof a !== typeof b)
            return false;
        if (Array.isArray(a) && Array.isArray(b)) {
            if (a.length !== b.length)
                return false;
            return a.every((item, index) => this.isEqual(item, b[index]));
        }
        if (typeof a === "object" && typeof b === "object") {
            const keysA = Object.keys(a);
            const keysB = Object.keys(b);
            if (keysA.length !== keysB.length)
                return false;
            return keysA.every((key) => this.isEqual(a[key], b[key]));
        }
        return false;
    }
    /** 创建行的初始值快照 */
    createRowSnapshot(row, fields) {
        const snapshot = {};
        fields.forEach((field) => {
            snapshot[field.name] = this.cloneValue(row[field.name]);
        });
        return snapshot;
    }
    /** 初始化数组数据，添加 uid 和 isEdit 字段 */
    initializeData(data) {
        return data.map((item) => this.enrichRow(item));
    }
    /** 为单行数据添加 uid 和 isEdit 字段 */
    enrichRow(row) {
        return {
            ...row,
            uid: row.uid || uuidv4(),
            isEdit: row.isEdit !== undefined ? row.isEdit : false,
            disabled: row.disabled !== undefined ? row.disabled : false,
        };
    }
    /** 新增一行数据 */
    addRow(data, defaultValues) {
        const newRow = {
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
    validateField(row, fieldName, config) {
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
    validateRow(row, config) {
        const results = {};
        config.fields.forEach((fieldConfig) => {
            results[fieldConfig.name] = this.validateField(row, fieldConfig.name, config);
        });
        return results;
    }
    /** 校验整个数组 */
    validateData(data, config) {
        const results = {};
        data.forEach((row) => {
            results[row.uid] = this.validateRow(row, config);
        });
        return results;
    }
    /** 注册表单到存储 */
    registerForm(formName, data, config) {
        const initializedData = this.initializeData(data);
        // 记录初始值快照
        const initialSnapshot = {};
        initializedData.forEach((row) => {
            initialSnapshot[row.uid] = this.createRowSnapshot(row, config.fields);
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
    getForm(formName) {
        return this.formStore[formName];
    }
    /** 从存储中获取表单数据 */
    getFormData(formName) {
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
    addRowToForm(formName, defaultValues) {
        const form = this.formStore[formName];
        if (!form) {
            return undefined;
        }
        const newRow = this.addRow(form.data, defaultValues);
        // 为新行记录初始值快照
        form.initialSnapshot[newRow.uid] = this.createRowSnapshot(newRow, form.config.fields);
        // 自动更新外部数组引用
        this.autoUpdateArrayReference(formName);
        return newRow;
    }
    /** 校验表单，自动标记所有字段为已触碰 */
    validateForm(formName) {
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
    enableEdit(formName, row) {
        const form = this.formStore[formName];
        if (form && row.uid) {
            // 保存编辑前的快照
            form.editingSnapshot[row.uid] = this.createRowSnapshot(row, form.config.fields);
        }
        row.isEdit = true;
    }
    /** 取消编辑，恢复到编辑前的数据 */
    disableEdit(formName, row) {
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
    confirmEdit(formName, row) {
        const form = this.formStore[formName];
        if (form && row.uid) {
            // 清理编辑快照（保留当前数据）
            if (form.editingSnapshot[row.uid]) {
                delete form.editingSnapshot[row.uid];
            }
            // 更新初始快照为当前值（用于后续 touched 检测）
            form.initialSnapshot[row.uid] = this.createRowSnapshot(row, form.config.fields);
            // 清除 touched 状态，基于新的 initialSnapshot 重新判断
            delete form.rowTouched[row.uid];
        }
        row.isEdit = false;
        row.isAdd = false;
    }
    /** 从表单中删除指定行 */
    deleteRowFromForm(formName, row) {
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
    isFieldTouched(form, row, fieldName) {
        // 整个表单已 touched（整个表单提交时）
        if (form.allTouched) {
            return true;
        }
        // 当前行已 touched（单行保存时）
        if (form.rowTouched[row.uid]) {
            return true;
        }
        // 检测当前值与初始值是否不同
        const initialValue = form.initialSnapshot[row.uid]?.[fieldName];
        const currentValue = row[fieldName];
        return !this.isEqual(initialValue, currentValue);
    }
    /** 校验指定行的指定字段，未修改时不显示校验状态 */
    validateFieldInRow(formName, row, fieldName) {
        const form = this.formStore[formName];
        if (!form) {
            return "";
        }
        const fieldConfig = form.config.fields.find((f) => f.name === fieldName);
        if (!fieldConfig) {
            return "";
        }
        // 执行校验
        let result = "";
        if (fieldConfig.validator) {
            result = fieldConfig.validator(row[fieldName], row, fieldName);
        }
        // 更新校验结果存储
        if (!form.validationResults) {
            form.validationResults = {};
        }
        if (!form.validationResults[row.uid]) {
            form.validationResults[row.uid] = {};
        }
        form.validationResults[row.uid][fieldName] = result;
        // 如果字段未被触碰，不显示校验状态
        if (!this.isFieldTouched(form, row, fieldName)) {
            return "";
        }
        return result ? "error" : "success";
    }
    /** 获取指定行指定字段的校验错误信息 */
    getFieldErrorMessage(formName, row, fieldName) {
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
    validateRowAllFields(formName, row) {
        const form = this.formStore[formName];
        if (!form || !row.uid) {
            return true;
        }
        // 更新初始快照为当前值
        form.initialSnapshot[row.uid] = this.createRowSnapshot(row, form.config.fields);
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
    autoUpdateArrayReference(formName) {
        const form = this.formStore[formName];
        if (!form || !form.config.targetObject || !form.config.arrayPropertyName) {
            return;
        }
        const newArray = form.data ? [...form.data] : [];
        // 更新目标对象的数组属性为新数组引用
        form.config.targetObject[form.config.arrayPropertyName] = newArray;
    }
    /** 是否有正在编辑的行 */
    hasEditingRow(formName) {
        const form = this.formStore[formName];
        if (!form) {
            return false;
        }
        return form.data.some((item) => item.isEdit);
    }
    // 销毁对应的表单
    destory(names) {
        names.forEach((name) => {
            if (this.formStore[name]) {
                // 清理表单数据
                delete this.formStore[name];
            }
        });
    }
    // 重置表单数组
    resetFormArray(name) {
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
    setFormData(formName, data) {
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
            form.initialSnapshot[row.uid] = this.createRowSnapshot(row, form.config.fields);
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
    static { this.ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: ArrayFormService, deps: [], target: i0.ɵɵFactoryTarget.Injectable }); }
    static { this.ɵprov = i0.ɵɵngDeclareInjectable({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: ArrayFormService, providedIn: "root" }); }
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: ArrayFormService, decorators: [{
            type: Injectable,
            args: [{
                    providedIn: "root",
                }]
        }], ctorParameters: function () { return []; } });
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYXJyYXktZm9ybS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3Byby10YWJsZS9zcmMvbGliL3BhZ2UtcHVibGljL2FycmF5LWZvcm0udHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IkFBQUEsT0FBTyxFQUFFLFVBQVUsRUFBRSxNQUFNLGVBQWUsQ0FBQztBQUMzQyxPQUFPLEVBQUUsRUFBRSxJQUFJLE1BQU0sRUFBRSxNQUFNLE1BQU0sQ0FBQzs7QUF3RHBDLGtCQUFrQjtBQUlsQixNQUFNLE9BQU8sZ0JBQWdCO0lBRzNCO1FBRlEsY0FBUyxHQUFtQixFQUFFLENBQUM7SUFFeEIsQ0FBQztJQUVoQixZQUFZO0lBQ0osVUFBVSxDQUFDLEtBQVU7UUFDM0IsSUFBSSxLQUFLLEtBQUssSUFBSSxJQUFJLEtBQUssS0FBSyxTQUFTLEVBQUU7WUFDekMsT0FBTyxLQUFLLENBQUM7U0FDZDtRQUNELElBQUksS0FBSyxDQUFDLE9BQU8sQ0FBQyxLQUFLLENBQUMsRUFBRTtZQUN4QixPQUFPLEtBQUssQ0FBQyxHQUFHLENBQUMsQ0FBQyxJQUFJLEVBQUUsRUFBRSxDQUFDLElBQUksQ0FBQyxVQUFVLENBQUMsSUFBSSxDQUFDLENBQUMsQ0FBQztTQUNuRDtRQUNELElBQUksT0FBTyxLQUFLLEtBQUssUUFBUSxFQUFFO1lBQzdCLE1BQU0sTUFBTSxHQUF3QixFQUFFLENBQUM7WUFDdkMsS0FBSyxNQUFNLEdBQUcsSUFBSSxNQUFNLENBQUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxFQUFFO2dCQUNwQyxNQUFNLENBQUMsR0FBRyxDQUFDLEdBQUcsSUFBSSxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQzthQUMzQztZQUNELE9BQU8sTUFBTSxDQUFDO1NBQ2Y7UUFDRCxPQUFPLEtBQUssQ0FBQztJQUNmLENBQUM7SUFFRCxnQkFBZ0I7SUFDUixPQUFPLENBQUMsQ0FBTSxFQUFFLENBQU07UUFDNUIsSUFBSSxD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QyxDQUFDO1FBRUgsaUJBQWlCO1FBQ2pCLElBQUksQ0FBQyxlQUFlLEdBQUcsRUFBRSxDQUFDO1FBQzFCLElBQUksQ0FBQyxpQkFBaUIsR0FBRyxFQUFFLENBQUM7UUFFNUIsbUJBQW1CO1FBQ25CLElBQUksQ0FBQyxVQUFVLEdBQUcsS0FBSyxDQUFDO1FBQ3hCLElBQUksQ0FBQyxVQUFVLEdBQUcsRUFBRSxDQUFDO1FBRXJCLHdCQUF3QjtRQUN4QixJQUFJLENBQUMsd0JBQXdCLENBQUMsUUFBUSxDQUFDLENBQUM7SUFDMUMsQ0FBQzsrR0FwZlUsZ0JBQWdCO21IQUFoQixnQkFBZ0IsY0FGZixNQUFNOzs0RkFFUCxnQkFBZ0I7a0JBSDVCLFVBQVU7bUJBQUM7b0JBQ1YsVUFBVSxFQUFFLE1BQU07aUJBQ25CIiwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHsgSW5qZWN0YWJsZSB9IGZyb20gXCJAYW5ndWxhci9jb3JlXCI7XHJcbmltcG9ydCB7IHY0IGFzIHV1aWR2NCB9IGZyb20gXCJ1dWlkXCI7XHJcblxyXG4vKiog5a2X5q615qCh6aqM57uT5p6c57G75Z6LICovXHJcbmV4cG9ydCB0eXBlIFZhbGlkYXRpb25SZXN1bHQgPSBzdHJpbmc7XHJcblxyXG4vKiog5a2X5q615qCh6aqM5pa55rOV57G75Z6LICovXHJcbmV4cG9ydCB0eXBlIEZpZWxkVmFsaWRhdG9yID0gKFxyXG4gIHZhbHVlOiBhbnksXHJcbiAgcm93OiBBcnJheUZvcm1Sb3csXHJcbiAgZmllbGROYW1lOiBzdHJpbmdcclxuKSA9PiBWYWxpZGF0aW9uUmVzdWx0O1xyXG5cclxuLyoqIOWtl+autemFjee9ruaOpeWPoyAqL1xyXG5leHBvcnQgaW50ZXJmYWNlIEZpZWxkQ29uZmlnIHtcclxuICBuYW1lOiBzdHJpbmc7XHJcbiAgdmFsaWRhdG9yPzogRmllbGRWYWxpZGF0b3I7XHJcbn1cclxuXHJcbi8qKiDmlbDnu4TooajljZXooYzmlbDmja7mjqXlj6MgKi9cclxuZXhwb3J0IGludGVyZmFjZSBBcnJheUZvcm1Sb3cge1xyXG4gIHVpZD86IHN0cmluZztcclxuICBpc0VkaXQ/OiBib29sZWFuO1xyXG4gIGlzQWRkPzogYm9vbGVhbjtcclxuICBkaXNhYmxlZD86IGJvb2xlYW47XHJcbiAgW2tleTogc3RyaW5nXTogYW55O1xyXG59XHJcblxyXG4vKiog5pWw57uE6KGo5Y2V6YWN572u5o6l5Y+jICovXHJcbmV4cG9ydCBpbnRlcmZhY2UgQXJyYXlGb3JtQ29uZmlnIHtcclxuICBmaWVsZHM6IEZpZWxkQ29uZmlnW107XHJcbiAgZGVmYXVsdFZhbHVlcz86IFJlY29yZDxzdHJpbmcsIGFueT47XHJcbiAgLy8g6Ieq5Yqo5pu05paw55uu5qCH5a+56LGh5ZKM5bGe5oCn5ZCN77yM55So5LqO6Kem5Y+RIEFuZ3VsYXIg5Y+Y5YyW5qOA5rWLXHJcbiAgdGFyZ2V0T2JqZWN0PzogUmVjb3JkPHN0cmluZywgYW55PjtcclxuICBhcnJheVByb3BlcnR5TmFtZT86IHN0cmluZztcclxufVxyXG5cclxuLyoqIOihqOWNleWtmOWCqOmhueaOpeWPoyAqL1xyXG5leHBvcnQgaW50ZXJmYWNlIEFycmF5Rm9ybVN0b3JlSXRlbSB7XHJcbiAgZGF0YTogQXJyYXlGb3JtUm93W107XHJcbiAgY29uZmlnOiBBcnJheUZvcm1Db25maWc7XHJcbiAgdmFsaWRhdGlvblJlc3VsdHM/OiBSZWNvcmQ8c3RyaW5nLCBSZWNvcmQ8c3RyaW5nLCBWYWxpZGF0aW9uUmVzdWx0Pj47XHJcbiAgLyoqIOWIneWni+WAvOW/q+eFp++8jOeUqOS6juiHquWKqOajgOa1i+Wtl+auteaYr+WQpuiiq+S/ruaUuSAqL1xyXG4gIGluaXRpYWxTbmFwc2hvdDogUmVjb3JkPHN0cmluZywgUmVjb3JkPHN0cmluZywgYW55Pj47XHJcbiAgLyoqIOe8lui+keaXtuW/q+eFp++8jOeUqOS6juWPlua2iOe8lui+keaXtuaBouWkjeaVsOaNriAqL1xyXG4gIGVkaXRpbmdTbmFwc2hvdDogUmVjb3JkPHN0cmluZywgUmVjb3JkPHN0cmluZywgYW55Pj47XHJcbiAgLyoqIOaYr+WQpuagh+iusOaJgOacieWtl+auteS4uuW3suinpueisO+8iOaVtOS4quihqOWNleaPkOS6pOaXtuiuvuS4uiB0cnVl77yJICovXHJcbiAgYWxsVG91Y2hlZDogYm9vbGVhbjtcclxuICAvKiog5q+P6KGM55qEIHRvdWNoZWQg54q25oCB77yI5Y2V6KGM5L+d5a2Y5pe26K6+5Li6IHRydWXvvIkgKi9cclxuICByb3dUb3VjaGVkOiBSZWNvcmQ8c3RyaW5nLCBib29sZWFuPjtcclxufVxyXG5cclxuLyoqIOihqOWNleWtmOWCqOaOpeWPoyAqL1xyXG5leHBvcnQgaW50ZXJmYWNlIEFycmF5Rm9ybVN0b3JlIHtcclxuICBbZm9ybU5hbWU6IHN0cmluZ106IEFycmF5Rm9ybVN0b3JlSXRlbTtcclxufVxyXG5cclxuLyoqIOaVsOe7hOWei+aVsOaNruaUtumbhuWfuuehgOacjeWKoSAqL1xyXG5ASW5qZWN0YWJsZSh7XHJcbiAgcHJvdmlkZWRJbjogXCJyb290XCIsXHJcbn0pXHJcbmV4cG9ydCBjbGFzcyBBcnJheUZvcm1TZXJ2aWNlIHtcclxuICBwcml2YXRlIGZvcm1TdG9yZTogQXJyYXlGb3JtU3RvcmUgPSB7fTtcclxuXHJcbiAgY29uc3RydWN0b3IoKSB7fVxyXG5cclxuICAvKiog5rex5bqm5YWL6ZqG5YC8ICovXHJcbiAgcHJpdmF0ZSBjbG9uZVZhbHVlKHZhbHVlOiBhbnkpOiBhbnkge1xyXG4gICAgaWYgKHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQpIHtcclxuICAgICAgcmV0dXJuIHZhbHVlO1xyXG4gICAgfVxyXG4gICAgaWYgKEFycmF5LmlzQXJyYXkodmFsdWUpKSB7XHJcbiAgICAgIHJldHVybiB2YWx1ZS5tYXAoKGl0ZW0pID0+IHRoaXMuY2xvbmVWYWx1ZShpdGVtKSk7XHJcbiAgICB9XHJcbiAgICBpZiAodHlwZW9mIHZhbHVlID09PSBcIm9iamVjdFwiKSB7XHJcbiAgICAgIGNvbnN0IGNsb25lZDogUmVjb3JkPHN0cmluZywgYW55PiA9IHt9O1xyXG4gICAgICBmb3IgKGNvbnN0IGtleSBvZiBPYmplY3Qua2V5cyh2YWx1ZSkpIHtcclxuICAgICAgICBjbG9uZWRba2V5XSA9IHRoaXMuY2xvbmVWYWx1ZSh2YWx1ZVtrZXldKTtcclxuICAgICAgfVxyXG4gICAgICByZXR1cm4gY2xvbmVkO1xyXG4gICAgfVxyXG4gICAgcmV0dXJuIHZhbHVlO1xyXG4gIH1cclxuXHJcbiAgLyoqIOavlOi+g+S4pOS4quWAvOaYr+WQpuebuOetiSAqL1xyXG4gIHByaXZhdGUgaXNFcXVhbChhOiBhbnksIGI6IGFueSk6IGJvb2xlYW4ge1xyXG4gICAgaWYgKGEgPT09IGIpIHJldHVybiB0cnVlO1xyXG4gICAgaWYgKGEgPT09IG51bGwgfHwgYiA9PT0gbnVsbCkgcmV0dXJuIGEgPT09IGI7XHJcbiAgICBpZiAoYSA9PT0gdW5kZWZpbmVkIHx8IGIgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGEgPT09IGI7XHJcbiAgICBpZiAodHlwZW9mIGEgIT09IHR5cGVvZiBiKSByZXR1cm4gZmFsc2U7XHJcblxyXG4gICAgaWYgKEFycmF5LmlzQXJyYXkoYSkgJiYgQXJyYXkuaXNBcnJheShiKSkge1xyXG4gICAgICBpZiAoYS5sZW5ndGggIT09IGIubGVuZ3RoKSByZXR1cm4gZmFsc2U7XHJcbiAgICAgIHJldHVybiBhLmV2ZXJ5KChpdGVtLCBpbmRleCkgPT4gdGhpcy5pc0VxdWFsKGl0ZW0sIGJbaW5kZXhdKSk7XHJcbiAgICB9XHJcblxyXG4gICAgaWYgKHR5cGVvZiBhID09PSBcIm9iamVjdFwiICYmIHR5cGVvZiBiID09PSBcIm9iamVjdFwiKSB7XHJcbiAgICAgIGNvbnN0IGtleXNBID0gT2JqZWN0LmtleXMoYSk7XHJcbiAgICAgIGNvbnN0IGtleXNCID0gT2JqZWN0LmtleXMoYik7XHJcbiAgICAgIGlmIChrZXlzQS5sZW5ndGggIT09IGtleXNCLmxlbmd0aCkgcmV0dXJuIGZhbHNlO1xyXG4gICAgICByZXR1cm4ga2V5c0EuZXZlcnkoKGtleSkgPT4gdGhpcy5pc0VxdWFsKGFba2V5XSwgYltrZXldKSk7XHJcbiAgICB9XHJcblxyXG4gICAgcmV0dXJuIGZhbHNlO1xyXG4gIH1cclxuXHJcbiAgLyoqIOWIm+W7uuihjOeahOWIneWni+WAvOW/q+eFpyAqL1xyXG4gIHByaXZhdGUgY3JlYXRlUm93U25hcHNob3QoXHJcbiAgICByb3c6IEFycmF5Rm9ybVJvdyxcclxuICAgIGZpZWxkczogRmllbGRDb25maWdbXVxyXG4gICk6IFJlY29yZDxzdHJpbmcsIGFueT4ge1xyXG4gICAgY29uc3Qgc25hcHNob3Q6IFJlY29yZDxzdHJpbmcsIGFueT4gPSB7fTtcclxuICAgIGZpZWxkcy5mb3JFYWNoKChmaWVsZCkgPT4ge1xyXG4gICAgICBzbmFwc2hvdFtmaWVsZC5uYW1lXSA9IHRoaXMuY2xvbmVWYWx1ZShyb3dbZmllbGQubmFtZV0pO1xyXG4gICAgfSk7XHJcbiAgICByZXR1cm4gc25hcHNob3Q7XHJcbiAgfVxyXG5cclxuICAvKiog5Yid5aeL5YyW5pWw57uE5pWw5o2u77yM5re75YqgIHVpZCDlkowgaXNFZGl0IOWtl+autSAqL1xyXG4gIHByaXZhdGUgaW5pdGlhbGl6ZURhdGEoZGF0YTogYW55W10pOiBBcnJheUZvcm1Sb3dbXSB7XHJcbiAgICByZXR1cm4gZGF0YS5tYXAoKGl0ZW0pID0+IHRoaXMuZW5yaWNoUm93KGl0ZW0pKTtcclxuICB9XHJcblxyXG4gIC8qKiDkuLrljZXooYzmlbDmja7mt7vliqAgdWlkIOWSjCBpc0VkaXQg5a2X5q61ICovXHJcbiAgcHJpdmF0ZSBlbnJpY2hSb3cocm93OiBhbnkpOiBBcnJheUZvcm1Sb3cge1xyXG4gICAgcmV0dXJuIHtcclxuICAgICAgLi4ucm93LFxyXG4gICAgICB1aWQ6IHJvdy51aWQgfHwgdXVpZHY0KCksXHJcbiAgICAgIGlzRWRpdDogcm93LmlzRWRpdCAhPT0gdW5kZWZpbmVkID8gcm93LmlzRWRpdCA6IGZhbHNlLFxyXG4gICAgICBkaXNhYmxlZDogcm93LmRpc2FibGVkICE9PSB1bmRlZmluZWQgPyByb3cuZGlzYWJsZWQgOiBmYWxzZSxcclxuICAgIH07XHJcbiAgfVxyXG5cclxuICAvKiog5paw5aKe5LiA6KGM5pWw5o2uICovXHJcbiAgcHJpdmF0ZSBhZGRSb3coXHJcbiAgICBkYXRhOiBBcnJheUZvcm1Sb3dbXSxcclxuICAgIGRlZmF1bHRWYWx1ZXM/OiBSZWNvcmQ8c3RyaW5nLCBhbnk+XHJcbiAgKTogQXJyYXlGb3JtUm93IHtcclxuICAgIGNvbnN0IG5ld1JvdzogQXJyYXlGb3JtUm93ID0ge1xyXG4gICAgICAuLi5kZWZhdWx0VmFsdWVzLFxyXG4gICAgICB1aWQ6IHV1aWR2NCgpLFxyXG4gICAgICBpc0VkaXQ6IHRydWUsXHJcbiAgICAgIGlzQWRkOiB0cnVlLFxyXG4gICAgICBkaXNhYmxlZDogZmFsc2UsXHJcbiAgICB9O1xyXG4gICAgZGF0YS5wdXNoKG5ld1Jvdyk7XHJcbiAgICByZXR1cm4gbmV3Um93O1xyXG4gIH1cclxuXHJcbiAgLyoqIOagoemqjOWNleS4quWtl+autSAqL1xyXG4gIHByaXZhdGUgdmFsaWRhdGVGaWVsZChcclxuICAgIHJvdzogQXJyYXlGb3JtUm93LFxyXG4gICAgZmllbGROYW1lOiBzdHJpbmcsXHJcbiAgICBjb25maWc6IEFycmF5Rm9ybUNvbmZpZ1xyXG4gICk6IFZhbGlkYXRpb25SZXN1bHQge1xyXG4gICAgY29uc3QgZmllbGRDb25maWcgPSBjb25maWcuZmllbGRzLmZpbmQoKGYpID0+IGYubmFtZSA9PT0gZmllbGROYW1lKTtcclxuXHJcbiAgICBpZiAoIWZpZWxkQ29uZmlnKSB7XHJcbiAgICAgIHJldHVybiBcIlwiO1xyXG4gICAgfVxyXG5cclxuICAgIGlmIChmaWVsZENvbmZpZy52YWxpZGF0b3IpIHtcclxuICAgICAgcmV0dXJuIGZpZWxkQ29uZmlnLnZhbGlkYXRvcihyb3dbZmllbGROYW1lXSwgcm93LCBmaWVsZE5hbWUpO1xyXG4gICAgfVxyXG5cclxuICAgIHJldHVybiBcIlwiO1xyXG4gIH1cclxuXHJcbiAgLyoqIOagoemqjOaVtOihjOaVsOaNriAqL1xyXG4gIHByaXZhdGUgdmFsaWRhdGVSb3coXHJcbiAgICByb3c6IEFycmF5Rm9ybVJvdyxcclxuICAgIGNvbmZpZzogQXJyYXlGb3JtQ29uZmlnXHJcbiAgKTogUmVjb3JkPHN0cmluZywgVmFsaWRhdGlvblJlc3VsdD4ge1xyXG4gICAgY29uc3QgcmVzdWx0czogUmVjb3JkPHN0cmluZywgVmFsaWRhdGlvblJlc3VsdD4gPSB7fTtcclxuXHJcbiAgICBjb25maWcuZmllbGRzLmZvckVhY2goKGZpZWxkQ29uZmlnKSA9PiB7XHJcbiAgICAgIHJlc3VsdHNbZmllbGRDb25maWcubmFtZV0gPSB0aGlzLnZhbGlkYXRlRmllbGQoXHJcbiAgICAgICAgcm93LFxyXG4gICAgICAgIGZpZWxkQ29uZmlnLm5hbWUsXHJcbiAgICAgICAgY29uZmlnXHJcbiAgICAgICk7XHJcbiAgICB9KTtcclxuXHJcbiAgICByZXR1cm4gcmVzdWx0cztcclxuICB9XHJcblxyXG4gIC8qKiDmoKHpqozmlbTkuKrmlbDnu4QgKi9cclxuICBwcml2YXRlIHZhbGlkYXRlRGF0YShcclxuICAgIGRhdGE6IEFycmF5Rm9ybVJvd1tdLFxyXG4gICAgY29uZmlnOiBBcnJheUZvcm1Db25maWdcclxuICApOiBSZWNvcmQ8c3RyaW5nLCBSZWNvcmQ8c3RyaW5nLCBWYWxpZGF0aW9uUmVzdWx0Pj4ge1xyXG4gICAgY29uc3QgcmVzdWx0czogUmVjb3JkPHN0cmluZywgUmVjb3JkPHN0cmluZywgVmFsaWRhdGlvblJlc3VsdD4+ID0ge307XHJcblxyXG4gICAgZGF0YS5mb3JFYWNoKChyb3cpID0+IHtcclxuICAgICAgcmVzdWx0c1tyb3cudWlkXSA9IHRoaXMudmFsaWRhdGVSb3cocm93LCBjb25maWcpO1xyXG4gICAgfSk7XHJcblxyXG4gICAgcmV0dXJuIHJlc3VsdHM7XHJcbiAgfVxyXG5cclxuICAvKiog5rOo5YaM6KGo5Y2V5Yiw5a2Y5YKoICovXHJcbiAgcmVnaXN0ZXJGb3JtKFxyXG4gICAgZm9ybU5hbWU6IHN0cmluZyxcclxuICAgIGRhdGE6IEFycmF5Rm9ybVJvd1tdLFxyXG4gICAgY29uZmlnOiBBcnJheUZvcm1Db25maWdcclxuICApOiB2b2lkIHtcclxuICAgIGNvbnN0IGluaXRpYWxpemVkRGF0YSA9IHRoaXMuaW5pdGlhbGl6ZURhdGEoZGF0YSk7XHJcblxyXG4gICAgLy8g6K6w5b2V5Yid5aeL5YC85b+r54WnXHJcbiAgICBjb25zdCBpbml0aWFsU25hcHNob3Q6IFJlY29yZDxzdHJpbmcsIFJlY29yZDxzdHJpbmcsIGFueT4+ID0ge307XHJcbiAgICBpbml0aWFsaXplZERhdGEuZm9yRWFjaCgocm93KSA9PiB7XHJcbiAgICAgIGluaXRpYWxTbmFwc2hvdFtyb3cudWlkIV0gPSB0aGlzLmNyZWF0ZVJvd1NuYXBzaG90KHJvdywgY29uZmlnLmZpZWxkcyk7XHJcbiAgICB9KTtcclxuXHJcbiAgICB0aGlzLmZvcm1TdG9yZVtmb3JtTmFtZV0gPSB7XHJcbiAgICAgIGRhdGE6IGluaXRpYWxpemVkRGF0YSxcclxuICAgICAgY29uZmlnLFxyXG4gICAgICB2YWxpZGF0aW9uUmVzdWx0czoge30sXHJcbiAgICAgIGluaXRpYWxTbmFwc2hvdCxcclxuICAgICAgZWRpdGluZ1NuYXBzaG90OiB7fSxcclxuICAgICAgYWxsVG91Y2hlZDogZmFsc2UsXHJcbiAgICAgIHJvd1RvdWNoZWQ6IHt9LFxyXG4gICAgfTtcclxuICAgIC8vIOWmguaenOmFjee9ruS6huiHquWKqOabtOaWsO+8jOeri+WNs+abtOaWsOS4gOasoVxyXG4gICAgdGhpcy5hdXRvVXBkYXRlQXJyYXlSZWZlcmVuY2UoZm9ybU5hbWUpO1xyXG4gIH1cclxuXHJcbiAgLyoqIOS7juWtmOWCqOS4reiOt+WPluihqOWNlSAqL1xyXG4gIGdldEZvcm0oZm9ybU5hbWU6IHN0cmluZyk6IEFycmF5Rm9ybVN0b3JlSXRlbSB8IHVuZGVmaW5lZCB7XHJcbiAgICByZXR1cm4gdGhpcy5mb3JtU3RvcmVbZm9ybU5hbWVdO1xyXG4gIH1cclxuXHJcbiAgLyoqIOS7juWtmOWCqOS4reiOt+WPluihqOWNleaVsOaNriAqL1xyXG4gIGdldEZvcm1EYXRhKFxyXG4gICAgZm9ybU5hbWU6IHN0cmluZ1xyXG4gICk6XHJcbiAgICB8IEFycmF5PFBpY2s8QXJyYXlGb3JtUm93LCBcInVpZFwiIHwgXCJpc0VkaXRcIiB8IFwiaXNBZGRcIiB8IGtleW9mIEFycmF5Rm9ybVJvdz4+XHJcbiAgICB8IHVuZGVmaW5lZCB7XHJcbiAgICBjb25zdCBmb3JtID0gdGhpcy5mb3JtU3RvcmVbZm9ybU5hbWVdO1xyXG4gICAgaWYgKCFmb3JtKSB7XHJcbiAgICAgIHJldHVybiB1bmRlZmluZWQ7XHJcbiAgICB9XHJcbiAgICByZXR1cm4gZm9ybS5kYXRhLm1hcCgoaXRlbSkgPT4ge1xyXG4gICAgICBkZWxldGUgaXRlbS5pc0VkaXQ7XHJcbiAgICAgIGRlbGV0ZSBpdGVtLmlzQWRkO1xyXG4gICAgICBkZWxldGUgaXRlbS51aWQ7XHJcbiAgICAgIGRlbGV0ZSBpdGVtLmRpc2FibGVkO1xyXG4gICAgICByZXR1cm4gaXRlbTtcclxuICAgIH0pO1xyXG4gIH1cclxuXHJcbiAgLyoqIOWQkeihqOWNlea3u+WKoOihjCAqL1xyXG4gIGFkZFJvd1RvRm9ybShcclxuICAgIGZvcm1OYW1lOiBzdHJpbmcsXHJcbiAgICBkZWZhdWx0VmFsdWVzPzogUmVjb3JkPHN0cmluZywgYW55PlxyXG4gICk6IEFycmF5Rm9ybVJvdyB8IHVuZGVmaW5lZCB7XHJcbiAgICBjb25zdCBmb3JtID0gdGhpcy5mb3JtU3RvcmVbZm9ybU5hbWVdO1xyXG4gICAgaWYgKCFmb3JtKSB7XHJcbiAgICAgIHJldHVybiB1bmRlZmluZWQ7XHJcbiAgICB9XHJcbiAgICBjb25zdCBuZXdSb3cgPSB0aGlzLmFkZFJvdyhmb3JtLmRhdGEsIGRlZmF1bHRWYWx1ZXMpO1xyXG4gICAgLy8g5Li65paw6KGM6K6w5b2V5Yid5aeL5YC85b+r54WnXHJcbiAgICBmb3JtLmluaXRpYWxTbmFwc2hvdFtuZXdSb3cudWlkIV0gPSB0aGlzLmNyZWF0ZVJvd1NuYXBzaG90KFxyXG4gICAgICBuZXdSb3csXHJcbiAgICAgIGZvcm0uY29uZmlnLmZpZWxkc1xyXG4gICAgKTtcclxuICAgIC8vIOiHquWKqOabtOaWsOWklumDqOaVsOe7hOW8leeUqFxyXG4gICAgdGhpcy5hdXRvVXBkYXRlQXJyYXlSZWZlcmVuY2UoZm9ybU5hbWUpO1xyXG4gICAgcmV0dXJuIG5ld1JvdztcclxuICB9XHJcblxyXG4gIC8qKiDmoKHpqozooajljZXvvIzoh6rliqjmoIforrDmiYDmnInlrZfmrrXkuLrlt7Lop6bnorAgKi9cclxuICB2YWxpZGF0ZUZvcm0oZm9ybU5hbWU6IHN0cmluZyk6IGJvb2xlYW4ge1xyXG4gICAgY29uc3QgZm9ybSA9IHRoaXMuZm9ybVN0b3JlW2Zvcm1OYW1lXTtcclxuICAgIGlmICghZm9ybSkge1xyXG4gICAgICByZXR1cm4gdHJ1ZTtcclxuICAgIH1cclxuICAgIC8vIOagh+iusOaJgOacieWtl+auteS4uuW3suinpueisFxyXG4gICAgZm9ybS5hbGxUb3VjaGVkID0gdHJ1ZTtcclxuICAgIGNvbnN0IHJlc3VsdHMgPSB0aGlzLnZhbGlkYXRlRGF0YShmb3JtLmRhdGEsIGZvcm0uY29uZmlnKTtcclxuICAgIGZvcm0udmFsaWRhdGlvblJlc3VsdHMgPSByZXN1bHRzO1xyXG5cclxuICAgIC8vIOajgOafpeaYr+WQpuacieS7u+S9lemUmeivr1xyXG4gICAgZm9yIChjb25zdCB1aWQgb2YgT2JqZWN0LmtleXMocmVzdWx0cykpIHtcclxuICAgICAgZm9yIChjb25zdCBmaWVsZE5hbWUgb2YgT2JqZWN0LmtleXMocmVzdWx0c1t1aWRdKSkge1xyXG4gICAgICAgIGlmIChyZXN1bHRzW3VpZF1bZmllbGROYW1lXSkge1xyXG4gICAgICAgICAgcmV0dXJuIGZhbHNlO1xyXG4gICAgICAgIH1cclxuICAgICAgfVxyXG4gICAgfVxyXG4gICAgcmV0dXJuIHRydWU7XHJcbiAgfVxyXG5cclxuICAvKiog5byA5ZCv57yW6L6R5qih5byP77yM5L+d5a2Y5b+r54Wn55So5LqO5Y+W5raI5oGi5aSNICovXHJcbiAgZW5hYmxlRWRpdChmb3JtTmFtZTogc3RyaW5nLCByb3c6IEFycmF5Rm9ybVJvdyk6IHZvaWQge1xyXG4gICAgY29uc3QgZm9ybSA9IHRoaXMuZm9ybVN0b3JlW2Zvcm1OYW1lXTtcclxuICAgIGlmIChmb3JtICYmIHJvdy51aWQpIHtcclxuICAgICAgLy8g5L+d5a2Y57yW6L6R5YmN55qE5b+r54WnXHJcbiAgICAgIGZvcm0uZWRpdGluZ1NuYXBzaG90W3Jvdy51aWRdID0gdGhpcy5jcmVhdGVSb3dTbmFwc2hvdChcclxuICAgICAgICByb3csXHJcbiAgICAgICAgZm9ybS5jb25maWcuZmllbGRzXHJcbiAgICAgICk7XHJcbiAgICB9XHJcbiAgICByb3cuaXNFZGl0ID0gdHJ1ZTtcclxuICB9XHJcblxyXG4gIC8qKiDlj5bmtojnvJbovpHvvIzmgaLlpI3liLDnvJbovpHliY3nmoTmlbDmja4gKi9cclxuICBkaXNhYmxlRWRpdChmb3JtTmFtZTogc3RyaW5nLCByb3c6IEFycmF5Rm9ybVJvdyk6IHZvaWQge1xyXG4gICAgY29uc3QgZm9ybSA9IHRoaXMuZm9ybVN0b3JlW2Zvcm1OYW1lXTtcclxuICAgIGlmIChmb3JtICYmIHJvdy51aWQgJiYgZm9ybS5lZGl0aW5nU25hcHNob3Rbcm93LnVpZF0pIHtcclxuICAgICAgLy8g5oGi5aSN57yW6L6R5YmN55qE5pWw5o2uXHJcbiAgICAgIGNvbnN0IHNuYXBzaG90ID0gZm9ybS5lZGl0aW5nU25hcHNob3Rbcm93LnVpZF07XHJcbiAgICAgIGZvcm0uY29uZmlnLmZpZWxkcy5mb3JFYWNoKChmaWVsZCkgPT4ge1xyXG4gICAgICAgIHJvd1tmaWVsZC5uYW1lXSA9IHRoaXMuY2xvbmVWYWx1ZShzbmFwc2hvdFtmaWVsZC5uYW1lXSk7XHJcbiAgICAgIH0pO1xyXG4gICAgICAvLyDmm7TmlrDliJ3lp4vlv6vnhafkuLrmgaLlpI3lkI7nmoTlgLzvvIzmtojpmaQgdG91Y2hlZCDnirbmgIFcclxuICAgICAgZm9ybS5pbml0aWFsU25hcHNob3Rbcm93LnVpZF0gPSB0aGlzLmNsb25lVmFsdWUoc25hcHNob3QpO1xyXG4gICAgICAvLyDmuIXnkIbnvJbovpHlv6vnhaflkowgdG91Y2hlZCDnirbmgIFcclxuICAgICAgZGVsZXRlIGZvcm0uZWRpdGluZ1NuYXBzaG90W3Jvdy51aWRdO1xyXG4gICAgICBkZWxldGUgZm9ybS5yb3dUb3VjaGVkW3Jvdy51aWRdO1xyXG4gICAgICAvLyDmuIXnkIbor6XooYznmoTmoKHpqoznu5PmnpxcclxuICAgICAgaWYgKGZvcm0udmFsaWRhdGlvblJlc3VsdHMpIHtcclxuICAgICAgICBkZWxldGUgZm9ybS52YWxpZGF0aW9uUmVzdWx0c1tyb3cudWlkXTtcclxuICAgICAgfVxyXG4gICAgfVxyXG4gICAgcm93LmlzRWRpdCA9IGZhbHNlO1xyXG4gIH1cclxuXHJcbiAgLyoqIOehruiupOe8lui+ke+8jOS/neeVmeS/ruaUueWQjueahOaVsOaNriAqL1xyXG4gIGNvbmZpcm1FZGl0KGZvcm1OYW1lOiBzdHJpbmcsIHJvdzogQXJyYXlGb3JtUm93KTogdm9pZCB7XHJcbiAgICBjb25zdCBmb3JtID0gdGhpcy5mb3JtU3RvcmVbZm9ybU5hbWVdO1xyXG4gICAgaWYgKGZvcm0gJiYgcm93LnVpZCkge1xyXG4gICAgICAvLyDmuIXnkIbnvJbovpHlv6vnhafvvIjkv53nlZnlvZPliY3mlbDmja7vvIlcclxuICAgICAgaWYgKGZvcm0uZWRpdGluZ1NuYXBzaG90W3Jvdy51aWRdKSB7XHJcbiAgICAgICAgZGVsZXRlIGZvcm0uZWRpdGluZ1NuYXBzaG90W3Jvdy51aWRdO1xyXG4gICAgICB9XHJcbiAgICAgIC8vIOabtOaWsOWIneWni+W/q+eFp+S4uuW9k+WJjeWAvO+8iOeUqOS6juWQjue7rSB0b3VjaGVkIOajgOa1i++8iVxyXG4gICAgICBmb3JtLmluaXRpYWxTbmFwc2hvdFtyb3cudWlkXSA9IHRoaXMuY3JlYXRlUm93U25hcHNob3QoXHJcbiAgICAgICAgcm93LFxyXG4gICAgICAgIGZvcm0uY29uZmlnLmZpZWxkc1xyXG4gICAgICApO1xyXG4gICAgICAvLyDmuIXpmaQgdG91Y2hlZCDnirbmgIHvvIzln7rkuo7mlrDnmoQgaW5pdGlhbFNuYXBzaG90IOmHjeaWsOWIpOaWrVxyXG4gICAgICBkZWxldGUgZm9ybS5yb3dUb3VjaGVkW3Jvdy51aWRdO1xyXG4gICAgfVxyXG4gICAgcm93LmlzRWRpdCA9IGZhbHNlO1xyXG4gICAgcm93LmlzQWRkID0gZmFsc2U7XHJcbiAgfVxyXG5cclxuICAvKiog5LuO6KGo5Y2V5Lit5Yig6Zmk5oyH5a6a6KGMICovXHJcbiAgZGVsZXRlUm93RnJvbUZvcm0oZm9ybU5hbWU6IHN0cmluZywgcm93OiBBcnJheUZvcm1Sb3cpOiBib29sZWFuIHtcclxuICAgIGNvbnN0IGZvcm0gPSB0aGlzLmZvcm1TdG9yZVtmb3JtTmFtZV07XHJcbiAgICBpZiAoIWZvcm0gfHwgIXJvdy51aWQpIHtcclxuICAgICAgcmV0dXJuIGZhbHNlO1xyXG4gICAgfVxyXG4gICAgY29uc3QgaW5kZXggPSBmb3JtLmRhdGEuZmluZEluZGV4KChpdGVtKSA9PiBpdGVtLnVpZCA9PT0gcm93LnVpZCk7XHJcbiAgICBpZiAoaW5kZXggPT09IC0xKSB7XHJcbiAgICAgIHJldHVybiBmYWxzZTtcclxuICAgIH1cclxuICAgIGZvcm0uZGF0YS5zcGxpY2UoaW5kZXgsIDEpO1xyXG4gICAgLy8g5riF55CG6K+l6KGM55qE5omA5pyJ5b+r54Wn44CBdG91Y2hlZCDnirbmgIHlkozmoKHpqoznu5PmnpxcclxuICAgIGRlbGV0ZSBmb3JtLmluaXRpYWxTbmFwc2hvdFtyb3cudWlkXTtcclxuICAgIGRlbGV0ZSBmb3JtLmVkaXRpbmdTbmFwc2hvdFtyb3cudWlkXTtcclxuICAgIGRlbGV0ZSBmb3JtLnJvd1RvdWNoZWRbcm93LnVpZF07XHJcbiAgICBpZiAoZm9ybS52YWxpZGF0aW9uUmVzdWx0cykge1xyXG4gICAgICBkZWxldGUgZm9ybS52YWxpZGF0aW9uUmVzdWx0c1tyb3cudWlkXTtcclxuICAgIH1cclxuICAgIC8vIOiHquWKqOabtOaWsOWklumDqOaVsOe7hOW8leeUqFxyXG4gICAgdGhpcy5hdXRvVXBkYXRlQXJyYXlSZWZlcmVuY2UoZm9ybU5hbWUpO1xyXG4gICAgcmV0dXJuIHRydWU7XHJcbiAgfVxyXG5cclxuICAvKiog5qOA5rWL5a2X5q615piv5ZCm5bey6KKr6Kem56KwICovXHJcbiAgcHJpdmF0ZSBpc0ZpZWxkVG91Y2hlZChcclxuICAgIGZvcm06IEFycmF5Rm9ybVN0b3JlSXRlbSxcclxuICAgIHJvdzogQXJyYXlGb3JtUm93LFxyXG4gICAgZmllbGROYW1lOiBzdHJpbmdcclxuICApOiBib29sZWFuIHtcclxuICAgIC8vIOaVtOS4quihqOWNleW3siB0b3VjaGVk77yI5pW05Liq6KGo5Y2V5o+Q5Lqk5pe277yJXHJcbiAgICBpZiAoZm9ybS5hbGxUb3VjaGVkKSB7XHJcbiAgICAgIHJldHVybiB0cnVlO1xyXG4gICAgfVxyXG4gICAgLy8g5b2T5YmN6KGM5beyIHRvdWNoZWTvvIjljZXooYzkv53lrZjml7bvvIlcclxuICAgIGlmIChmb3JtLnJvd1RvdWNoZWRbcm93LnVpZCFdKSB7XHJcbiAgICAgIHJldHVybiB0cnVlO1xyXG4gICAgfVxyXG4gICAgLy8g5qOA5rWL5b2T5YmN5YC85LiO5Yid5aeL5YC85piv5ZCm5LiN5ZCMXHJcbiAgICBjb25zdCBpbml0aWFsVmFsdWUgPSBmb3JtLmluaXRpYWxTbmFwc2hvdFtyb3cudWlkIV0/LltmaWVsZE5hbWVdO1xyXG4gICAgY29uc3QgY3VycmVudFZhbHVlID0gcm93W2ZpZWxkTmFtZV07XHJcbiAgICByZXR1cm4gIXRoaXMuaXNFcXVhbChpbml0aWFsVmFsdWUsIGN1cnJlbnRWYWx1ZSk7XHJcbiAgfVxyXG5cclxuICAvKiog5qCh6aqM5oyH5a6a6KGM55qE5oyH5a6a5a2X5q6177yM5pyq5L+u5pS55pe25LiN5pi+56S65qCh6aqM54q25oCBICovXHJcbiAgdmFsaWRhdGVGaWVsZEluUm93KFxyXG4gICAgZm9ybU5hbWU6IHN0cmluZyxcclxuICAgIHJvdzogQXJyYXlGb3JtUm93LFxyXG4gICAgZmllbGROYW1lOiBzdHJpbmdcclxuICApOiBcInN1Y2Nlc3NcIiB8IFwiZXJyb3JcIiB8IFwiXCIge1xyXG4gICAgY29uc3QgZm9ybSA9IHRoaXMuZm9ybVN0b3JlW2Zvcm1OYW1lXTtcclxuICAgIGlmICghZm9ybSkge1xyXG4gICAgICByZXR1cm4gXCJcIjtcclxuICAgIH1cclxuXHJcbiAgICBjb25zdCBmaWVsZENvbmZpZyA9IGZvcm0uY29uZmlnLmZpZWxkcy5maW5kKChmKSA9PiBmLm5hbWUgPT09IGZpZWxkTmFtZSk7XHJcbiAgICBpZiAoIWZpZWxkQ29uZmlnKSB7XHJcbiAgICAgIHJldHVybiBcIlwiO1xyXG4gICAgfVxyXG5cclxuICAgIC8vIOaJp+ihjOagoemqjFxyXG4gICAgbGV0IHJlc3VsdDogVmFsaWRhdGlvblJlc3VsdCA9IFwiXCI7XHJcbiAgICBpZiAoZmllbGRDb25maWcudmFsaWRhdG9yKSB7XHJcbiAgICAgIHJlc3VsdCA9IGZpZWxkQ29uZmlnLnZhbGlkYXRvcihyb3dbZmllbGROYW1lXSwgcm93LCBmaWVsZE5hbWUpO1xyXG4gICAgfVxyXG5cclxuICAgIC8vIOabtOaWsOagoemqjOe7k+aenOWtmOWCqFxyXG4gICAgaWYgKCFmb3JtLnZhbGlkYXRpb25SZXN1bHRzKSB7XHJcbiAgICAgIGZvcm0udmFsaWRhdGlvblJlc3VsdHMgPSB7fTtcclxuICAgIH1cclxuICAgIGlmICghZm9ybS52YWxpZGF0aW9uUmVzdWx0c1tyb3cudWlkIV0pIHtcclxuICAgICAgZm9ybS52YWxpZGF0aW9uUmVzdWx0c1tyb3cudWlkIV0gPSB7fTtcclxuICAgIH1cclxuICAgIGZvcm0udmFsaWRhdGlvblJlc3VsdHNbcm93LnVpZCFdW2ZpZWxkTmFtZV0gPSByZXN1bHQ7XHJcblxyXG4gICAgLy8g5aaC5p6c5a2X5q615pyq6KKr6Kem56Kw77yM5LiN5pi+56S65qCh6aqM54q25oCBXHJcbiAgICBpZiAoIXRoaXMuaXNGaWVsZFRvdWNoZWQoZm9ybSwgcm93LCBmaWVsZE5hbWUpKSB7XHJcbiAgICAgIHJldHVybiBcIlwiO1xyXG4gICAgfVxyXG5cclxuICAgIHJldHVybiByZXN1bHQgPyBcImVycm9yXCIgOiBcInN1Y2Nlc3NcIjtcclxuICB9XHJcblxyXG4gIC8qKiDojrflj5bmjIflrprooYzmjIflrprlrZfmrrXnmoTmoKHpqozplJnor6/kv6Hmga8gKi9cclxuICBnZXRGaWVsZEVycm9yTWVzc2FnZShcclxuICAgIGZvcm1OYW1lOiBzdHJpbmcsXHJcbiAgICByb3c6IEFycmF5Rm9ybVJvdyxcclxuICAgIGZpZWxkTmFtZTogc3RyaW5nXHJcbiAgKTogc3RyaW5nIHtcclxuICAgIGNvbnN0IGZvcm0gPSB0aGlzLmZvcm1TdG9yZVtmb3JtTmFtZV07XHJcbiAgICBpZiAoIWZvcm0gfHwgIXJvdy51aWQpIHtcclxuICAgICAgcmV0dXJuIFwiXCI7XHJcbiAgICB9XHJcbiAgICAvLyDlpoLmnpzlrZfmrrXmnKrooqvop6bnorDvvIzkuI3mmL7npLrplJnor6/kv6Hmga9cclxuICAgIGlmICghdGhpcy5pc0ZpZWxkVG91Y2hlZChmb3JtLCByb3csIGZpZWxkTmFtZSkpIHtcclxuICAgICAgcmV0dXJuIFwiXCI7XHJcbiAgICB9XHJcbiAgICByZXR1cm4gZm9ybS52YWxpZGF0aW9uUmVzdWx0cz8uW3Jvdy51aWRdPy5bZmllbGROYW1lXSB8fCBcIlwiO1xyXG4gIH1cclxuXHJcbiAgLyoqIOagoemqjOaMh+WumuihjOeahOaJgOacieWtl+autSAqL1xyXG4gIHZhbGlkYXRlUm93QWxsRmllbGRzKGZvcm1OYW1lOiBzdHJpbmcsIHJvdzogQXJyYXlGb3JtUm93KTogYm9vbGVhbiB7XHJcbiAgICBjb25zdCBmb3JtID0gdGhpcy5mb3JtU3RvcmVbZm9ybU5hbWVdO1xyXG4gICAgaWYgKCFmb3JtIHx8ICFyb3cudWlkKSB7XHJcbiAgICAgIHJldHVybiB0cnVlO1xyXG4gICAgfVxyXG5cclxuICAgIC8vIOabtOaWsOWIneWni+W/q+eFp+S4uuW9k+WJjeWAvFxyXG4gICAgZm9ybS5pbml0aWFsU25hcHNob3Rbcm93LnVpZF0gPSB0aGlzLmNyZWF0ZVJvd1NuYXBzaG90KFxyXG4gICAgICByb3csXHJcbiAgICAgIGZvcm0uY29uZmlnLmZpZWxkc1xyXG4gICAgKTtcclxuICAgIC8vIOagh+iusOW9k+WJjeihjOS4uiB0b3VjaGVk77yI5Y+q5b2x5ZON5b2T5YmN6KGM77yM5LiN5b2x5ZON5YW25LuW6KGM77yJXHJcbiAgICBmb3JtLnJvd1RvdWNoZWRbcm93LnVpZF0gPSB0cnVlO1xyXG5cclxuICAgIGxldCBoYXNFcnJvciA9IGZhbHNlO1xyXG5cclxuICAgIGZvcm0uY29uZmlnLmZpZWxkcy5mb3JFYWNoKChmaWVsZENvbmZpZykgPT4ge1xyXG4gICAgICBjb25zdCByZXN1bHQgPSB0aGlzLnZhbGlkYXRlRmllbGRJblJvdyhmb3JtTmFtZSwgcm93LCBmaWVsZENvbmZpZy5uYW1lKTtcclxuICAgICAgaWYgKHJlc3VsdCA9PT0gXCJlcnJvclwiKSB7XHJcbiAgICAgICAgaGFzRXJyb3IgPSB0cnVlO1xyXG4gICAgICB9XHJcbiAgICB9KTtcclxuXHJcbiAgICByZXR1cm4gIWhhc0Vycm9yO1xyXG4gIH1cclxuXHJcbiAgLyoqIOiHquWKqOabtOaWsOWklumDqOaVsOe7hOW8leeUqCAqL1xyXG4gIHByaXZhdGUgYXV0b1VwZGF0ZUFycmF5UmVmZXJlbmNlKGZvcm1OYW1lOiBzdHJpbmcpOiB2b2lkIHtcclxuICAgIGNvbnN0IGZvcm0gPSB0aGlzLmZvcm1TdG9yZVtmb3JtTmFtZV07XHJcbiAgICBpZiAoIWZvcm0gfHwgIWZvcm0uY29uZmlnLnRhcmdldE9iamVjdCB8fCAhZm9ybS5jb25maWcuYXJyYXlQcm9wZXJ0eU5hbWUpIHtcclxuICAgICAgcmV0dXJuO1xyXG4gICAgfVxyXG4gICAgY29uc3QgbmV3QXJyYXkgPSBmb3JtLmRhdGEgPyBbLi4uZm9ybS5kYXRhXSA6IFtdO1xyXG4gICAgLy8g5pu05paw55uu5qCH5a+56LGh55qE5pWw57uE5bGe5oCn5Li65paw5pWw57uE5byV55SoXHJcbiAgICAoZm9ybS5jb25maWcudGFyZ2V0T2JqZWN0IGFzIGFueSlbZm9ybS5jb25maWcuYXJyYXlQcm9wZXJ0eU5hbWVdID0gbmV3QXJyYXk7XHJcbiAgfVxyXG5cclxuICAvKiog5piv5ZCm5pyJ5q2j5Zyo57yW6L6R55qE6KGMICovXHJcbiAgaGFzRWRpdGluZ1Jvdyhmb3JtTmFtZTogc3RyaW5nKTogYm9vbGVhbiB7XHJcbiAgICBjb25zdCBmb3JtID0gdGhpcy5mb3JtU3RvcmVbZm9ybU5hbWVdO1xyXG4gICAgaWYgKCFmb3JtKSB7XHJcbiAgICAgIHJldHVybiBmYWxzZTtcclxuICAgIH1cclxuICAgIHJldHVybiBmb3JtLmRhdGEuc29tZSgoaXRlbSkgPT4gaXRlbS5pc0VkaXQpO1xyXG4gIH1cclxuXHJcbiAgLy8g6ZSA5q+B5a+55bqU55qE6KGo5Y2VXHJcbiAgZGVzdG9yeShuYW1lczogc3RyaW5nW10pOiB2b2lkIHtcclxuICAgIG5hbWVzLmZvckVhY2goKG5hbWUpID0+IHtcclxuICAgICAgaWYgKHRoaXMuZm9ybVN0b3JlW25hbWVdKSB7XHJcbiAgICAgICAgLy8g5riF55CG6KGo5Y2V5pWw5o2uXHJcbiAgICAgICAgZGVsZXRlIHRoaXMuZm9ybVN0b3JlW25hbWVdO1xyXG4gICAgICB9XHJcbiAgICB9KTtcclxuICB9XHJcblxyXG4gIC8vIOmHjee9ruihqOWNleaVsOe7hFxyXG4gIHJlc2V0Rm9ybUFycmF5KG5hbWU6IHN0cmluZyk6IHZvaWQge1xyXG4gICAgY29uc3QgZm9ybSA9IHRoaXMuZm9ybVN0b3JlW25hbWVdO1xyXG4gICAgaWYgKCFmb3JtKSB7XHJcbiAgICAgIHJldHVybjtcclxuICAgIH1cclxuXHJcbiAgICAvLyAxLiDmuIXnqbrmlbDmja7mlbDnu4RcclxuICAgIGZvcm0uZGF0YSA9IFtdO1xyXG5cclxuICAgIC8vIDIuIOa4heeQhuaJgOacieW/q+eFp1xyXG4gICAgZm9ybS5pbml0aWFsU25hcHNob3QgPSB7fTtcclxuICAgIGZvcm0uZWRpdGluZ1NuYXBzaG90ID0ge307XHJcblxyXG4gICAgLy8gMy4g5riF55CG5qCh6aqM57uT5p6cXHJcbiAgICBmb3JtLnZhbGlkYXRpb25SZXN1bHRzID0ge307XHJcblxyXG4gICAgLy8gNC4g6YeN572uIHRvdWNoZWQg54q25oCBXHJcbiAgICBmb3JtLmFsbFRvdWNoZWQgPSBmYWxzZTtcclxuICAgIGZvcm0ucm93VG91Y2hlZCA9IHt9O1xyXG5cclxuICAgIC8vIDUuIOWmguaenOmFjee9ruS6huiHquWKqOabtOaWsO+8jOabtOaWsOWklumDqOaVsOe7hOW8leeUqFxyXG4gICAgdGhpcy5hdXRvVXBkYXRlQXJyYXlSZWZlcmVuY2UobmFtZSk7XHJcbiAgfVxyXG5cclxuICAvKiog5om56YeP6K6+572u6KGo5Y2V5pWw5o2u77yI55So5LqO5Zue5aGr5pWw5o2u77yJICovXHJcbiAgc2V0Rm9ybURhdGEoZm9ybU5hbWU6IHN0cmluZywgZGF0YTogYW55W10pOiB2b2lkIHtcclxuICAgIGNvbnN0IGZvcm0gPSB0aGlzLmZvcm1TdG9yZVtmb3JtTmFtZV07XHJcbiAgICBpZiAoIWZvcm0pIHtcclxuICAgICAgcmV0dXJuO1xyXG4gICAgfVxyXG5cclxuICAgIC8vIDEuIOWIneWni+WMluaVsOaNru+8iOa3u+WKoCB1aWTjgIFpc0VkaXQg562J5a2X5q6177yJXHJcbiAgICBjb25zdCBpbml0aWFsaXplZERhdGEgPSB0aGlzLmluaXRpYWxpemVEYXRhKGRhdGEpO1xyXG5cclxuICAgIC8vIDIuIOabtOaWsOihqOWNleaVsOaNrlxyXG4gICAgZm9ybS5kYXRhID0gaW5pdGlhbGl6ZWREYXRhO1xyXG5cclxuICAgIC8vIDMuIOmHjeaWsOWIm+W7uuWIneWni+WAvOW/q+eFp1xyXG4gICAgZm9ybS5pbml0aWFsU25hcHNob3QgPSB7fTtcclxuICAgIGluaXRpYWxpemVkRGF0YS5mb3JFYWNoKChyb3cpID0+IHtcclxuICAgICAgZm9ybS5pbml0aWFsU25hcHNob3Rbcm93LnVpZCFdID0gdGhpcy5jcmVhdGVSb3dTbmFwc2hvdChcclxuICAgICAgICByb3csXHJcbiAgICAgICAgZm9ybS5jb25maWcuZmllbGRzXHJcbiAgICAgICk7XHJcbiAgICB9KTtcclxuXHJcbiAgICAvLyA0LiDmuIXnkIbnvJbovpHlv6vnhaflkozmoKHpqoznu5PmnpxcclxuICAgIGZvcm0uZWRpdGluZ1NuYXBzaG90ID0ge307XHJcbiAgICBmb3JtLnZhbGlkYXRpb25SZXN1bHRzID0ge307XHJcblxyXG4gICAgLy8gNS4g6YeN572uIHRvdWNoZWQg54q25oCBXHJcbiAgICBmb3JtLmFsbFRvdWNoZWQgPSBmYWxzZTtcclxuICAgIGZvcm0ucm93VG91Y2hlZCA9IHt9O1xyXG5cclxuICAgIC8vIDYuIOWmguaenOmFjee9ruS6huiHquWKqOabtOaWsO+8jOabtOaWsOWklumDqOaVsOe7hOW8leeUqFxyXG4gICAgdGhpcy5hdXRvVXBkYXRlQXJyYXlSZWZlcmVuY2UoZm9ybU5hbWUpO1xyXG4gIH1cclxufVxyXG4iXX0=