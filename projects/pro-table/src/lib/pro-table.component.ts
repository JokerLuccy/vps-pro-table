import {
  AfterContentInit,
  Component,
  ContentChild,
  ContentChildren,
  EventEmitter,
  HostListener,
  Inject,
  Input,
  OnInit,
  Optional,
  Output,
  QueryList,
  TemplateRef,
} from "@angular/core";
import { cloneDeep, hasIn, isNil, debounce, isEqual } from "lodash-es";
import { PRO_TABLE_DEFAULT_COLUMN, PRO_TABLE_DEFAULT_PROPS } from "./constants";
import {
  AutoCompleteFieldProps,
  CheckboxFieldProps,
  OptionsType,
  ProTableColumn,
  ProTablePageInfo,
  ProTableRequestResult,
  ProTableValuesChange,
  SelectFieldProps,
} from "./type";
import { PRO_TABLE_COLUMN_REMOTE, ProTableRemoteColumnService } from "./tokens";
import { isObservable, lastValueFrom } from "rxjs";

@Component({
  selector: "app-pro-table",
  templateUrl: "./pro-table.component.html",
  styleUrls: ["./pro-table.component.less"],
})
export class ProTableComponent implements OnInit, AfterContentInit {
  @Input() showSearchBtn: boolean = true;

  @Input() showClearBtn: boolean = true;

  @Input() title: string | null = null;

  @Input() tableName: string = "";

  @Input() multiRow: boolean = false;

  @Input() columns: ProTableColumn[] = [];

  @Input() showSearchBar: boolean = true;

  @Input() showActionBar: boolean = true;

  @Input() confirmBtnText: string = "查询";

  @Input() clearBtnText: string = "清空";

  @Input() labelWidth: string = "90px";

  @Input() labelAlign: string = "right";

  @Input() formItemWidth: string = "330px";

  @Input() dataSource: any[] = [];

  @Input() bordered: boolean = true;

  @Input() outerBordered: boolean = true;

  @Input() showPagination: boolean = true;

  @Input() frontPagination: boolean = false;

  @Input() scroll: { x?: string | number; y?: string | number } | null = null;

  @Input() request: (params: any) => Promise<ProTableRequestResult>;

  @Input() summaryData: Record<string, any> | null = null;

  // 排序模式：local 本地排序；server 在线排序（提交给接口）
  @Input() sortMode: "local" | "server" = "local";

  @Input() showColumnSetting: boolean = false;

  // 是否开启多列排序（默认单列）
  @Input() multipleSort: boolean = false;

  @Input() showCheckbox: boolean = false;

  // 判断行是否禁用的函数
  @Input() rowDisabled: (data: any) => boolean = () => false;

  @Input() rerenderOnResize: boolean = true;

  // 是否自动触发请求
  @Input() autoTriggerRequest: boolean = true;

  @Input() customTableRender?: TemplateRef<any>;

  @Output() onRowClick = new EventEmitter<any>();

  @Output() onRowDbClick = new EventEmitter<any>();

  @Output() onValuesChange = new EventEmitter<ProTableValuesChange>();

  @Output() onResetFormBeforeReload = new EventEmitter<any>();

  @ContentChild("actionBar") actionBarTpl!: TemplateRef<any>;

  @ContentChild("ImgActionBar") imgActionBarTpl!: TemplateRef<any>;

  @ContentChildren(TemplateRef) allTemplates!: QueryList<TemplateRef<any>>;

  private _savedSearchParams: any = {};

  // 存储所有自定义模板的引用
  private customTemplates = new Map<string, TemplateRef<any>>();

  // 记录各列排序状态：'ascend' | 'descend' | null

  private _sortMap: Record<string, "ascend" | "descend" | null> = {};

  // 记录多列排序的优先级（后设置的优先）
  private _sortPriority: string[] = [];

  // 存储每个 autoComplete 字段的防抖函数
  private _autoCompleteDebounceMap: Map<string, (event: Event) => void> =
    new Map();


  _columns: ProTableColumn[] = [];

  // 筛选表单数据存储
  _searchParams: any = {};

  // 筛选表单list渲染数据
  _searchFiledColumns: ProTableColumn[] = [];

  _pageInfo: ProTablePageInfo = {
    pageIndex: 1,
    pageSize: 15,
    total: 100,
    pageSizeOptions: [10, 15, 20, 50, 100, 500, 1000],
  };

  _loading: boolean = false;

  _selectedTableRow: any = null;

  // 选中的行数据（用于复选框选择）- 保留用于兼容性
  _selectedRows: any[] = [];

  // 全选状态
  _checkedAll: boolean = false;

  // 半选状态（部分选中）
  _indeterminate: boolean = false;

  // 远程columns
  _serverColumns: ProTableColumn[] = [];

  // 存储 autoComplete 字段的数据源
  _autoCompleteDataSources: Record<string, any[]> = {};

  // 控制表格显示状态，用于重新挂载
  _showTable: boolean = true;

  // 动态列加载完成标志，默认 true（无动态列时直接显示）
  _columnsReady: boolean = true;

  // 防抖定时器，用于窗口大小调整
  private resizeDebounce: any;

  @HostListener("window:resize")
  onWindowResize() {
    if (!this.rerenderOnResize) return;

    if (this.resizeDebounce) {
      clearTimeout(this.resizeDebounce);
    }

    this.resizeDebounce = setTimeout(() => {
      // 通过 ngIf 重新挂载表格
      this._showTable = false;
      setTimeout(() => {
        this._showTable = true;
      }, 0);
    }, 150);
  }
  constructor(
    @Optional()
    @Inject(PRO_TABLE_COLUMN_REMOTE)
    private columnRemote: ProTableRemoteColumnService | null,
  ) {}

  private async fetchRemoteColumns() {
    if (!this.columnRemote?.getCol || !this.tableName) {
      return null;
    }
    try {
      const res = await this.columnRemote.getCol(this.tableName, this.multiRow);
      return res;
    } catch (error) {
      return null;
    }
  }

  private async persistRemoteColumns(columns: any[]) {
    if (!this.columnRemote?.setCol || !this.tableName) {
      return null;
    }
    try {
      const result = this.columnRemote.setCol(
        this.tableName,
        columns,
        this.multiRow,
      );
      if (result && isObservable(result)) {
        return await lastValueFrom(result);
      }
      return result;
    } catch (error) {
      return null;
    }
  }

  async ngOnInit(): Promise<void> {   
    this._searchParams = {};
    this.formateInnerColumns(this.columns);
    await this.setSearchParams(this.columns);

    // 使用 Proxy 包装 _searchParams，拦截表单项值变化并向外发出事件
    this._searchParams = this.createSearchParamsProxy(this._searchParams);
    if (this.autoTriggerRequest) {
      this.handleQuery();
    }
    if (this.tableName && this.columnRemote) {
      this._columnsReady = false;
    }
    this.queryDynamicColumns();
  }

  ngAfterContentInit() {
    // 自动注册所有自定义模板
    // 注意：此时所有 ContentChild 和 ContentChildren 都已初始化完成
    this.autoRegisterTemplates();
  }

  private async queryDynamicColumns() {
    if (!this.tableName || !this.columnRemote) return;
    try {
      const res = await this.fetchRemoteColumns();
      if (!res) return;
      if (res.code === 0) {
        const _tabColumn = res.data.tabColumn.map((item) => {
          return {
            title: item.header,
            prop: item.field,
            sortName: item.sortName,
            hideInTable: !item.isShow,
          };
        });
        this._serverColumns = _tabColumn.filter((col) =>
          this.columns.some((localCol) => localCol.prop === col.prop),
        );
        this.updateTableColumns(this._serverColumns);
      } else if (res.code === 10) {
        // 如果未设置接口返回，需要默认调用一次修改函数初始化数据
        const initColumns = this.columns
          .filter((col) => !col.auxiliaryColumn)
          .map((column) => ({
            field: column.prop,
            isShow: true,
            header: column.title,
            sortName: column.sortName || null,
          }));
        const initRes = await this.persistRemoteColumns(initColumns);
        if (initRes) {
          await this.queryDynamicColumns();
        }
      }
    } finally {
      this._columnsReady = true;
    }
  }

  private formateInnerColumns(columns: ProTableColumn[]) {
    this._columns = columns
      .filter((item) => !item.hideInTable)
      .map((item) => {
        return { ...PRO_TABLE_DEFAULT_COLUMN, ...item } as ProTableColumn;
      });
  }

  // 自动注册模板的方法
  private autoRegisterTemplates() {
    // 获取所有模板
    const allTemplatesArray = this.allTemplates.toArray();

    // 获取所有需要自定义模板的列
    const columnsWithCustomRender = this._columns.filter(
      (col) => col.customRender,
    );

    // 获取所有需要自定义label模板的列（使用原始columns，确保顺序正确）
    const columnsWithCustomLabel = this.columns.filter(
      (col) => col.customLabelRender,
    );

    // 计算需要的模板总数
    const customRenderCount = columnsWithCustomRender.length;
    const totalNeededTemplates =
      customRenderCount + columnsWithCustomLabel.length;

    // 识别并排除特殊模板（actionBar 和 imgActionBar）
    const specialTemplateIndices = new Set<number>();

    // 尝试找到 actionBarTpl 在 allTemplatesArray 中的位置
    if (this.actionBarTpl) {
      const actionBarIndex = this.findTemplateIndex(
        allTemplatesArray,
        this.actionBarTpl,
      );
      if (actionBarIndex !== -1) {
        specialTemplateIndices.add(actionBarIndex);
      }
    }

    // 尝试找到 imgActionBarTpl 在 allTemplatesArray 中的位置
    if (this.imgActionBarTpl) {
      const imgActionBarIndex = this.findTemplateIndex(
        allTemplatesArray,
        this.imgActionBarTpl,
      );
      if (imgActionBarIndex !== -1) {
        specialTemplateIndices.add(imgActionBarIndex);
      }
    }

    // 如果无法通过引用找到特殊模板，使用备用策略
    // 备用策略：假设最后的模板是特殊模板
    const specialTemplateCount =
      (this.actionBarTpl ? 1 : 0) + (this.imgActionBarTpl ? 1 : 0);
    if (specialTemplateIndices.size === 0 && specialTemplateCount > 0) {
      for (
        let i = allTemplatesArray.length - specialTemplateCount;
        i < allTemplatesArray.length;
        i++
      ) {
        specialTemplateIndices.add(i);
      }
    }

    // 提取列模板（排除特殊模板）
    const columnTemplates: TemplateRef<any>[] = [];
    allTemplatesArray.forEach((tpl, index) => {
      if (!specialTemplateIndices.has(index)) {
        columnTemplates.push(tpl);
      }
    });

    // 验证模板数量
    if (columnTemplates.length !== totalNeededTemplates) {
      console.warn(
        `ProTable: 模板数量不匹配！需要 ${totalNeededTemplates} 个列模板，实际有 ${columnTemplates.length} 个。请检查 customRender 和 customLabelRender 配置。`,
      );
    }

    // 注册自定义渲染模板
    columnsWithCustomRender.forEach((column, index) => {
      const templateName = column.customRender!;
      if (index < columnTemplates.length) {
        this.customTemplates.set(templateName, columnTemplates[index]);
      } else {
        console.error(
          `ProTable: 未找到模板 "${templateName}"，索引 ${index} 超出范围`,
        );
      }
    });

    // 注册自定义label模板（从 customRenderCount 之后开始）
    columnsWithCustomLabel.forEach((column, index) => {
      const templateName = column.customLabelRender!;
      const templateIndex = customRenderCount + index;
      if (templateIndex < columnTemplates.length) {
        this.customTemplates.set(templateName, columnTemplates[templateIndex]);
      } else {
        console.error(
          `ProTable: 未找到label模板 "${templateName}"，索引 ${templateIndex} 超出范围`,
        );
      }
    });
  }

  // 尝试在数组中找到模板的索引（使用多种比较方式）
  private findTemplateIndex(
    templates: TemplateRef<any>[],
    target: TemplateRef<any>,
  ): number {
    // 方法1：引用相等性
    let index = templates.indexOf(target);
    if (index !== -1) return index;

    // 方法2：通过 elementRef 比较
    try {
      const targetElementRef = (target as any).elementRef;
      if (targetElementRef) {
        for (let i = 0; i < templates.length; i++) {
          const tplElementRef = (templates[i] as any).elementRef;
          if (tplElementRef === targetElementRef) {
            return i;
          }
        }
      }
    } catch (e) {
      // 忽略错误
    }

    // 方法3：通过 Angular 内部属性比较
    try {
      const targetContainer = (target as any)._declarationTContainer;
      if (targetContainer) {
        for (let i = 0; i < templates.length; i++) {
          const tplContainer = (templates[i] as any)._declarationTContainer;
          if (tplContainer === targetContainer) {
            return i;
          }
        }
      }
    } catch (e) {
      // 忽略错误
    }

    return -1;
  }

  // 设置筛选表单默认属性
  private setSearchFormDefaultProp(columns: ProTableColumn[]) {
    columns.forEach((item) => {
      if (item.valueType) {
        if (item.fieldProps) {
          item.fieldProps = {
            ...PRO_TABLE_DEFAULT_PROPS[item.valueType],
            ...item.fieldProps,
          };
        } else {
          item.fieldProps = { ...PRO_TABLE_DEFAULT_PROPS[item.valueType] };
        }
      }
    });
  }

  // 动态设置Options
  private setSelectRequest(columns: ProTableColumn[]) {
    columns.map(async (item) => {
      if (item.fieldProps && hasIn(item.fieldProps, "request")) {
        try {
          const options = await (
            item.fieldProps as SelectFieldProps
          ).request?.();
          (item.fieldProps as SelectFieldProps).options = options;
        } catch (error) {
          (item.fieldProps as SelectFieldProps).options = [];
        }
      }
    });
  }

  private async setSearchParams(columns: ProTableColumn[]) {
    this._searchFiledColumns = [];
    columns
      .filter((item) => {
        const flag = !item.hideInSearch && item.valueType;
        if (flag) {
          this._searchFiledColumns.push(cloneDeep(item));
        }
        return flag;
      })
      .forEach((column) => {
        const key = column.fieldProps?.name || column.prop;
        let defaultValue = PRO_TABLE_DEFAULT_PROPS[column.valueType].value;

        // 对于checkbox类型，从options中找出checked为true的项作为默认值
        if (column.valueType === "checkbox") {
          const checkedValues = (column.fieldProps?.options || [])
            .filter((opt: OptionsType) => opt.checked)
            .map((opt: OptionsType) => opt.value);
          this._searchParams[key] =
            checkedValues.length > 0 ? checkedValues : defaultValue;
        } else {
          this._searchParams[key] = column.fieldProps?.value || defaultValue;
        }

        // 初始化 autoComplete 数据源
        if (column.valueType === "autoComplete") {
          this._autoCompleteDataSources[key] = [];
        }
      });

    // 根据列的 order 字段进行排序，未设置 order 的放在最后
    this._searchFiledColumns.sort((a: any, b: any) => {
      const aOrder = isNil(a?.order) ? Number.MAX_SAFE_INTEGER : a.order;
      const bOrder = isNil(b?.order) ? Number.MAX_SAFE_INTEGER : b.order;
      if (aOrder === bOrder) return 0;
      return aOrder - bOrder;
    });

    this.setSearchFormDefaultProp(this._searchFiledColumns);

    // 并发加载所有需要异步获取的选项
    this.setSelectRequest(this._searchFiledColumns);
  }

  private updateTableColumns(injectColumns: ProTableColumn[]) {
    // 远程列直接作为来源，过滤掉本地不存在的列，并从本地列补充渲染配置
    const remoteColumns = injectColumns
      .filter((injectCol) =>
        this.columns.some((col) => col.prop === injectCol.prop),
      )
      .map((injectCol) => {
        const localCol = this.columns.find((col) => col.prop === injectCol.prop);
        return { ...localCol, ...injectCol };
      });

    // 辅助列取自本地，保持在原始位置（首部 / 尾部）
    const firstNonAuxIndex = this.columns.findIndex(
      (c) => !c.auxiliaryColumn,
    );
    const lastNonAuxIndex =
      this.columns.length -
      1 -
      [...this.columns].reverse().findIndex((c) => !c.auxiliaryColumn);
    const headAuxiliary = this.columns.filter(
      (col, i) => col.auxiliaryColumn && i < firstNonAuxIndex,
    );
    const tailAuxiliary = this.columns.filter(
      (col, i) => col.auxiliaryColumn && i > lastNonAuxIndex,
    );

    this.formateInnerColumns([...headAuxiliary, ...remoteColumns, ...tailAuxiliary]);
  }

  // 通过 Proxy 监听 _searchParams 的属性变更
  private createSearchParamsProxy(target: any) {
    const self = this;
    const handler: ProxyHandler<any> = {
      set(obj: any, prop: string | symbol, value: any) {
        const key = String(prop);
        const oldVal = obj[key];
        if (oldVal === value) {
          obj[key] = value;
          return true;
        }
        obj[key] = value;
        try {
          self.onValuesChange.emit({
            key,
            value,
            params: self.getSearchParams(),
          });
        } catch (e) {}
        return true;
      },
    };
    return new Proxy(target, handler);
  }

  private clearEmptySearchParams() {
    const cloneSearchParams = cloneDeep(this._searchParams);
    return cloneSearchParams;
  }

  private buildServerSortPayload() {
    // 构建激活排序集合（按优先级从低到高，末尾优先）
    const activeKeys = this._sortPriority.filter((k) => !!this._sortMap[k]);
    if (activeKeys.length === 0) return null;
    const sorts = activeKeys.map((field) => {
      // 查找对应的列配置，优先使用sortName字段
      const column = this._columns.find((col) => col.prop === field);
      const sortField = column?.sortName || field;
      return {
        field: sortField,
        order: this._sortMap[field]!,
      };
    });
    if (this.multipleSort) {
      return sorts; // 以数组形式提交多列排序
    }
    const [first] = sorts;
    return first; // 兼容单列结构 { field, order }
  }

  private sortDataSourceInPlace() {
    if (!Array.isArray(this.dataSource) || this.dataSource.length === 0) return;
    const activeKeys = this._sortPriority.filter((k) => !!this._sortMap[k]);
    if (activeKeys.length === 0) return;

    // 复制一份优先级，从前到后优先级从低到高（最后设置的字段优先）
    const keysInPriority = [...activeKeys];
    this.dataSource.sort((a: any, b: any) => {
      for (let i = keysInPriority.length - 1; i >= 0; i--) {
        const field = keysInPriority[i];
        const order = this._sortMap[field]!;
        const av = a?.[field];
        const bv = b?.[field];
        const cmp = this.compareValues(av, bv);
        if (cmp !== 0) return order === "ascend" ? cmp : -cmp;
      }
      return 0;
    });
  }

  private compareValues(aVal: any, bVal: any): number {
    if (aVal == null && bVal == null) return 0;
    if (aVal == null) return -1;
    if (bVal == null) return 1;
    if (aVal instanceof Date && bVal instanceof Date) {
      return aVal.getTime() - bVal.getTime();
    }
    if (typeof aVal === "boolean" && typeof bVal === "boolean") {
      return aVal === bVal ? 0 : aVal ? 1 : -1;
    }
    if (typeof aVal === "number" && typeof bVal === "number") {
      return aVal - bVal;
    }
    if (typeof aVal === "string" && typeof bVal === "string") {
      return aVal.localeCompare(bVal);
    }
    const aNum = Number(aVal);
    const bNum = Number(bVal);
    if (!isNaN(aNum) && !isNaN(bNum)) return aNum - bNum;
    return String(aVal).localeCompare(String(bVal));
  }

  // 执行 autoComplete 数据源查询（实际执行逻辑）
  private executeAutoCompleteDataSource(event: Event, column: ProTableColumn) {
    const fieldKey = column.fieldProps?.name || column.prop;

    if (
      (column.fieldProps as AutoCompleteFieldProps).dataSource &&
      typeof (column.fieldProps as AutoCompleteFieldProps).dataSource ===
        "function"
    ) {
      try {
        const result = (column.fieldProps as AutoCompleteFieldProps).dataSource(
          event,
        );
        // 如果返回的是 Promise，处理异步结果
        if (result instanceof Promise) {
          result
            .then((data) => {
              this._autoCompleteDataSources[fieldKey] = data || [];
            })
            .catch((error) => {
              console.error("AutoComplete dataSource error:", error);
              this._autoCompleteDataSources[fieldKey] = [];
            });
        } else {
          // 同步返回结果
          this._autoCompleteDataSources[fieldKey] = result || [];
        }
      } catch (error) {
        console.error("AutoComplete dataSource error:", error);
        this._autoCompleteDataSources[fieldKey] = [];
      }
    }
  }

  public getSearchParams(options?: {
    useSaved?: boolean; // 使用最近一次查询提交的参数，默认为 false；false 为当前表单值
  }): any {
    const { useSaved = false } = options || {};
    const rawParams = useSaved ? this._savedSearchParams : this._searchParams;
    const params = cloneDeep(rawParams || {});

    return {
      params,
      pageInfo: {
        pageIndex: this._pageInfo.pageIndex,
        pageSize: this._pageInfo.pageSize,
      },
      // 在线排序模式：把排序对象提交给接口
      ...(this.sortMode === "server"
        ? { sort: this.buildServerSortPayload() }
        : {}),
    };
  }

  public reload(afterDelete?: boolean) {
    this.handleQuery(afterDelete);
  }

  public setFieldsValue(fields: Record<string, any>) {
    Object.keys(fields).forEach((k) => {
      this._searchParams[k] = fields[k]; // 保留 Proxy，逐项赋值触发拦截

      // checkbox 类型需要同步更新 options 的 checked 状态，否则 UI 不会响应
      const targetColumn = this._searchFiledColumns.find(
        (item) => (item.fieldProps?.name || item.prop) === k,
      );
      if (targetColumn?.valueType === "checkbox") {
        const values: any[] = Array.isArray(fields[k]) ? fields[k] : [];
        const targetFieldProps = targetColumn.fieldProps as CheckboxFieldProps;
        if (targetFieldProps?.options) {
          targetFieldProps.options = targetFieldProps.options.map(
            (item: OptionsType) => ({
              ...item,
              checked: values.includes(item.value),
            }),
          );
        }
      }
    });
  }

  public setFieldValue(key: string, value: any) {
    this._searchParams[key] = value;
  }

  public clearSelectedRow() {
    this._selectedTableRow = null;
  }

  public async setColumns(
    columns: ProTableColumn[],
    options?: {
      reload?: boolean; // 是否重新加载数据，默认为 false
    },
  ): Promise<void> {
    // 更新 columns 输入属性
    this.columns = cloneDeep(columns);

    // 重新格式化内部列
    this.formateInnerColumns(this.columns);

    // 重新设置搜索参数（异步操作）
    // 先清空旧的搜索参数，避免旧数据残留
    this._searchParams = {};
    await this.setSearchParams(this.columns);

    // 重新创建 Proxy，确保表单项值变化能正常触发事件
    this._searchParams = this.createSearchParamsProxy(this._searchParams);

    // 重新注册模板（如果组件已经初始化完成）
    if (this.allTemplates) {
      this.autoRegisterTemplates();
    }

    // 如果设置了 reload 选项为 true，则重新查询数据
    if (options?.reload === true) {
      this.handleQuery();
    }
  }

  public getSelectedRowData<T = any>(): T {
    return this._selectedTableRow;
  }

  public getCheckedRows<T = any>(): T[] {
    if (!this.showCheckbox) {
      return [];
    }
    // 返回当前数据源中所有 checked 为 true 的项
    // 注意：如果需要获取所有页的选中项，需要遍历所有数据源或使用 _selectedRowIds
    return this.dataSource.filter((row) => row.checked === true) as T[];
  }

  // 获取指定名称的模板
  getTemplate(name: string | undefined): TemplateRef<any> | null {
    if (!name) return null;
    return this.customTemplates.get(name) || null;
  }

  getToolTipTextValue(column: ProTableColumn, data: any): string {
    const key =
      column.customRender && this.getTemplate(column.customRender)
        ? ""
        : column.ellipsis
          ? column.prop
          : "";
    return !key ? "" : data[key];
  }

  getTableRowChecked(data: any) {
    // 启用复选框时：行高亮应与复选框选中状态一致（支持多选）
    if (this.showCheckbox) {
      return this.isRowChecked(data);
    }
    // 未启用复选框时：仍然使用单选行高亮
    if (!this._selectedTableRow) return false;
    return JSON.stringify(this._selectedTableRow) === JSON.stringify(data);
  }

  // 检查行是否被禁用
  isRowDisabled(data: any): boolean {
    if (!this.showCheckbox) return false;
    return this.rowDisabled ? this.rowDisabled(data) : false;
  }

  // 检查行是否被复选框选中（数据驱动模式）
  isRowChecked(data: any): boolean {
    if (!this.showCheckbox) return false;
    // 直接读取数据对象的 checked 属性
    return data.checked === true;
  }

  // 切换行的选中状态（数据驱动模式，保留用于兼容）
  toggleRowChecked(data: any, checked: boolean, event?: Event) {
    if (event) {
      event.stopPropagation(); // 阻止事件冒泡，避免触发行点击
    }
    // 如果行被禁用，不允许切换选中状态
    if (this.isRowDisabled(data)) {
      return;
    }

    // 直接设置数据对象的 checked 属性
    data.checked = checked;

    // 同步更新 _selectedRows（用于兼容性）
    const index = this._selectedRows.findIndex((row) =>
      this.isSameRow(row, data),
    );
    if (checked) {
      if (index === -1) {
        this._selectedRows.push(data);
      }
      // 勾选复选框时同步设置高亮选中行
      this._selectedTableRow = data;
    } else {
      if (index > -1) {
        this._selectedRows.splice(index, 1);
      }
      // 若当前高亮行为该行，则取消高亮
      if (
        this._selectedTableRow &&
        this.isSameRow(this._selectedTableRow, data)
      ) {
        this._selectedTableRow = null;
      }
    }

    this.updateCheckAllStatus();
  }

  // 更新全选状态（数据驱动模式）
  updateCheckAllStatus() {
    if (!this.showCheckbox || !Array.isArray(this.dataSource)) {
      this._checkedAll = false;
      this._indeterminate = false;
      return;
    }
    // 只计算可用的行（未禁用的行）
    const availableRows = this.dataSource.filter(
      (row) => !this.isRowDisabled(row),
    );
    // 基于数据对象的 checked 属性计算
    const checkedCount = availableRows.filter(
      (row) => row.checked === true,
    ).length;
    const totalCount = availableRows.length;
    this._checkedAll =
      totalCount > 0 && checkedCount > 0 && checkedCount === totalCount;
    this._indeterminate = checkedCount > 0 && checkedCount < totalCount;
  }

  // 全选/取消全选（数据驱动模式）
  toggleCheckAll(checked: boolean, event?: Event) {
    if (event) {
      event.stopPropagation();
    }

    // 只处理可用的行（未禁用的行）
    const availableRows = this.dataSource.filter(
      (row) => !this.isRowDisabled(row),
    );

    // 批量设置 checked 属性
    availableRows.forEach((row) => {
      row.checked = checked;
    });

    // 同步更新 _selectedRows（用于兼容性）
    if (checked) {
      this._selectedRows = [...availableRows];
      // 同步设置高亮选中行为第一条可选数据
      this._selectedTableRow =
        availableRows.length > 0 ? availableRows[0] : null;
    } else {
      this._selectedRows = [];
      // 取消高亮
      this._selectedTableRow = null;
    }

    this.updateCheckAllStatus();
  }

  // 获取选中的行数据（保留用于兼容性）
  getSelectedRows(): any[] {
    return this.getCheckedRows();
  }

  // 处理行 checkbox 变化事件（数据驱动模式）
  handleRowCheckedChange(data: any, checked: boolean): void {
    if (this.isRowDisabled(data)) {
      return;
    }

    // 数据对象的 checked 属性已经通过双向绑定自动更新
    // 这里只需要同步更新 _selectedRows

    // 同步更新 _selectedRows（用于兼容性）
    const index = this._selectedRows.findIndex((row) =>
      this.isSameRow(row, data),
    );
    if (checked) {
      if (index === -1) {
        this._selectedRows.push(data);
      }
      // 勾选复选框时同步设置高亮选中行
      this._selectedTableRow = data;
    } else {
      if (index > -1) {
        this._selectedRows.splice(index, 1);
      }
      // 若当前高亮行为该行，则取消高亮
      if (
        this._selectedTableRow &&
        this.isSameRow(this._selectedTableRow, data)
      ) {
        this._selectedTableRow = null;
      }
    }

    // 更新全选状态
    this.updateCheckAllStatus();
  }

  // 刷新全选状态（用于其他场景）
  refreshCheckAllStatus(): void {
    this.updateCheckAllStatus();
  }

  // 获取行的唯一标识（用于跨页选中）
  private getRowId(data: any): string | number | undefined {
    return data.id ?? data.key ?? undefined;
  }

  // 判断两行是否为同一行
  private isSameRow(row1: any, row2: any): boolean {
    const id1 = this.getRowId(row1);
    const id2 = this.getRowId(row2);

    if (id1 !== undefined && id2 !== undefined) {
      return id1 === id2;
    }

    // fallback 到 JSON 比较
    return JSON.stringify(row1) === JSON.stringify(row2);
  }

  // 清空选中的行（数据驱动模式）
  clearSelectedRows() {
    // 清空当前数据源中所有项的 checked 状态
    if (Array.isArray(this.dataSource)) {
      this.dataSource.forEach((row) => {
        row.checked = false;
      });
    }

    this._selectedRows = [];
    this._checkedAll = false;
    this._indeterminate = false;
    this._selectedTableRow = null;
  }

  handleFieldCheckBoxChange(checkBoxOptions: OptionsType[], key: string) {
    this.setFieldsValue({
      [key]: checkBoxOptions
        .filter((item) => item.checked)
        .map((item) => item.value),
    });
  }

  handleSearch() {
    this._savedSearchParams = this.clearEmptySearchParams();
    this._pageInfo.pageIndex = 1;
    this.handleQuery();
  }

  handleResetForm() {
    Object.keys(this._searchParams).forEach((key) => {
      const targetColumn = this._searchFiledColumns.find((item) => {
        return (item.fieldProps?.name || item.prop) === key;
      });

      // 对于checkbox类型，需要特殊处理默认值
      if (targetColumn?.valueType === "checkbox") {
        // 从原始columns配置中获取初始配置，以确保使用正确的默认值
        const originalColumn = this.columns.find((item) => {
          return (item.fieldProps?.name || item.prop) === key;
        });

        // 从原始options中找出checked为true的项作为默认值
        const originalFieldProps = originalColumn?.fieldProps as
          | CheckboxFieldProps
          | undefined;
        const checkedValues = (originalFieldProps?.options || [])
          .filter((opt: OptionsType) => opt.checked)
          .map((opt: OptionsType) => opt.value);
        const defaultValue =
          checkedValues.length > 0
            ? checkedValues
            : PRO_TABLE_DEFAULT_PROPS[targetColumn.valueType].value;

        this._searchParams[key] = defaultValue;

        // 根据默认值恢复options的checked状态，使用原始options的结构
        const defaultValues = Array.isArray(defaultValue) ? defaultValue : [];
        const originalOptions = originalFieldProps?.options || [];
        const targetFieldProps = targetColumn.fieldProps as CheckboxFieldProps;
        targetFieldProps.options = originalOptions.map((item: OptionsType) => {
          return {
            ...item,
            checked: defaultValues.includes(item.value),
          };
        });
      } else {
        this._searchParams[key] = targetColumn?.fieldProps
          ? targetColumn?.fieldProps.value ||
            PRO_TABLE_DEFAULT_PROPS[targetColumn.valueType].value
          : PRO_TABLE_DEFAULT_PROPS[targetColumn.valueType].value;
      }
    });

    this._savedSearchParams = {};
    this._pageInfo.pageIndex = 1;
    this.onResetFormBeforeReload.emit();
    this.handleQuery();
  }

  handlePageIndexChange(pageIndex: number) {
    this._pageInfo.pageIndex = pageIndex;
    this.handleQuery();
  }

  handlePageSizeChange(pageSize: any) {
    this._pageInfo.pageSize = pageSize;
    this._pageInfo.pageIndex = 1;
    this.handleQuery();
  }

  async handleQuery(afterDelete?: boolean) {
    // 删除后刷新且当前页仅剩一条记录时，若不在第一页则先回退一页
    if (
      afterDelete &&
      Array.isArray(this.dataSource) &&
      this.dataSource.length === 1 &&
      this._pageInfo.pageIndex > 1
    ) {
      this._pageInfo.pageIndex = this._pageInfo.pageIndex - 1;
    }

    this._loading = true;
    if (this.request) {
      try {
        const result = await this.request({
          params: this.clearEmptySearchParams(),
          pageInfo: {
            pageIndex: this._pageInfo.pageIndex,
            pageSize: this._pageInfo.pageSize,
          },
          // 在线排序模式：把排序对象提交给接口
          ...(this.sortMode === "server"
            ? { sort: this.buildServerSortPayload() }
            : {}),
        });

        // 查询后默认不保留跨页选中状态：每次返回的数据均初始化为未选中
        if (this.showCheckbox) {
          this.dataSource = (result.data || []).map((item) => {
            return {
              ...item,
              checked: false,
            };
          });
        } else {
          this.dataSource = result.data || [];
        }

        this.summaryData = result.summaryData || null;
        // 本地排序模式：拿到数据后在前端排序
        if (this.sortMode === "local") {
          this.sortDataSourceInPlace();
        }
        this._pageInfo.total = result.total || 0;
        // 取消跨页多选：查询后清空选中状态
        if (this.showCheckbox) {
          this.clearSelectedRows();
        }
      } catch (error) {
        console.error("查询失败:", error);
        this.dataSource = [];
        this._pageInfo.total = 0;
        this.summaryData = null;
      } finally {
        this._loading = false;
        this._selectedTableRow = null;
      }
    } else {
      console.warn("未提供 _request 回调函数");
      this._loading = false;
    }
  }

  // 触发列排序变更
  onSortChange(sortKey: string, sortOrder: "ascend" | "descend" | null) {
    // 单列排序：重置其它列；多列排序：保留其它列
    if (!this.multipleSort) {
      Object.keys(this._sortMap).forEach((key) => {
        if (key !== sortKey) this._sortMap[key] = null;
      });
    }
    this._sortMap[sortKey] = sortOrder;

    // 维护优先级队列：有序列且非空 -> 置于末尾；为空 -> 移除
    this._sortPriority = this._sortPriority.filter((k) => k !== sortKey);
    if (sortOrder) {
      this._sortPriority.push(sortKey);
    }

    if (this.sortMode === "local") {
      this.sortDataSourceInPlace();
    } else {
      // 在线排序：重新请求
      this.handleQuery();
    }
  }

  getSortOrder(sortKey: string): "ascend" | "descend" | null {
    return this._sortMap[sortKey] || null;
  }

  handleTableRowClick(data: any) {
    this._selectedTableRow = data;
    if (this.showCheckbox && !this.isRowDisabled(data)) {
      // 先清空所有选中行
      this._selectedRows = [];
      const nextChecked = !this.isRowChecked(data);
      this.toggleRowChecked(data, nextChecked);
    }
    this.onRowClick.emit(this._selectedTableRow);
  }

  handleTableRowDbClick(data: any) {
    this._selectedTableRow = data;
    this.onRowDbClick.emit(this._selectedTableRow);
  }

  handleColumnsSettingConfirm() {
    this.queryDynamicColumns();
  }

  // 处理 autoComplete 输入事件（带防抖）
  handleAutoCompleteInput(event: Event, column: ProTableColumn) {
    const fieldKey = column.fieldProps?.name || column.prop;

    // 如果该字段还没有防抖函数，创建一个
    if (!this._autoCompleteDebounceMap.has(fieldKey)) {
      const debouncedFn = debounce((evt: Event) => {
        // 重新查找对应的 column，确保使用最新的配置
        const currentColumn = this._searchFiledColumns.find(
          (col) => (col.fieldProps?.name || col.prop) === fieldKey,
        );
        if (currentColumn) {
          this.executeAutoCompleteDataSource(evt, currentColumn);
        }
      }, 300); // 300ms 防抖延迟
      this._autoCompleteDebounceMap.set(fieldKey, debouncedFn);
    }

    // 调用防抖函数
    const debouncedFn = this._autoCompleteDebounceMap.get(fieldKey);
    if (debouncedFn) {
      debouncedFn(event);
    }
  }

  // 获取 autoComplete 的数据源
  getAutoCompleteDataSource(column: ProTableColumn): any[] {
    const fieldKey = column.fieldProps?.name || column.prop;
    return this._autoCompleteDataSources[fieldKey] || [];
  }

  getFieldProps(column: ProTableColumn): any {
    return column.fieldProps;
  }

  // 获取指定名称的label模板
  getLabelTemplate(name: string | undefined): TemplateRef<any> | null {
    if (!name) return null;
    return this.customTemplates.get(name) || null;
  }

  // 获取 form-item 的动态类名
  getFormItemClassName(column: ProTableColumn): string {
    const fieldName = this.getFieldProps(column).name || column.prop;
    return `pro-table-${fieldName}-form-item`;
  }
}
