import { TimePickerConfig } from "ng-zorro-antd/core/config";
import { TemplateRef } from "@angular/core";
export type ValueType =
  | "input"
  | "select"
  | "inputPlate"
  | "checkbox"
  | "date"
  | "selectMultiple"
  | "autoComplete"
  | "inputNumber"
  | "custom";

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
  dataSource?: (
    event: Event
  ) => Promise<Array<OptionsType | string>> | Array<OptionsType | string>;
  placeHolder?: string;
  backFill?: boolean;
  defaultActiveFirstOption?: boolean;
  width?: number;
  returnFullData?: boolean;
}

export interface CustomFieldProps extends FieldBaseProps {
  component?: any;
  componentProps?: { [key: string]: any };
}

// 基础列属性（所有列共有的属性）
interface ProTableColumnBase {
  // 字段名
  prop: string;
  // 列名
  title: string;
  // 搜索表单宽度
  labelWidth?: string;
  // 搜索表单对齐方式
  labelAlign?: "left" | "right" | "center";
  // 是否隐藏搜索表单
  hideInSearch?: boolean;
  // 是否隐藏表格
  hideInTable?: boolean;
  // 是否启用该列排序
  sorter?: boolean;
  // 列宽
  width?: string;
  // 列内容对齐格式
  align?: "left" | "right" | "center";
  // 是否开启超出省略
  ellipsis?: boolean;
  // 自定义单元格内容
  customRender?: string;
  // 自定义筛选表单label渲染
  customLabelRender?: string;
  // 开启固定左侧
  fixedLeft?: boolean;
  // 开启固定右侧
  fixedRight?: boolean;
  // 搜索表单位置排序
  order?: number;
  // 列排序名称字段
  sortName?: string;
  // 辅助列，前端自己设置的表格列,不依赖数据接口,开启后不会再动态列配置中显示
  auxiliaryColumn?: boolean;
  summary?: {
    name?: string;
    format?: (value: any) => string;
  };
  [key: string]: any;
}

// 使用判别联合类型，根据 valueType 自动推断对应的 fieldProps
export type ProTableColumn =
  | (ProTableColumnBase & {
      valueType?: "input";
      fieldProps?: InputFieldProps;
    })
  | (ProTableColumnBase & {
      valueType?: "inputPlate";
      fieldProps?: InputPlateFieldProps;
    })
  | (ProTableColumnBase & {
      valueType?: "select";
      fieldProps?: SelectFieldProps;
    })
  | (ProTableColumnBase & {
      valueType?: "selectMultiple";
      fieldProps?: SelectMultipleFieldProps;
    })
  | (ProTableColumnBase & {
      valueType?: "date";
      fieldProps?: DateFieldProps;
    })
  | (ProTableColumnBase & {
      valueType?: "checkbox";
      fieldProps?: CheckboxFieldProps;
    })
  | (ProTableColumnBase & {
      valueType?: "autoComplete";
      fieldProps?: AutoCompleteFieldProps;
    })
  | (ProTableColumnBase & {
      valueType?: "custom";
      fieldProps?: CustomFieldProps;
    })
  | (ProTableColumnBase & {
      valueType?: undefined;
      fieldProps?: never;
    })
  | (ProTableColumnBase & {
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
  // 表格标题
  title?: string;
  // 表格名称,用于动态列请求配置
  tableName?: string;
  // 动态列多列配置,一般用不到
  multiRow?: boolean;
  // 列配置项
  columns: ProTableColumn[];
  // 是否显示搜索栏
  showSearchBar?: boolean;
  // 是否显示操作栏
  showActionBar?: boolean;
  // 确认按钮文本
  confirmBtnText?: string;
  // 清空按钮文本
  clearBtnText?: string;
  // 搜索表单宽度
  labelWidth?: string;
  // 搜索表单对齐方式
  labelAlign?: "left" | "right" | "center";
  // 数据源(request,dataSource二选一)
  dataSource: Array<ProTableRequestResult>;
  // 是否显示边框
  bordered?: boolean;
  // 是否显示外边框
  outerBordered?: boolean;
  // 是否显示分页
  showPagination?: boolean;
  // 是否前端分页
  frontPagination?: boolean;
  // 滚动配置
  scroll?: { x?: string | number; y?: string | number };
  // 自动请求(request,dataSource二选一)
  request?: (params: ProTableRequestProps) => Promise<ProTableRequestResult>;
  // 排序模式：local 本地排序；server 在线排序（提交给接口）
  sortMode?: "local" | "server";
  // 是否开启多列排序（默认单列）
  multipleSort?: boolean;
  // 是否开启列设置
  showColumnSetting?: boolean;
  // 展示checkbox
  showCheckbox?: boolean;
  // 判断行是否禁用的函数，返回 true 表示该行禁用选中
  rowDisabled?: (data: any) => boolean;
  // 是否显示查询按钮
  showSearchBtn?: boolean;
  // 是否显示清空按钮
  showClearBtn?: boolean;
  // 是否自动触发请求
  autoTriggerRequest?: boolean;
  // 自定义渲染表格
  customTableRender?: TemplateRef<any>;
}

export interface ProTableEvent {
  // 表格行点击事件
  onRowClick(data: any): void;
  // 表格行双击事件
  onRowDbClick(data: any): void;
  // 表格搜索值变化事件
  onValuesChange(data: ProTableValuesChange): void;
  // 表格重置表单重置后，重新请求前触发
  onResetFormBeforeReload(): void;
}

// 组件实例通用方法
export interface ProTableInstance {
  /**
   * 获取搜索参数
   * @param useSaved 使用最近一次查询提交的参数，默认为 false；false 为当前表单值
   */
  getSearchParams(params: { useSaved?: boolean }): any;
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
  setColumns(
    columns: ProTableColumn[],
    options?: {
      reload?: boolean; // 是否重新加载数据，默认为 false
    }
  ): Promise<void>;

  /**
   * 获取选中行数据(单选)
   */
  getSelectedRowData(): any;
  /**
   * 获取选中行数据(多选)
   */
  getCheckedRows(): any[];
}
