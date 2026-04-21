import {
  AfterViewInit,
  Component,
  ContentChild,
  Input,
  OnInit,
  TemplateRef,
} from "@angular/core";

@Component({
  selector: "app-table-search-bar",
  templateUrl: "./table-search-bar.component.html",
  styleUrls: ["./table-search-bar.component.less"],
})
export class TableSearchBarComponent implements OnInit, AfterViewInit {
  @Input() leftColSpan: number = 21;
  @Input() rightColSpan: number = 3;
  @Input() labelWidth: string = "90px";
  @Input() labelAlign: string = "right";
  @Input() formItemWidth: string = "270px";
  @ContentChild("leftContent") leftContentTpl!: TemplateRef<any>;
  @ContentChild("actionTextBtn") actionTextBtnTpl!: TemplateRef<any>;
  @ContentChild("actionImgBtn") actionImgBtnTpl!: TemplateRef<any>;

  constructor() {}

  ngOnInit(): void {}

  ngAfterViewInit(): void {}
}
