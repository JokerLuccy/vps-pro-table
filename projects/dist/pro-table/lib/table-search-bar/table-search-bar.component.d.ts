import { AfterViewInit, OnInit, TemplateRef } from "@angular/core";
import * as i0 from "@angular/core";
export declare class TableSearchBarComponent implements OnInit, AfterViewInit {
    leftColSpan: number;
    rightColSpan: number;
    labelWidth: string;
    labelAlign: string;
    formItemWidth: string;
    leftContentTpl: TemplateRef<any>;
    actionTextBtnTpl: TemplateRef<any>;
    actionImgBtnTpl: TemplateRef<any>;
    constructor();
    ngOnInit(): void;
    ngAfterViewInit(): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<TableSearchBarComponent, never>;
    static ɵcmp: i0.ɵɵComponentDeclaration<TableSearchBarComponent, "app-table-search-bar", never, { "leftColSpan": { "alias": "leftColSpan"; "required": false; }; "rightColSpan": { "alias": "rightColSpan"; "required": false; }; "labelWidth": { "alias": "labelWidth"; "required": false; }; "labelAlign": { "alias": "labelAlign"; "required": false; }; "formItemWidth": { "alias": "formItemWidth"; "required": false; }; }, {}, ["leftContentTpl", "actionTextBtnTpl", "actionImgBtnTpl"], never, false, never>;
}
