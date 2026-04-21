import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import Sortable from "sortablejs";
import { ProTableColumn } from "../../type";
import { PRO_TABLE_COLUMN_REMOTE, ProTableRemoteColumnService } from "../../tokens";
import { Inject, Optional } from "@angular/core";
import { isObservable } from "rxjs";

@Component({
  selector: "app-colmuns-setting",
  templateUrl: "./colmuns-setting.component.html",
  styleUrls: ["./colmuns-setting.component.less"],
})
export class ColmunsSettingComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  @Input() columns: ProTableColumn[] = [];

  @Input() selectedColumns: ProTableColumn[] = [];

  @Input() tableName: string;

  @Output() afterConfirm = new EventEmitter<ProTableColumn[]>();

  @ViewChild("sortableContainer", { static: false })
  sortableContainer!: ElementRef;

  modalVisible: boolean = false;

  options: Array<{ label: string; value: string; checked: boolean }> = [];

  private sortableInstance: Sortable | null = null;

  constructor(
    @Optional()
    @Inject(PRO_TABLE_COLUMN_REMOTE)
    private columnRemote: ProTableRemoteColumnService | null
  ) {}

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    this.initSortable();
  }

  ngOnDestroy(): void {
    if (this.sortableInstance) {
      this.sortableInstance.destroy();
    }
  }

  initSortable(): void {
    // 先销毁已存在的实例
    if (this.sortableInstance) {
      this.sortableInstance.destroy();
      this.sortableInstance = null;
    }

    if (this.sortableContainer && this.sortableContainer.nativeElement) {
      this.sortableInstance = new Sortable(
        this.sortableContainer.nativeElement,
        {
          animation: 150,
          ghostClass: "sortable-ghost",
          chosenClass: "sortable-chosen",
          dragClass: "sortable-drag",
          handle: ".sort-list-item", // 指定拖拽句柄
          onEnd: (evt) => {
            this.onSortEnd(evt);
          },
        }
      );
    }
  }

  onSortEnd(evt: any): void {
    const { oldIndex, newIndex } = evt;
    if (oldIndex !== newIndex) {
      // 创建新的数组来避免直接修改输入属性
      const newSelectedColumns = [...this.selectedColumns];
      const movedItem = newSelectedColumns.splice(oldIndex, 1)[0];
      newSelectedColumns.splice(newIndex, 0, movedItem);

      // 更新 selectedColumns
      this.selectedColumns = newSelectedColumns;
    }
  }

  trackByColumn(index: number, item: ProTableColumn): string {
    return item.prop || index.toString();
  }

  /**
   * 同步 options 数组的 checked 状态与 selectedColumns
   */
  private syncOptionsWithSelectedColumns(): void {
    const selectedProps = this.selectedColumns.map((col) => col.prop);
    this.options.forEach((option) => {
      option.checked = selectedProps.includes(option.value);
    });
  }

  handleModalVisible() {
    this.options = this.columns
      .filter((item) => !item.auxiliaryColumn)
      .map((item) => {
        return {
          label: item.title,
          value: item.prop,
          checked: item.hideInTable ? false : true,
          sortName: item.sortName || null,
        };
      });

    // 同步 options 的 checked 状态与当前 selectedColumns
    this.syncOptionsWithSelectedColumns();

    this.modalVisible = true;

    // 模态框打开后重新初始化排序
    setTimeout(() => {
      this.initSortable();
    }, 100);
  }

  handleModalClose() {
    this.modalVisible = false;
    if (this.sortableInstance) {
      this.sortableInstance.destroy();
      this.sortableInstance = null;
    }
  }

  handleSelectRemove(key: string) {
    this.selectedColumns = this.selectedColumns.filter(
      (item) => item.prop !== key
    );

    // 使用同步方法确保所有状态一致
    this.syncOptionsWithSelectedColumns();
  }

  handleCheckBoxChange(value, record) {
    if (!value) {
      this.handleSelectRemove(record.value);
    } else {
      this.selectedColumns.push({
        title: record.label,
        prop: record.value,
        sortName: record.sortName,
        hideInTable: false,
      });
      // 添加项目后同步状态
      this.syncOptionsWithSelectedColumns();
    }
  }
  handleConfirm() {
    if (!this.columnRemote?.setCol || !this.tableName) {
      this.modalVisible = false;
      this.afterConfirm.emit();
      return;
    }
    const payload = this.selectedColumns.map((column) => {
      return {
        field: column.prop,
        isShow: column.hideInTable ? false : true,
        header: column.title,
        sortName: column.sortName || null,
      };
    });
    const result = this.columnRemote.setCol(this.tableName, payload);
    const done = (res) => {
      this.modalVisible = false;
      this.afterConfirm.emit();
    };
    if (result && isObservable(result)) {
      result.subscribe(done, () => done(null));
    } else {
      Promise.resolve(result).finally(() => done(null));
    }
  }
}
