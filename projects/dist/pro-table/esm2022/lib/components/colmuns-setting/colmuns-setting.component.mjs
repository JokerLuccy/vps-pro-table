import { Component, EventEmitter, Input, Output, ViewChild, } from "@angular/core";
import Sortable from "sortablejs";
import { PRO_TABLE_COLUMN_REMOTE } from "../../tokens";
import { Inject, Optional } from "@angular/core";
import { isObservable } from "rxjs";
import * as i0 from "@angular/core";
import * as i1 from "@angular/common";
import * as i2 from "@angular/forms";
import * as i3 from "ng-zorro-antd/grid";
import * as i4 from "ng-zorro-antd/icon";
import * as i5 from "ng-zorro-antd/core/transition-patch";
import * as i6 from "ng-zorro-antd/modal";
import * as i7 from "ng-zorro-antd/checkbox";
import * as i8 from "ng-zorro-antd/typography";
import * as i9 from "@angular/cdk/drag-drop";
export class ColmunsSettingComponent {
    constructor(columnRemote) {
        this.columnRemote = columnRemote;
        this.columns = [];
        this.selectedColumns = [];
        this.afterConfirm = new EventEmitter();
        this.modalVisible = false;
        this.options = [];
        this.sortableInstance = null;
    }
    ngOnInit() { }
    ngAfterViewInit() {
        this.initSortable();
    }
    ngOnDestroy() {
        if (this.sortableInstance) {
            this.sortableInstance.destroy();
        }
    }
    initSortable() {
        // 先销毁已存在的实例
        if (this.sortableInstance) {
            this.sortableInstance.destroy();
            this.sortableInstance = null;
        }
        if (this.sortableContainer && this.sortableContainer.nativeElement) {
            this.sortableInstance = new Sortable(this.sortableContainer.nativeElement, {
                animation: 150,
                ghostClass: "sortable-ghost",
                chosenClass: "sortable-chosen",
                dragClass: "sortable-drag",
                handle: ".sort-list-item",
                onEnd: (evt) => {
                    this.onSortEnd(evt);
                },
            });
        }
    }
    onSortEnd(evt) {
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
    trackByColumn(index, item) {
        return item.prop || index.toString();
    }
    /**
     * 同步 options 数组的 checked 状态与 selectedColumns
     */
    syncOptionsWithSelectedColumns() {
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
    handleSelectRemove(key) {
        this.selectedColumns = this.selectedColumns.filter((item) => item.prop !== key);
        // 使用同步方法确保所有状态一致
        this.syncOptionsWithSelectedColumns();
    }
    handleCheckBoxChange(value, record) {
        if (!value) {
            this.handleSelectRemove(record.value);
        }
        else {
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
        }
        else {
            Promise.resolve(result).finally(() => done(null));
        }
    }
    static { this.ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: ColmunsSettingComponent, deps: [{ token: PRO_TABLE_COLUMN_REMOTE, optional: true }], target: i0.ɵɵFactoryTarget.Component }); }
    static { this.ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "14.0.0", version: "16.2.12", type: ColmunsSettingComponent, selector: "app-colmuns-setting", inputs: { columns: "columns", selectedColumns: "selectedColumns", tableName: "tableName" }, outputs: { afterConfirm: "afterConfirm" }, viewQueries: [{ propertyName: "sortableContainer", first: true, predicate: ["sortableContainer"], descendants: true }], ngImport: i0, template: "<div class=\"action-pic-btn\" (click)=\"handleModalVisible()\" title=\"\u5217\u8BBE\u7F6E\">\r\n  <i nz-icon nzType=\"setting\" nzTheme=\"outline\"></i>\r\n</div>\r\n\r\n<nz-modal\r\n  [(nzVisible)]=\"modalVisible\"\r\n  [nzWidth]=\"820\"\r\n  [nzTitle]=\"modalTitle\"\r\n  (nzOnCancel)=\"handleModalClose()\"\r\n  [nzContent]=\"modalBody\"\r\n  [nzBodyStyle]=\"{ padding: '12px' }\"\r\n  (nzOnOk)=\"handleConfirm()\"\r\n  [nzWrapClassName]=\"'draggable-modal'\"\r\n>\r\n  <ng-template #modalTitle>\r\n    <div\r\n      class=\"modal-drag-handle\"\r\n      cdkDrag\r\n      [cdkDragRootElement]=\"'.draggable-modal .ant-modal'\"\r\n      cdkDragHandle\r\n      [cdkDragBoundary]=\"'.draggable-modal'\"\r\n    >\r\n      <span>\u8BBE\u7F6E\u663E\u793A\u5B57\u6BB5</span>\r\n    </div>\r\n  </ng-template>\r\n  <ng-template #modalBody>\r\n    <div class=\"modal-body\">\r\n      <div class=\"check-box-list\">\r\n        <div class=\"mb-12\">\u53EF\u9009\u5B57\u6BB5</div>\r\n        <nz-checkbox-wrapper style=\"width: 100%\">\r\n          <div nz-row [nzGutter]=\"[24, 24]\">\r\n            <div nz-col nzSpan=\"6\" *ngFor=\"let item of options\">\r\n              <label\r\n                nz-checkbox\r\n                nzValue=\"item.value\"\r\n                [ngModel]=\"item.checked\"\r\n                (ngModelChange)=\"handleCheckBoxChange($event, item)\"\r\n                >{{ item.label }}</label\r\n              >\r\n            </div>\r\n          </div>\r\n        </nz-checkbox-wrapper>\r\n      </div>\r\n      <div class=\"sort-list\">\r\n        <div nz-typography class=\"mb-4\">\u5F53\u524D\u5DF2\u7ECF\u9009\u5B9A\u7684\u5B57\u6BB5</div>\r\n        <div\r\n          nz-typography\r\n          nzType=\"secondary\"\r\n          class=\"mb-4\"\r\n          [style.fontSize]=\"'12px'\"\r\n        >\r\n          \u63D0\u793A\uFF1A\u53EF\u62D6\u52A8\u6392\u5E8F\r\n        </div>\r\n        <div #sortableContainer class=\"sortable-container\">\r\n          <div\r\n            class=\"sort-list-item mb-12\"\r\n            *ngFor=\"let item of selectedColumns; trackBy: trackByColumn\"\r\n          >\r\n            {{ item.title }}\r\n            <a\r\n              href=\"javascript:void(0)\"\r\n              class=\"fieldd-remove\"\r\n              title=\"\u5220\u9664\"\r\n              (click)=\"handleSelectRemove(item.prop)\"\r\n              >\u00D7</a\r\n            >\r\n          </div>\r\n        </div>\r\n      </div>\r\n    </div>\r\n  </ng-template>\r\n</nz-modal>\r\n", styles: [".action-pic-btn{cursor:pointer;display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px}.modal-body{width:100%;height:600px;display:flex}.modal-body .check-box-list{width:calc(100% - 200px);height:100%}.modal-body .sort-list{width:200px;height:100%;border-left:1px solid #e3e3e3;box-sizing:border-box;padding-left:12px;padding-right:12px;overflow-y:auto}.modal-body .sort-list .sortable-container{min-height:100px}.modal-body .sort-list .sort-list-item{display:flex;justify-content:space-between;align-items:center;cursor:move;-webkit-user-select:none;user-select:none}.modal-body .sort-list .sort-list-item a{font-size:18px;text-decoration:none}.modal-drag-handle{cursor:move;-webkit-user-select:none;user-select:none;width:100%}\n"], dependencies: [{ kind: "directive", type: i1.NgForOf, selector: "[ngFor][ngForOf]", inputs: ["ngForOf", "ngForTrackBy", "ngForTemplate"] }, { kind: "directive", type: i2.NgControlStatus, selector: "[formControlName],[ngModel],[formControl]" }, { kind: "directive", type: i2.NgModel, selector: "[ngModel]:not([formControlName]):not([formControl])", inputs: ["name", "disabled", "ngModel", "ngModelOptions"], outputs: ["ngModelChange"], exportAs: ["ngModel"] }, { kind: "directive", type: i3.NzColDirective, selector: "[nz-col],nz-col,nz-form-control,nz-form-label", inputs: ["nzFlex", "nzSpan", "nzOrder", "nzOffset", "nzPush", "nzPull", "nzXs", "nzSm", "nzMd", "nzLg", "nzXl", "nzXXl"], exportAs: ["nzCol"] }, { kind: "directive", type: i3.NzRowDirective, selector: "[nz-row],nz-row,nz-form-item", inputs: ["nzAlign", "nzJustify", "nzGutter"], exportAs: ["nzRow"] }, { kind: "directive", type: i4.NzIconDirective, selector: "[nz-icon]", inputs: ["nzSpin", "nzRotate", "nzType", "nzTheme", "nzTwotoneColor", "nzIconfont"], exportAs: ["nzIcon"] }, { kind: "directive", type: i5.ɵNzTransitionPatchDirective, selector: "[nz-button], nz-button-group, [nz-icon], [nz-menu-item], [nz-submenu], nz-select-top-control, nz-select-placeholder, nz-input-group", inputs: ["hidden"] }, { kind: "component", type: i6.NzModalComponent, selector: "nz-modal", inputs: ["nzMask", "nzMaskClosable", "nzCloseOnNavigation", "nzVisible", "nzClosable", "nzOkLoading", "nzOkDisabled", "nzCancelDisabled", "nzCancelLoading", "nzKeyboard", "nzNoAnimation", "nzCentered", "nzContent", "nzFooter", "nzZIndex", "nzWidth", "nzWrapClassName", "nzClassName", "nzStyle", "nzTitle", "nzCloseIcon", "nzMaskStyle", "nzBodyStyle", "nzOkText", "nzCancelText", "nzOkType", "nzOkDanger", "nzIconType", "nzModalType", "nzAutofocus", "nzOnOk", "nzOnCancel"], outputs: ["nzOnOk", "nzOnCancel", "nzAfterOpen", "nzAfterClose", "nzVisibleChange"], exportAs: ["nzModal"] }, { kind: "component", type: i7.NzCheckboxComponent, selector: "[nz-checkbox]", inputs: ["nzValue", "nzAutoFocus", "nzDisabled", "nzIndeterminate", "nzChecked", "nzId"], outputs: ["nzCheckedChange"], exportAs: ["nzCheckbox"] }, { kind: "component", type: i7.NzCheckboxWrapperComponent, selector: "nz-checkbox-wrapper", outputs: ["nzOnChange"], exportAs: ["nzCheckboxWrapper"] }, { kind: "component", type: i8.NzTypographyComponent, selector: "  nz-typography,  [nz-typography],  p[nz-paragraph],  span[nz-text],  h1[nz-title], h2[nz-title], h3[nz-title], h4[nz-title]  ", inputs: ["nzCopyable", "nzEditable", "nzDisabled", "nzExpandable", "nzEllipsis", "nzCopyTooltips", "nzCopyIcons", "nzEditTooltip", "nzEditIcon", "nzContent", "nzEllipsisRows", "nzType", "nzCopyText", "nzSuffix"], outputs: ["nzContentChange", "nzCopy", "nzExpandChange", "nzOnEllipsis"], exportAs: ["nzTypography"] }, { kind: "directive", type: i9.CdkDrag, selector: "[cdkDrag]", inputs: ["cdkDragData", "cdkDragLockAxis", "cdkDragRootElement", "cdkDragBoundary", "cdkDragStartDelay", "cdkDragFreeDragPosition", "cdkDragDisabled", "cdkDragConstrainPosition", "cdkDragPreviewClass", "cdkDragPreviewContainer"], outputs: ["cdkDragStarted", "cdkDragReleased", "cdkDragEnded", "cdkDragEntered", "cdkDragExited", "cdkDragDropped", "cdkDragMoved"], exportAs: ["cdkDrag"] }, { kind: "directive", type: i9.CdkDragHandle, selector: "[cdkDragHandle]", inputs: ["cdkDragHandleDisabled"] }] }); }
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: ColmunsSettingComponent, decorators: [{
            type: Component,
            args: [{ selector: "app-colmuns-setting", template: "<div class=\"action-pic-btn\" (click)=\"handleModalVisible()\" title=\"\u5217\u8BBE\u7F6E\">\r\n  <i nz-icon nzType=\"setting\" nzTheme=\"outline\"></i>\r\n</div>\r\n\r\n<nz-modal\r\n  [(nzVisible)]=\"modalVisible\"\r\n  [nzWidth]=\"820\"\r\n  [nzTitle]=\"modalTitle\"\r\n  (nzOnCancel)=\"handleModalClose()\"\r\n  [nzContent]=\"modalBody\"\r\n  [nzBodyStyle]=\"{ padding: '12px' }\"\r\n  (nzOnOk)=\"handleConfirm()\"\r\n  [nzWrapClassName]=\"'draggable-modal'\"\r\n>\r\n  <ng-template #modalTitle>\r\n    <div\r\n      class=\"modal-drag-handle\"\r\n      cdkDrag\r\n      [cdkDragRootElement]=\"'.draggable-modal .ant-modal'\"\r\n      cdkDragHandle\r\n      [cdkDragBoundary]=\"'.draggable-modal'\"\r\n    >\r\n      <span>\u8BBE\u7F6E\u663E\u793A\u5B57\u6BB5</span>\r\n    </div>\r\n  </ng-template>\r\n  <ng-template #modalBody>\r\n    <div class=\"modal-body\">\r\n      <div class=\"check-box-list\">\r\n        <div class=\"mb-12\">\u53EF\u9009\u5B57\u6BB5</div>\r\n        <nz-checkbox-wrapper style=\"width: 100%\">\r\n          <div nz-row [nzGutter]=\"[24, 24]\">\r\n            <div nz-col nzSpan=\"6\" *ngFor=\"let item of options\">\r\n              <label\r\n                nz-checkbox\r\n                nzValue=\"item.value\"\r\n                [ngModel]=\"item.checked\"\r\n                (ngModelChange)=\"handleCheckBoxChange($event, item)\"\r\n                >{{ item.label }}</label\r\n              >\r\n            </div>\r\n          </div>\r\n        </nz-checkbox-wrapper>\r\n      </div>\r\n      <div class=\"sort-list\">\r\n        <div nz-typography class=\"mb-4\">\u5F53\u524D\u5DF2\u7ECF\u9009\u5B9A\u7684\u5B57\u6BB5</div>\r\n        <div\r\n          nz-typography\r\n          nzType=\"secondary\"\r\n          class=\"mb-4\"\r\n          [style.fontSize]=\"'12px'\"\r\n        >\r\n          \u63D0\u793A\uFF1A\u53EF\u62D6\u52A8\u6392\u5E8F\r\n        </div>\r\n        <div #sortableContainer class=\"sortable-container\">\r\n          <div\r\n            class=\"sort-list-item mb-12\"\r\n            *ngFor=\"let item of selectedColumns; trackBy: trackByColumn\"\r\n          >\r\n            {{ item.title }}\r\n            <a\r\n              href=\"javascript:void(0)\"\r\n              class=\"fieldd-remove\"\r\n              title=\"\u5220\u9664\"\r\n              (click)=\"handleSelectRemove(item.prop)\"\r\n              >\u00D7</a\r\n            >\r\n          </div>\r\n        </div>\r\n      </div>\r\n    </div>\r\n  </ng-template>\r\n</nz-modal>\r\n", styles: [".action-pic-btn{cursor:pointer;display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px}.modal-body{width:100%;height:600px;display:flex}.modal-body .check-box-list{width:calc(100% - 200px);height:100%}.modal-body .sort-list{width:200px;height:100%;border-left:1px solid #e3e3e3;box-sizing:border-box;padding-left:12px;padding-right:12px;overflow-y:auto}.modal-body .sort-list .sortable-container{min-height:100px}.modal-body .sort-list .sort-list-item{display:flex;justify-content:space-between;align-items:center;cursor:move;-webkit-user-select:none;user-select:none}.modal-body .sort-list .sort-list-item a{font-size:18px;text-decoration:none}.modal-drag-handle{cursor:move;-webkit-user-select:none;user-select:none;width:100%}\n"] }]
        }], ctorParameters: function () { return [{ type: undefined, decorators: [{
                    type: Optional
                }, {
                    type: Inject,
                    args: [PRO_TABLE_COLUMN_REMOTE]
                }] }]; }, propDecorators: { columns: [{
                type: Input
            }], selectedColumns: [{
                type: Input
            }], tableName: [{
                type: Input
            }], afterConfirm: [{
                type: Output
            }], sortableContainer: [{
                type: ViewChild,
                args: ["sortableContainer", { static: false }]
            }] } });
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY29sbXVucy1zZXR0aW5nLmNvbXBvbmVudC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3Byby10YWJsZS9zcmMvbGliL2NvbXBvbmVudHMvY29sbXVucy1zZXR0aW5nL2NvbG11bnMtc2V0dGluZy5jb21wb25lbnQudHMiLCIuLi8uLi8uLi8uLi8uLi8uLi9wcm8tdGFibGUvc3JjL2xpYi9jb21wb25lbnRzL2NvbG11bnMtc2V0dGluZy9jb2xtdW5zLXNldHRpbmcuY29tcG9uZW50Lmh0bWwiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IkFBQUEsT0FBTyxFQUVMLFNBQVMsRUFFVCxZQUFZLEVBQ1osS0FBSyxFQUdMLE1BQU0sRUFDTixTQUFTLEdBQ1YsTUFBTSxlQUFlLENBQUM7QUFDdkIsT0FBTyxRQUFRLE1BQU0sWUFBWSxDQUFDO0FBRWxDLE9BQU8sRUFBRSx1QkFBdUIsRUFBK0IsTUFBTSxjQUFjLENBQUM7QUFDcEYsT0FBTyxFQUFFLE1BQU0sRUFBRSxRQUFRLEVBQUUsTUFBTSxlQUFlLENBQUM7QUFDakQsT0FBTyxFQUFFLFlBQVksRUFBRSxNQUFNLE1BQU0sQ0FBQzs7Ozs7Ozs7Ozs7QUFPcEMsTUFBTSxPQUFPLHVCQUF1QjtJQW9CbEMsWUFHVSxZQUFnRDtRQUFoRCxpQkFBWSxHQUFaLFlBQVksQ0FBb0M7UUFwQmpELFlBQU8sR0FBcUIsRUFBRSxDQUFDO1FBRS9CLG9CQUFlLEdBQXFCLEVBQUUsQ0FBQztRQUl0QyxpQkFBWSxHQUFHLElBQUksWUFBWSxFQUFvQixDQUFDO1FBSzlELGlCQUFZLEdBQVksS0FBSyxDQUFDO1FBRTlCLFlBQU8sR0FBOEQsRUFBRSxDQUFDO1FBRWhFLHFCQUFnQixHQUFvQixJQUFJLENBQUM7SUFNOUMsQ0FBQztJQUVKLFFBQVEsS0FBVSxDQUFDO0lBRW5CLGVBQWU7UUFDYixJQUFJLENBQUMsWUFBWSxFQUFFLENBQUM7SUFDdEIsQ0FBQztJQUVELFdBQVc7UUFDVCxJQUFJLElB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QjttR0F0QnRCLHVCQUF1QiwwVEN0QnBDLDg4RUF3RUE7OzRGRGxEYSx1QkFBdUI7a0JBTG5DLFNBQVM7K0JBQ0UscUJBQXFCOzswQkF5QjVCLFFBQVE7OzBCQUNSLE1BQU07MkJBQUMsdUJBQXVCOzRDQW5CeEIsT0FBTztzQkFBZixLQUFLO2dCQUVHLGVBQWU7c0JBQXZCLEtBQUs7Z0JBRUcsU0FBUztzQkFBakIsS0FBSztnQkFFSSxZQUFZO3NCQUFyQixNQUFNO2dCQUdQLGlCQUFpQjtzQkFEaEIsU0FBUzt1QkFBQyxtQkFBbUIsRUFBRSxFQUFFLE1BQU0sRUFBRSxLQUFLLEVBQUUiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQge1xyXG4gIEFmdGVyVmlld0luaXQsXHJcbiAgQ29tcG9uZW50LFxyXG4gIEVsZW1lbnRSZWYsXHJcbiAgRXZlbnRFbWl0dGVyLFxyXG4gIElucHV0LFxyXG4gIE9uRGVzdHJveSxcclxuICBPbkluaXQsXHJcbiAgT3V0cHV0LFxyXG4gIFZpZXdDaGlsZCxcclxufSBmcm9tIFwiQGFuZ3VsYXIvY29yZVwiO1xyXG5pbXBvcnQgU29ydGFibGUgZnJvbSBcInNvcnRhYmxlanNcIjtcclxuaW1wb3J0IHsgUHJvVGFibGVDb2x1bW4gfSBmcm9tIFwiLi4vLi4vdHlwZVwiO1xyXG5pbXBvcnQgeyBQUk9fVEFCTEVfQ09MVU1OX1JFTU9URSwgUHJvVGFibGVSZW1vdGVDb2x1bW5TZXJ2aWNlIH0gZnJvbSBcIi4uLy4uL3Rva2Vuc1wiO1xyXG5pbXBvcnQgeyBJbmplY3QsIE9wdGlvbmFsIH0gZnJvbSBcIkBhbmd1bGFyL2NvcmVcIjtcclxuaW1wb3J0IHsgaXNPYnNlcnZhYmxlIH0gZnJvbSBcInJ4anNcIjtcclxuXHJcbkBDb21wb25lbnQoe1xyXG4gIHNlbGVjdG9yOiBcImFwcC1jb2xtdW5zLXNldHRpbmdcIixcclxuICB0ZW1wbGF0ZVVybDogXCIuL2NvbG11bnMtc2V0dGluZy5jb21wb25lbnQuaHRtbFwiLFxyXG4gIHN0eWxlVXJsczogW1wiLi9jb2xtdW5zLXNldHRpbmcuY29tcG9uZW50Lmxlc3NcIl0sXHJcbn0pXHJcbmV4cG9ydCBjbGFzcyBDb2xtdW5zU2V0dGluZ0NvbXBvbmVudFxyXG4gIGltcGxlbWVudHMgT25Jbml0LCBBZnRlclZpZXdJbml0LCBPbkRlc3Ryb3lcclxue1xyXG4gIEBJbnB1dCgpIGNvbHVtbnM6IFByb1RhYmxlQ29sdW1uW10gPSBbXTtcclxuXHJcbiAgQElucHV0KCkgc2VsZWN0ZWRDb2x1bW5zOiBQcm9UYWJsZUNvbHVtbltdID0gW107XHJcblxyXG4gIEBJbnB1dCgpIHRhYmxlTmFtZTogc3RyaW5nO1xyXG5cclxuICBAT3V0cHV0KCkgYWZ0ZXJDb25maXJtID0gbmV3IEV2ZW50RW1pdHRlcjxQcm9UYWJsZUNvbHVtbltdPigpO1xyXG5cclxuICBAVmlld0NoaWxkKFwic29ydGFibGVDb250YWluZXJcIiwgeyBzdGF0aWM6IGZhbHNlIH0pXHJcbiAgc29ydGFibGVDb250YWluZXIhOiBFbGVtZW50UmVmO1xyXG5cclxuICBtb2RhbFZpc2libGU6IGJvb2xlYW4gPSBmYWxzZTtcclxuXHJcbiAgb3B0aW9uczogQXJyYXk8eyBsYWJlbDogc3RyaW5nOyB2YWx1ZTogc3RyaW5nOyBjaGVja2VkOiBib29sZWFuIH0+ID0gW107XHJcblxyXG4gIHByaXZhdGUgc29ydGFibGVJbnN0YW5jZTogU29ydGFibGUgfCBudWxsID0gbnVsbDtcclxuXHJcbiAgY29uc3RydWN0b3IoXHJcbiAgICBAT3B0aW9uYWwoKVxyXG4gICAgQEluamVjdChQUk9fVEFCTEVfQ09MVU1OX1JFTU9URSlcclxuICAgIHByaXZhdGUgY29sdW1uUmVtb3RlOiBQcm9UYWJsZVJlbW90ZUNvbHVtblNlcnZpY2UgfCBudWxsXHJcbiAgKSB7fVxyXG5cclxuICBuZ09uSW5pdCgpOiB2b2lkIHt9XHJcblxyXG4gIG5nQWZ0ZXJWaWV3SW5pdCgpOiB2b2lkIHtcclxuICAgIHRoaXMuaW5pdFNvcnRhYmxlKCk7XHJcbiAgfVxyXG5cclxuICBuZ09uRGVzdHJveSgpOiB2b2lkIHtcclxuICAgIGlmICh0aGlzLnNvcnRhYmxlSW5zdGFuY2UpIHtcclxuICAgICAgdGhpcy5zb3J0YWJsZUluc3RhbmNlLmRlc3Ryb3koKTtcclxuICAgIH1cclxuICB9XHJcblxyXG4gIGluaXRTb3J0YWJsZSgpOiB2b2lkIHtcclxuICAgIC8vIOWFiOmUgOavgeW3suWtmOWcqOeahOWunuS+i1xyXG4gICAgaWYgKHRoaXMuc29ydGFibGVJbnN0YW5jZSkge1xyXG4gICAgICB0aGlzLnNvcnRhYmxlSW5zdGFuY2UuZGVzdHJveSgpO1xyXG4gICAgICB0aGlzLnNvcnRhYmxlSW5zdGFuY2UgPSBudWxsO1xyXG4gICAgfVxyXG5cclxuICAgIGlmICh0aGlzLnNvcnRhYmxlQ29udGFpbmVyICYmIHRoaXMuc29ydGFibGVDb250YWluZXIubmF0aXZlRWxlbWVudCkge1xyXG4gICAgICB0aGlzLnNvcnRhYmxlSW5zdGFuY2UgPSBuZXcgU29ydGFibGUoXHJcbiAgICAgICAgdGhpcy5zb3J0YWJsZUNvbnRhaW5lci5uYXRpdmVFbGVtZW50LFxyXG4gICAgICAgIHtcclxuICAgICAgICAgIGFuaW1hdGlvbjogMTUwLFxyXG4gICAgICAgICAgZ2hvc3RDbGFzczogXCJzb3J0YWJsZS1naG9zdFwiLFxyXG4gICAgICAgICAgY2hvc2VuQ2xhc3M6IFwic29ydGFibGUtY2hvc2VuXCIsXHJcbiAgICAgICAgICBkcmFnQ2xhc3M6IFwic29ydGFibGUtZHJhZ1wiLFxyXG4gICAgICAgICAgaGFuZGxlOiBcIi5zb3J0LWxpc3QtaXRlbVwiLCAvLyDmjIflrprmi5bmi73lj6Xmn4RcclxuICAgICAgICAgIG9uRW5kOiAoZXZ0KSA9PiB7XHJcbiAgICAgICAgICAgIHRoaXMub25Tb3J0RW5kKGV2dCk7XHJcbiAgICAgICAgICB9LFxyXG4gICAgICAgIH1cclxuICAgICAgKTtcclxuICAgIH1cclxuICB9XHJcblxyXG4gIG9uU29ydEVuZChldnQ6IGFueSk6IHZvaWQge1xyXG4gICAgY29uc3QgeyBvbGRJbmRleCwgbmV3SW5kZXggfSA9IGV2dDtcclxuICAgIGlmIChvbGRJbmRleCAhPT0gbmV3SW5kZXgpIHtcclxuICAgICAgLy8g5Yib5bu65paw55qE5pWw57uE5p2l6YG/5YWN55u05o6l5L+u5pS56L6T5YWl5bGe5oCnXHJcbiAgICAgIGNvbnN0IG5ld1NlbGVjdGVkQ29sdW1ucyA9IFsuLi50aGlzLnNlbGVjdGVkQ29sdW1uc107XHJcbiAgICAgIGNvbnN0IG1vdmVkSXRlbSA9IG5ld1NlbGVjdGVkQ29sdW1ucy5zcGxpY2Uob2xkSW5kZXgsIDEpWzBdO1xyXG4gICAgICBuZXdTZWxlY3RlZENvbHVtbnMuc3BsaWNlKG5ld0luZGV4LCAwLCBtb3ZlZEl0ZW0pO1xyXG5cclxuICAgICAgLy8g5pu05pawIHNlbGVjdGVkQ29sdW1uc1xyXG4gICAgICB0aGlzLnNlbGVjdGVkQ29sdW1ucyA9IG5ld1NlbGVjdGVkQ29sdW1ucztcclxuICAgIH1cclxuICB9XHJcblxyXG4gIHRyYWNrQnlDb2x1bW4oaW5kZXg6IG51bWJlciwgaXRlbTogUHJvVGFibGVDb2x1bW4pOiBzdHJpbmcge1xyXG4gICAgcmV0dXJuIGl0ZW0ucHJvcCB8fCBpbmRleC50b1N0cmluZygpO1xyXG4gIH1cclxuXHJcbiAgLyoqXHJcbiAgICog5ZCM5q2lIG9wdGlvbnMg5pWw57uE55qEIGNoZWNrZWQg54q25oCB5LiOIHNlbGVjdGVkQ29sdW1uc1xyXG4gICAqL1xyXG4gIHByaXZhdGUgc3luY09wdGlvbnNXaXRoU2VsZWN0ZWRDb2x1bW5zKCk6IHZvaWQge1xyXG4gICAgY29uc3Qgc2VsZWN0ZWRQcm9wcyA9IHRoaXMuc2VsZWN0ZWRDb2x1bW5zLm1hcCgoY29sKSA9PiBjb2wucHJvcCk7XHJcbiAgICB0aGlzLm9wdGlvbnMuZm9yRWFjaCgob3B0aW9uKSA9PiB7XHJcbiAgICAgIG9wdGlvbi5jaGVja2VkID0gc2VsZWN0ZWRQcm9wcy5pbmNsdWRlcyhvcHRpb24udmFsdWUpO1xyXG4gICAgfSk7XHJcbiAgfVxyXG5cclxuICBoYW5kbGVNb2RhbFZpc2libGUoKSB7XHJcbiAgICB0aGlzLm9wdGlvbnMgPSB0aGlzLmNvbHVtbnNcclxuICAgICAgLmZpbHRlcigoaXRlbSkgPT4gIWl0ZW0uYXV4aWxpYXJ5Q29sdW1uKVxyXG4gICAgICAubWFwKChpdGVtKSA9PiB7XHJcbiAgICAgICAgcmV0dXJuIHtcclxuICAgICAgICAgIGxhYmVsOiBpdGVtLnRpdGxlLFxyXG4gICAgICAgICAgdmFsdWU6IGl0ZW0ucHJvcCxcclxuICAgICAgICAgIGNoZWNrZWQ6IGl0ZW0uaGlkZUluVGFibGUgPyBmYWxzZSA6IHRydWUsXHJcbiAgICAgICAgICBzb3J0TmFtZTogaXRlbS5zb3J0TmFtZSB8fCBudWxsLFxyXG4gICAgICAgIH07XHJcbiAgICAgIH0pO1xyXG5cclxuICAgIC8vIOWQjOatpSBvcHRpb25zIOeahCBjaGVja2VkIOeKtuaAgeS4juW9k+WJjSBzZWxlY3RlZENvbHVtbnNcclxuICAgIHRoaXMuc3luY09wdGlvbnNXaXRoU2VsZWN0ZWRDb2x1bW5zKCk7XHJcblxyXG4gICAgdGhpcy5tb2RhbFZpc2libGUgPSB0cnVlO1xyXG5cclxuICAgIC8vIOaooeaAgeahhuaJk+W8gOWQjumHjeaWsOWIneWni+WMluaOkuW6j1xyXG4gICAgc2V0VGltZW91dCgoKSA9PiB7XHJcbiAgICAgIHRoaXMuaW5pdFNvcnRhYmxlKCk7XHJcbiAgICB9LCAxMDApO1xyXG4gIH1cclxuXHJcbiAgaGFuZGxlTW9kYWxDbG9zZSgpIHtcclxuICAgIHRoaXMubW9kYWxWaXNpYmxlID0gZmFsc2U7XHJcbiAgICBpZiAodGhpcy5zb3J0YWJsZUluc3RhbmNlKSB7XHJcbiAgICAgIHRoaXMuc29ydGFibGVJbnN0YW5jZS5kZXN0cm95KCk7XHJcbiAgICAgIHRoaXMuc29ydGFibGVJbnN0YW5jZSA9IG51bGw7XHJcbiAgICB9XHJcbiAgfVxyXG5cclxuICBoYW5kbGVTZWxlY3RSZW1vdmUoa2V5OiBzdHJpbmcpIHtcclxuICAgIHRoaXMuc2VsZWN0ZWRDb2x1bW5zID0gdGhpcy5zZWxlY3RlZENvbHVtbnMuZmlsdGVyKFxyXG4gICAgICAoaXRlbSkgPT4gaXRlbS5wcm9wICE9PSBrZXlcclxuICAgICk7XHJcblxyXG4gICAgLy8g5L2/55So5ZCM5q2l5pa55rOV56Gu5L+d5omA5pyJ54q25oCB5LiA6Ie0XHJcbiAgICB0aGlzLnN5bmNPcHRpb25zV2l0aFNlbGVjdGVkQ29sdW1ucygpO1xyXG4gIH1cclxuXHJcbiAgaGFuZGxlQ2hlY2tCb3hDaGFuZ2UodmFsdWUsIHJlY29yZCkge1xyXG4gICAgaWYgKCF2YWx1ZSkge1xyXG4gICAgICB0aGlzLmhhbmRsZVNlbGVjdFJlbW92ZShyZWNvcmQudmFsdWUpO1xyXG4gICAgfSBlbHNlIHtcclxuICAgICAgdGhpcy5zZWxlY3RlZENvbHVtbnMucHVzaCh7XHJcbiAgICAgICAgdGl0bGU6IHJlY29yZC5sYWJlbCxcclxuICAgICAgICBwcm9wOiByZWNvcmQudmFsdWUsXHJcbiAgICAgICAgc29ydE5hbWU6IHJlY29yZC5zb3J0TmFtZSxcclxuICAgICAgICBoaWRlSW5UYWJsZTogZmFsc2UsXHJcbiAgICAgIH0pO1xyXG4gICAgICAvLyDmt7vliqDpobnnm67lkI7lkIzmraXnirbmgIFcclxuICAgICAgdGhpcy5zeW5jT3B0aW9uc1dpdGhTZWxlY3RlZENvbHVtbnMoKTtcclxuICAgIH1cclxuICB9XHJcbiAgaGFuZGxlQ29uZmlybSgpIHtcclxuICAgIGlmICghdGhpcy5jb2x1bW5SZW1vdGU/LnNldENvbCB8fCAhdGhpcy50YWJsZU5hbWUpIHtcclxuICAgICAgdGhpcy5tb2RhbFZpc2libGUgPSBmYWxzZTtcclxuICAgICAgdGhpcy5hZnRlckNvbmZpcm0uZW1pdCgpO1xyXG4gICAgICByZXR1cm47XHJcbiAgICB9XHJcbiAgICBjb25zdCBwYXlsb2FkID0gdGhpcy5zZWxlY3RlZENvbHVtbnMubWFwKChjb2x1bW4pID0+IHtcclxuICAgICAgcmV0dXJuIHtcclxuICAgICAgICBmaWVsZDogY29sdW1uLnByb3AsXHJcbiAgICAgICAgaXNTaG93OiBjb2x1bW4uaGlkZUluVGFibGUgPyBmYWxzZSA6IHRydWUsXHJcbiAgICAgICAgaGVhZGVyOiBjb2x1bW4udGl0bGUsXHJcbiAgICAgICAgc29ydE5hbWU6IGNvbHVtbi5zb3J0TmFtZSB8fCBudWxsLFxyXG4gICAgICB9O1xyXG4gICAgfSk7XHJcbiAgICBjb25zdCByZXN1bHQgPSB0aGlzLmNvbHVtblJlbW90ZS5zZXRDb2wodGhpcy50YWJsZU5hbWUsIHBheWxvYWQpO1xyXG4gICAgY29uc3QgZG9uZSA9IChyZXMpID0+IHtcclxuICAgICAgdGhpcy5tb2RhbFZpc2libGUgPSBmYWxzZTtcclxuICAgICAgdGhpcy5hZnRlckNvbmZpcm0uZW1pdCgpO1xyXG4gICAgfTtcclxuICAgIGlmIChyZXN1bHQgJiYgaXNPYnNlcnZhYmxlKHJlc3VsdCkpIHtcclxuICAgICAgcmVzdWx0LnN1YnNjcmliZShkb25lLCAoKSA9PiBkb25lKG51bGwpKTtcclxuICAgIH0gZWxzZSB7XHJcbiAgICAgIFByb21pc2UucmVzb2x2ZShyZXN1bHQpLmZpbmFsbHkoKCkgPT4gZG9uZShudWxsKSk7XHJcbiAgICB9XHJcbiAgfVxyXG59XHJcbiIsIjxkaXYgY2xhc3M9XCJhY3Rpb24tcGljLWJ0blwiIChjbGljayk9XCJoYW5kbGVNb2RhbFZpc2libGUoKVwiIHRpdGxlPVwi5YiX6K6+572uXCI+XHJcbiAgPGkgbnotaWNvbiBuelR5cGU9XCJzZXR0aW5nXCIgbnpUaGVtZT1cIm91dGxpbmVcIj48L2k+XHJcbjwvZGl2PlxyXG5cclxuPG56LW1vZGFsXHJcbiAgWyhuelZpc2libGUpXT1cIm1vZGFsVmlzaWJsZVwiXHJcbiAgW256V2lkdGhdPVwiODIwXCJcclxuICBbbnpUaXRsZV09XCJtb2RhbFRpdGxlXCJcclxuICAobnpPbkNhbmNlbCk9XCJoYW5kbGVNb2RhbENsb3NlKClcIlxyXG4gIFtuekNvbnRlbnRdPVwibW9kYWxCb2R5XCJcclxuICBbbnpCb2R5U3R5bGVdPVwieyBwYWRkaW5nOiAnMTJweCcgfVwiXHJcbiAgKG56T25Payk9XCJoYW5kbGVDb25maXJtKClcIlxyXG4gIFtueldyYXBDbGFzc05hbWVdPVwiJ2RyYWdnYWJsZS1tb2RhbCdcIlxyXG4+XHJcbiAgPG5nLXRlbXBsYXRlICNtb2RhbFRpdGxlPlxyXG4gICAgPGRpdlxyXG4gICAgICBjbGFzcz1cIm1vZGFsLWRyYWctaGFuZGxlXCJcclxuICAgICAgY2RrRHJhZ1xyXG4gICAgICBbY2RrRHJhZ1Jvb3RFbGVtZW50XT1cIicuZHJhZ2dhYmxlLW1vZGFsIC5hbnQtbW9kYWwnXCJcclxuICAgICAgY2RrRHJhZ0hhbmRsZVxyXG4gICAgICBbY2RrRHJhZ0JvdW5kYXJ5XT1cIicuZHJhZ2dhYmxlLW1vZGFsJ1wiXHJcbiAgICA+XHJcbiAgICAgIDxzcGFuPuiuvue9ruaYvuekuuWtl+autTwvc3Bhbj5cclxuICAgIDwvZGl2PlxyXG4gIDwvbmctdGVtcGxhdGU+XHJcbiAgPG5nLXRlbXBsYXRlICNtb2RhbEJvZHk+XHJcbiAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYm9keVwiPlxyXG4gICAgICA8ZGl2IGNsYXNzPVwiY2hlY2stYm94LWxpc3RcIj5cclxuICAgICAgICA8ZGl2IGNsYXNzPVwibWItMTJcIj7lj6/pgInlrZfmrrU8L2Rpdj5cclxuICAgICAgICA8bnotY2hlY2tib3gtd3JhcHBlciBzdHlsZT1cIndpZHRoOiAxMDAlXCI+XHJcbiAgICAgICAgICA8ZGl2IG56LXJvdyBbbnpHdXR0ZXJdPVwiWzI0LCAyNF1cIj5cclxuICAgICAgICAgICAgPGRpdiBuei1jb2wgbnpTcGFuPVwiNlwiICpuZ0Zvcj1cImxldCBpdGVtIG9mIG9wdGlvbnNcIj5cclxuICAgICAgICAgICAgICA8bGFiZWxcclxuICAgICAgICAgICAgICAgIG56LWNoZWNrYm94XHJcbiAgICAgICAgICAgICAgICBuelZhbHVlPVwiaXRlbS52YWx1ZVwiXHJcbiAgICAgICAgICAgICAgICBbbmdNb2RlbF09XCJpdGVtLmNoZWNrZWRcIlxyXG4gICAgICAgICAgICAgICAgKG5nTW9kZWxDaGFuZ2UpPVwiaGFuZGxlQ2hlY2tCb3hDaGFuZ2UoJGV2ZW50LCBpdGVtKVwiXHJcbiAgICAgICAgICAgICAgICA+e3sgaXRlbS5sYWJlbCB9fTwvbGFiZWxcclxuICAgICAgICAgICAgICA+XHJcbiAgICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgICAgPC9kaXY+XHJcbiAgICAgICAgPC9uei1jaGVja2JveC13cmFwcGVyPlxyXG4gICAgICA8L2Rpdj5cclxuICAgICAgPGRpdiBjbGFzcz1cInNvcnQtbGlzdFwiPlxyXG4gICAgICAgIDxkaXYgbnotdHlwb2dyYXBoeSBjbGFzcz1cIm1iLTRcIj7lvZPliY3lt7Lnu4/pgInlrprnmoTlrZfmrrU8L2Rpdj5cclxuICAgICAgICA8ZGl2XHJcbiAgICAgICAgICBuei10eXBvZ3JhcGh5XHJcbiAgICAgICAgICBuelR5cGU9XCJzZWNvbmRhcnlcIlxyXG4gICAgICAgICAgY2xhc3M9XCJtYi00XCJcclxuICAgICAgICAgIFtzdHlsZS5mb250U2l6ZV09XCInMTJweCdcIlxyXG4gICAgICAgID5cclxuICAgICAgICAgIOaPkOekuu+8muWPr+aLluWKqOaOkuW6j1xyXG4gICAgICAgIDwvZGl2PlxyXG4gICAgICAgIDxkaXYgI3NvcnRhYmxlQ29udGFpbmVyIGNsYXNzPVwic29ydGFibGUtY29udGFpbmVyXCI+XHJcbiAgICAgICAgICA8ZGl2XHJcbiAgICAgICAgICAgIGNsYXNzPVwic29ydC1saXN0LWl0ZW0gbWItMTJcIlxyXG4gICAgICAgICAgICAqbmdGb3I9XCJsZXQgaXRlbSBvZiBzZWxlY3RlZENvbHVtbnM7IHRyYWNrQnk6IHRyYWNrQnlDb2x1bW5cIlxyXG4gICAgICAgICAgPlxyXG4gICAgICAgICAgICB7eyBpdGVtLnRpdGxlIH19XHJcbiAgICAgICAgICAgIDxhXHJcbiAgICAgICAgICAgICAgaHJlZj1cImphdmFzY3JpcHQ6dm9pZCgwKVwiXHJcbiAgICAgICAgICAgICAgY2xhc3M9XCJmaWVsZGQtcmVtb3ZlXCJcclxuICAgICAgICAgICAgICB0aXRsZT1cIuWIoOmZpFwiXHJcbiAgICAgICAgICAgICAgKGNsaWNrKT1cImhhbmRsZVNlbGVjdFJlbW92ZShpdGVtLnByb3ApXCJcclxuICAgICAgICAgICAgICA+w5c8L2FcclxuICAgICAgICAgICAgPlxyXG4gICAgICAgICAgPC9kaXY+XHJcbiAgICAgICAgPC9kaXY+XHJcbiAgICAgIDwvZGl2PlxyXG4gICAgPC9kaXY+XHJcbiAgPC9uZy10ZW1wbGF0ZT5cclxuPC9uei1tb2RhbD5cclxuIl19