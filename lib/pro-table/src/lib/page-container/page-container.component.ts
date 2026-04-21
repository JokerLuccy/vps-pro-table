import { Component, ContentChild, Input, OnInit, TemplateRef } from "@angular/core";

@Component({
  selector: "app-page-container",
  templateUrl: "./page-container.component.html",
  styleUrls: ["./page-container.component.less"],
})
export class PageContainerComponent implements OnInit {
  @Input() title: string = "";
  @Input() showHeader: boolean = true;
  @ContentChild("header") headerTpl!: TemplateRef<any>;
  @ContentChild("body") bodyTpl!: TemplateRef<any>;

  constructor() {}

  ngOnInit(): void {}
}
