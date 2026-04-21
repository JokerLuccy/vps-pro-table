import { OnInit, TemplateRef } from "@angular/core";
import * as i0 from "@angular/core";
export declare class PageContainerComponent implements OnInit {
    title: string;
    showHeader: boolean;
    headerTpl: TemplateRef<any>;
    bodyTpl: TemplateRef<any>;
    constructor();
    ngOnInit(): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<PageContainerComponent, never>;
    static ɵcmp: i0.ɵɵComponentDeclaration<PageContainerComponent, "app-page-container", never, { "title": { "alias": "title"; "required": false; }; "showHeader": { "alias": "showHeader"; "required": false; }; }, {}, ["headerTpl", "bodyTpl"], never, false, never>;
}
