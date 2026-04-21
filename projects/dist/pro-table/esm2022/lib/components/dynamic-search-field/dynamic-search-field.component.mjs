import { Component, EventEmitter, Input, Output, ViewChild, ViewContainerRef } from '@angular/core';
import * as i0 from "@angular/core";
export class DynamicSearchFieldComponent {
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZHluYW1pYy1zZWFyY2gtZmllbGQuY29tcG9uZW50LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vLi4vLi4vcHJvLXRhYmxlL3NyYy9saWIvY29tcG9uZW50cy9keW5hbWljLXNlYXJjaC1maWVsZC9keW5hbWljLXNlYXJjaC1maWVsZC5jb21wb25lbnQudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IkFBQUEsT0FBTyxFQUFFLFNBQVMsRUFBNEIsWUFBWSxFQUFFLEtBQUssRUFBZ0MsTUFBTSxFQUF1QixTQUFTLEVBQUUsZ0JBQWdCLEVBQUUsTUFBTSxlQUFlLENBQUM7O0FBTWpMLE1BQU0sT0FBTywyQkFBMkI7SUFZdEMsWUFBb0IsR0FBNkI7UUFBN0IsUUFBRyxHQUFILEdBQUcsQ0FBMEI7UUFYeEMsY0FBUyxHQUFxQixJQUFJLENBQUM7UUFFbkMsVUFBSyxHQUFrQyxJQUFJLENBQUM7UUFDM0MsZ0JBQVcsR0FBRyxJQUFJLFlBQVksRUFBTyxDQUFDO1FBSXhDLFdBQU0sR0FBUSxJQUFJLENBQUM7UUFDbkIsVUFBSyxHQUFHLEtBQUssQ0FBQztRQUNkLGdCQUFXLEdBQWdDLElBQUksQ0FBQztJQUVKLENBQUM7SUFFckQsUUFBUTtRQUNOLElBQUksQ0FBQyxNQUFNLEVBQUUsQ0FBQztJQUNoQixDQUFDO0lBRUQsV0FBVyxDQUFDLE9BQXNCO1FBQ2hDLElBQUksT0FBTyxDQUFDLFNBQVMsSUFBSSxDQUFDLE9BQU8sQ0FBQyxTQUFTLENBQUMsV0FBVyxFQUFFO1lBQ3ZELElBQUksQ0FBQyxPQUFPLEVBQUUsQ0FBQztZQUNmLElBQUksQ0FBQyxNQUFNLEVBQUUsQ0FBQztZQUNkLE9BQU87U0FDUjtRQUNELElBQUksSUFBSSxDQUFDLE1BQU0sRUFBRTtZQUNmLElBQUksT0FBTyxDQUFDLEtBQUssSUFBSSxDQUFDLE9BQU8sQ0FBQyxLQUFLLENBQUMsV0FBVyxFQUFFO2dCQUMvQyxJQUFJLElBQUksQ0FBQyxLQUFLLEVBQUU7b0JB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WixDQUFDLENBQUMsQ0FBQztJQUNMLENBQUM7SUFFTyxPQUFPO1FBQ2IsSUFBSSxJQUFJLENBQUMsTUFBTSxFQUFFO1lBQ2YsSUFBSTtnQkFBRSxJQUFJLENBQUMsTUFBTSxDQUFDLE9BQU8sRUFBRSxDQUFDO2FBQUU7WUFBQyxNQUFNLEdBQUU7WUFDdkMsSUFBSSxDQUFDLE1BQU0sR0FBRyxJQUFJLENBQUM7U0FDcEI7SUFDSCxDQUFDO0lBRUQsV0FBVztRQUNULElBQUksQ0FBQyxPQUFPLEVBQUUsQ0FBQztJQUNqQixDQUFDOytHQXRGVSwyQkFBMkI7bUdBQTNCLDJCQUEyQixrUEFNYixnQkFBZ0IsZ0VBUi9CLGlDQUFpQzs7NEZBRWhDLDJCQUEyQjtrQkFKdkMsU0FBUzttQkFBQztvQkFDVCxRQUFRLEVBQUUsMEJBQTBCO29CQUNwQyxRQUFRLEVBQUUsaUNBQWlDO2lCQUM1QzsrR0FFVSxTQUFTO3NCQUFqQixLQUFLO2dCQUNHLEtBQUs7c0JBQWIsS0FBSztnQkFDRyxLQUFLO3NCQUFiLEtBQUs7Z0JBQ0ksV0FBVztzQkFBcEIsTUFBTTtnQkFFb0QsRUFBRTtzQkFBNUQsU0FBUzt1QkFBQyxJQUFJLEVBQUUsRUFBRSxJQUFJLEVBQUUsZ0JBQWdCLEVBQUUsTUFBTSxFQUFFLElBQUksRUFBRSIsInNvdXJjZXNDb250ZW50IjpbImltcG9ydCB7IENvbXBvbmVudCwgQ29tcG9uZW50RmFjdG9yeVJlc29sdmVyLCBFdmVudEVtaXR0ZXIsIElucHV0LCBPbkNoYW5nZXMsIE9uRGVzdHJveSwgT25Jbml0LCBPdXRwdXQsIFNpbXBsZUNoYW5nZXMsIFR5cGUsIFZpZXdDaGlsZCwgVmlld0NvbnRhaW5lclJlZiB9IGZyb20gJ0Bhbmd1bGFyL2NvcmUnO1xyXG5cclxuQENvbXBvbmVudCh7XHJcbiAgc2VsZWN0b3I6ICdhcHAtZHluYW1pYy1zZWFyY2gtZmllbGQnLFxyXG4gIHRlbXBsYXRlOiBgPG5nLXRlbXBsYXRlICN2Yz48L25nLXRlbXBsYXRlPmBcclxufSlcclxuZXhwb3J0IGNsYXNzIER5bmFtaWNTZWFyY2hGaWVsZENvbXBvbmVudCBpbXBsZW1lbnRzIE9uSW5pdCwgT25DaGFuZ2VzLCBPbkRlc3Ryb3kge1xyXG4gIEBJbnB1dCgpIGNvbXBvbmVudDogVHlwZTxhbnk+IHwgbnVsbCA9IG51bGw7XHJcbiAgQElucHV0KCkgdmFsdWU6IGFueTtcclxuICBASW5wdXQoKSBwcm9wczogeyBba2V5OiBzdHJpbmddOiBhbnkgfSB8IG51bGwgPSBudWxsO1xyXG4gIEBPdXRwdXQoKSB2YWx1ZUNoYW5nZSA9IG5ldyBFdmVudEVtaXR0ZXI8YW55PigpO1xyXG5cclxuICBAVmlld0NoaWxkKCd2YycsIHsgcmVhZDogVmlld0NvbnRhaW5lclJlZiwgc3RhdGljOiB0cnVlIH0pIHZjITogVmlld0NvbnRhaW5lclJlZjtcclxuXHJcbiAgcHJpdmF0ZSBjbXBSZWY6IGFueSA9IG51bGw7XHJcbiAgcHJpdmF0ZSBpc0N2YSA9IGZhbHNlO1xyXG4gIHByaXZhdGUgY3ZhT25DaGFuZ2U6ICgodmFsOiBhbnkpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XHJcblxyXG4gIGNvbnN0cnVjdG9yKHByaXZhdGUgY2ZyOiBDb21wb25lbnRGYWN0b3J5UmVzb2x2ZXIpIHt9XHJcblxyXG4gIG5nT25Jbml0KCk6IHZvaWQge1xyXG4gICAgdGhpcy5yZW5kZXIoKTtcclxuICB9XHJcblxyXG4gIG5nT25DaGFuZ2VzKGNoYW5nZXM6IFNpbXBsZUNoYW5nZXMpOiB2b2lkIHtcclxuICAgIGlmIChjaGFuZ2VzLmNvbXBvbmVudCAmJiAhY2hhbmdlcy5jb21wb25lbnQuZmlyc3RDaGFuZ2UpIHtcclxuICAgICAgdGhpcy5kZXN0cm95KCk7XHJcbiAgICAgIHRoaXMucmVuZGVyKCk7XHJcbiAgICAgIHJldHVybjtcclxuICAgIH1cclxuICAgIGlmICh0aGlzLmNtcFJlZikge1xyXG4gICAgICBpZiAoY2hhbmdlcy52YWx1ZSAmJiAhY2hhbmdlcy52YWx1ZS5maXJzdENoYW5nZSkge1xyXG4gICAgICAgIGlmICh0aGlzLmlzQ3ZhKSB7XHJcbiAgICAgICAgICBpZiAodHlwZW9mIHRoaXMuY21wUmVmLmluc3RhbmNlLndyaXRlVmFsdWUgPT09ICdmdW5jdGlvbicpIHtcclxuICAgICAgICAgICAgdGhpcy5jbXBSZWYuaW5zdGFuY2Uud3JpdGVWYWx1ZSh0aGlzLnZhbHVlKTtcclxuICAgICAgICAgIH1cclxuICAgICAgICB9IGVsc2UgaWYgKCd2YWx1ZScgaW4gdGhpcy5jbXBSZWYuaW5zdGFuY2UpIHtcclxuICAgICAgICAgIHRoaXMuY21wUmVmLmluc3RhbmNlLnZhbHVlID0gdGhpcy52YWx1ZTtcclxuICAgICAgICB9XHJcbiAgICAgIH1cclxuICAgICAgaWYgKGNoYW5nZXMucHJvcHMgJiYgIWNoYW5nZXMucHJvcHMuZmlyc3RDaGFuZ2UpIHtcclxuICAgICAgICB0aGlzLmFwcGx5UHJvcHMoKTtcclxuICAgICAgfVxyXG4gICAgfVxyXG4gIH1cclxuXHJcbiAgcHJpdmF0ZSByZW5kZXIoKSB7XHJcbiAgICBpZiAoIXRoaXMuY29tcG9uZW50KSByZXR1cm47XHJcbiAgICBjb25zdCBmYWN0b3J5ID0gdGhpcy5jZnIucmVzb2x2ZUNvbXBvbmVudEZhY3RvcnkodGhpcy5jb21wb25lbnQpO1xyXG4gICAgdGhpcy52Yy5jbGVhcigpO1xyXG4gICAgdGhpcy5jbXBSZWYgPSB0aGlzLnZjLmNyZWF0ZUNvbXBvbmVudChmYWN0b3J5KTtcclxuXHJcbiAgICB0aGlzLmlzQ3ZhID0gdHlwZW9mIHRoaXMuY21wUmVmLmluc3RhbmNlLnJlZ2lzdGVyT25DaGFuZ2UgPT09ICdmdW5jdGlvbicgJiYgdHlwZW9mIHRoaXMuY21wUmVmLmluc3RhbmNlLndyaXRlVmFsdWUgPT09ICdmdW5jdGlvbic7XHJcblxyXG4gICAgaWYgKHRoaXMuaXNDdmEpIHtcclxuICAgICAgdGhpcy5jbXBSZWYuaW5zdGFuY2Uud3JpdGVWYWx1ZSh0aGlzLnZhbHVlKTtcclxuICAgICAgdGhpcy5jbXBSZWYuaW5zdGFuY2UucmVnaXN0ZXJPbkNoYW5nZSgodjogYW55KSA9PiB7XHJcbiAgICAgICAgdGhpcy52YWx1ZUNoYW5nZS5lbWl0KHYpO1xyXG4gICAgICB9KTtcclxuICAgIH0gZWxzZSB7XHJcbiAgICAgIGlmICgndmFsdWUnIGluIHRoaXMuY21wUmVmLmluc3RhbmNlKSB7XHJcbiAgICAgICAgdGhpcy5jbXBSZWYuaW5zdGFuY2UudmFsdWUgPSB0aGlzLnZhbHVlO1xyXG4gICAgICB9XHJcbiAgICAgIGlmICgndmFsdWVDaGFuZ2UnIGluIHRoaXMuY21wUmVmLmluc3RhbmNlICYmIHRoaXMuY21wUmVmLmluc3RhbmNlLnZhbHVlQ2hhbmdlICYmIHR5cGVvZiB0aGlzLmNtcFJlZi5pbnN0YW5jZS52YWx1ZUNoYW5nZS5zdWJzY3JpYmUgPT09ICdmdW5jdGlvbicpIHtcclxuICAgICAgICB0aGlzLmNtcFJlZi5pbnN0YW5jZS52YWx1ZUNoYW5nZS5zdWJzY3JpYmUoKHY6IGFueSkgPT4ge1xyXG4gICAgICAgICAgdGhpcy52YWx1ZUNoYW5nZS5lbWl0KHYpO1xyXG4gICAgICAgIH0pO1xyXG4gICAgICB9XHJcbiAgICB9XHJcblxyXG4gICAgdGhpcy5hcHBseVByb3BzKCk7XHJcbiAgfVxyXG5cclxuICBwcml2YXRlIGFwcGx5UHJvcHMoKSB7XHJcbiAgICBjb25zdCBwID0gdGhpcy5wcm9wcyB8fCB7fTtcclxuICAgIGNvbnN0IGV4dHJhID0gcC5jb21wb25lbnRQcm9wcyB8fCB7fTtcclxuICAgIE9iamVjdC5rZXlzKGV4dHJhKS5mb3JFYWNoKChrKSA9PiB7XHJcbiAgICAgIHRyeSB7XHJcbiAgICAgICAgdGhpcy5jbXBSZWYuaW5zdGFuY2Vba10gPSBleHRyYVtrXTtcclxuICAgICAgfSBjYXRjaCB7fVxyXG4gICAgfSk7XHJcbiAgfVxyXG5cclxuICBwcml2YXRlIGRlc3Ryb3koKSB7XHJcbiAgICBpZiAodGhpcy5jbXBSZWYpIHtcclxuICAgICAgdHJ5IHsgdGhpcy5jbXBSZWYuZGVzdHJveSgpOyB9IGNhdGNoIHt9XHJcbiAgICAgIHRoaXMuY21wUmVmID0gbnVsbDtcclxuICAgIH1cclxuICB9XHJcblxyXG4gIG5nT25EZXN0cm95KCk6IHZvaWQge1xyXG4gICAgdGhpcy5kZXN0cm95KCk7XHJcbiAgfVxyXG59XHJcbiJdfQ==