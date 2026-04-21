import * as i0 from '@angular/core';
import { InjectionToken, Component, Input, ContentChild, Directive, Optional, HostListener, forwardRef, Inject, EventEmitter, Output, ViewChild, ViewContainerRef, TemplateRef, ContentChildren, NgModule, Injectable } from '@angular/core';
import { hasIn, cloneDeep, isNil, debounce } from 'lodash-es';
import { isObservable, lastValueFrom } from 'rxjs';
import * as i1 from '@angular/common';
import { CommonModule } from '@angular/common';
import * as i2$2 from '@angular/forms';
import { NG_VALUE_ACCESSOR, FormsModule, ReactiveFormsModule, UntypedFormArray, UntypedFormGroup } from '@angular/forms';
import * as i3 from 'ng-zorro-antd/grid';
import { NzGridModule } from 'ng-zorro-antd/grid';
import * as i4$1 from 'ng-zorro-antd/form';
import { NzFormModule } from 'ng-zorro-antd/form';
import * as i5$2 from 'ng-zorro-antd/select';
import { NzSelectModule } from 'ng-zorro-antd/select';
import * as i2$1 from 'ng-zorro-antd/space';
import { NzSpaceModule } from 'ng-zorro-antd/space';
import * as i3$1 from 'ng-zorro-antd/input';
import { NzInputModule } from 'ng-zorro-antd/input';
import * as i8$1 from 'ng-zorro-antd/button';
import { NzButtonModule } from 'ng-zorro-antd/button';
import * as i5$1 from 'ng-zorro-antd/core/transition-patch';
import * as i10 from 'ng-zorro-antd/core/wave';
import * as i2 from 'ng-zorro-antd/card';
import { NzCardModule } from 'ng-zorro-antd/card';
import * as i13 from 'ng-zorro-antd/table';
import { NzTableModule } from 'ng-zorro-antd/table';
import * as i4 from 'ng-zorro-antd/popover';
import { NzPopoverModule } from 'ng-zorro-antd/popover';
import * as i5 from 'ng-zorro-antd/icon';
import { NzIconModule } from 'ng-zorro-antd/icon';
import * as i15 from 'ng-zorro-antd/date-picker';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import * as i7 from 'ng-zorro-antd/checkbox';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import * as i17 from 'ng-zorro-antd/auto-complete';
import { NzAutocompleteModule } from 'ng-zorro-antd/auto-complete';
import * as i18 from 'ng-zorro-antd/input-number';
import { NzInputNumberModule } from 'ng-zorro-antd/input-number';
import * as i19 from 'ng-zorro-antd/tooltip';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import Sortable from 'sortablejs';
import * as i6 from 'ng-zorro-antd/modal';
import { NzModalModule } from 'ng-zorro-antd/modal';
import * as i8 from 'ng-zorro-antd/typography';
import { NzTypographyModule } from 'ng-zorro-antd/typography';
import * as i9 from '@angular/cdk/drag-drop';
import { DragDropModule } from '@angular/cdk/drag-drop';
import * as i1$1 from '@angular/common/http';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { v4 } from 'uuid';

const PRO_TABLE_DEFAULT_PROPS = {
    input: {
        name: "",
        placeHolder: "请输入",
        disabled: false,
        label: "",
        value: "",
    },
    select: {
        name: "",
        options: [],
        disabled: false,
        label: "",
        value: "",
        allowClear: true,
        placeHolder: "请选择",
    },
    selectMultiple: {
        name: "",
        options: [],
        disabled: false,
        label: "",
        value: [],
        allowClear: true,
        placeHolder: "请选择",
    },
    inputPlate: {
        name: "",
        label: "",
        value: "",
    },
    checkbox: {
        name: "",
        options: [],
        disabled: false,
        label: "",
        value: [],
        noStyle: false,
    },
    date: {
        name: "",
        disabled: false,
        label: "",
        value: "",
        allowClear: true,
        placeHolder: "请选择",
        showTime: false,
        format: "yyyy-MM-dd",
        mode: "date",
    },
    autoComplete: {
        name: "",
        disabled: false,
        placeHolder: "请输入",
        label: "",
        value: "",
        dataSource: () => [],
        backFill: false,
        defaultActiveFirstOption: false,
        returnFullData: false,
    },
    inputNumber: {
        name: "",
        disabled: false,
        label: "",
        value: "",
        placeHolder: "请输入",
        min: 0,
        max: 100,
        precision: 0,
        formatterPercent: (value) => `${value}`,
        parserPercent: (value) => value,
    },
    custom: {
        name: "",
        value: null,
        label: "",
    },
};
const PRO_TABLE_DEFAULT_COLUMN = {
    width: "",
    align: "left",
    fixedLeft: false,
    fixedRight: false,
    auxiliaryColumn: false,
    ellipsis: false
};

const PRO_TABLE_COLUMN_REMOTE = new InjectionToken("PRO_TABLE_COLUMN_REMOTE");
const PLATE_PREFIX_LOAD_SERVICE = new InjectionToken("PLATE_PREFIX_LOAD_SERVICE");

class PageContainerComponent {
    constructor() {
        this.title = "";
        this.showHeader = true;
    }
    ngOnInit() { }
    static { this.ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: PageContainerComponent, deps: [], target: i0.ɵɵFactoryTarget.Component }); }
    static { this.ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "14.0.0", version: "16.2.12", type: PageContainerComponent, selector: "app-page-container", inputs: { title: "title", showHeader: "showHeader" }, queries: [{ propertyName: "headerTpl", first: true, predicate: ["header"], descendants: true }, { propertyName: "bodyTpl", first: true, predicate: ["body"], descendants: true }], ngImport: i0, template: "<nz-card\r\n  [nzBorderless]=\"true\"\r\n  [nzBodyStyle]=\"{ padding: '8px', width: '100%' }\"\r\n>\r\n  <div class=\"page-container-title\" *ngIf=\"title\">{{ title }}</div>\r\n  <div class=\"page-container-header\" *ngIf=\"showHeader\">\r\n    <ng-container *ngTemplateOutlet=\"headerTpl\"></ng-container>\r\n  </div>\r\n  <div class=\"page-container-body\">\r\n    <ng-container *ngTemplateOutlet=\"bodyTpl\"></ng-container>\r\n  </div>\r\n</nz-card>\r\n", styles: [".page-container-title{padding-left:8px;font-size:16px;color:#1d1d1d;margin-bottom:8px}.page-container-title:before{content:\"\";display:inline-block;width:2px;height:16px;position:relative;left:-8px;top:3px;background-color:#096dd9}.page-container-header{box-sizing:border-box;padding:12px 24px;background:#f4f4f5}.page-container-body{box-sizing:border-box;padding:7px}\n"], dependencies: [{ kind: "directive", type: i1.NgIf, selector: "[ngIf]", inputs: ["ngIf", "ngIfThen", "ngIfElse"] }, { kind: "directive", type: i1.NgTemplateOutlet, selector: "[ngTemplateOutlet]", inputs: ["ngTemplateOutletContext", "ngTemplateOutlet", "ngTemplateOutletInjector"] }, { kind: "component", type: i2.NzCardComponent, selector: "nz-card", inputs: ["nzBordered", "nzBorderless", "nzLoading", "nzHoverable", "nzBodyStyle", "nzCover", "nzActions", "nzType", "nzSize", "nzTitle", "nzExtra"], exportAs: ["nzCard"] }] }); }
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: PageContainerComponent, decorators: [{
            type: Component,
            args: [{ selector: "app-page-container", template: "<nz-card\r\n  [nzBorderless]=\"true\"\r\n  [nzBodyStyle]=\"{ padding: '8px', width: '100%' }\"\r\n>\r\n  <div class=\"page-container-title\" *ngIf=\"title\">{{ title }}</div>\r\n  <div class=\"page-container-header\" *ngIf=\"showHeader\">\r\n    <ng-container *ngTemplateOutlet=\"headerTpl\"></ng-container>\r\n  </div>\r\n  <div class=\"page-container-body\">\r\n    <ng-container *ngTemplateOutlet=\"bodyTpl\"></ng-container>\r\n  </div>\r\n</nz-card>\r\n", styles: [".page-container-title{padding-left:8px;font-size:16px;color:#1d1d1d;margin-bottom:8px}.page-container-title:before{content:\"\";display:inline-block;width:2px;height:16px;position:relative;left:-8px;top:3px;background-color:#096dd9}.page-container-header{box-sizing:border-box;padding:12px 24px;background:#f4f4f5}.page-container-body{box-sizing:border-box;padding:7px}\n"] }]
        }], ctorParameters: function () { return []; }, propDecorators: { title: [{
                type: Input
            }], showHeader: [{
                type: Input
            }], headerTpl: [{
                type: ContentChild,
                args: ["header"]
            }], bodyTpl: [{
                type: ContentChild,
                args: ["body"]
            }] } });

class TableSearchBarComponent {
    constructor() {
        this.leftColSpan = 21;
        this.rightColSpan = 3;
        this.labelWidth = "90px";
        this.labelAlign = "right";
        this.formItemWidth = "270px";
    }
    ngOnInit() { }
    ngAfterViewInit() { }
    static { this.ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: TableSearchBarComponent, deps: [], target: i0.ɵɵFactoryTarget.Component }); }
    static { this.ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "14.0.0", version: "16.2.12", type: TableSearchBarComponent, selector: "app-table-search-bar", inputs: { leftColSpan: "leftColSpan", rightColSpan: "rightColSpan", labelWidth: "labelWidth", labelAlign: "labelAlign", formItemWidth: "formItemWidth" }, queries: [{ propertyName: "leftContentTpl", first: true, predicate: ["leftContent"], descendants: true }, { propertyName: "actionTextBtnTpl", first: true, predicate: ["actionTextBtn"], descendants: true }, { propertyName: "actionImgBtnTpl", first: true, predicate: ["actionImgBtn"], descendants: true }], ngImport: i0, template: "<div class=\"table-search-bar\">\r\n  <div\r\n    class=\"table-search-bar-left\"\r\n    style=\"--label-width: {{ labelWidth }}; --label-align: {{ labelAlign }}; --form-item-width: {{ formItemWidth }};\"\r\n  >\r\n    <ng-container *ngTemplateOutlet=\"leftContentTpl\"></ng-container>\r\n  </div>\r\n  <div class=\"table-search-bar-right\">\r\n    <nz-space nzDirection=\"vertical\" nzAlign=\"end\">\r\n      <ng-template nzSpaceItem>\r\n        <ng-container *ngTemplateOutlet=\"actionTextBtnTpl\"></ng-container>\r\n      </ng-template>\r\n      <ng-template nzSpaceItem>\r\n        <ng-container *ngTemplateOutlet=\"actionImgBtnTpl\"></ng-container>\r\n      </ng-template>\r\n    </nz-space>\r\n    <!-- <ng-container *ngTemplateOutlet=\"rightContentTpl\"></ng-container> -->\r\n  </div>\r\n</div>\r\n", styles: ["::ng-deep .table-search-bar{display:flex;flex-wrap:wrap;width:100%;align-items:flex-start;gap:16px}::ng-deep .table-search-bar-left{display:flex;flex-wrap:wrap;flex:1;row-gap:0px;column-gap:48px;min-width:0}@media (min-width: 1920px){::ng-deep .table-search-bar-left{column-gap:56px}}::ng-deep .table-search-bar-left ::ng-deep .ant-form-item{width:var(--form-item-width);flex-shrink:0;flex-wrap:nowrap}::ng-deep .table-search-bar-left ::ng-deep .ant-form-item .ant-form-item-label{flex-shrink:0;width:var(--label-width);text-align:var(--label-align)}::ng-deep .table-search-bar-left ::ng-deep .ant-form-item .ant-form-item-label label:after{content:\"\"}::ng-deep .table-search-bar-left ::ng-deep .ant-form-item .ant-picker{width:100%}::ng-deep .table-search-bar-right{display:flex;flex-shrink:0;align-items:flex-start}\n"], dependencies: [{ kind: "directive", type: i1.NgTemplateOutlet, selector: "[ngTemplateOutlet]", inputs: ["ngTemplateOutletContext", "ngTemplateOutlet", "ngTemplateOutletInjector"] }, { kind: "component", type: i2$1.NzSpaceComponent, selector: "nz-space, [nz-space]", inputs: ["nzDirection", "nzAlign", "nzSplit", "nzWrap", "nzSize"], exportAs: ["NzSpace"] }, { kind: "directive", type: i2$1.NzSpaceItemDirective, selector: "[nzSpaceItem]" }] }); }
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: TableSearchBarComponent, decorators: [{
            type: Component,
            args: [{ selector: "app-table-search-bar", template: "<div class=\"table-search-bar\">\r\n  <div\r\n    class=\"table-search-bar-left\"\r\n    style=\"--label-width: {{ labelWidth }}; --label-align: {{ labelAlign }}; --form-item-width: {{ formItemWidth }};\"\r\n  >\r\n    <ng-container *ngTemplateOutlet=\"leftContentTpl\"></ng-container>\r\n  </div>\r\n  <div class=\"table-search-bar-right\">\r\n    <nz-space nzDirection=\"vertical\" nzAlign=\"end\">\r\n      <ng-template nzSpaceItem>\r\n        <ng-container *ngTemplateOutlet=\"actionTextBtnTpl\"></ng-container>\r\n      </ng-template>\r\n      <ng-template nzSpaceItem>\r\n        <ng-container *ngTemplateOutlet=\"actionImgBtnTpl\"></ng-container>\r\n      </ng-template>\r\n    </nz-space>\r\n    <!-- <ng-container *ngTemplateOutlet=\"rightContentTpl\"></ng-container> -->\r\n  </div>\r\n</div>\r\n", styles: ["::ng-deep .table-search-bar{display:flex;flex-wrap:wrap;width:100%;align-items:flex-start;gap:16px}::ng-deep .table-search-bar-left{display:flex;flex-wrap:wrap;flex:1;row-gap:0px;column-gap:48px;min-width:0}@media (min-width: 1920px){::ng-deep .table-search-bar-left{column-gap:56px}}::ng-deep .table-search-bar-left ::ng-deep .ant-form-item{width:var(--form-item-width);flex-shrink:0;flex-wrap:nowrap}::ng-deep .table-search-bar-left ::ng-deep .ant-form-item .ant-form-item-label{flex-shrink:0;width:var(--label-width);text-align:var(--label-align)}::ng-deep .table-search-bar-left ::ng-deep .ant-form-item .ant-form-item-label label:after{content:\"\"}::ng-deep .table-search-bar-left ::ng-deep .ant-form-item .ant-picker{width:100%}::ng-deep .table-search-bar-right{display:flex;flex-shrink:0;align-items:flex-start}\n"] }]
        }], ctorParameters: function () { return []; }, propDecorators: { leftColSpan: [{
                type: Input
            }], rightColSpan: [{
                type: Input
            }], labelWidth: [{
                type: Input
            }], labelAlign: [{
                type: Input
            }], formItemWidth: [{
                type: Input
            }], leftContentTpl: [{
                type: ContentChild,
                args: ["leftContent"]
            }], actionTextBtnTpl: [{
                type: ContentChild,
                args: ["actionTextBtn"]
            }], actionImgBtnTpl: [{
                type: ContentChild,
                args: ["actionImgBtn"]
            }] } });

class TrimInputDirective {
    constructor(el, ngControl) {
        this.el = el;
        this.ngControl = ngControl;
    }
    shouldProcess() {
        if (this.el.nativeElement.hasAttribute("allow-trim")) {
            return false;
        }
        if (this.el.nativeElement.hasAttribute("not-allow-trim")) {
            return true;
        }
        let element = this.el.nativeElement;
        while (element) {
            const className = element.className;
            if (typeof className === "string" &&
                className.includes("ant-form-custom")) {
                return true;
            }
            element = element.parentElement;
        }
        return false;
    }
    onBlur() {
        if (!this.shouldProcess()) {
            return;
        }
        const value = this.el.nativeElement.value;
        if (typeof value === "string") {
            const trimmedValue = value.trim();
            this.el.nativeElement.value = trimmedValue;
            if (this.ngControl && this.ngControl.control) {
                this.ngControl.control.setValue(trimmedValue, { emitEvent: false });
            }
        }
    }
    onInput() {
        if (!this.shouldProcess()) {
            return;
        }
        const value = this.el.nativeElement.value;
        if (typeof value === "string" && /\s/.test(value)) {
            const noSpaceValue = value.replace(/\s/g, "");
            this.el.nativeElement.value = noSpaceValue;
            if (this.ngControl && this.ngControl.control) {
                this.ngControl.control.setValue(noSpaceValue, { emitEvent: false });
            }
        }
    }
    static { this.ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: TrimInputDirective, deps: [{ token: i0.ElementRef }, { token: i2$2.NgControl, optional: true }], target: i0.ɵɵFactoryTarget.Directive }); }
    static { this.ɵdir = i0.ɵɵngDeclareDirective({ minVersion: "14.0.0", version: "16.2.12", type: TrimInputDirective, selector: "input[nz-input]", host: { listeners: { "blur": "onBlur()", "input": "onInput()" } }, ngImport: i0 }); }
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: TrimInputDirective, decorators: [{
            type: Directive,
            args: [{
                    selector: "input[nz-input]",
                }]
        }], ctorParameters: function () { return [{ type: i0.ElementRef }, { type: i2$2.NgControl, decorators: [{
                    type: Optional
                }] }]; }, propDecorators: { onBlur: [{
                type: HostListener,
                args: ["blur"]
            }], onInput: [{
                type: HostListener,
                args: ["input"]
            }] } });

class PlateInputComponent {
    constructor(cdr, elementRef, platePrefixLoadService) {
        this.cdr = cdr;
        this.elementRef = elementRef;
        this.platePrefixLoadService = platePrefixLoadService;
        this.nzPopoverVisible = false;
        this.platePrefix = "";
        this.plateSuffix = "";
        this.platePrefixOptions = [];
        this.disabled = false;
        this.onChange = (value) => { };
        this.onTouched = () => { };
    }
    ngOnInit() {
        if (this.platePrefixLoadService) {
            // 使用注入的全局服务加载车牌前缀选项
            this.platePrefixLoadService
                .loadPrefixOptions()
                .then((data) => {
                this.platePrefixOptions = data;
            })
                .catch(() => {
                this.platePrefixOptions = [];
            });
        }
        else {
            // 如果没有注入服务，则保持空数组
            this.platePrefixOptions = [];
        }
    }
    handlePlatePrefix(value) {
        this.platePrefix = value;
        this.emitValue();
        this.nzPopoverVisible = false;
        this.removeClickOutsideListener();
    }
    writeValue(value) {
        if (value) {
            this.platePrefix = value.split("")[0];
            this.plateSuffix = value
                .split("")
                .filter((item, index) => index > 0)
                .join("");
        }
        else {
            this.platePrefix = "";
            this.plateSuffix = "";
        }
    }
    registerOnChange(fn) {
        this.onChange = fn;
    }
    registerOnTouched(fn) {
        this.onTouched = fn;
    }
    setDisabledState(isDisabled) {
        const previousDisabled = this.disabled;
        this.disabled = isDisabled;
        // 如果禁用状态改变，关闭 popover 并移除监听器
        if (previousDisabled !== isDisabled) {
            this.nzPopoverVisible = false;
            this.removeClickOutsideListener();
            // 强制变更检测
            this.cdr.detectChanges();
        }
    }
    handlePrefixClick(event) {
        if (this.disabled) {
            event.preventDefault();
            event.stopPropagation();
            this.nzPopoverVisible = false;
            return;
        }
        // 手动切换 popover 的显示/隐藏状态
        this.nzPopoverVisible = !this.nzPopoverVisible;
        // 如果打开了 popover，添加文档点击监听器
        if (this.nzPopoverVisible) {
            setTimeout(() => {
                this.attachClickOutsideListener();
            }, 0);
        }
        else {
            this.removeClickOutsideListener();
        }
        event.stopPropagation(); // 阻止事件冒泡
    }
    attachClickOutsideListener() {
        if (this.clickOutsideHandler) {
            return;
        }
        this.clickOutsideHandler = (event) => {
            const nativeElement = this.elementRef.nativeElement;
            const target = event.target;
            // 检查是否点击在 popover 内容区域内
            const popoverContent = document.querySelector('.plate-input-popover');
            const clickedInPopover = popoverContent && popoverContent.contains(target);
            // 检查是否点击在组件内部（前缀按钮）
            const clickedInComponent = nativeElement.contains(target);
            // 如果点击既不在组件内部，也不在 popover 内容区域，则关闭 popover
            if (!clickedInComponent && !clickedInPopover) {
                this.nzPopoverVisible = false;
                this.removeClickOutsideListener();
                this.cdr.detectChanges();
            }
        };
        // 使用捕获阶段，确保在其他事件处理之前执行
        document.addEventListener('click', this.clickOutsideHandler, true);
    }
    removeClickOutsideListener() {
        if (this.clickOutsideHandler) {
            document.removeEventListener('click', this.clickOutsideHandler, true);
            this.clickOutsideHandler = undefined;
        }
    }
    ngOnDestroy() {
        this.removeClickOutsideListener();
    }
    emitValue() {
        const fullPlate = this.platePrefix + this.plateSuffix;
        this.onChange(fullPlate);
    }
    onBlur() {
        this.onTouched();
    }
    handleAntdPlateSuffixBlur(event) {
        if (this.disabled)
            return;
        const value = event.target.value.toUpperCase();
        this.plateSuffix = value;
        this.emitValue();
    }
    static { this.ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: PlateInputComponent, deps: [{ token: i0.ChangeDetectorRef }, { token: i0.ElementRef }, { token: PLATE_PREFIX_LOAD_SERVICE, optional: true }], target: i0.ɵɵFactoryTarget.Component }); }
    static { this.ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "14.0.0", version: "16.2.12", type: PlateInputComponent, selector: "app-plate-input", providers: [
            {
                provide: NG_VALUE_ACCESSOR,
                useExisting: forwardRef(() => PlateInputComponent),
                multi: true,
            },
        ], ngImport: i0, template: "<div\r\n  class=\"plate-antd-input-container\"\r\n  [class.plate-antd-input-disabled]=\"disabled\"\r\n>\r\n  <div\r\n    class=\"plate-input-prefix\"\r\n    [class.plate-input-prefix-disabled]=\"disabled\"\r\n    nz-popover\r\n    nzPopoverPlacement=\"bottom\"\r\n    nzPopoverOverlayClassName=\"plate-input-popover\"\r\n    [(nzPopoverVisible)]=\"nzPopoverVisible\"\r\n    [nzPopoverTrigger]=\"'manual'\"\r\n    [nzPopoverContent]=\"contentTemplate\"\r\n    (click)=\"handlePrefixClick($event)\"\r\n  >\r\n    {{ platePrefix | uppercase }}\r\n    <i\r\n      class=\"plate-input-icon-down\"\r\n      [nzRotate]=\"nzPopoverVisible ? 180 : 0\"\r\n      nz-icon\r\n      nzType=\"down\"\r\n      nzTheme=\"outline\"\r\n    ></i>\r\n  </div>\r\n  <ng-template #contentTemplate>\r\n    <div nz-row style=\"height: 100%\">\r\n      <div\r\n        nz-col\r\n        nzSpan=\"4\"\r\n        *ngFor=\"let item of platePrefixOptions\"\r\n        class=\"plate-input-popover-item\"\r\n        (click)=\"!disabled && handlePlatePrefix(item.value)\"\r\n        [ngClass]=\"{\r\n          'plate-input-popover-item-active': item.value === platePrefix,\r\n          'plate-input-popover-item-default': item.value !== platePrefix\r\n        }\"\r\n      >\r\n        <div class=\"plate-input-popover-item-label\">\r\n          {{ item.label }}\r\n        </div>\r\n      </div>\r\n    </div>\r\n  </ng-template>\r\n  <input\r\n    class=\"plate-input-suffix\"\r\n    type=\"text\"\r\n    nz-input\r\n    allow-trim\r\n    style=\"width: 75%\"\r\n    [value]=\"plateSuffix | uppercase\"\r\n    [disabled]=\"disabled\"\r\n    (blur)=\"!disabled && handleAntdPlateSuffixBlur($event)\"\r\n    placeholder=\"\u8BF7\u8F93\u5165\"\r\n    maxlength=\"8\"\r\n  />\r\n</div>\r\n", styles: ["::ng-deep .plate-input-popover{box-sizing:border-box;padding:5px 0}::ng-deep .plate-input-popover .ant-popover-inner-content{width:387px;height:264px;padding:0}::ng-deep .plate-input-popover .ant-popover-inner-content .plate-input-popover-item{height:42px;box-sizing:border-box;padding:6px 12px;cursor:pointer}::ng-deep .plate-input-popover .ant-popover-inner-content .plate-input-popover-item .plate-input-popover-item-label{width:100%;height:100%;display:flex;justify-content:center;align-items:center;border:1px solid #ccc}::ng-deep .plate-input-popover .ant-popover-inner-content .plate-input-popover-item-default:hover{background-color:#eaeaea}::ng-deep .plate-input-popover .ant-popover-inner-content .plate-input-popover-item-active{background-color:#096dd9;color:#fff}::ng-deep .plate-input-prefix:hover:after{content:\"\";position:absolute;top:0;right:0;width:1px;height:100%;background-color:transparent;z-index:2}::ng-deep .plate-antd-input-container{width:100%;display:flex;flex-wrap:nowrap}::ng-deep .plate-antd-input-container .plate-input-prefix{width:60px;text-align:center;min-height:32px;border:1px solid #d9d9d9;border-radius:4px;display:flex;align-items:center;justify-content:center;position:relative;cursor:pointer;background-color:#fff}::ng-deep .plate-antd-input-container .plate-input-prefix .plate-input-icon-down{position:absolute;top:50%;right:5px;transform:translateY(-50%);font-size:10px}::ng-deep .plate-antd-input-container .plate-input-prefix:hover:not(.plate-input-prefix-disabled){border-color:#096dd9}::ng-deep .plate-antd-input-container .plate-input-prefix-disabled{background-color:#f5f5f5;border-color:#d9d9d9;cursor:not-allowed;color:#7c7c7c}::ng-deep .plate-antd-input-container .plate-input-suffix{width:calc(100% - 60px)}\n"], dependencies: [{ kind: "directive", type: i1.NgClass, selector: "[ngClass]", inputs: ["class", "ngClass"] }, { kind: "directive", type: i1.NgForOf, selector: "[ngFor][ngForOf]", inputs: ["ngForOf", "ngForTrackBy", "ngForTemplate"] }, { kind: "directive", type: i3.NzColDirective, selector: "[nz-col],nz-col,nz-form-control,nz-form-label", inputs: ["nzFlex", "nzSpan", "nzOrder", "nzOffset", "nzPush", "nzPull", "nzXs", "nzSm", "nzMd", "nzLg", "nzXl", "nzXXl"], exportAs: ["nzCol"] }, { kind: "directive", type: i3.NzRowDirective, selector: "[nz-row],nz-row,nz-form-item", inputs: ["nzAlign", "nzJustify", "nzGutter"], exportAs: ["nzRow"] }, { kind: "directive", type: i3$1.NzInputDirective, selector: "input[nz-input],textarea[nz-input]", inputs: ["nzBorderless", "nzSize", "nzStepperless", "nzStatus", "disabled"], exportAs: ["nzInput"] }, { kind: "directive", type: i4.NzPopoverDirective, selector: "[nz-popover]", inputs: ["nzPopoverArrowPointAtCenter", "nzPopoverTitle", "nzPopoverContent", "nz-popover", "nzPopoverTrigger", "nzPopoverPlacement", "nzPopoverOrigin", "nzPopoverVisible", "nzPopoverMouseEnterDelay", "nzPopoverMouseLeaveDelay", "nzPopoverOverlayClassName", "nzPopoverOverlayStyle", "nzPopoverBackdrop"], outputs: ["nzPopoverVisibleChange"], exportAs: ["nzPopover"] }, { kind: "directive", type: i5.NzIconDirective, selector: "[nz-icon]", inputs: ["nzSpin", "nzRotate", "nzType", "nzTheme", "nzTwotoneColor", "nzIconfont"], exportAs: ["nzIcon"] }, { kind: "directive", type: TrimInputDirective, selector: "input[nz-input]" }, { kind: "pipe", type: i1.UpperCasePipe, name: "uppercase" }] }); }
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: PlateInputComponent, decorators: [{
            type: Component,
            args: [{ selector: "app-plate-input", providers: [
                        {
                            provide: NG_VALUE_ACCESSOR,
                            useExisting: forwardRef(() => PlateInputComponent),
                            multi: true,
                        },
                    ], template: "<div\r\n  class=\"plate-antd-input-container\"\r\n  [class.plate-antd-input-disabled]=\"disabled\"\r\n>\r\n  <div\r\n    class=\"plate-input-prefix\"\r\n    [class.plate-input-prefix-disabled]=\"disabled\"\r\n    nz-popover\r\n    nzPopoverPlacement=\"bottom\"\r\n    nzPopoverOverlayClassName=\"plate-input-popover\"\r\n    [(nzPopoverVisible)]=\"nzPopoverVisible\"\r\n    [nzPopoverTrigger]=\"'manual'\"\r\n    [nzPopoverContent]=\"contentTemplate\"\r\n    (click)=\"handlePrefixClick($event)\"\r\n  >\r\n    {{ platePrefix | uppercase }}\r\n    <i\r\n      class=\"plate-input-icon-down\"\r\n      [nzRotate]=\"nzPopoverVisible ? 180 : 0\"\r\n      nz-icon\r\n      nzType=\"down\"\r\n      nzTheme=\"outline\"\r\n    ></i>\r\n  </div>\r\n  <ng-template #contentTemplate>\r\n    <div nz-row style=\"height: 100%\">\r\n      <div\r\n        nz-col\r\n        nzSpan=\"4\"\r\n        *ngFor=\"let item of platePrefixOptions\"\r\n        class=\"plate-input-popover-item\"\r\n        (click)=\"!disabled && handlePlatePrefix(item.value)\"\r\n        [ngClass]=\"{\r\n          'plate-input-popover-item-active': item.value === platePrefix,\r\n          'plate-input-popover-item-default': item.value !== platePrefix\r\n        }\"\r\n      >\r\n        <div class=\"plate-input-popover-item-label\">\r\n          {{ item.label }}\r\n        </div>\r\n      </div>\r\n    </div>\r\n  </ng-template>\r\n  <input\r\n    class=\"plate-input-suffix\"\r\n    type=\"text\"\r\n    nz-input\r\n    allow-trim\r\n    style=\"width: 75%\"\r\n    [value]=\"plateSuffix | uppercase\"\r\n    [disabled]=\"disabled\"\r\n    (blur)=\"!disabled && handleAntdPlateSuffixBlur($event)\"\r\n    placeholder=\"\u8BF7\u8F93\u5165\"\r\n    maxlength=\"8\"\r\n  />\r\n</div>\r\n", styles: ["::ng-deep .plate-input-popover{box-sizing:border-box;padding:5px 0}::ng-deep .plate-input-popover .ant-popover-inner-content{width:387px;height:264px;padding:0}::ng-deep .plate-input-popover .ant-popover-inner-content .plate-input-popover-item{height:42px;box-sizing:border-box;padding:6px 12px;cursor:pointer}::ng-deep .plate-input-popover .ant-popover-inner-content .plate-input-popover-item .plate-input-popover-item-label{width:100%;height:100%;display:flex;justify-content:center;align-items:center;border:1px solid #ccc}::ng-deep .plate-input-popover .ant-popover-inner-content .plate-input-popover-item-default:hover{background-color:#eaeaea}::ng-deep .plate-input-popover .ant-popover-inner-content .plate-input-popover-item-active{background-color:#096dd9;color:#fff}::ng-deep .plate-input-prefix:hover:after{content:\"\";position:absolute;top:0;right:0;width:1px;height:100%;background-color:transparent;z-index:2}::ng-deep .plate-antd-input-container{width:100%;display:flex;flex-wrap:nowrap}::ng-deep .plate-antd-input-container .plate-input-prefix{width:60px;text-align:center;min-height:32px;border:1px solid #d9d9d9;border-radius:4px;display:flex;align-items:center;justify-content:center;position:relative;cursor:pointer;background-color:#fff}::ng-deep .plate-antd-input-container .plate-input-prefix .plate-input-icon-down{position:absolute;top:50%;right:5px;transform:translateY(-50%);font-size:10px}::ng-deep .plate-antd-input-container .plate-input-prefix:hover:not(.plate-input-prefix-disabled){border-color:#096dd9}::ng-deep .plate-antd-input-container .plate-input-prefix-disabled{background-color:#f5f5f5;border-color:#d9d9d9;cursor:not-allowed;color:#7c7c7c}::ng-deep .plate-antd-input-container .plate-input-suffix{width:calc(100% - 60px)}\n"] }]
        }], ctorParameters: function () { return [{ type: i0.ChangeDetectorRef }, { type: i0.ElementRef }, { type: undefined, decorators: [{
                    type: Optional
                }, {
                    type: Inject,
                    args: [PLATE_PREFIX_LOAD_SERVICE]
                }] }]; } });

class ColmunsSettingComponent {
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
    static { this.ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "14.0.0", version: "16.2.12", type: ColmunsSettingComponent, selector: "app-colmuns-setting", inputs: { columns: "columns", selectedColumns: "selectedColumns", tableName: "tableName" }, outputs: { afterConfirm: "afterConfirm" }, viewQueries: [{ propertyName: "sortableContainer", first: true, predicate: ["sortableContainer"], descendants: true }], ngImport: i0, template: "<div class=\"action-pic-btn\" (click)=\"handleModalVisible()\" title=\"\u5217\u8BBE\u7F6E\">\r\n  <i nz-icon nzType=\"setting\" nzTheme=\"outline\"></i>\r\n</div>\r\n\r\n<nz-modal\r\n  [(nzVisible)]=\"modalVisible\"\r\n  [nzWidth]=\"820\"\r\n  [nzTitle]=\"modalTitle\"\r\n  (nzOnCancel)=\"handleModalClose()\"\r\n  [nzContent]=\"modalBody\"\r\n  [nzBodyStyle]=\"{ padding: '12px' }\"\r\n  (nzOnOk)=\"handleConfirm()\"\r\n  [nzWrapClassName]=\"'draggable-modal'\"\r\n>\r\n  <ng-template #modalTitle>\r\n    <div\r\n      class=\"modal-drag-handle\"\r\n      cdkDrag\r\n      [cdkDragRootElement]=\"'.draggable-modal .ant-modal'\"\r\n      cdkDragHandle\r\n      [cdkDragBoundary]=\"'.draggable-modal'\"\r\n    >\r\n      <span>\u8BBE\u7F6E\u663E\u793A\u5B57\u6BB5</span>\r\n    </div>\r\n  </ng-template>\r\n  <ng-template #modalBody>\r\n    <div class=\"modal-body\">\r\n      <div class=\"check-box-list\">\r\n        <div class=\"mb-12\">\u53EF\u9009\u5B57\u6BB5</div>\r\n        <nz-checkbox-wrapper style=\"width: 100%\">\r\n          <div nz-row [nzGutter]=\"[24, 24]\">\r\n            <div nz-col nzSpan=\"6\" *ngFor=\"let item of options\">\r\n              <label\r\n                nz-checkbox\r\n                nzValue=\"item.value\"\r\n                [ngModel]=\"item.checked\"\r\n                (ngModelChange)=\"handleCheckBoxChange($event, item)\"\r\n                >{{ item.label }}</label\r\n              >\r\n            </div>\r\n          </div>\r\n        </nz-checkbox-wrapper>\r\n      </div>\r\n      <div class=\"sort-list\">\r\n        <div nz-typography class=\"mb-4\">\u5F53\u524D\u5DF2\u7ECF\u9009\u5B9A\u7684\u5B57\u6BB5</div>\r\n        <div\r\n          nz-typography\r\n          nzType=\"secondary\"\r\n          class=\"mb-4\"\r\n          [style.fontSize]=\"'12px'\"\r\n        >\r\n          \u63D0\u793A\uFF1A\u53EF\u62D6\u52A8\u6392\u5E8F\r\n        </div>\r\n        <div #sortableContainer class=\"sortable-container\">\r\n          <div\r\n            class=\"sort-list-item mb-12\"\r\n            *ngFor=\"let item of selectedColumns; trackBy: trackByColumn\"\r\n          >\r\n            {{ item.title }}\r\n            <a\r\n              href=\"javascript:void(0)\"\r\n              class=\"fieldd-remove\"\r\n              title=\"\u5220\u9664\"\r\n              (click)=\"handleSelectRemove(item.prop)\"\r\n              >\u00D7</a\r\n            >\r\n          </div>\r\n        </div>\r\n      </div>\r\n    </div>\r\n  </ng-template>\r\n</nz-modal>\r\n", styles: [".action-pic-btn{cursor:pointer;display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px}.modal-body{width:100%;height:600px;display:flex}.modal-body .check-box-list{width:calc(100% - 200px);height:100%}.modal-body .sort-list{width:200px;height:100%;border-left:1px solid #e3e3e3;box-sizing:border-box;padding-left:12px;padding-right:12px;overflow-y:auto}.modal-body .sort-list .sortable-container{min-height:100px}.modal-body .sort-list .sort-list-item{display:flex;justify-content:space-between;align-items:center;cursor:move;-webkit-user-select:none;user-select:none}.modal-body .sort-list .sort-list-item a{font-size:18px;text-decoration:none}.modal-drag-handle{cursor:move;-webkit-user-select:none;user-select:none;width:100%}\n"], dependencies: [{ kind: "directive", type: i1.NgForOf, selector: "[ngFor][ngForOf]", inputs: ["ngForOf", "ngForTrackBy", "ngForTemplate"] }, { kind: "directive", type: i2$2.NgControlStatus, selector: "[formControlName],[ngModel],[formControl]" }, { kind: "directive", type: i2$2.NgModel, selector: "[ngModel]:not([formControlName]):not([formControl])", inputs: ["name", "disabled", "ngModel", "ngModelOptions"], outputs: ["ngModelChange"], exportAs: ["ngModel"] }, { kind: "directive", type: i3.NzColDirective, selector: "[nz-col],nz-col,nz-form-control,nz-form-label", inputs: ["nzFlex", "nzSpan", "nzOrder", "nzOffset", "nzPush", "nzPull", "nzXs", "nzSm", "nzMd", "nzLg", "nzXl", "nzXXl"], exportAs: ["nzCol"] }, { kind: "directive", type: i3.NzRowDirective, selector: "[nz-row],nz-row,nz-form-item", inputs: ["nzAlign", "nzJustify", "nzGutter"], exportAs: ["nzRow"] }, { kind: "directive", type: i5.NzIconDirective, selector: "[nz-icon]", inputs: ["nzSpin", "nzRotate", "nzType", "nzTheme", "nzTwotoneColor", "nzIconfont"], exportAs: ["nzIcon"] }, { kind: "directive", type: i5$1.ɵNzTransitionPatchDirective, selector: "[nz-button], nz-button-group, [nz-icon], [nz-menu-item], [nz-submenu], nz-select-top-control, nz-select-placeholder, nz-input-group", inputs: ["hidden"] }, { kind: "component", type: i6.NzModalComponent, selector: "nz-modal", inputs: ["nzMask", "nzMaskClosable", "nzCloseOnNavigation", "nzVisible", "nzClosable", "nzOkLoading", "nzOkDisabled", "nzCancelDisabled", "nzCancelLoading", "nzKeyboard", "nzNoAnimation", "nzCentered", "nzContent", "nzFooter", "nzZIndex", "nzWidth", "nzWrapClassName", "nzClassName", "nzStyle", "nzTitle", "nzCloseIcon", "nzMaskStyle", "nzBodyStyle", "nzOkText", "nzCancelText", "nzOkType", "nzOkDanger", "nzIconType", "nzModalType", "nzAutofocus", "nzOnOk", "nzOnCancel"], outputs: ["nzOnOk", "nzOnCancel", "nzAfterOpen", "nzAfterClose", "nzVisibleChange"], exportAs: ["nzModal"] }, { kind: "component", type: i7.NzCheckboxComponent, selector: "[nz-checkbox]", inputs: ["nzValue", "nzAutoFocus", "nzDisabled", "nzIndeterminate", "nzChecked", "nzId"], outputs: ["nzCheckedChange"], exportAs: ["nzCheckbox"] }, { kind: "component", type: i7.NzCheckboxWrapperComponent, selector: "nz-checkbox-wrapper", outputs: ["nzOnChange"], exportAs: ["nzCheckboxWrapper"] }, { kind: "component", type: i8.NzTypographyComponent, selector: "  nz-typography,  [nz-typography],  p[nz-paragraph],  span[nz-text],  h1[nz-title], h2[nz-title], h3[nz-title], h4[nz-title]  ", inputs: ["nzCopyable", "nzEditable", "nzDisabled", "nzExpandable", "nzEllipsis", "nzCopyTooltips", "nzCopyIcons", "nzEditTooltip", "nzEditIcon", "nzContent", "nzEllipsisRows", "nzType", "nzCopyText", "nzSuffix"], outputs: ["nzContentChange", "nzCopy", "nzExpandChange", "nzOnEllipsis"], exportAs: ["nzTypography"] }, { kind: "directive", type: i9.CdkDrag, selector: "[cdkDrag]", inputs: ["cdkDragData", "cdkDragLockAxis", "cdkDragRootElement", "cdkDragBoundary", "cdkDragStartDelay", "cdkDragFreeDragPosition", "cdkDragDisabled", "cdkDragConstrainPosition", "cdkDragPreviewClass", "cdkDragPreviewContainer"], outputs: ["cdkDragStarted", "cdkDragReleased", "cdkDragEnded", "cdkDragEntered", "cdkDragExited", "cdkDragDropped", "cdkDragMoved"], exportAs: ["cdkDrag"] }, { kind: "directive", type: i9.CdkDragHandle, selector: "[cdkDragHandle]", inputs: ["cdkDragHandleDisabled"] }] }); }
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

class DynamicSearchFieldComponent {
    constructor(cfr) {
        this.cfr = cfr;
        this.component = null;
        this.props = null;
        this.valueChange = new EventEmitter();
        this.cmpRef = null;
        this.isCva = false;
        this.cvaOnChange = null;
    }
    ngOnInit() {
        this.render();
    }
    ngOnChanges(changes) {
        if (changes.component && !changes.component.firstChange) {
            this.destroy();
            this.render();
            return;
        }
        if (this.cmpRef) {
            if (changes.value && !changes.value.firstChange) {
                if (this.isCva) {
                    if (typeof this.cmpRef.instance.writeValue === 'function') {
                        this.cmpRef.instance.writeValue(this.value);
                    }
                }
                else if ('value' in this.cmpRef.instance) {
                    this.cmpRef.instance.value = this.value;
                }
            }
            if (changes.props && !changes.props.firstChange) {
                this.applyProps();
            }
        }
    }
    render() {
        if (!this.component)
            return;
        const factory = this.cfr.resolveComponentFactory(this.component);
        this.vc.clear();
        this.cmpRef = this.vc.createComponent(factory);
        this.isCva = typeof this.cmpRef.instance.registerOnChange === 'function' && typeof this.cmpRef.instance.writeValue === 'function';
        if (this.isCva) {
            this.cmpRef.instance.writeValue(this.value);
            this.cmpRef.instance.registerOnChange((v) => {
                this.valueChange.emit(v);
            });
        }
        else {
            if ('value' in this.cmpRef.instance) {
                this.cmpRef.instance.value = this.value;
            }
            if ('valueChange' in this.cmpRef.instance && this.cmpRef.instance.valueChange && typeof this.cmpRef.instance.valueChange.subscribe === 'function') {
                this.cmpRef.instance.valueChange.subscribe((v) => {
                    this.valueChange.emit(v);
                });
            }
        }
        this.applyProps();
    }
    applyProps() {
        const p = this.props || {};
        const extra = p.componentProps || {};
        Object.keys(extra).forEach((k) => {
            try {
                this.cmpRef.instance[k] = extra[k];
            }
            catch { }
        });
    }
    destroy() {
        if (this.cmpRef) {
            try {
                this.cmpRef.destroy();
            }
            catch { }
            this.cmpRef = null;
        }
    }
    ngOnDestroy() {
        this.destroy();
    }
    static { this.ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: DynamicSearchFieldComponent, deps: [{ token: i0.ComponentFactoryResolver }], target: i0.ɵɵFactoryTarget.Component }); }
    static { this.ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "14.0.0", version: "16.2.12", type: DynamicSearchFieldComponent, selector: "app-dynamic-search-field", inputs: { component: "component", value: "value", props: "props" }, outputs: { valueChange: "valueChange" }, viewQueries: [{ propertyName: "vc", first: true, predicate: ["vc"], descendants: true, read: ViewContainerRef, static: true }], usesOnChanges: true, ngImport: i0, template: `<ng-template #vc></ng-template>`, isInline: true }); }
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: DynamicSearchFieldComponent, decorators: [{
            type: Component,
            args: [{
                    selector: 'app-dynamic-search-field',
                    template: `<ng-template #vc></ng-template>`
                }]
        }], ctorParameters: function () { return [{ type: i0.ComponentFactoryResolver }]; }, propDecorators: { component: [{
                type: Input
            }], value: [{
                type: Input
            }], props: [{
                type: Input
            }], valueChange: [{
                type: Output
            }], vc: [{
                type: ViewChild,
                args: ['vc', { read: ViewContainerRef, static: true }]
            }] } });

class ProTableComponent {
    onWindowResize() {
        if (!this.rerenderOnResize)
            return;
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
    constructor(columnRemote) {
        this.columnRemote = columnRemote;
        this.showSearchBtn = true;
        this.showClearBtn = true;
        this.title = null;
        this.tableName = "";
        this.multiRow = false;
        this.columns = [];
        this.showSearchBar = true;
        this.showActionBar = true;
        this.confirmBtnText = "查询";
        this.clearBtnText = "清空";
        this.labelWidth = "90px";
        this.labelAlign = "right";
        this.formItemWidth = "330px";
        this.dataSource = [];
        this.bordered = true;
        this.outerBordered = true;
        this.showPagination = true;
        this.frontPagination = false;
        this.scroll = null;
        this.summaryData = null;
        // 排序模式：local 本地排序；server 在线排序（提交给接口）
        this.sortMode = "local";
        this.showColumnSetting = false;
        // 是否开启多列排序（默认单列）
        this.multipleSort = false;
        this.showCheckbox = false;
        // 判断行是否禁用的函数
        this.rowDisabled = () => false;
        this.rerenderOnResize = true;
        // 是否自动触发请求
        this.autoTriggerRequest = true;
        this.onRowClick = new EventEmitter();
        this.onRowDbClick = new EventEmitter();
        this.onValuesChange = new EventEmitter();
        this.onResetFormBeforeReload = new EventEmitter();
        this._savedSearchParams = {};
        // 存储所有自定义模板的引用
        this.customTemplates = new Map();
        // 记录各列排序状态：'ascend' | 'descend' | null
        this._sortMap = {};
        // 记录多列排序的优先级（后设置的优先）
        this._sortPriority = [];
        // 存储每个 autoComplete 字段的防抖函数
        this._autoCompleteDebounceMap = new Map();
        this._columns = [];
        // 筛选表单数据存储
        this._searchParams = {};
        // 筛选表单list渲染数据
        this._searchFiledColumns = [];
        this._pageInfo = {
            pageIndex: 1,
            pageSize: 15,
            total: 100,
            pageSizeOptions: [10, 15, 20, 50, 100, 500, 1000],
        };
        this._loading = false;
        this._selectedTableRow = null;
        // 选中的行数据（用于复选框选择）- 保留用于兼容性
        this._selectedRows = [];
        // 全选状态
        this._checkedAll = false;
        // 半选状态（部分选中）
        this._indeterminate = false;
        // 远程columns
        this._serverColumns = [];
        // 存储 autoComplete 字段的数据源
        this._autoCompleteDataSources = {};
        // 控制表格显示状态，用于重新挂载
        this._showTable = true;
        // 动态列加载完成标志，默认 true（无动态列时直接显示）
        this._columnsReady = true;
    }
    async fetchRemoteColumns() {
        if (!this.columnRemote?.getCol || !this.tableName) {
            return null;
        }
        try {
            const res = await this.columnRemote.getCol(this.tableName, this.multiRow);
            return res;
        }
        catch (error) {
            return null;
        }
    }
    async persistRemoteColumns(columns) {
        if (!this.columnRemote?.setCol || !this.tableName) {
            return null;
        }
        try {
            const result = this.columnRemote.setCol(this.tableName, columns, this.multiRow);
            if (result && isObservable(result)) {
                return await lastValueFrom(result);
            }
            return result;
        }
        catch (error) {
            return null;
        }
    }
    async ngOnInit() {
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
    async queryDynamicColumns() {
        if (!this.tableName || !this.columnRemote)
            return;
        try {
            const res = await this.fetchRemoteColumns();
            if (!res)
                return;
            if (res.code === 0) {
                const _tabColumn = res.data.tabColumn.map((item) => {
                    return {
                        title: item.header,
                        prop: item.field,
                        sortName: item.sortName,
                        hideInTable: !item.isShow,
                    };
                });
                this._serverColumns = _tabColumn.filter((col) => this.columns.some((localCol) => localCol.prop === col.prop));
                this.updateTableColumns(this._serverColumns);
            }
            else if (res.code === 10) {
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
        }
        finally {
            this._columnsReady = true;
        }
    }
    formateInnerColumns(columns) {
        this._columns = columns
            .filter((item) => !item.hideInTable)
            .map((item) => {
            return { ...PRO_TABLE_DEFAULT_COLUMN, ...item };
        });
    }
    // 自动注册模板的方法
    autoRegisterTemplates() {
        // 获取所有模板
        const allTemplatesArray = this.allTemplates.toArray();
        // 获取所有需要自定义模板的列
        const columnsWithCustomRender = this._columns.filter((col) => col.customRender);
        // 获取所有需要自定义label模板的列（使用原始columns，确保顺序正确）
        const columnsWithCustomLabel = this.columns.filter((col) => col.customLabelRender);
        // 计算需要的模板总数
        const customRenderCount = columnsWithCustomRender.length;
        const totalNeededTemplates = customRenderCount + columnsWithCustomLabel.length;
        // 识别并排除特殊模板（actionBar 和 imgActionBar）
        const specialTemplateIndices = new Set();
        // 尝试找到 actionBarTpl 在 allTemplatesArray 中的位置
        if (this.actionBarTpl) {
            const actionBarIndex = this.findTemplateIndex(allTemplatesArray, this.actionBarTpl);
            if (actionBarIndex !== -1) {
                specialTemplateIndices.add(actionBarIndex);
            }
        }
        // 尝试找到 imgActionBarTpl 在 allTemplatesArray 中的位置
        if (this.imgActionBarTpl) {
            const imgActionBarIndex = this.findTemplateIndex(allTemplatesArray, this.imgActionBarTpl);
            if (imgActionBarIndex !== -1) {
                specialTemplateIndices.add(imgActionBarIndex);
            }
        }
        // 如果无法通过引用找到特殊模板，使用备用策略
        // 备用策略：假设最后的模板是特殊模板
        const specialTemplateCount = (this.actionBarTpl ? 1 : 0) + (this.imgActionBarTpl ? 1 : 0);
        if (specialTemplateIndices.size === 0 && specialTemplateCount > 0) {
            for (let i = allTemplatesArray.length - specialTemplateCount; i < allTemplatesArray.length; i++) {
                specialTemplateIndices.add(i);
            }
        }
        // 提取列模板（排除特殊模板）
        const columnTemplates = [];
        allTemplatesArray.forEach((tpl, index) => {
            if (!specialTemplateIndices.has(index)) {
                columnTemplates.push(tpl);
            }
        });
        // 验证模板数量
        if (columnTemplates.length !== totalNeededTemplates) {
            console.warn(`ProTable: 模板数量不匹配！需要 ${totalNeededTemplates} 个列模板，实际有 ${columnTemplates.length} 个。请检查 customRender 和 customLabelRender 配置。`);
        }
        // 注册自定义渲染模板
        columnsWithCustomRender.forEach((column, index) => {
            const templateName = column.customRender;
            if (index < columnTemplates.length) {
                this.customTemplates.set(templateName, columnTemplates[index]);
            }
            else {
                console.error(`ProTable: 未找到模板 "${templateName}"，索引 ${index} 超出范围`);
            }
        });
        // 注册自定义label模板（从 customRenderCount 之后开始）
        columnsWithCustomLabel.forEach((column, index) => {
            const templateName = column.customLabelRender;
            const templateIndex = customRenderCount + index;
            if (templateIndex < columnTemplates.length) {
                this.customTemplates.set(templateName, columnTemplates[templateIndex]);
            }
            else {
                console.error(`ProTable: 未找到label模板 "${templateName}"，索引 ${templateIndex} 超出范围`);
            }
        });
    }
    // 尝试在数组中找到模板的索引（使用多种比较方式）
    findTemplateIndex(templates, target) {
        // 方法1：引用相等性
        let index = templates.indexOf(target);
        if (index !== -1)
            return index;
        // 方法2：通过 elementRef 比较
        try {
            const targetElementRef = target.elementRef;
            if (targetElementRef) {
                for (let i = 0; i < templates.length; i++) {
                    const tplElementRef = templates[i].elementRef;
                    if (tplElementRef === targetElementRef) {
                        return i;
                    }
                }
            }
        }
        catch (e) {
            // 忽略错误
        }
        // 方法3：通过 Angular 内部属性比较
        try {
            const targetContainer = target._declarationTContainer;
            if (targetContainer) {
                for (let i = 0; i < templates.length; i++) {
                    const tplContainer = templates[i]._declarationTContainer;
                    if (tplContainer === targetContainer) {
                        return i;
                    }
                }
            }
        }
        catch (e) {
            // 忽略错误
        }
        return -1;
    }
    // 设置筛选表单默认属性
    setSearchFormDefaultProp(columns) {
        columns.forEach((item) => {
            if (item.valueType) {
                if (item.fieldProps) {
                    item.fieldProps = {
                        ...PRO_TABLE_DEFAULT_PROPS[item.valueType],
                        ...item.fieldProps,
                    };
                }
                else {
                    item.fieldProps = { ...PRO_TABLE_DEFAULT_PROPS[item.valueType] };
                }
            }
        });
    }
    // 动态设置Options
    setSelectRequest(columns) {
        columns.map(async (item) => {
            if (item.fieldProps && hasIn(item.fieldProps, "request")) {
                try {
                    const options = await item.fieldProps.request?.();
                    item.fieldProps.options = options;
                }
                catch (error) {
                    item.fieldProps.options = [];
                }
            }
        });
    }
    async setSearchParams(columns) {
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
                    .filter((opt) => opt.checked)
                    .map((opt) => opt.value);
                this._searchParams[key] =
                    checkedValues.length > 0 ? checkedValues : defaultValue;
            }
            else {
                this._searchParams[key] = column.fieldProps?.value || defaultValue;
            }
            // 初始化 autoComplete 数据源
            if (column.valueType === "autoComplete") {
                this._autoCompleteDataSources[key] = [];
            }
        });
        // 根据列的 order 字段进行排序，未设置 order 的放在最后
        this._searchFiledColumns.sort((a, b) => {
            const aOrder = isNil(a?.order) ? Number.MAX_SAFE_INTEGER : a.order;
            const bOrder = isNil(b?.order) ? Number.MAX_SAFE_INTEGER : b.order;
            if (aOrder === bOrder)
                return 0;
            return aOrder - bOrder;
        });
        this.setSearchFormDefaultProp(this._searchFiledColumns);
        // 并发加载所有需要异步获取的选项
        this.setSelectRequest(this._searchFiledColumns);
    }
    updateTableColumns(injectColumns) {
        // 远程列直接作为来源，过滤掉本地不存在的列，并从本地列补充渲染配置
        const remoteColumns = injectColumns
            .filter((injectCol) => this.columns.some((col) => col.prop === injectCol.prop))
            .map((injectCol) => {
            const localCol = this.columns.find((col) => col.prop === injectCol.prop);
            return { ...localCol, ...injectCol };
        });
        // 辅助列取自本地，保持在原始位置（首部 / 尾部）
        const firstNonAuxIndex = this.columns.findIndex((c) => !c.auxiliaryColumn);
        const lastNonAuxIndex = this.columns.length -
            1 -
            [...this.columns].reverse().findIndex((c) => !c.auxiliaryColumn);
        const headAuxiliary = this.columns.filter((col, i) => col.auxiliaryColumn && i < firstNonAuxIndex);
        const tailAuxiliary = this.columns.filter((col, i) => col.auxiliaryColumn && i > lastNonAuxIndex);
        this.formateInnerColumns([...headAuxiliary, ...remoteColumns, ...tailAuxiliary]);
    }
    // 通过 Proxy 监听 _searchParams 的属性变更
    createSearchParamsProxy(target) {
        const self = this;
        const handler = {
            set(obj, prop, value) {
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
                }
                catch (e) { }
                return true;
            },
        };
        return new Proxy(target, handler);
    }
    clearEmptySearchParams() {
        const cloneSearchParams = cloneDeep(this._searchParams);
        return cloneSearchParams;
    }
    buildServerSortPayload() {
        // 构建激活排序集合（按优先级从低到高，末尾优先）
        const activeKeys = this._sortPriority.filter((k) => !!this._sortMap[k]);
        if (activeKeys.length === 0)
            return null;
        const sorts = activeKeys.map((field) => {
            // 查找对应的列配置，优先使用sortName字段
            const column = this._columns.find((col) => col.prop === field);
            const sortField = column?.sortName || field;
            return {
                field: sortField,
                order: this._sortMap[field],
            };
        });
        if (this.multipleSort) {
            return sorts; // 以数组形式提交多列排序
        }
        const [first] = sorts;
        return first; // 兼容单列结构 { field, order }
    }
    sortDataSourceInPlace() {
        if (!Array.isArray(this.dataSource) || this.dataSource.length === 0)
            return;
        const activeKeys = this._sortPriority.filter((k) => !!this._sortMap[k]);
        if (activeKeys.length === 0)
            return;
        // 复制一份优先级，从前到后优先级从低到高（最后设置的字段优先）
        const keysInPriority = [...activeKeys];
        this.dataSource.sort((a, b) => {
            for (let i = keysInPriority.length - 1; i >= 0; i--) {
                const field = keysInPriority[i];
                const order = this._sortMap[field];
                const av = a?.[field];
                const bv = b?.[field];
                const cmp = this.compareValues(av, bv);
                if (cmp !== 0)
                    return order === "ascend" ? cmp : -cmp;
            }
            return 0;
        });
    }
    compareValues(aVal, bVal) {
        if (aVal == null && bVal == null)
            return 0;
        if (aVal == null)
            return -1;
        if (bVal == null)
            return 1;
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
        if (!isNaN(aNum) && !isNaN(bNum))
            return aNum - bNum;
        return String(aVal).localeCompare(String(bVal));
    }
    // 执行 autoComplete 数据源查询（实际执行逻辑）
    executeAutoCompleteDataSource(event, column) {
        const fieldKey = column.fieldProps?.name || column.prop;
        if (column.fieldProps.dataSource &&
            typeof column.fieldProps.dataSource ===
                "function") {
            try {
                const result = column.fieldProps.dataSource(event);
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
                }
                else {
                    // 同步返回结果
                    this._autoCompleteDataSources[fieldKey] = result || [];
                }
            }
            catch (error) {
                console.error("AutoComplete dataSource error:", error);
                this._autoCompleteDataSources[fieldKey] = [];
            }
        }
    }
    getSearchParams(options) {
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
    reload(afterDelete) {
        this.handleQuery(afterDelete);
    }
    setFieldsValue(fields) {
        Object.keys(fields).forEach((k) => {
            this._searchParams[k] = fields[k]; // 保留 Proxy，逐项赋值触发拦截
            // checkbox 类型需要同步更新 options 的 checked 状态，否则 UI 不会响应
            const targetColumn = this._searchFiledColumns.find((item) => (item.fieldProps?.name || item.prop) === k);
            if (targetColumn?.valueType === "checkbox") {
                const values = Array.isArray(fields[k]) ? fields[k] : [];
                const targetFieldProps = targetColumn.fieldProps;
                if (targetFieldProps?.options) {
                    targetFieldProps.options = targetFieldProps.options.map((item) => ({
                        ...item,
                        checked: values.includes(item.value),
                    }));
                }
            }
        });
    }
    setFieldValue(key, value) {
        this._searchParams[key] = value;
    }
    clearSelectedRow() {
        this._selectedTableRow = null;
    }
    async setColumns(columns, options) {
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
    getSelectedRowData() {
        return this._selectedTableRow;
    }
    getCheckedRows() {
        if (!this.showCheckbox) {
            return [];
        }
        // 返回当前数据源中所有 checked 为 true 的项
        // 注意：如果需要获取所有页的选中项，需要遍历所有数据源或使用 _selectedRowIds
        return this.dataSource.filter((row) => row.checked === true);
    }
    // 获取指定名称的模板
    getTemplate(name) {
        if (!name)
            return null;
        return this.customTemplates.get(name) || null;
    }
    getToolTipTextValue(column, data) {
        const key = column.customRender && this.getTemplate(column.customRender)
            ? ""
            : column.ellipsis
                ? column.prop
                : "";
        return !key ? "" : data[key];
    }
    getTableRowChecked(data) {
        // 启用复选框时：行高亮应与复选框选中状态一致（支持多选）
        if (this.showCheckbox) {
            return this.isRowChecked(data);
        }
        // 未启用复选框时：仍然使用单选行高亮
        if (!this._selectedTableRow)
            return false;
        return JSON.stringify(this._selectedTableRow) === JSON.stringify(data);
    }
    // 检查行是否被禁用
    isRowDisabled(data) {
        if (!this.showCheckbox)
            return false;
        return this.rowDisabled ? this.rowDisabled(data) : false;
    }
    // 检查行是否被复选框选中（数据驱动模式）
    isRowChecked(data) {
        if (!this.showCheckbox)
            return false;
        // 直接读取数据对象的 checked 属性
        return data.checked === true;
    }
    // 切换行的选中状态（数据驱动模式，保留用于兼容）
    toggleRowChecked(data, checked, event) {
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
        const index = this._selectedRows.findIndex((row) => this.isSameRow(row, data));
        if (checked) {
            if (index === -1) {
                this._selectedRows.push(data);
            }
            // 勾选复选框时同步设置高亮选中行
            this._selectedTableRow = data;
        }
        else {
            if (index > -1) {
                this._selectedRows.splice(index, 1);
            }
            // 若当前高亮行为该行，则取消高亮
            if (this._selectedTableRow &&
                this.isSameRow(this._selectedTableRow, data)) {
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
        const availableRows = this.dataSource.filter((row) => !this.isRowDisabled(row));
        // 基于数据对象的 checked 属性计算
        const checkedCount = availableRows.filter((row) => row.checked === true).length;
        const totalCount = availableRows.length;
        this._checkedAll =
            totalCount > 0 && checkedCount > 0 && checkedCount === totalCount;
        this._indeterminate = checkedCount > 0 && checkedCount < totalCount;
    }
    // 全选/取消全选（数据驱动模式）
    toggleCheckAll(checked, event) {
        if (event) {
            event.stopPropagation();
        }
        // 只处理可用的行（未禁用的行）
        const availableRows = this.dataSource.filter((row) => !this.isRowDisabled(row));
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
        }
        else {
            this._selectedRows = [];
            // 取消高亮
            this._selectedTableRow = null;
        }
        this.updateCheckAllStatus();
    }
    // 获取选中的行数据（保留用于兼容性）
    getSelectedRows() {
        return this.getCheckedRows();
    }
    // 处理行 checkbox 变化事件（数据驱动模式）
    handleRowCheckedChange(data, checked) {
        if (this.isRowDisabled(data)) {
            return;
        }
        // 数据对象的 checked 属性已经通过双向绑定自动更新
        // 这里只需要同步更新 _selectedRows
        // 同步更新 _selectedRows（用于兼容性）
        const index = this._selectedRows.findIndex((row) => this.isSameRow(row, data));
        if (checked) {
            if (index === -1) {
                this._selectedRows.push(data);
            }
            // 勾选复选框时同步设置高亮选中行
            this._selectedTableRow = data;
        }
        else {
            if (index > -1) {
                this._selectedRows.splice(index, 1);
            }
            // 若当前高亮行为该行，则取消高亮
            if (this._selectedTableRow &&
                this.isSameRow(this._selectedTableRow, data)) {
                this._selectedTableRow = null;
            }
        }
        // 更新全选状态
        this.updateCheckAllStatus();
    }
    // 刷新全选状态（用于其他场景）
    refreshCheckAllStatus() {
        this.updateCheckAllStatus();
    }
    // 获取行的唯一标识（用于跨页选中）
    getRowId(data) {
        return data.id ?? data.key ?? undefined;
    }
    // 判断两行是否为同一行
    isSameRow(row1, row2) {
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
    handleFieldCheckBoxChange(checkBoxOptions, key) {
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
                const originalFieldProps = originalColumn?.fieldProps;
                const checkedValues = (originalFieldProps?.options || [])
                    .filter((opt) => opt.checked)
                    .map((opt) => opt.value);
                const defaultValue = checkedValues.length > 0
                    ? checkedValues
                    : PRO_TABLE_DEFAULT_PROPS[targetColumn.valueType].value;
                this._searchParams[key] = defaultValue;
                // 根据默认值恢复options的checked状态，使用原始options的结构
                const defaultValues = Array.isArray(defaultValue) ? defaultValue : [];
                const originalOptions = originalFieldProps?.options || [];
                const targetFieldProps = targetColumn.fieldProps;
                targetFieldProps.options = originalOptions.map((item) => {
                    return {
                        ...item,
                        checked: defaultValues.includes(item.value),
                    };
                });
            }
            else {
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
    handlePageIndexChange(pageIndex) {
        this._pageInfo.pageIndex = pageIndex;
        this.handleQuery();
    }
    handlePageSizeChange(pageSize) {
        this._pageInfo.pageSize = pageSize;
        this._pageInfo.pageIndex = 1;
        this.handleQuery();
    }
    async handleQuery(afterDelete) {
        // 删除后刷新且当前页仅剩一条记录时，若不在第一页则先回退一页
        if (afterDelete &&
            Array.isArray(this.dataSource) &&
            this.dataSource.length === 1 &&
            this._pageInfo.pageIndex > 1) {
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
                }
                else {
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
            }
            catch (error) {
                console.error("查询失败:", error);
                this.dataSource = [];
                this._pageInfo.total = 0;
                this.summaryData = null;
            }
            finally {
                this._loading = false;
                this._selectedTableRow = null;
            }
        }
        else {
            console.warn("未提供 _request 回调函数");
            this._loading = false;
        }
    }
    // 触发列排序变更
    onSortChange(sortKey, sortOrder) {
        // 单列排序：重置其它列；多列排序：保留其它列
        if (!this.multipleSort) {
            Object.keys(this._sortMap).forEach((key) => {
                if (key !== sortKey)
                    this._sortMap[key] = null;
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
        }
        else {
            // 在线排序：重新请求
            this.handleQuery();
        }
    }
    getSortOrder(sortKey) {
        return this._sortMap[sortKey] || null;
    }
    handleTableRowClick(data) {
        this._selectedTableRow = data;
        if (this.showCheckbox && !this.isRowDisabled(data)) {
            // 先清空所有选中行
            this._selectedRows = [];
            const nextChecked = !this.isRowChecked(data);
            this.toggleRowChecked(data, nextChecked);
        }
        this.onRowClick.emit(this._selectedTableRow);
    }
    handleTableRowDbClick(data) {
        this._selectedTableRow = data;
        this.onRowDbClick.emit(this._selectedTableRow);
    }
    handleColumnsSettingConfirm() {
        this.queryDynamicColumns();
    }
    // 处理 autoComplete 输入事件（带防抖）
    handleAutoCompleteInput(event, column) {
        const fieldKey = column.fieldProps?.name || column.prop;
        // 如果该字段还没有防抖函数，创建一个
        if (!this._autoCompleteDebounceMap.has(fieldKey)) {
            const debouncedFn = debounce((evt) => {
                // 重新查找对应的 column，确保使用最新的配置
                const currentColumn = this._searchFiledColumns.find((col) => (col.fieldProps?.name || col.prop) === fieldKey);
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
    getAutoCompleteDataSource(column) {
        const fieldKey = column.fieldProps?.name || column.prop;
        return this._autoCompleteDataSources[fieldKey] || [];
    }
    getFieldProps(column) {
        return column.fieldProps;
    }
    // 获取指定名称的label模板
    getLabelTemplate(name) {
        if (!name)
            return null;
        return this.customTemplates.get(name) || null;
    }
    // 获取 form-item 的动态类名
    getFormItemClassName(column) {
        const fieldName = this.getFieldProps(column).name || column.prop;
        return `pro-table-${fieldName}-form-item`;
    }
    static { this.ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: ProTableComponent, deps: [{ token: PRO_TABLE_COLUMN_REMOTE, optional: true }], target: i0.ɵɵFactoryTarget.Component }); }
    static { this.ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "14.0.0", version: "16.2.12", type: ProTableComponent, selector: "app-pro-table", inputs: { showSearchBtn: "showSearchBtn", showClearBtn: "showClearBtn", title: "title", tableName: "tableName", multiRow: "multiRow", columns: "columns", showSearchBar: "showSearchBar", showActionBar: "showActionBar", confirmBtnText: "confirmBtnText", clearBtnText: "clearBtnText", labelWidth: "labelWidth", labelAlign: "labelAlign", formItemWidth: "formItemWidth", dataSource: "dataSource", bordered: "bordered", outerBordered: "outerBordered", showPagination: "showPagination", frontPagination: "frontPagination", scroll: "scroll", request: "request", summaryData: "summaryData", sortMode: "sortMode", showColumnSetting: "showColumnSetting", multipleSort: "multipleSort", showCheckbox: "showCheckbox", rowDisabled: "rowDisabled", rerenderOnResize: "rerenderOnResize", autoTriggerRequest: "autoTriggerRequest", customTableRender: "customTableRender" }, outputs: { onRowClick: "onRowClick", onRowDbClick: "onRowDbClick", onValuesChange: "onValuesChange", onResetFormBeforeReload: "onResetFormBeforeReload" }, host: { listeners: { "window:resize": "onWindowResize()" } }, queries: [{ propertyName: "actionBarTpl", first: true, predicate: ["actionBar"], descendants: true }, { propertyName: "imgActionBarTpl", first: true, predicate: ["ImgActionBar"], descendants: true }, { propertyName: "allTemplates", predicate: TemplateRef }], ngImport: i0, template: "<app-page-container\r\n  [title]=\"title\"\r\n  [showHeader]=\"showSearchBar\"\r\n  ngClass=\"pro-table-container\"\r\n>\r\n  <ng-template #header>\r\n    <app-table-search-bar\r\n      *ngIf=\"showSearchBar\"\r\n      [labelWidth]=\"labelWidth\"\r\n      [labelAlign]=\"labelAlign\"\r\n      [formItemWidth]=\"formItemWidth\"\r\n    >\r\n      <ng-template #leftContent>\r\n        <nz-form-item\r\n          *ngFor=\"let column of _searchFiledColumns\"\r\n          [ngClass]=\"getFormItemClassName(column)\"\r\n        >\r\n          <nz-form-label *ngIf=\"!getFieldProps(column).hideLabel\" nzNoColon>\r\n            <!-- \u68C0\u67E5\u662F\u5426\u6709\u81EA\u5B9A\u4E49label\u6A21\u677F -->\r\n            <ng-container\r\n              *ngIf=\"\r\n                column.customLabelRender &&\r\n                  getLabelTemplate(column.customLabelRender);\r\n                else defaultLabel\r\n              \"\r\n            >\r\n              <ng-container\r\n                [ngTemplateOutlet]=\"getLabelTemplate(column.customLabelRender)\"\r\n                [ngTemplateOutletContext]=\"{\r\n                  $implicit: column,\r\n                  column: column,\r\n                  fieldProps: getFieldProps(column)\r\n                }\"\r\n              >\r\n              </ng-container>\r\n            </ng-container>\r\n            <ng-template #defaultLabel>\r\n              {{ getFieldProps(column).label || column.title }}\r\n            </ng-template>\r\n          </nz-form-label>\r\n          <nz-form-control *ngIf=\"column.valueType === 'input'\">\r\n            <input\r\n              nz-input\r\n              [name]=\"getFieldProps(column).name || column.prop\"\r\n              [placeholder]=\"getFieldProps(column).placeHolder\"\r\n              [disabled]=\"getFieldProps(column).disabled\"\r\n              [(ngModel)]=\"\r\n                _searchParams[getFieldProps(column).name || column.prop]\r\n              \"\r\n            />\r\n          </nz-form-control>\r\n          <nz-form-control *ngIf=\"column.valueType === 'inputPlate'\">\r\n            <app-plate-input\r\n              [name]=\"getFieldProps(column).name || column.prop\"\r\n              [(ngModel)]=\"\r\n                _searchParams[getFieldProps(column).name || column.prop]\r\n              \"\r\n            ></app-plate-input>\r\n          </nz-form-control>\r\n          <nz-form-control *ngIf=\"column.valueType === 'select'\">\r\n            <nz-select\r\n              [(ngModel)]=\"\r\n                _searchParams[getFieldProps(column).name || column.prop]\r\n              \"\r\n              [nzAllowClear]=\"getFieldProps(column).allowClear\"\r\n              [nzPlaceHolder]=\"getFieldProps(column).placeHolder\"\r\n              [name]=\"getFieldProps(column).name || column.prop\"\r\n              [nzOptions]=\"getFieldProps(column).options\"\r\n              [nzDisabled]=\"getFieldProps(column).disabled\"\r\n            >\r\n            </nz-select>\r\n          </nz-form-control>\r\n          <nz-form-control *ngIf=\"column.valueType === 'selectMultiple'\">\r\n            <nz-select\r\n              [(ngModel)]=\"\r\n                _searchParams[getFieldProps(column).name || column.prop]\r\n              \"\r\n              [nzAllowClear]=\"getFieldProps(column).allowClear\"\r\n              [nzPlaceHolder]=\"getFieldProps(column).placeHolder\"\r\n              [name]=\"getFieldProps(column).name || column.prop\"\r\n              [nzOptions]=\"getFieldProps(column).options\"\r\n              [nzDisabled]=\"getFieldProps(column).disabled\"\r\n              nzMode=\"multiple\"\r\n              [nzMaxTagCount]=\"2\"\r\n              [nzMaxTagPlaceholder]=\"nzMaxTagPlaceholder\"\r\n              [nzCustomTemplate]=\"defaultTemplate\"\r\n            >\r\n              <ng-template #nzMaxTagPlaceholder>\r\n                +\r\n                {{\r\n                  _searchParams[getFieldProps(column).name || column.prop]\r\n                    ?.length\r\n                }}\r\n              </ng-template>\r\n              <ng-template #defaultTemplate let-selected>\r\n                {{ selected.nzLabel.length > 4 ? selected.nzLabel.substring(0, 4) + '...' : selected.nzLabel }}\r\n              </ng-template>\r\n            </nz-select>\r\n          </nz-form-control>\r\n          <nz-form-control *ngIf=\"column.valueType === 'date'\">\r\n            <nz-date-picker\r\n              [nzShowTime]=\"getFieldProps(column).showTime\"\r\n              [nzFormat]=\"getFieldProps(column).format\"\r\n              [nzPlaceHolder]=\"getFieldProps(column).placeHolder\"\r\n              [nzAllowClear]=\"getFieldProps(column).allowClear\"\r\n              [nzDisabled]=\"getFieldProps(column).disabled\"\r\n              [(ngModel)]=\"\r\n                _searchParams[getFieldProps(column).name || column.prop]\r\n              \"\r\n              [nzMode]=\"getFieldProps(column).mode\"\r\n            ></nz-date-picker>\r\n          </nz-form-control>\r\n          <nz-form-control *ngIf=\"column.valueType === 'checkbox'\">\r\n            <nz-checkbox-group\r\n              [class]=\"\r\n                getFieldProps(column).noStyle\r\n                  ? 'pro-table-checkboxgroup-nostyle'\r\n                  : ''\r\n              \"\r\n              [(ngModel)]=\"getFieldProps(column).options\"\r\n              [nzDisabled]=\"getFieldProps(column).disabled\"\r\n              (ngModelChange)=\"\r\n                handleFieldCheckBoxChange(\r\n                  $event,\r\n                  getFieldProps(column).name || column.prop\r\n                )\r\n              \"\r\n            ></nz-checkbox-group>\r\n          </nz-form-control>\r\n          <nz-form-control *ngIf=\"column.valueType === 'autoComplete'\">\r\n            <input\r\n              nz-input\r\n              [(ngModel)]=\"\r\n                _searchParams[getFieldProps(column)?.name || column.prop]\r\n              \"\r\n              (input)=\"handleAutoCompleteInput($event, column)\"\r\n              [nzAutocomplete]=\"auto\"\r\n              [disabled]=\"getFieldProps(column)?.disabled\"\r\n              [placeholder]=\"getFieldProps(column)?.placeHolder\"\r\n            />\r\n            <nz-autocomplete\r\n              [nzBackfill]=\"getFieldProps(column).backFill\"\r\n              [nzDefaultActiveFirstOption]=\"\r\n                getFieldProps(column).defaultActiveFirstOption\r\n              \"\r\n              [nzWidth]=\"getFieldProps(column).width\"\r\n              #auto\r\n            >\r\n              <nz-auto-option\r\n                *ngFor=\"let option of getAutoCompleteDataSource(column)\"\r\n                [nzValue]=\"\r\n                  getFieldProps(column).returnFullData ? option : option.value\r\n                \"\r\n                [nzLabel]=\"option.label\"\r\n                [nzDisabled]=\"option.disabled\"\r\n              >\r\n                {{ option.label }}\r\n              </nz-auto-option>\r\n            </nz-autocomplete>\r\n          </nz-form-control>\r\n          <nz-form-control *ngIf=\"column.valueType === 'custom'\">\r\n            <app-dynamic-search-field\r\n              [component]=\"getFieldProps(column).component\"\r\n              [value]=\"_searchParams[getFieldProps(column).name || column.prop]\"\r\n              [props]=\"getFieldProps(column)\"\r\n              (valueChange)=\"\r\n                setFieldValue(getFieldProps(column).name || column.prop, $event)\r\n              \"\r\n            ></app-dynamic-search-field>\r\n          </nz-form-control>\r\n          <nz-form-control *ngIf=\"column.valueType === 'inputNumber'\">\r\n            <nz-input-number\r\n              [style.width]=\"'100%'\"\r\n              [(ngModel)]=\"\r\n                _searchParams[getFieldProps(column).name || column.prop]\r\n              \"\r\n              [nzPlaceHolder]=\"getFieldProps(column).placeHolder\"\r\n              [nzDisabled]=\"getFieldProps(column).disabled\"\r\n              [nzFormatter]=\"getFieldProps(column).formatterPercent\"\r\n              [nzParser]=\"getFieldProps(column).parserPercent\"\r\n            ></nz-input-number>\r\n          </nz-form-control>\r\n        </nz-form-item>\r\n      </ng-template>\r\n      <ng-template #actionTextBtn>\r\n        <nz-space [nzSize]=\"4\">\r\n          <ng-template nzSpaceItem *ngIf=\"showSearchBtn\">\r\n            <button nz-button nzType=\"primary\" (click)=\"handleSearch()\">\r\n              {{ confirmBtnText }}\r\n            </button>\r\n          </ng-template>\r\n          <ng-template nzSpaceItem *ngIf=\"showClearBtn\">\r\n            <button nz-button (click)=\"handleResetForm()\">\r\n              {{ clearBtnText }}\r\n            </button>\r\n          </ng-template>\r\n        </nz-space>\r\n      </ng-template>\r\n      <ng-template #actionImgBtn>\r\n        <nz-space>\r\n          <ng-container *ngTemplateOutlet=\"imgActionBarTpl\"></ng-container>\r\n          <ng-template nzSpaceItem class=\"setting-space-item\" *ngIf=\"showColumnSetting\">\r\n            <span nz-tooltip nzTooltipTitle=\"\u8BBE\u7F6E\u5B57\u6BB5\">\r\n              <app-colmuns-setting\r\n                [columns]=\"columns\"\r\n                [selectedColumns]=\"_serverColumns\"\r\n                [tableName]=\"tableName\"\r\n                (afterConfirm)=\"handleColumnsSettingConfirm()\"\r\n              ></app-colmuns-setting>\r\n            </span>\r\n          </ng-template>\r\n        </nz-space>\r\n      </ng-template>\r\n    </app-table-search-bar>\r\n  </ng-template>\r\n\r\n  <ng-template #body>\r\n    <div class=\"mb-4\">\r\n      <ng-container *ngIf=\"showActionBar\">\r\n        <ng-container *ngTemplateOutlet=\"actionBarTpl\"></ng-container>\r\n      </ng-container>\r\n    </div>\r\n    <ng-container *ngIf=\"customTableRender\">\r\n      <ng-container *ngTemplateOutlet=\"customTableRender\"></ng-container>\r\n    </ng-container>\r\n    <nz-table\r\n      *ngIf=\"!customTableRender && _showTable && _columnsReady\"\r\n      #dynamicTable\r\n      nzSize=\"small\"\r\n      nzShowSizeChanger\r\n      [nzBordered]=\"bordered\"\r\n      [nzOuterBordered]=\"outerBordered\"\r\n      [nzData]=\"dataSource\"\r\n      [nzPageIndex]=\"_pageInfo.pageIndex\"\r\n      [nzPageSize]=\"_pageInfo.pageSize\"\r\n      [nzTotal]=\"_pageInfo.total\"\r\n      [nzPageSizeOptions]=\"_pageInfo.pageSizeOptions\"\r\n      [nzShowPagination]=\"showPagination\"\r\n      [nzShowTotal]=\"totalTemplate\"\r\n      [nzLoading]=\"_loading\"\r\n      [nzFrontPagination]=\"frontPagination\"\r\n      [nzScroll]=\"scroll\"\r\n      (nzPageIndexChange)=\"handlePageIndexChange($event)\"\r\n      (nzPageSizeChange)=\"handlePageSizeChange($event)\"\r\n    >\r\n      <thead>\r\n        <tr>\r\n          <!-- \u590D\u9009\u6846\u5217\uFF08\u5F53 showCheckbox=true \u65F6\u663E\u793A\uFF09 -->\r\n          <th\r\n            *ngIf=\"showCheckbox\"\r\n            [nzWidth]=\"'50px'\"\r\n            [nzAlign]=\"'center'\"\r\n            style=\"text-align: center\"\r\n            [(nzChecked)]=\"_checkedAll\"\r\n            [nzIndeterminate]=\"_indeterminate\"\r\n            (nzCheckedChange)=\"toggleCheckAll($event)\"\r\n            (click)=\"$event.stopPropagation()\"\r\n          ></th>\r\n          <th\r\n            *ngFor=\"let column of _columns\"\r\n            [nzWidth]=\"column.width\"\r\n            [nzAlign]=\"column.align\"\r\n            [nzLeft]=\"column.fixedLeft\"\r\n            [nzRight]=\"column.fixedRight\"\r\n            [nzShowSort]=\"!!column.sorter\"\r\n            [nzSortOrder]=\"getSortOrder(column.prop)\"\r\n            (nzSortOrderChange)=\"onSortChange(column.prop, $event)\"\r\n          >\r\n            {{ column.title }}\r\n          </th>\r\n        </tr>\r\n      </thead>\r\n\r\n      <tbody>\r\n        <tr\r\n          style=\"cursor: pointer\"\r\n          *ngFor=\"let data; let i = index; of: dynamicTable.data\"\r\n          [ngClass]=\"{\r\n            'ant-table-custom-row-selected': !!getTableRowChecked(data),\r\n            'ant-table-custom-row-even': i % 2 === 0,\r\n            'ant-table-custom-row-odd': i % 2 !== 0\r\n          }\"\r\n          (click)=\"handleTableRowClick(data)\"\r\n          (dblclick)=\"handleTableRowDbClick(data)\"\r\n        >\r\n          <!-- \u590D\u9009\u6846\u5217\uFF08\u5F53 showCheckbox=true \u65F6\u663E\u793A\uFF09 -->\r\n          <td\r\n            *ngIf=\"showCheckbox\"\r\n            [nzAlign]=\"'center'\"\r\n            style=\"text-align: center; width: 50px\"\r\n            [(nzChecked)]=\"data.checked\"\r\n            [nzDisabled]=\"isRowDisabled(data)\"\r\n            (nzCheckedChange)=\"handleRowCheckedChange(data, $event)\"\r\n            (click)=\"$event.stopPropagation()\"\r\n          ></td>\r\n          <td\r\n            *ngFor=\"let column of _columns\"\r\n            [nzLeft]=\"column.fixedLeft\"\r\n            [nzRight]=\"column.fixedRight\"\r\n            [nzAlign]=\"column.align\"\r\n            [ngClass]=\"{\r\n              'pro-nowrap': true\r\n            }\"\r\n          >\r\n            <!-- \u68C0\u67E5\u662F\u5426\u6709\u81EA\u5B9A\u4E49\u6A21\u677F -->\r\n            <ng-container\r\n              *ngIf=\"\r\n                column.customRender && getTemplate(column.customRender);\r\n                let template\r\n              \"\r\n            >\r\n              <ng-template\r\n                [ngTemplateOutlet]=\"template\"\r\n                [ngTemplateOutletContext]=\"{\r\n                  $implicit: data,\r\n                  data: data,\r\n                  column: column,\r\n                  index: i,\r\n                  pageInfo: _pageInfo\r\n                }\"\r\n              >\r\n              </ng-template>\r\n            </ng-container>\r\n\r\n            <!-- \u9ED8\u8BA4\u6E32\u67D3\u903B\u8F91 -->\r\n            <ng-container\r\n              *ngIf=\"!column.customRender || !getTemplate(column.customRender)\"\r\n            >\r\n              <ng-container *ngIf=\"column.ellipsis\">\r\n                <div\r\n                  class=\"pro-ellipsis\"\r\n                  [title]=\"data[column.prop]\"\r\n                  [ngStyle]=\"{\r\n                    width: 'calc(' + column.width + ' - 25px)'\r\n                  }\"\r\n                >\r\n                  {{ data[column.prop] }}\r\n                </div>\r\n              </ng-container>\r\n              <ng-container *ngIf=\"!column.ellipsis\">\r\n                {{ data[column.prop] }}\r\n              </ng-container>\r\n            </ng-container>\r\n          </td>\r\n        </tr>\r\n        <tr *ngIf=\"summaryData && _pageInfo.total > 0\">\r\n          <!-- \u6C47\u603B\u884C\u7684\u590D\u9009\u6846\u5217\uFF08\u5F53 showCheckbox=true \u65F6\u663E\u793A\uFF0C\u4F46\u4E3A\u7A7A\uFF09 -->\r\n          <td\r\n            *ngIf=\"showCheckbox\"\r\n            style=\"font-weight: bold; border-right: 1px solid #e8e8e8\"\r\n          ></td>\r\n          <td\r\n            *ngFor=\"let column; let i = index; of: _columns\"\r\n            [nzLeft]=\"column.fixedLeft\"\r\n            [nzRight]=\"column.fixedRight\"\r\n            style=\"font-weight: bold; border-right: 1px solid #e8e8e8\"\r\n            [nzAlign]=\"column.align\"\r\n          >\r\n            <span *ngIf=\"i === 0\">\u603B\u8BA1</span>\r\n            <ng-container *ngIf=\"i !== 0 && column.summary\">\r\n              {{\r\n                column.summary?.format\r\n                  ? column.summary?.format(\r\n                      summaryData[column.summary?.name || column.prop]\r\n                    )\r\n                  : summaryData[column.summary?.name || column.prop]\r\n              }}\r\n            </ng-container>\r\n          </td>\r\n        </tr>\r\n      </tbody>\r\n      <ng-template #totalTemplate let-total\r\n        >\u5171 {{ _pageInfo.total }} \u6761\u8BB0\u5F55</ng-template\r\n      >\r\n    </nz-table>\r\n  </ng-template>\r\n</app-page-container>\r\n", styles: [".pro-ellipsis{overflow:hidden;text-overflow:ellipsis}.pro-nowrap{white-space:nowrap}::ng-deep .setting-space-item{margin-right:0!important}::ng-deep .pro-table-checkboxgroup-nostyle{white-space:nowrap}::ng-deep .ant-table-bordered .ant-table-container .ant-table-content .ant-table-body table{border-collapse:separate;border-spacing:0}::ng-deep .ant-table-bordered .ant-table-container .ant-table-content .ant-table-body .ant-table-tbody>tr>td{border-right:1px solid #e8e8e8!important}::ng-deep .ant-table.ant-table-bordered>.ant-table-container>.ant-table-content>table>thead>tr>th{border-right:1px solid #e8e8e8!important;border-bottom:1px solid #e8e8e8!important;white-space:nowrap}::ng-deep .ant-table-bordered .ant-table-container .ant-table-content .ant-table-body .ant-table-thead>tr>th:first-child,::ng-deep .ant-table-bordered .ant-table-container .ant-table-content .ant-table-body .ant-table-tbody>tr>td:first-child{border-left:none!important}::ng-deep .ant-table-bordered .ant-table-container .ant-table-content .ant-table-body .ant-table-cell-fix-left,::ng-deep .ant-table-bordered .ant-table-container .ant-table-content .ant-table-body .ant-table-cell-fix-right{border-right:1px solid #e8e8e8!important;border-bottom:1px solid #e8e8e8!important}::ng-deep .ant-table-bordered .ant-table-container .ant-table-content .ant-table-header .ant-table-thead>tr>th.ant-table-cell-fix-left,::ng-deep .ant-table-bordered .ant-table-container .ant-table-content .ant-table-header .ant-table-thead>tr>th.ant-table-cell-fix-right{border-right:1px solid #e8e8e8!important;border-bottom:1px solid #e8e8e8!important}::ng-deep .ant-table-bordered .ant-table-container .ant-table-content .ant-table-header .ant-table-thead>tr>th{border-top:1px solid #e8e8e8!important}::ng-deep .ant-table-bordered .ant-table-container .ant-table-content .ant-table-body .ant-table-thead>tr>th:last-child,::ng-deep .ant-table-bordered .ant-table-container .ant-table-content .ant-table-body .ant-table-tbody>tr>td:last-child{border-right:1px solid #e8e8e8!important}::ng-deep .ant-table-bordered .ant-table-container .ant-table-content .ant-table-body .ant-table-tbody>tr:last-child>td{border-bottom:1px solid #e8e8e8!important}::ng-deep .table-search-bar-left .ant-form-item{margin-bottom:4px}::ng-deep .table-search-bar-left .ant-form-item .ant-form-item-label>label{color:#5a5a5a}::ng-deep .pro-table-container .page-container-body{padding:8px 0 0!important}\n"], dependencies: [{ kind: "directive", type: i1.NgClass, selector: "[ngClass]", inputs: ["class", "ngClass"] }, { kind: "directive", type: i1.NgForOf, selector: "[ngFor][ngForOf]", inputs: ["ngForOf", "ngForTrackBy", "ngForTemplate"] }, { kind: "directive", type: i1.NgIf, selector: "[ngIf]", inputs: ["ngIf", "ngIfThen", "ngIfElse"] }, { kind: "directive", type: i1.NgTemplateOutlet, selector: "[ngTemplateOutlet]", inputs: ["ngTemplateOutletContext", "ngTemplateOutlet", "ngTemplateOutletInjector"] }, { kind: "directive", type: i1.NgStyle, selector: "[ngStyle]", inputs: ["ngStyle"] }, { kind: "directive", type: i2$2.DefaultValueAccessor, selector: "input:not([type=checkbox])[formControlName],textarea[formControlName],input:not([type=checkbox])[formControl],textarea[formControl],input:not([type=checkbox])[ngModel],textarea[ngModel],[ngDefaultControl]" }, { kind: "directive", type: i2$2.NgControlStatus, selector: "[formControlName],[ngModel],[formControl]" }, { kind: "directive", type: i2$2.NgModel, selector: "[ngModel]:not([formControlName]):not([formControl])", inputs: ["name", "disabled", "ngModel", "ngModelOptions"], outputs: ["ngModelChange"], exportAs: ["ngModel"] }, { kind: "directive", type: i3.NzColDirective, selector: "[nz-col],nz-col,nz-form-control,nz-form-label", inputs: ["nzFlex", "nzSpan", "nzOrder", "nzOffset", "nzPush", "nzPull", "nzXs", "nzSm", "nzMd", "nzLg", "nzXl", "nzXXl"], exportAs: ["nzCol"] }, { kind: "directive", type: i3.NzRowDirective, selector: "[nz-row],nz-row,nz-form-item", inputs: ["nzAlign", "nzJustify", "nzGutter"], exportAs: ["nzRow"] }, { kind: "component", type: i4$1.NzFormItemComponent, selector: "nz-form-item", exportAs: ["nzFormItem"] }, { kind: "component", type: i4$1.NzFormLabelComponent, selector: "nz-form-label", inputs: ["nzFor", "nzRequired", "nzNoColon", "nzTooltipTitle", "nzTooltipIcon", "nzLabelAlign", "nzLabelWrap"], exportAs: ["nzFormLabel"] }, { kind: "component", type: i4$1.NzFormControlComponent, selector: "nz-form-control", inputs: ["nzSuccessTip", "nzWarningTip", "nzErrorTip", "nzValidatingTip", "nzExtra", "nzAutoTips", "nzDisableAutoTips", "nzHasFeedback", "nzValidateStatus"], exportAs: ["nzFormControl"] }, { kind: "component", type: i5$2.NzSelectComponent, selector: "nz-select", inputs: ["nzId", "nzSize", "nzStatus", "nzOptionHeightPx", "nzOptionOverflowSize", "nzDropdownClassName", "nzDropdownMatchSelectWidth", "nzDropdownStyle", "nzNotFoundContent", "nzPlaceHolder", "nzPlacement", "nzMaxTagCount", "nzDropdownRender", "nzCustomTemplate", "nzSuffixIcon", "nzClearIcon", "nzRemoveIcon", "nzMenuItemSelectedIcon", "nzTokenSeparators", "nzMaxTagPlaceholder", "nzMaxMultipleCount", "nzMode", "nzFilterOption", "compareWith", "nzAllowClear", "nzBorderless", "nzShowSearch", "nzLoading", "nzAutoFocus", "nzAutoClearSearchValue", "nzServerSearch", "nzDisabled", "nzOpen", "nzSelectOnTab", "nzBackdrop", "nzOptions", "nzShowArrow"], outputs: ["nzOnSearch", "nzScrollToBottom", "nzOpenChange", "nzBlur", "nzFocus"], exportAs: ["nzSelect"] }, { kind: "component", type: i2$1.NzSpaceComponent, selector: "nz-space, [nz-space]", inputs: ["nzDirection", "nzAlign", "nzSplit", "nzWrap", "nzSize"], exportAs: ["NzSpace"] }, { kind: "directive", type: i2$1.NzSpaceItemDirective, selector: "[nzSpaceItem]" }, { kind: "directive", type: i3$1.NzInputDirective, selector: "input[nz-input],textarea[nz-input]", inputs: ["nzBorderless", "nzSize", "nzStepperless", "nzStatus", "disabled"], exportAs: ["nzInput"] }, { kind: "component", type: i8$1.NzButtonComponent, selector: "button[nz-button], a[nz-button]", inputs: ["nzBlock", "nzGhost", "nzSearch", "nzLoading", "nzDanger", "disabled", "tabIndex", "nzType", "nzShape", "nzSize"], exportAs: ["nzButton"] }, { kind: "directive", type: i5$1.ɵNzTransitionPatchDirective, selector: "[nz-button], nz-button-group, [nz-icon], [nz-menu-item], [nz-submenu], nz-select-top-control, nz-select-placeholder, nz-input-group", inputs: ["hidden"] }, { kind: "directive", type: i10.NzWaveDirective, selector: "[nz-wave],button[nz-button]:not([nzType=\"link\"]):not([nzType=\"text\"])", inputs: ["nzWaveExtraNode"], exportAs: ["nzWave"] }, { kind: "component", type: PageContainerComponent, selector: "app-page-container", inputs: ["title", "showHeader"] }, { kind: "component", type: TableSearchBarComponent, selector: "app-table-search-bar", inputs: ["leftColSpan", "rightColSpan", "labelWidth", "labelAlign", "formItemWidth"] }, { kind: "component", type: i13.NzTableComponent, selector: "nz-table", inputs: ["nzTableLayout", "nzShowTotal", "nzItemRender", "nzTitle", "nzFooter", "nzNoResult", "nzPageSizeOptions", "nzVirtualItemSize", "nzVirtualMaxBufferPx", "nzVirtualMinBufferPx", "nzVirtualForTrackBy", "nzLoadingDelay", "nzPageIndex", "nzPageSize", "nzTotal", "nzWidthConfig", "nzData", "nzCustomColumn", "nzPaginationPosition", "nzScroll", "nzPaginationType", "nzFrontPagination", "nzTemplateMode", "nzShowPagination", "nzLoading", "nzOuterBordered", "nzLoadingIndicator", "nzBordered", "nzSize", "nzShowSizeChanger", "nzHideOnSinglePage", "nzShowQuickJumper", "nzSimple"], outputs: ["nzPageSizeChange", "nzPageIndexChange", "nzQueryParams", "nzCurrentPageDataChange", "nzCustomColumnChange"], exportAs: ["nzTable"] }, { kind: "component", type: i13.NzThAddOnComponent, selector: "th[nzColumnKey], th[nzSortFn], th[nzSortOrder], th[nzFilters], th[nzShowSort], th[nzShowFilter], th[nzCustomFilter]", inputs: ["nzColumnKey", "nzFilterMultiple", "nzSortOrder", "nzSortPriority", "nzSortDirections", "nzFilters", "nzSortFn", "nzFilterFn", "nzShowSort", "nzShowFilter", "nzCustomFilter"], outputs: ["nzCheckedChange", "nzSortOrderChange", "nzFilterChange"] }, { kind: "directive", type: i13.NzTableCellDirective, selector: "th:not(.nz-disable-th):not([mat-cell]), td:not(.nz-disable-td):not([mat-cell])" }, { kind: "directive", type: i13.NzThMeasureDirective, selector: "th", inputs: ["nzWidth", "colspan", "colSpan", "rowspan", "rowSpan"] }, { kind: "component", type: i13.NzTdAddOnComponent, selector: "td[nzChecked], td[nzDisabled], td[nzIndeterminate], td[nzIndentSize], td[nzExpand], td[nzShowExpand], td[nzShowCheckbox]", inputs: ["nzChecked", "nzDisabled", "nzIndeterminate", "nzIndentSize", "nzShowExpand", "nzShowCheckbox", "nzExpand"], outputs: ["nzCheckedChange", "nzExpandChange"] }, { kind: "component", type: i13.NzTheadComponent, selector: "thead:not(.ant-table-thead)", outputs: ["nzSortOrderChange"] }, { kind: "component", type: i13.NzTbodyComponent, selector: "tbody" }, { kind: "directive", type: i13.NzTrDirective, selector: "tr:not([mat-row]):not([mat-header-row]):not([nz-table-measure-row]):not([nzExpand]):not([nz-table-fixed-row])" }, { kind: "directive", type: i13.NzCellFixedDirective, selector: "td[nzRight],th[nzRight],td[nzLeft],th[nzLeft]", inputs: ["nzRight", "nzLeft", "colspan", "colSpan"] }, { kind: "directive", type: i13.NzCellAlignDirective, selector: "th[nzAlign],td[nzAlign]", inputs: ["nzAlign"] }, { kind: "component", type: i13.NzThSelectionComponent, selector: "th[nzSelections],th[nzChecked],th[nzShowCheckbox],th[nzShowRowSelection]", inputs: ["nzSelections", "nzChecked", "nzDisabled", "nzIndeterminate", "nzShowCheckbox", "nzShowRowSelection"], outputs: ["nzCheckedChange"] }, { kind: "component", type: PlateInputComponent, selector: "app-plate-input" }, { kind: "component", type: i15.NzDatePickerComponent, selector: "nz-date-picker,nz-week-picker,nz-month-picker,nz-year-picker,nz-range-picker", inputs: ["nzAllowClear", "nzAutoFocus", "nzDisabled", "nzBorderless", "nzInputReadOnly", "nzInline", "nzOpen", "nzDisabledDate", "nzLocale", "nzPlaceHolder", "nzPopupStyle", "nzDropdownClassName", "nzSize", "nzStatus", "nzFormat", "nzDateRender", "nzDisabledTime", "nzRenderExtraFooter", "nzShowToday", "nzMode", "nzShowNow", "nzRanges", "nzDefaultPickerValue", "nzSeparator", "nzSuffixIcon", "nzBackdrop", "nzId", "nzPlacement", "nzShowWeekNumber", "nzShowTime"], outputs: ["nzOnPanelChange", "nzOnCalendarChange", "nzOnOk", "nzOnOpenChange"], exportAs: ["nzDatePicker"] }, { kind: "component", type: i7.NzCheckboxGroupComponent, selector: "nz-checkbox-group", inputs: ["nzDisabled"], exportAs: ["nzCheckboxGroup"] }, { kind: "component", type: i17.NzAutocompleteComponent, selector: "nz-autocomplete", inputs: ["nzWidth", "nzOverlayClassName", "nzOverlayStyle", "nzDefaultActiveFirstOption", "nzBackfill", "compareWith", "nzDataSource"], outputs: ["selectionChange"], exportAs: ["nzAutocomplete"] }, { kind: "component", type: i17.NzAutocompleteOptionComponent, selector: "nz-auto-option", inputs: ["nzValue", "nzLabel", "nzDisabled"], outputs: ["selectionChange", "mouseEntered"], exportAs: ["nzAutoOption"] }, { kind: "directive", type: i17.NzAutocompleteTriggerDirective, selector: "input[nzAutocomplete], textarea[nzAutocomplete]", inputs: ["nzAutocomplete"], exportAs: ["nzAutocompleteTrigger"] }, { kind: "component", type: i18.NzInputNumberComponent, selector: "nz-input-number", inputs: ["nzSize", "nzMin", "nzMax", "nzParser", "nzPrecision", "nzPrecisionMode", "nzPlaceHolder", "nzStatus", "nzStep", "nzInputMode", "nzId", "nzDisabled", "nzReadOnly", "nzAutoFocus", "nzBorderless", "nzFormatter"], outputs: ["nzBlur", "nzFocus"], exportAs: ["nzInputNumber"] }, { kind: "directive", type: i19.NzTooltipDirective, selector: "[nz-tooltip]", inputs: ["nzTooltipTitle", "nzTooltipTitleContext", "nz-tooltip", "nzTooltipTrigger", "nzTooltipPlacement", "nzTooltipOrigin", "nzTooltipVisible", "nzTooltipMouseEnterDelay", "nzTooltipMouseLeaveDelay", "nzTooltipOverlayClassName", "nzTooltipOverlayStyle", "nzTooltipArrowPointAtCenter", "nzTooltipColor"], outputs: ["nzTooltipVisibleChange"], exportAs: ["nzTooltip"] }, { kind: "component", type: ColmunsSettingComponent, selector: "app-colmuns-setting", inputs: ["columns", "selectedColumns", "tableName"], outputs: ["afterConfirm"] }, { kind: "component", type: DynamicSearchFieldComponent, selector: "app-dynamic-search-field", inputs: ["component", "value", "props"], outputs: ["valueChange"] }] }); }
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: ProTableComponent, decorators: [{
            type: Component,
            args: [{ selector: "app-pro-table", template: "<app-page-container\r\n  [title]=\"title\"\r\n  [showHeader]=\"showSearchBar\"\r\n  ngClass=\"pro-table-container\"\r\n>\r\n  <ng-template #header>\r\n    <app-table-search-bar\r\n      *ngIf=\"showSearchBar\"\r\n      [labelWidth]=\"labelWidth\"\r\n      [labelAlign]=\"labelAlign\"\r\n      [formItemWidth]=\"formItemWidth\"\r\n    >\r\n      <ng-template #leftContent>\r\n        <nz-form-item\r\n          *ngFor=\"let column of _searchFiledColumns\"\r\n          [ngClass]=\"getFormItemClassName(column)\"\r\n        >\r\n          <nz-form-label *ngIf=\"!getFieldProps(column).hideLabel\" nzNoColon>\r\n            <!-- \u68C0\u67E5\u662F\u5426\u6709\u81EA\u5B9A\u4E49label\u6A21\u677F -->\r\n            <ng-container\r\n              *ngIf=\"\r\n                column.customLabelRender &&\r\n                  getLabelTemplate(column.customLabelRender);\r\n                else defaultLabel\r\n              \"\r\n            >\r\n              <ng-container\r\n                [ngTemplateOutlet]=\"getLabelTemplate(column.customLabelRender)\"\r\n                [ngTemplateOutletContext]=\"{\r\n                  $implicit: column,\r\n                  column: column,\r\n                  fieldProps: getFieldProps(column)\r\n                }\"\r\n              >\r\n              </ng-container>\r\n            </ng-container>\r\n            <ng-template #defaultLabel>\r\n              {{ getFieldProps(column).label || column.title }}\r\n            </ng-template>\r\n          </nz-form-label>\r\n          <nz-form-control *ngIf=\"column.valueType === 'input'\">\r\n            <input\r\n              nz-input\r\n              [name]=\"getFieldProps(column).name || column.prop\"\r\n              [placeholder]=\"getFieldProps(column).placeHolder\"\r\n              [disabled]=\"getFieldProps(column).disabled\"\r\n              [(ngModel)]=\"\r\n                _searchParams[getFieldProps(column).name || column.prop]\r\n              \"\r\n            />\r\n          </nz-form-control>\r\n          <nz-form-control *ngIf=\"column.valueType === 'inputPlate'\">\r\n            <app-plate-input\r\n              [name]=\"getFieldProps(column).name || column.prop\"\r\n              [(ngModel)]=\"\r\n                _searchParams[getFieldProps(column).name || column.prop]\r\n              \"\r\n            ></app-plate-input>\r\n          </nz-form-control>\r\n          <nz-form-control *ngIf=\"column.valueType === 'select'\">\r\n            <nz-select\r\n              [(ngModel)]=\"\r\n                _searchParams[getFieldProps(column).name || column.prop]\r\n              \"\r\n              [nzAllowClear]=\"getFieldProps(column).allowClear\"\r\n              [nzPlaceHolder]=\"getFieldProps(column).placeHolder\"\r\n              [name]=\"getFieldProps(column).name || column.prop\"\r\n              [nzOptions]=\"getFieldProps(column).options\"\r\n              [nzDisabled]=\"getFieldProps(column).disabled\"\r\n            >\r\n            </nz-select>\r\n          </nz-form-control>\r\n          <nz-form-control *ngIf=\"column.valueType === 'selectMultiple'\">\r\n            <nz-select\r\n              [(ngModel)]=\"\r\n                _searchParams[getFieldProps(column).name || column.prop]\r\n              \"\r\n              [nzAllowClear]=\"getFieldProps(column).allowClear\"\r\n              [nzPlaceHolder]=\"getFieldProps(column).placeHolder\"\r\n              [name]=\"getFieldProps(column).name || column.prop\"\r\n              [nzOptions]=\"getFieldProps(column).options\"\r\n              [nzDisabled]=\"getFieldProps(column).disabled\"\r\n              nzMode=\"multiple\"\r\n              [nzMaxTagCount]=\"2\"\r\n              [nzMaxTagPlaceholder]=\"nzMaxTagPlaceholder\"\r\n              [nzCustomTemplate]=\"defaultTemplate\"\r\n            >\r\n              <ng-template #nzMaxTagPlaceholder>\r\n                +\r\n                {{\r\n                  _searchParams[getFieldProps(column).name || column.prop]\r\n                    ?.length\r\n                }}\r\n              </ng-template>\r\n              <ng-template #defaultTemplate let-selected>\r\n                {{ selected.nzLabel.length > 4 ? selected.nzLabel.substring(0, 4) + '...' : selected.nzLabel }}\r\n              </ng-template>\r\n            </nz-select>\r\n          </nz-form-control>\r\n          <nz-form-control *ngIf=\"column.valueType === 'date'\">\r\n            <nz-date-picker\r\n              [nzShowTime]=\"getFieldProps(column).showTime\"\r\n              [nzFormat]=\"getFieldProps(column).format\"\r\n              [nzPlaceHolder]=\"getFieldProps(column).placeHolder\"\r\n              [nzAllowClear]=\"getFieldProps(column).allowClear\"\r\n              [nzDisabled]=\"getFieldProps(column).disabled\"\r\n              [(ngModel)]=\"\r\n                _searchParams[getFieldProps(column).name || column.prop]\r\n              \"\r\n              [nzMode]=\"getFieldProps(column).mode\"\r\n            ></nz-date-picker>\r\n          </nz-form-control>\r\n          <nz-form-control *ngIf=\"column.valueType === 'checkbox'\">\r\n            <nz-checkbox-group\r\n              [class]=\"\r\n                getFieldProps(column).noStyle\r\n                  ? 'pro-table-checkboxgroup-nostyle'\r\n                  : ''\r\n              \"\r\n              [(ngModel)]=\"getFieldProps(column).options\"\r\n              [nzDisabled]=\"getFieldProps(column).disabled\"\r\n              (ngModelChange)=\"\r\n                handleFieldCheckBoxChange(\r\n                  $event,\r\n                  getFieldProps(column).name || column.prop\r\n                )\r\n              \"\r\n            ></nz-checkbox-group>\r\n          </nz-form-control>\r\n          <nz-form-control *ngIf=\"column.valueType === 'autoComplete'\">\r\n            <input\r\n              nz-input\r\n              [(ngModel)]=\"\r\n                _searchParams[getFieldProps(column)?.name || column.prop]\r\n              \"\r\n              (input)=\"handleAutoCompleteInput($event, column)\"\r\n              [nzAutocomplete]=\"auto\"\r\n              [disabled]=\"getFieldProps(column)?.disabled\"\r\n              [placeholder]=\"getFieldProps(column)?.placeHolder\"\r\n            />\r\n            <nz-autocomplete\r\n              [nzBackfill]=\"getFieldProps(column).backFill\"\r\n              [nzDefaultActiveFirstOption]=\"\r\n                getFieldProps(column).defaultActiveFirstOption\r\n              \"\r\n              [nzWidth]=\"getFieldProps(column).width\"\r\n              #auto\r\n            >\r\n              <nz-auto-option\r\n                *ngFor=\"let option of getAutoCompleteDataSource(column)\"\r\n                [nzValue]=\"\r\n                  getFieldProps(column).returnFullData ? option : option.value\r\n                \"\r\n                [nzLabel]=\"option.label\"\r\n                [nzDisabled]=\"option.disabled\"\r\n              >\r\n                {{ option.label }}\r\n              </nz-auto-option>\r\n            </nz-autocomplete>\r\n          </nz-form-control>\r\n          <nz-form-control *ngIf=\"column.valueType === 'custom'\">\r\n            <app-dynamic-search-field\r\n              [component]=\"getFieldProps(column).component\"\r\n              [value]=\"_searchParams[getFieldProps(column).name || column.prop]\"\r\n              [props]=\"getFieldProps(column)\"\r\n              (valueChange)=\"\r\n                setFieldValue(getFieldProps(column).name || column.prop, $event)\r\n              \"\r\n            ></app-dynamic-search-field>\r\n          </nz-form-control>\r\n          <nz-form-control *ngIf=\"column.valueType === 'inputNumber'\">\r\n            <nz-input-number\r\n              [style.width]=\"'100%'\"\r\n              [(ngModel)]=\"\r\n                _searchParams[getFieldProps(column).name || column.prop]\r\n              \"\r\n              [nzPlaceHolder]=\"getFieldProps(column).placeHolder\"\r\n              [nzDisabled]=\"getFieldProps(column).disabled\"\r\n              [nzFormatter]=\"getFieldProps(column).formatterPercent\"\r\n              [nzParser]=\"getFieldProps(column).parserPercent\"\r\n            ></nz-input-number>\r\n          </nz-form-control>\r\n        </nz-form-item>\r\n      </ng-template>\r\n      <ng-template #actionTextBtn>\r\n        <nz-space [nzSize]=\"4\">\r\n          <ng-template nzSpaceItem *ngIf=\"showSearchBtn\">\r\n            <button nz-button nzType=\"primary\" (click)=\"handleSearch()\">\r\n              {{ confirmBtnText }}\r\n            </button>\r\n          </ng-template>\r\n          <ng-template nzSpaceItem *ngIf=\"showClearBtn\">\r\n            <button nz-button (click)=\"handleResetForm()\">\r\n              {{ clearBtnText }}\r\n            </button>\r\n          </ng-template>\r\n        </nz-space>\r\n      </ng-template>\r\n      <ng-template #actionImgBtn>\r\n        <nz-space>\r\n          <ng-container *ngTemplateOutlet=\"imgActionBarTpl\"></ng-container>\r\n          <ng-template nzSpaceItem class=\"setting-space-item\" *ngIf=\"showColumnSetting\">\r\n            <span nz-tooltip nzTooltipTitle=\"\u8BBE\u7F6E\u5B57\u6BB5\">\r\n              <app-colmuns-setting\r\n                [columns]=\"columns\"\r\n                [selectedColumns]=\"_serverColumns\"\r\n                [tableName]=\"tableName\"\r\n                (afterConfirm)=\"handleColumnsSettingConfirm()\"\r\n              ></app-colmuns-setting>\r\n            </span>\r\n          </ng-template>\r\n        </nz-space>\r\n      </ng-template>\r\n    </app-table-search-bar>\r\n  </ng-template>\r\n\r\n  <ng-template #body>\r\n    <div class=\"mb-4\">\r\n      <ng-container *ngIf=\"showActionBar\">\r\n        <ng-container *ngTemplateOutlet=\"actionBarTpl\"></ng-container>\r\n      </ng-container>\r\n    </div>\r\n    <ng-container *ngIf=\"customTableRender\">\r\n      <ng-container *ngTemplateOutlet=\"customTableRender\"></ng-container>\r\n    </ng-container>\r\n    <nz-table\r\n      *ngIf=\"!customTableRender && _showTable && _columnsReady\"\r\n      #dynamicTable\r\n      nzSize=\"small\"\r\n      nzShowSizeChanger\r\n      [nzBordered]=\"bordered\"\r\n      [nzOuterBordered]=\"outerBordered\"\r\n      [nzData]=\"dataSource\"\r\n      [nzPageIndex]=\"_pageInfo.pageIndex\"\r\n      [nzPageSize]=\"_pageInfo.pageSize\"\r\n      [nzTotal]=\"_pageInfo.total\"\r\n      [nzPageSizeOptions]=\"_pageInfo.pageSizeOptions\"\r\n      [nzShowPagination]=\"showPagination\"\r\n      [nzShowTotal]=\"totalTemplate\"\r\n      [nzLoading]=\"_loading\"\r\n      [nzFrontPagination]=\"frontPagination\"\r\n      [nzScroll]=\"scroll\"\r\n      (nzPageIndexChange)=\"handlePageIndexChange($event)\"\r\n      (nzPageSizeChange)=\"handlePageSizeChange($event)\"\r\n    >\r\n      <thead>\r\n        <tr>\r\n          <!-- \u590D\u9009\u6846\u5217\uFF08\u5F53 showCheckbox=true \u65F6\u663E\u793A\uFF09 -->\r\n          <th\r\n            *ngIf=\"showCheckbox\"\r\n            [nzWidth]=\"'50px'\"\r\n            [nzAlign]=\"'center'\"\r\n            style=\"text-align: center\"\r\n            [(nzChecked)]=\"_checkedAll\"\r\n            [nzIndeterminate]=\"_indeterminate\"\r\n            (nzCheckedChange)=\"toggleCheckAll($event)\"\r\n            (click)=\"$event.stopPropagation()\"\r\n          ></th>\r\n          <th\r\n            *ngFor=\"let column of _columns\"\r\n            [nzWidth]=\"column.width\"\r\n            [nzAlign]=\"column.align\"\r\n            [nzLeft]=\"column.fixedLeft\"\r\n            [nzRight]=\"column.fixedRight\"\r\n            [nzShowSort]=\"!!column.sorter\"\r\n            [nzSortOrder]=\"getSortOrder(column.prop)\"\r\n            (nzSortOrderChange)=\"onSortChange(column.prop, $event)\"\r\n          >\r\n            {{ column.title }}\r\n          </th>\r\n        </tr>\r\n      </thead>\r\n\r\n      <tbody>\r\n        <tr\r\n          style=\"cursor: pointer\"\r\n          *ngFor=\"let data; let i = index; of: dynamicTable.data\"\r\n          [ngClass]=\"{\r\n            'ant-table-custom-row-selected': !!getTableRowChecked(data),\r\n            'ant-table-custom-row-even': i % 2 === 0,\r\n            'ant-table-custom-row-odd': i % 2 !== 0\r\n          }\"\r\n          (click)=\"handleTableRowClick(data)\"\r\n          (dblclick)=\"handleTableRowDbClick(data)\"\r\n        >\r\n          <!-- \u590D\u9009\u6846\u5217\uFF08\u5F53 showCheckbox=true \u65F6\u663E\u793A\uFF09 -->\r\n          <td\r\n            *ngIf=\"showCheckbox\"\r\n            [nzAlign]=\"'center'\"\r\n            style=\"text-align: center; width: 50px\"\r\n            [(nzChecked)]=\"data.checked\"\r\n            [nzDisabled]=\"isRowDisabled(data)\"\r\n            (nzCheckedChange)=\"handleRowCheckedChange(data, $event)\"\r\n            (click)=\"$event.stopPropagation()\"\r\n          ></td>\r\n          <td\r\n            *ngFor=\"let column of _columns\"\r\n            [nzLeft]=\"column.fixedLeft\"\r\n            [nzRight]=\"column.fixedRight\"\r\n            [nzAlign]=\"column.align\"\r\n            [ngClass]=\"{\r\n              'pro-nowrap': true\r\n            }\"\r\n          >\r\n            <!-- \u68C0\u67E5\u662F\u5426\u6709\u81EA\u5B9A\u4E49\u6A21\u677F -->\r\n            <ng-container\r\n              *ngIf=\"\r\n                column.customRender && getTemplate(column.customRender);\r\n                let template\r\n              \"\r\n            >\r\n              <ng-template\r\n                [ngTemplateOutlet]=\"template\"\r\n                [ngTemplateOutletContext]=\"{\r\n                  $implicit: data,\r\n                  data: data,\r\n                  column: column,\r\n                  index: i,\r\n                  pageInfo: _pageInfo\r\n                }\"\r\n              >\r\n              </ng-template>\r\n            </ng-container>\r\n\r\n            <!-- \u9ED8\u8BA4\u6E32\u67D3\u903B\u8F91 -->\r\n            <ng-container\r\n              *ngIf=\"!column.customRender || !getTemplate(column.customRender)\"\r\n            >\r\n              <ng-container *ngIf=\"column.ellipsis\">\r\n                <div\r\n                  class=\"pro-ellipsis\"\r\n                  [title]=\"data[column.prop]\"\r\n                  [ngStyle]=\"{\r\n                    width: 'calc(' + column.width + ' - 25px)'\r\n                  }\"\r\n                >\r\n                  {{ data[column.prop] }}\r\n                </div>\r\n              </ng-container>\r\n              <ng-container *ngIf=\"!column.ellipsis\">\r\n                {{ data[column.prop] }}\r\n              </ng-container>\r\n            </ng-container>\r\n          </td>\r\n        </tr>\r\n        <tr *ngIf=\"summaryData && _pageInfo.total > 0\">\r\n          <!-- \u6C47\u603B\u884C\u7684\u590D\u9009\u6846\u5217\uFF08\u5F53 showCheckbox=true \u65F6\u663E\u793A\uFF0C\u4F46\u4E3A\u7A7A\uFF09 -->\r\n          <td\r\n            *ngIf=\"showCheckbox\"\r\n            style=\"font-weight: bold; border-right: 1px solid #e8e8e8\"\r\n          ></td>\r\n          <td\r\n            *ngFor=\"let column; let i = index; of: _columns\"\r\n            [nzLeft]=\"column.fixedLeft\"\r\n            [nzRight]=\"column.fixedRight\"\r\n            style=\"font-weight: bold; border-right: 1px solid #e8e8e8\"\r\n            [nzAlign]=\"column.align\"\r\n          >\r\n            <span *ngIf=\"i === 0\">\u603B\u8BA1</span>\r\n            <ng-container *ngIf=\"i !== 0 && column.summary\">\r\n              {{\r\n                column.summary?.format\r\n                  ? column.summary?.format(\r\n                      summaryData[column.summary?.name || column.prop]\r\n                    )\r\n                  : summaryData[column.summary?.name || column.prop]\r\n              }}\r\n            </ng-container>\r\n          </td>\r\n        </tr>\r\n      </tbody>\r\n      <ng-template #totalTemplate let-total\r\n        >\u5171 {{ _pageInfo.total }} \u6761\u8BB0\u5F55</ng-template\r\n      >\r\n    </nz-table>\r\n  </ng-template>\r\n</app-page-container>\r\n", styles: [".pro-ellipsis{overflow:hidden;text-overflow:ellipsis}.pro-nowrap{white-space:nowrap}::ng-deep .setting-space-item{margin-right:0!important}::ng-deep .pro-table-checkboxgroup-nostyle{white-space:nowrap}::ng-deep .ant-table-bordered .ant-table-container .ant-table-content .ant-table-body table{border-collapse:separate;border-spacing:0}::ng-deep .ant-table-bordered .ant-table-container .ant-table-content .ant-table-body .ant-table-tbody>tr>td{border-right:1px solid #e8e8e8!important}::ng-deep .ant-table.ant-table-bordered>.ant-table-container>.ant-table-content>table>thead>tr>th{border-right:1px solid #e8e8e8!important;border-bottom:1px solid #e8e8e8!important;white-space:nowrap}::ng-deep .ant-table-bordered .ant-table-container .ant-table-content .ant-table-body .ant-table-thead>tr>th:first-child,::ng-deep .ant-table-bordered .ant-table-container .ant-table-content .ant-table-body .ant-table-tbody>tr>td:first-child{border-left:none!important}::ng-deep .ant-table-bordered .ant-table-container .ant-table-content .ant-table-body .ant-table-cell-fix-left,::ng-deep .ant-table-bordered .ant-table-container .ant-table-content .ant-table-body .ant-table-cell-fix-right{border-right:1px solid #e8e8e8!important;border-bottom:1px solid #e8e8e8!important}::ng-deep .ant-table-bordered .ant-table-container .ant-table-content .ant-table-header .ant-table-thead>tr>th.ant-table-cell-fix-left,::ng-deep .ant-table-bordered .ant-table-container .ant-table-content .ant-table-header .ant-table-thead>tr>th.ant-table-cell-fix-right{border-right:1px solid #e8e8e8!important;border-bottom:1px solid #e8e8e8!important}::ng-deep .ant-table-bordered .ant-table-container .ant-table-content .ant-table-header .ant-table-thead>tr>th{border-top:1px solid #e8e8e8!important}::ng-deep .ant-table-bordered .ant-table-container .ant-table-content .ant-table-body .ant-table-thead>tr>th:last-child,::ng-deep .ant-table-bordered .ant-table-container .ant-table-content .ant-table-body .ant-table-tbody>tr>td:last-child{border-right:1px solid #e8e8e8!important}::ng-deep .ant-table-bordered .ant-table-container .ant-table-content .ant-table-body .ant-table-tbody>tr:last-child>td{border-bottom:1px solid #e8e8e8!important}::ng-deep .table-search-bar-left .ant-form-item{margin-bottom:4px}::ng-deep .table-search-bar-left .ant-form-item .ant-form-item-label>label{color:#5a5a5a}::ng-deep .pro-table-container .page-container-body{padding:8px 0 0!important}\n"] }]
        }], ctorParameters: function () { return [{ type: undefined, decorators: [{
                    type: Optional
                }, {
                    type: Inject,
                    args: [PRO_TABLE_COLUMN_REMOTE]
                }] }]; }, propDecorators: { showSearchBtn: [{
                type: Input
            }], showClearBtn: [{
                type: Input
            }], title: [{
                type: Input
            }], tableName: [{
                type: Input
            }], multiRow: [{
                type: Input
            }], columns: [{
                type: Input
            }], showSearchBar: [{
                type: Input
            }], showActionBar: [{
                type: Input
            }], confirmBtnText: [{
                type: Input
            }], clearBtnText: [{
                type: Input
            }], labelWidth: [{
                type: Input
            }], labelAlign: [{
                type: Input
            }], formItemWidth: [{
                type: Input
            }], dataSource: [{
                type: Input
            }], bordered: [{
                type: Input
            }], outerBordered: [{
                type: Input
            }], showPagination: [{
                type: Input
            }], frontPagination: [{
                type: Input
            }], scroll: [{
                type: Input
            }], request: [{
                type: Input
            }], summaryData: [{
                type: Input
            }], sortMode: [{
                type: Input
            }], showColumnSetting: [{
                type: Input
            }], multipleSort: [{
                type: Input
            }], showCheckbox: [{
                type: Input
            }], rowDisabled: [{
                type: Input
            }], rerenderOnResize: [{
                type: Input
            }], autoTriggerRequest: [{
                type: Input
            }], customTableRender: [{
                type: Input
            }], onRowClick: [{
                type: Output
            }], onRowDbClick: [{
                type: Output
            }], onValuesChange: [{
                type: Output
            }], onResetFormBeforeReload: [{
                type: Output
            }], actionBarTpl: [{
                type: ContentChild,
                args: ["actionBar"]
            }], imgActionBarTpl: [{
                type: ContentChild,
                args: ["ImgActionBar"]
            }], allTemplates: [{
                type: ContentChildren,
                args: [TemplateRef]
            }], onWindowResize: [{
                type: HostListener,
                args: ["window:resize"]
            }] } });

class PageContainerModule {
    static { this.ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: PageContainerModule, deps: [], target: i0.ɵɵFactoryTarget.NgModule }); }
    static { this.ɵmod = i0.ɵɵngDeclareNgModule({ minVersion: "14.0.0", version: "16.2.12", ngImport: i0, type: PageContainerModule, declarations: [PageContainerComponent], imports: [CommonModule,
            FormsModule,
            HttpClientModule,
            RouterModule,
            NzCardModule,
            ReactiveFormsModule], exports: [PageContainerComponent] }); }
    static { this.ɵinj = i0.ɵɵngDeclareInjector({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: PageContainerModule, imports: [CommonModule,
            FormsModule,
            HttpClientModule,
            RouterModule,
            NzCardModule,
            ReactiveFormsModule] }); }
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: PageContainerModule, decorators: [{
            type: NgModule,
            args: [{
                    imports: [
                        CommonModule,
                        FormsModule,
                        HttpClientModule,
                        RouterModule,
                        NzCardModule,
                        ReactiveFormsModule,
                    ],
                    declarations: [PageContainerComponent],
                    providers: [],
                    exports: [PageContainerComponent],
                }]
        }] });

class TrimInputModule {
    static { this.ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: TrimInputModule, deps: [], target: i0.ɵɵFactoryTarget.NgModule }); }
    static { this.ɵmod = i0.ɵɵngDeclareNgModule({ minVersion: "14.0.0", version: "16.2.12", ngImport: i0, type: TrimInputModule, declarations: [TrimInputDirective], exports: [TrimInputDirective] }); }
    static { this.ɵinj = i0.ɵɵngDeclareInjector({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: TrimInputModule }); }
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: TrimInputModule, decorators: [{
            type: NgModule,
            args: [{
                    declarations: [TrimInputDirective],
                    exports: [TrimInputDirective],
                }]
        }] });

class PlateInputModule {
    static { this.ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: PlateInputModule, deps: [], target: i0.ɵɵFactoryTarget.NgModule }); }
    static { this.ɵmod = i0.ɵɵngDeclareNgModule({ minVersion: "14.0.0", version: "16.2.12", ngImport: i0, type: PlateInputModule, declarations: [PlateInputComponent], imports: [CommonModule,
            FormsModule,
            NzGridModule,
            NzInputModule,
            NzPopoverModule,
            NzIconModule,
            TrimInputModule], exports: [PlateInputComponent] }); }
    static { this.ɵinj = i0.ɵɵngDeclareInjector({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: PlateInputModule, imports: [CommonModule,
            FormsModule,
            NzGridModule,
            NzInputModule,
            NzPopoverModule,
            NzIconModule,
            TrimInputModule] }); }
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: PlateInputModule, decorators: [{
            type: NgModule,
            args: [{
                    imports: [
                        CommonModule,
                        FormsModule,
                        NzGridModule,
                        NzInputModule,
                        NzPopoverModule,
                        NzIconModule,
                        TrimInputModule,
                    ],
                    declarations: [PlateInputComponent],
                    providers: [],
                    exports: [PlateInputComponent],
                }]
        }] });

class TableSearchBarModule {
    static { this.ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: TableSearchBarModule, deps: [], target: i0.ɵɵFactoryTarget.NgModule }); }
    static { this.ɵmod = i0.ɵɵngDeclareNgModule({ minVersion: "14.0.0", version: "16.2.12", ngImport: i0, type: TableSearchBarModule, declarations: [TableSearchBarComponent], imports: [CommonModule,
            FormsModule,
            HttpClientModule,
            RouterModule,
            NzGridModule,
            ReactiveFormsModule,
            NzSpaceModule], exports: [TableSearchBarComponent] }); }
    static { this.ɵinj = i0.ɵɵngDeclareInjector({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: TableSearchBarModule, imports: [CommonModule,
            FormsModule,
            HttpClientModule,
            RouterModule,
            NzGridModule,
            ReactiveFormsModule,
            NzSpaceModule] }); }
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: TableSearchBarModule, decorators: [{
            type: NgModule,
            args: [{
                    imports: [
                        CommonModule,
                        FormsModule,
                        HttpClientModule,
                        RouterModule,
                        NzGridModule,
                        ReactiveFormsModule,
                        NzSpaceModule,
                    ],
                    declarations: [TableSearchBarComponent],
                    providers: [],
                    exports: [TableSearchBarComponent],
                }]
        }] });

class ProTableModule {
    static { this.ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: ProTableModule, deps: [], target: i0.ɵɵFactoryTarget.NgModule }); }
    static { this.ɵmod = i0.ɵɵngDeclareNgModule({ minVersion: "14.0.0", version: "16.2.12", ngImport: i0, type: ProTableModule, declarations: [ProTableComponent, ColmunsSettingComponent, DynamicSearchFieldComponent], imports: [CommonModule,
            FormsModule,
            HttpClientModule,
            RouterModule,
            NzFormModule,
            NzSelectModule,
            NzSpaceModule,
            NzGridModule,
            NzInputModule,
            ReactiveFormsModule,
            NzPopoverModule,
            NzIconModule,
            NzButtonModule,
            PageContainerModule,
            TableSearchBarModule,
            NzTableModule,
            PlateInputModule,
            NzDatePickerModule,
            NzModalModule,
            NzCheckboxModule,
            NzTypographyModule,
            DragDropModule,
            NzCheckboxModule,
            NzAutocompleteModule,
            NzInputNumberModule,
            NzToolTipModule], exports: [ProTableComponent] }); }
    static { this.ɵinj = i0.ɵɵngDeclareInjector({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: ProTableModule, providers: [
            {
                // 默认不提供远程列服务，宿主可覆盖注入
                provide: PRO_TABLE_COLUMN_REMOTE,
                useValue: null,
            },
        ], imports: [CommonModule,
            FormsModule,
            HttpClientModule,
            RouterModule,
            NzFormModule,
            NzSelectModule,
            NzSpaceModule,
            NzGridModule,
            NzInputModule,
            ReactiveFormsModule,
            NzPopoverModule,
            NzIconModule,
            NzButtonModule,
            PageContainerModule,
            TableSearchBarModule,
            NzTableModule,
            PlateInputModule,
            NzDatePickerModule,
            NzModalModule,
            NzCheckboxModule,
            NzTypographyModule,
            DragDropModule,
            NzCheckboxModule,
            NzAutocompleteModule,
            NzInputNumberModule,
            NzToolTipModule] }); }
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: ProTableModule, decorators: [{
            type: NgModule,
            args: [{
                    imports: [
                        CommonModule,
                        FormsModule,
                        HttpClientModule,
                        RouterModule,
                        NzFormModule,
                        NzSelectModule,
                        NzSpaceModule,
                        NzGridModule,
                        NzInputModule,
                        ReactiveFormsModule,
                        NzPopoverModule,
                        NzIconModule,
                        NzButtonModule,
                        PageContainerModule,
                        TableSearchBarModule,
                        NzTableModule,
                        PlateInputModule,
                        NzDatePickerModule,
                        NzModalModule,
                        NzCheckboxModule,
                        NzTypographyModule,
                        DragDropModule,
                        NzCheckboxModule,
                        NzAutocompleteModule,
                        NzInputNumberModule,
                        NzToolTipModule,
                    ],
                    declarations: [ProTableComponent, ColmunsSettingComponent, DynamicSearchFieldComponent],
                    providers: [
                        {
                            // 默认不提供远程列服务，宿主可覆盖注入
                            provide: PRO_TABLE_COLUMN_REMOTE,
                            useValue: null,
                        },
                    ],
                    exports: [ProTableComponent],
                }]
        }] });

/**
 * 默认的车牌前缀加载服务实现
 * 使用 HttpClient 调用 API 获取车牌前缀选项
 */
class DefaultPlatePrefixLoadService {
    constructor(http) {
        this.http = http;
        this.defaultApiUrl = "/PlateFirstWord/GetPlateFirstWord";
    }
    loadPrefixOptions() {
        return lastValueFrom(this.http
            .post(this.defaultApiUrl, { dictCode: "PlateFirstWord" }))
            .then((list) => {
            const options = [];
            // 添加空选项（与旧版保持一致）
            options.push({ label: "", value: "" });
            // 转换数据格式
            for (let i = 0; i < list.length; i++) {
                options.push({
                    label: list[i],
                    value: list[i],
                });
            }
            return options;
        })
            .catch(() => {
            // 发生错误时返回空数组
            return [];
        });
    }
    static { this.ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: DefaultPlatePrefixLoadService, deps: [{ token: i1$1.HttpClient }], target: i0.ɵɵFactoryTarget.Injectable }); }
    static { this.ɵprov = i0.ɵɵngDeclareInjectable({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: DefaultPlatePrefixLoadService }); }
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: DefaultPlatePrefixLoadService, decorators: [{
            type: Injectable
        }], ctorParameters: function () { return [{ type: i1$1.HttpClient }]; } });

// ==================== 服务类 ====================
class AntdFormService {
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
    static { this.ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: AntdFormService, deps: [{ token: i2$2.UntypedFormBuilder }], target: i0.ɵɵFactoryTarget.Injectable }); }
    static { this.ɵprov = i0.ɵɵngDeclareInjectable({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: AntdFormService, providedIn: "root" }); }
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "16.2.12", ngImport: i0, type: AntdFormService, decorators: [{
            type: Injectable,
            args: [{ providedIn: "root" }]
        }], ctorParameters: function () { return [{ type: i2$2.UntypedFormBuilder }]; } });

/** 数组型数据收集基础服务 */
class ArrayFormService {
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
            uid: row.uid || v4(),
            isEdit: row.isEdit !== undefined ? row.isEdit : false,
            disabled: row.disabled !== undefined ? row.disabled : false,
        };
    }
    /** 新增一行数据 */
    addRow(data, defaultValues) {
        const newRow = {
            ...defaultValues,
            uid: v4(),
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

/**
 * 自动检测 ant-modal-body 的宽度，并添加 narrow-width 类名
 * 当宽度小于 500px 时添加类名，否则移除
 */
function initModalWidthDetector() {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
        return;
    }
    // 检查单个元素的宽度
    function checkElementWidth(element) {
        const width = element.offsetWidth;
        if (width < 500) {
            element.classList.add('narrow-width');
        }
        else {
            element.classList.remove('narrow-width');
        }
    }
    // 使用 MutationObserver 监听 DOM 变化
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            mutation.addedNodes.forEach((node) => {
                if (node.nodeType === Node.ELEMENT_NODE) {
                    const element = node;
                    // 检查是否是 modal body
                    if (element.classList?.contains('ant-modal-body')) {
                        checkElementWidth(element);
                        observeResize(element);
                    }
                    // 检查子元素中是否有 modal body
                    const modalBodies = element.querySelectorAll?.('.ant-modal-body');
                    modalBodies?.forEach((modalBody) => {
                        checkElementWidth(modalBody);
                        observeResize(modalBody);
                    });
                }
            });
        });
    });
    // 使用 ResizeObserver 监听元素尺寸变化
    const resizeObserverMap = new WeakMap();
    function observeResize(element) {
        if (resizeObserverMap.has(element)) {
            return;
        }
        if (typeof window.ResizeObserver !== 'undefined') {
            const resizeObserver = new window.ResizeObserver(() => {
                checkElementWidth(element);
            });
            resizeObserver.observe(element);
            resizeObserverMap.set(element, resizeObserver);
        }
    }
    // 开始监听 DOM 变化
    observer.observe(document.body, {
        childList: true,
        subtree: true,
    });
    // 检查已存在的 modal body
    document.querySelectorAll('.ant-modal-body').forEach((element) => {
        checkElementWidth(element);
        observeResize(element);
    });
}

/**
 * 自动检测 nz-select 最近的父元素宽度，并设置给 nz-select
 * 当父元素宽度变化时，自动更新 nz-select 的宽度
 */
function initSelectWidthDetector() {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
        return;
    }
    // 获取最近的父元素（排除自身）
    function getClosestParent(element) {
        let parent = element.parentElement;
        while (parent && parent !== document.body) {
            // 如果父元素有明确的宽度（非 auto），则返回该父元素
            const computedStyle = window.getComputedStyle(parent);
            const width = computedStyle.width;
            if (width && width !== 'auto' && width !== '0px') {
                return parent;
            }
            parent = parent.parentElement;
        }
        // 如果没找到有明确宽度的父元素，返回直接父元素
        return element.parentElement;
    }
    // 找到实际的 select 元素（nz-select 组件渲染后的 DOM 元素）
    function findActualSelectElement(element) {
        // 如果已经是 ant-select 元素，直接返回
        if (element.classList?.contains('ant-select')) {
            return element;
        }
        // 如果是 nz-select 组件标签，查找其渲染后的 ant-select 元素
        if (element.tagName === 'NZ-SELECT') {
            const actualSelect = element.querySelector('.ant-select');
            return actualSelect || element;
        }
        // 在子元素中查找 ant-select
        const actualSelect = element.querySelector('.ant-select');
        return actualSelect || element;
    }
    // 获取原始的 nz-select 组件元素（用于读取 custom-maxWidth 属性）
    function getOriginalSelectElement(element) {
        // 如果已经是 nz-select 组件标签，直接返回
        if (element.tagName === 'NZ-SELECT') {
            return element;
        }
        // 向上查找 nz-select 组件标签
        let parent = element.parentElement;
        while (parent && parent !== document.body) {
            if (parent.tagName === 'NZ-SELECT') {
                return parent;
            }
            parent = parent.parentElement;
        }
        return null;
    }
    // 检查并设置 nz-select 的宽度
    function setSelectWidth(selectElement) {
        const actualSelect = findActualSelectElement(selectElement);
        if (!actualSelect) {
            return;
        }
        // 检查是否有自定义最大宽度属性
        const originalSelect = getOriginalSelectElement(selectElement);
        if (originalSelect) {
            const customMaxWidth = originalSelect.getAttribute('custom-maxWidth');
            if (customMaxWidth) {
                // 使用自定义最大宽度
                actualSelect.style.maxWidth = customMaxWidth;
                return;
            }
        }
        // 如果没有自定义宽度，使用计算出的父元素宽度
        const parent = getClosestParent(actualSelect);
        if (parent) {
            const parentWidth = parent.offsetWidth;
            if (parentWidth > 0) {
                // 设置宽度，可以减去一些 padding/margin 来避免溢出
                // 这里直接使用父元素宽度，如果需要可以调整
                actualSelect.style.maxWidth = `${parentWidth}px`;
            }
        }
    }
    // 使用 MutationObserver 监听 DOM 变化
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            mutation.addedNodes.forEach((node) => {
                if (node.nodeType === Node.ELEMENT_NODE) {
                    const element = node;
                    // 检查是否是 nz-select 组件标签
                    if (element.tagName === 'NZ-SELECT') {
                        // 等待 Angular 组件渲染完成
                        setTimeout(() => {
                            setSelectWidth(element);
                            observeResize(element);
                        }, 100);
                    }
                    // 检查是否是 ant-select 元素（nz-select 渲染后的实际元素）
                    if (element.classList?.contains('ant-select')) {
                        setTimeout(() => {
                            setSelectWidth(element);
                            observeResize(element);
                        }, 0);
                    }
                    // 检查子元素中是否有 nz-select 或 ant-select
                    const nzSelects = element.querySelectorAll?.('nz-select');
                    nzSelects?.forEach((select) => {
                        setTimeout(() => {
                            setSelectWidth(select);
                            observeResize(select);
                        }, 100);
                    });
                    const antSelects = element.querySelectorAll?.('.ant-select');
                    antSelects?.forEach((select) => {
                        setTimeout(() => {
                            setSelectWidth(select);
                            observeResize(select);
                        }, 0);
                    });
                }
            });
        });
    });
    // 使用 ResizeObserver 监听父元素尺寸变化
    const resizeObserverMap = new WeakMap();
    function observeResize(selectElement) {
        if (resizeObserverMap.has(selectElement)) {
            return;
        }
        if (typeof window.ResizeObserver !== 'undefined') {
            const actualSelect = findActualSelectElement(selectElement);
            if (!actualSelect) {
                return;
            }
            const parent = getClosestParent(actualSelect);
            if (!parent) {
                return;
            }
            const resizeObserver = new window.ResizeObserver(() => {
                setSelectWidth(selectElement);
            });
            resizeObserver.observe(parent);
            resizeObserverMap.set(selectElement, resizeObserver);
        }
    }
    // 开始监听 DOM 变化
    observer.observe(document.body, {
        childList: true,
        subtree: true,
    });
    // 检查已存在的 nz-select 和 ant-select
    const checkExistingSelects = () => {
        // 检查 nz-select 组件标签
        document.querySelectorAll('nz-select').forEach((element) => {
            setTimeout(() => {
                setSelectWidth(element);
                observeResize(element);
            }, 100);
        });
        // 检查 ant-select 元素
        document.querySelectorAll('.ant-select').forEach((element) => {
            setTimeout(() => {
                setSelectWidth(element);
                observeResize(element);
            }, 0);
        });
    };
    // 延迟执行，确保 DOM 已完全加载
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', checkExistingSelects);
    }
    else {
        checkExistingSelects();
    }
}

/*
 * Public API Surface of pro-table
 */

/**
 * Generated bundle index. Do not edit.
 */

export { AntdFormService, ArrayFormService, DefaultPlatePrefixLoadService, PLATE_PREFIX_LOAD_SERVICE, PRO_TABLE_COLUMN_REMOTE, PRO_TABLE_DEFAULT_COLUMN, PRO_TABLE_DEFAULT_PROPS, PageContainerComponent, PageContainerModule, PlateInputComponent, PlateInputModule, ProTableComponent, ProTableModule, TableSearchBarComponent, TableSearchBarModule, TrimInputDirective, TrimInputModule, initModalWidthDetector, initSelectWidthDetector };
//# sourceMappingURL=yibozhang-pro-table.mjs.map
