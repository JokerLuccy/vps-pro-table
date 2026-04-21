import { ComponentFactoryResolver, EventEmitter, OnChanges, OnDestroy, OnInit, SimpleChanges, Type, ViewContainerRef } from '@angular/core';
import * as i0 from "@angular/core";
export declare class DynamicSearchFieldComponent implements OnInit, OnChanges, OnDestroy {
    private cfr;
    component: Type<any> | null;
    value: any;
    props: {
        [key: string]: any;
    } | null;
    valueChange: EventEmitter<any>;
    vc: ViewContainerRef;
    private cmpRef;
    private isCva;
    private cvaOnChange;
    constructor(cfr: ComponentFactoryResolver);
    ngOnInit(): void;
    ngOnChanges(changes: SimpleChanges): void;
    private render;
    private applyProps;
    private destroy;
    ngOnDestroy(): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<DynamicSearchFieldComponent, never>;
    static ɵcmp: i0.ɵɵComponentDeclaration<DynamicSearchFieldComponent, "app-dynamic-search-field", never, { "component": { "alias": "component"; "required": false; }; "value": { "alias": "value"; "required": false; }; "props": { "alias": "props"; "required": false; }; }, { "valueChange": "valueChange"; }, never, never, false, never>;
}
