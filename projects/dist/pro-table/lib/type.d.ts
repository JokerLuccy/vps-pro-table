import { TimePickerConfig } from "ng-zorro-antd/core/config";
import { TemplateRef } from "@angular/core";
export type ValueType = "input" | "select" | "inputPlate" | "checkbox" | "date" | "selectMultiple" | "autoComplete" | "inputNumber" | "custom";
export type OptionsType = {
    label: string;
    value: string | number;
    disabled?: boolean;
    checked?: boolean;
};
type FieldBaseProps = {
    name?: string;
    value?: any;
    label?: string;
    disabled?: boolean;
    hideLabel?: boolean;
};
export interface InputFieldProps extends FieldBaseProps {
    placeHolder?: string;
}
export interface InputPlateFieldProps extends FieldBaseProps {
}
export interface SelectFieldProps extends FieldBaseProps {
    allowClear?: boolean;
    placeHolder?: string;
    options?: OptionsType[];
    request?: () => Promise<Array<OptionsType>>;
}
export interface SelectMultipleFieldProps extends FieldBaseProps {
    allowClear?: boolean;
    placeHolder?: string;
    options?: OptionsType[];
    request?: () => Promise<Array<OptionsType>>;
}
export interface DateFieldProps extends FieldBaseProps {
    showTime?: boolean | TimePickerConfig;
    format?: string;
    allowClear?: boolean;
    placeHolder?: string;
    mode?: "date" | "week" | "month" | "year";
}
export interface CheckboxFieldProps extends FieldBaseProps {
    options?: OptionsType[];
    noStyle?: boolean;
}
export interface InputNumberFieldProps extends FieldBaseProps {
    placeHolder?: string;
    min?: number;
    max?: number;
    precision?: number;
    formatterPercent?: (value: number) => string;
    parserPercent?: (value: string) => string;
}
export interface AutoCompleteFieldProps extends FieldBaseProps {
    dataSource?: (event: Event) => Promise<Array<OptionsType | string>> | Array<OptionsType | string>;
    placeHolder?: string;
    backFill?: boolean;
    defaultActiveFirstOption?: boolean;
    width?: number;
    returnFullData?: boolean;
}
export interface CustomFieldProps extends FieldBaseProps {
    component?: any;
    componentProps?: {
        [key: string]: any;
    };
}
interface ProTableColumnBase {
    prop: string;
    title: string;
    labelWidth?: string;
    labelAlign?: "left" | "right" | "center";
    hideInSearch?: boolean;
    hideInTable?: boolean;
    sorter?: boolean;
    width?: string;
    align?: "left" | "right" | "center";
    ellipsis?: boolean;
    customRender?: string;
    customLabelRender?: string;
    fixedLeft?: boolean;
    fixedRight?: boolean;
    order?: number;
    sortName?: string;
    auxiliaryColumn?: boolean;
    summary?: {
        name?: string;
        format?: (value: any) => string;
    };
    [key: string]: any;
}
export type ProTableColumn = (ProTableColumnBase & {
    valueType?: "input";
    fieldProps?: InputFieldProps;
}) | (ProTableColumnBase & {
    valueType?: "inputPlate";
    fieldProps?: InputPlateFieldProps;
}) | (ProTableColumnBase & {
    valueType?: "select";
    fieldProps?: SelectFieldProps;
}) | (ProTableColumnBase & {
    valueType?: "selectMultiple";
    fieldProps?: SelectMultipleFieldProps;
}) | (ProTableColumnBase & {
    valueType?: "date";
    fieldProps?: DateFieldProps;
}) | (ProTableColumnBase & {
    valueType?: "checkbox";
    fieldProps?: CheckboxFieldProps;
}) | (ProTableColumnBase & {
    valueType?: "autoComplete";
    fieldProps?: AutoCompleteFieldProps;
}) | (ProTableColumnBase & {
    valueType?: "custom";
    fieldProps?: CustomFieldProps;
}) | (ProTableColumnBase & {
    valueType?: undefined;
    fieldProps?: never;
}) | (ProTableColumnBase & {
    valueType?: "inputNumber";
    fieldProps?: InputNumberFieldProps;
});
export interface ProTablePageInfo {
    pageSize: number;
    pageIndex: number;
    total: number;
    pageSizeOptions: Array<number>;
}
export interface ProTableRequestResult {
    data: any[];
    total: number;
    summaryData?: Record<string, any>;
}
export interface ProTableValuesChange {
    key: string;
    value: any;
    params: Record<string, any>;
}
export interface ProTableRequestProps {
    params: Record<string, any>;
    sort: {
        field: string;
        order: "descend" | "ascend";
    } | null;
    pageInfo: {
        pageSize: number;
        pageIndex: number;
    };
}
export interface ProTableProps {
    title?: string;
    tableName?: string;
    multiRow?: boolean;
    columns: ProTableColumn[];
    showSearchBar?: boolean;
    showActionBar?: boolean;
    confirmBtnText?: string;
    clearBtnText?: string;
    labelWidth?: string;
    labelAlign?: "left" | "right" | "center";
    dataSource: Array<ProTableRequestResult>;
    bordered?: boolean;
    outerBordered?: boolean;
    showPagination?: boolean;
    frontPagination?: boolean;
    scroll?: {
        x?: string | number;
        y?: string | number;
    };
    request?: (params: ProTableRequestProps) => Promise<ProTableRequestResult>;
    sortMode?: "local" | "server";
    multipleSort?: boolean;
    showColumnSetting?: boolean;
    showCheckbox?: boolean;
    rowDisabled?: (data: any) => boolean;
    showSearchBtn?: boolean;
    showClearBtn?: boolean;
    autoTriggerRequest?: boolean;
    customTableRender?: TemplateRef<any>;
}
export interface ProTableEvent {
    onRowClick(data: any): void;
    onRowDbClick(data: any): void;
    onValuesChange(data: ProTableValuesChange): void;
    onResetFormBeforeReload(): void;
}
export interface ProTableInstance {
    /**
     * 获取搜索参数
     * @param useSaved 使用最近一次查询提交的参数，默认为 false；false 为当前表单值
     */
    getSearchParams(params: {
        useSaved?: boolean;
    }): any;
    /**
     * 重新加载数据
     * @param params 删除后重新请求开启
     */
    reload(params?: boolean): void;
    /**
     * 设置表单值
     * @param fields 表单字段值
     */
    setFieldsValue(fields: Record<string, any>): void;
    /**
     * 清空选中行
     */
    clearSelectedRow(): void;
    /**
     * 动态设置columns
     * @param columns 列配置
     * @param options 选项
     */
    setColumns(columns: ProTableColumn[], options?: {
        reload?: boolean;
    }): Promise<void>;
    /**
     * 获取选中行数据(单选)
     */
    getSelectedRowData(): any;
    /**
     * 获取选中行数据(多选)
     */
    getCheckedRows(): any[];
}
export {};
