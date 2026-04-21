import { DragDropModule } from "@angular/cdk/drag-drop";
import { CommonModule } from "@angular/common";
import { HttpClientModule } from "@angular/common/http";
import { NgModule } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { RouterModule } from "@angular/router";
import { NzButtonModule } from "ng-zorro-antd/button";
import { NzCheckboxModule } from "ng-zorro-antd/checkbox";
import { NzDatePickerModule } from "ng-zorro-antd/date-picker";
import { NzFormModule } from "ng-zorro-antd/form";
import { NzGridModule } from "ng-zorro-antd/grid";
import { NzIconModule } from "ng-zorro-antd/icon";
import { NzInputModule } from "ng-zorro-antd/input";
import { NzModalModule } from "ng-zorro-antd/modal";
import { NzPopoverModule } from "ng-zorro-antd/popover";
import { NzSelectModule } from "ng-zorro-antd/select";
import { NzSpaceModule } from "ng-zorro-antd/space";
import { NzTableModule } from "ng-zorro-antd/table";
import { NzTypographyModule } from "ng-zorro-antd/typography";
import { PageContainerModule } from "./page-container/page-container.module";
import { PlateInputModule } from "./plate-input/plate-input.module";
import { TableSearchBarModule } from "./table-search-bar/table-search-bar-module";
import { ColmunsSettingComponent } from "./components/colmuns-setting/colmuns-setting.component";
import { ProTableComponent } from "./pro-table.component";
import { DynamicSearchFieldComponent } from "./components/dynamic-search-field/dynamic-search-field.component";
import { NzAutocompleteModule } from 'ng-zorro-antd/auto-complete';
import { NzInputNumberModule } from 'ng-zorro-antd/input-number';
import { NzToolTipModule } from "ng-zorro-antd/tooltip";
import { PRO_TABLE_COLUMN_REMOTE } from "./tokens";
import * as i0 from "@angular/core";
export class ProTableModule {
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicHJvLXRhYmxlLm1vZHVsZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3Byby10YWJsZS9zcmMvbGliL3Byby10YWJsZS5tb2R1bGUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IkFBQUEsT0FBTyxFQUFFLGNBQWMsRUFBRSxNQUFNLHdCQUF3QixDQUFDO0FBQ3hELE9BQU8sRUFBRSxZQUFZLEVBQUUsTUFBTSxpQkFBaUIsQ0FBQztBQUMvQyxPQUFPLEVBQUUsZ0JBQWdCLEVBQUUsTUFBTSxzQkFBc0IsQ0FBQztBQUN4RCxPQUFPLEVBQUUsUUFBUSxFQUFFLE1BQU0sZUFBZSxDQUFDO0FBQ3pDLE9BQU8sRUFBRSxXQUFXLEVBQUUsbUJBQW1CLEVBQUUsTUFBTSxnQkFBZ0IsQ0FBQztBQUNsRSxPQUFPLEVBQUUsWUFBWSxFQUFFLE1BQU0saUJBQWlCLENBQUM7QUFDL0MsT0FBTyxFQUFFLGNBQWMsRUFBRSxNQUFNLHNCQUFzQixDQUFDO0FBQ3RELE9BQU8sRUFBRSxnQkFBZ0IsRUFBRSxNQUFNLHdCQUF3QixDQUFDO0FBQzFELE9BQU8sRUFBRSxrQkFBa0IsRUFBRSxNQUFNLDJCQUEyQixDQUFDO0FBQy9ELE9BQU8sRUFBRSxZQUFZLEVBQUUsTUFBTSxvQkFBb0IsQ0FBQztBQUNsRCxPQUFPLEVBQUUsWUFBWSxFQUFFLE1BQU0sb0JBQW9CLENBQUM7QUFDbEQsT0FBTyxFQUFFLFlBQVksRUFBRSxNQUFNLG9CQUFvQixDQUFDO0FBQ2xELE9BQU8sRUFBRSxhQUFhLEVBQUUsTUFBTSxxQkFBcUIsQ0FBQztBQUNwRCxPQUFPLEVBQUUsYUFBYSxFQUFFLE1BQU0scUJBQXFCLENBQUM7QUFDcEQsT0FBTyxFQUFFLGVBQWUsRUFBRSxNQUFNLHVCQUF1QixDQUFDO0FBQ3hELE9BQU8sRUFBRSxjQUFjLEVBQUUsTUFBTSxzQkFBc0IsQ0FBQztBQUN0RCxPQUFPLEVBQUUsYUFBYSxFQUFFLE1BQU0scUJBQXFCLENBQUM7QUFDcEQsT0FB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LEVBQUUsSUFBSTt5QkFDZjtxQkFDRjtvQkFDRCxPQUFPLEVBQUUsQ0FBQyxpQkFBaUIsQ0FBQztpQkFDN0IiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgeyBEcmFnRHJvcE1vZHVsZSB9IGZyb20gXCJAYW5ndWxhci9jZGsvZHJhZy1kcm9wXCI7XHJcbmltcG9ydCB7IENvbW1vbk1vZHVsZSB9IGZyb20gXCJAYW5ndWxhci9jb21tb25cIjtcclxuaW1wb3J0IHsgSHR0cENsaWVudE1vZHVsZSB9IGZyb20gXCJAYW5ndWxhci9jb21tb24vaHR0cFwiO1xyXG5pbXBvcnQgeyBOZ01vZHVsZSB9IGZyb20gXCJAYW5ndWxhci9jb3JlXCI7XHJcbmltcG9ydCB7IEZvcm1zTW9kdWxlLCBSZWFjdGl2ZUZvcm1zTW9kdWxlIH0gZnJvbSBcIkBhbmd1bGFyL2Zvcm1zXCI7XHJcbmltcG9ydCB7IFJvdXRlck1vZHVsZSB9IGZyb20gXCJAYW5ndWxhci9yb3V0ZXJcIjtcclxuaW1wb3J0IHsgTnpCdXR0b25Nb2R1bGUgfSBmcm9tIFwibmctem9ycm8tYW50ZC9idXR0b25cIjtcclxuaW1wb3J0IHsgTnpDaGVja2JveE1vZHVsZSB9IGZyb20gXCJuZy16b3Jyby1hbnRkL2NoZWNrYm94XCI7XHJcbmltcG9ydCB7IE56RGF0ZVBpY2tlck1vZHVsZSB9IGZyb20gXCJuZy16b3Jyby1hbnRkL2RhdGUtcGlja2VyXCI7XHJcbmltcG9ydCB7IE56Rm9ybU1vZHVsZSB9IGZyb20gXCJuZy16b3Jyby1hbnRkL2Zvcm1cIjtcclxuaW1wb3J0IHsgTnpHcmlkTW9kdWxlIH0gZnJvbSBcIm5nLXpvcnJvLWFudGQvZ3JpZFwiO1xyXG5pbXBvcnQgeyBOekljb25Nb2R1bGUgfSBmcm9tIFwibmctem9ycm8tYW50ZC9pY29uXCI7XHJcbmltcG9ydCB7IE56SW5wdXRNb2R1bGUgfSBmcm9tIFwibmctem9ycm8tYW50ZC9pbnB1dFwiO1xyXG5pbXBvcnQgeyBOek1vZGFsTW9kdWxlIH0gZnJvbSBcIm5nLXpvcnJvLWFudGQvbW9kYWxcIjtcclxuaW1wb3J0IHsgTnpQb3BvdmVyTW9kdWxlIH0gZnJvbSBcIm5nLXpvcnJvLWFudGQvcG9wb3ZlclwiO1xyXG5pbXBvcnQgeyBOelNlbGVjdE1vZHVsZSB9IGZyb20gXCJuZy16b3Jyby1hbnRkL3NlbGVjdFwiO1xyXG5pbXBvcnQgeyBOelNwYWNlTW9kdWxlIH0gZnJvbSBcIm5nLXpvcnJvLWFudGQvc3BhY2VcIjtcclxuaW1wb3J0IHsgTnpUYWJsZU1vZHVsZSB9IGZyb20gXCJuZy16b3Jyby1hbnRkL3RhYmxlXCI7XHJcbmltcG9ydCB7IE56VHlwb2dyYXBoeU1vZHVsZSB9IGZyb20gXCJuZy16b3Jyby1hbnRkL3R5cG9ncmFwaHlcIjtcclxuaW1wb3J0IHsgUGFnZUNvbnRhaW5lck1vZHVsZSB9IGZyb20gXCIuL3BhZ2UtY29udGFpbmVyL3BhZ2UtY29udGFpbmVyLm1vZHVsZVwiO1xyXG5pbXBvcnQgeyBQbGF0ZUlucHV0TW9kdWxlIH0gZnJvbSBcIi4vcGxhdGUtaW5wdXQvcGxhdGUtaW5wdXQubW9kdWxlXCI7XHJcbmltcG9ydCB7IFRhYmxlU2VhcmNoQmFyTW9kdWxlIH0gZnJvbSBcIi4vdGFibGUtc2VhcmNoLWJhci90YWJsZS1zZWFyY2gtYmFyLW1vZHVsZVwiO1xyXG5pbXBvcnQgeyBDb2xtdW5zU2V0dGluZ0NvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudHMvY29sbXVucy1zZXR0aW5nL2NvbG11bnMtc2V0dGluZy5jb21wb25lbnRcIjtcclxuaW1wb3J0IHsgUHJvVGFibGVDb21wb25lbnQgfSBmcm9tIFwiLi9wcm8tdGFibGUuY29tcG9uZW50XCI7XHJcbmltcG9ydCB7IER5bmFtaWNTZWFyY2hGaWVsZENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudHMvZHluYW1pYy1zZWFyY2gtZmllbGQvZHluYW1pYy1zZWFyY2gtZmllbGQuY29tcG9uZW50XCI7XHJcbmltcG9ydCB7IE56QXV0b2NvbXBsZXRlTW9kdWxlIH0gZnJvbSAnbmctem9ycm8tYW50ZC9hdXRvLWNvbXBsZXRlJztcclxuaW1wb3J0IHsgTnpJbnB1dE51bWJlck1vZHVsZSB9IGZyb20gJ25nLXpvcnJvLWFudGQvaW5wdXQtbnVtYmVyJztcclxuaW1wb3J0IHsgTnpUb29sVGlwTW9kdWxlIH0gZnJvbSBcIm5nLXpvcnJvLWFudGQvdG9vbHRpcFwiO1xyXG5pbXBvcnQgeyBQUk9fVEFCTEVfQ09MVU1OX1JFTU9URSB9IGZyb20gXCIuL3Rva2Vuc1wiO1xyXG5cclxuQE5nTW9kdWxlKHtcclxuICBpbXBvcnRzOiBbXHJcbiAgICBDb21tb25Nb2R1bGUsXHJcbiAgICBGb3Jtc01vZHVsZSxcclxuICAgIEh0dHBDbGllbnRNb2R1bGUsXHJcbiAgICBSb3V0ZXJNb2R1bGUsXHJcbiAgICBOekZvcm1Nb2R1bGUsXHJcbiAgICBOelNlbGVjdE1vZHVsZSxcclxuICAgIE56U3BhY2VNb2R1bGUsXHJcbiAgICBOekdyaWRNb2R1bGUsXHJcbiAgICBOeklucHV0TW9kdWxlLFxyXG4gICAgUmVhY3RpdmVGb3Jtc01vZHVsZSxcclxuICAgIE56UG9wb3Zlck1vZHVsZSxcclxuICAgIE56SWNvbk1vZHVsZSxcclxuICAgIE56QnV0dG9uTW9kdWxlLFxyXG4gICAgUGFnZUNvbnRhaW5lck1vZHVsZSxcclxuICAgIFRhYmxlU2VhcmNoQmFyTW9kdWxlLFxyXG4gICAgTnpUYWJsZU1vZHVsZSxcclxuICAgIFBsYXRlSW5wdXRNb2R1bGUsXHJcbiAgICBOekRhdGVQaWNrZXJNb2R1bGUsXHJcbiAgICBOek1vZGFsTW9kdWxlLFxyXG4gICAgTnpDaGVja2JveE1vZHVsZSxcclxuICAgIE56VHlwb2dyYXBoeU1vZHVsZSxcclxuICAgIERyYWdEcm9wTW9kdWxlLFxyXG4gICAgTnpDaGVja2JveE1vZHVsZSxcclxuICAgIE56QXV0b2NvbXBsZXRlTW9kdWxlLFxyXG4gICAgTnpJbnB1dE51bWJlck1vZHVsZSxcclxuICAgIE56VG9vbFRpcE1vZHVsZSxcclxuICBdLFxyXG4gIGRlY2xhcmF0aW9uczogW1Byb1RhYmxlQ29tcG9uZW50LCBDb2xtdW5zU2V0dGluZ0NvbXBvbmVudCwgRHluYW1pY1NlYXJjaEZpZWxkQ29tcG9uZW50XSxcclxuICBwcm92aWRlcnM6IFtcclxuICAgIHtcclxuICAgICAgLy8g6buY6K6k5LiN5o+Q5L6b6L+c56iL5YiX5pyN5Yqh77yM5a6/5Li75Y+v6KaG55uW5rOo5YWlXHJcbiAgICAgIHByb3ZpZGU6IFBST19UQUJMRV9DT0xVTU5fUkVNT1RFLFxyXG4gICAgICB1c2VWYWx1ZTogbnVsbCxcclxuICAgIH0sXHJcbiAgXSxcclxuICBleHBvcnRzOiBbUHJvVGFibGVDb21wb25lbnRdLFxyXG59KVxyXG5leHBvcnQgY2xhc3MgUHJvVGFibGVNb2R1bGUge31cclxuIl19