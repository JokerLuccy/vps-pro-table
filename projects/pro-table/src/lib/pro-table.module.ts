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

@NgModule({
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
})
export class ProTableModule {}
