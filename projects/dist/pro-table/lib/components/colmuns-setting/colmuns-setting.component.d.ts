import { AfterViewInit, ElementRef, EventEmitter, OnDestroy, OnInit } from "@angular/core";
import { ProTableColumn } from "../../type";
import { ProTableRemoteColumnService } from "../../tokens";
import * as i0 from "@angular/core";
export declare class ColmunsSettingComponent implements OnInit, AfterViewInit, OnDestroy {
    private columnRemote;
    columns: ProTableColumn[];
    selectedColumns: ProTableColumn[];
    tableName: string;
    afterConfirm: EventEmitter<ProTableColumn[]>;
    sortableContainer: ElementRef;
    modalVisible: boolean;
    options: Array<{
        label: string;
        value: string;
        checked: boolean;
    }>;
    private sortableInstance;
    constructor(columnRemote: ProTableRemoteColumnService | null);
    ngOnInit(): void;
    ngAfterViewInit(): void;
    ngOnDestroy(): void;
    initSortable(): void;
    onSortEnd(evt: any): void;
    trackByColumn(index: number, item: ProTableColumn): string;
    /**
     * 同步 options 数组的 checked 状态与 selectedColumns
     */
    private syncOptionsWithSelectedColumns;
    handleModalVisible(): void;
    handleModalClose(): void;
    handleSelectRemove(key: string): void;
    handleCheckBoxChange(value: any, record: any): void;
    handleConfirm(): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<ColmunsSettingComponent, [{ optional: true; }]>;
    static ɵcmp: i0.ɵɵComponentDeclaration<ColmunsSettingComponent, "app-colmuns-setting", never, { "columns": { "alias": "columns"; "required": false; }; "selectedColumns": { "alias": "selectedColumns"; "required": false; }; "tableName": { "alias": "tableName"; "required": false; }; }, { "afterConfirm": "afterConfirm"; }, never, never, false, never>;
}
