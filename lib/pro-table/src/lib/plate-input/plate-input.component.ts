import { Component, OnInit, OnDestroy, forwardRef, ChangeDetectorRef, ElementRef, Inject, Optional } from "@angular/core";
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from "@angular/forms";
import { PLATE_PREFIX_LOAD_SERVICE, PlatePrefixLoadService, PlatePrefixOption } from "../tokens";

@Component({
  selector: "app-plate-input",
  templateUrl: "./plate-input.component.html",
  styleUrls: ["./plate-input.component.less"],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => PlateInputComponent),
      multi: true,
    },
  ],
})
export class PlateInputComponent implements OnInit, OnDestroy, ControlValueAccessor {
  nzPopoverVisible: boolean = false;
  platePrefix: string = "";
  plateSuffix: string = "";
  platePrefixOptions: Array<PlatePrefixOption> = [];
  disabled: boolean = false;
  private onChange = (value: string) => {};
  private onTouched = () => {};

  private clickOutsideHandler?: (event: MouseEvent) => void;

  constructor(
    private cdr: ChangeDetectorRef,
    private elementRef: ElementRef,
    @Optional() @Inject(PLATE_PREFIX_LOAD_SERVICE) private platePrefixLoadService?: PlatePrefixLoadService
  ) {}

  ngOnInit(): void {
    if (this.platePrefixLoadService) {
      // 使用注入的全局服务加载车牌前缀选项
      this.platePrefixLoadService
        .loadPrefixOptions()
        .then((data: Array<PlatePrefixOption>) => {
          this.platePrefixOptions = data;
        })
        .catch(() => {
          this.platePrefixOptions = [];
        });
    } else {
      // 如果没有注入服务，则保持空数组
      this.platePrefixOptions = [];
    }
  }

  handlePlatePrefix(value: string): void {
    this.platePrefix = value;
    this.emitValue();
    this.nzPopoverVisible = false;
    this.removeClickOutsideListener();
  }

  writeValue(value: string): void {
    if (value) {
      this.platePrefix = value.split("")[0];
      this.plateSuffix = value
        .split("")
        .filter((item, index) => index > 0)
        .join("");
    } else {
      this.platePrefix = "";
      this.plateSuffix = "";
    }
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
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

  handlePrefixClick(event: Event): void {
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
    } else {
      this.removeClickOutsideListener();
    }
    
    event.stopPropagation(); // 阻止事件冒泡
  }

  private attachClickOutsideListener(): void {
    if (this.clickOutsideHandler) {
      return;
    }
    
    this.clickOutsideHandler = (event: MouseEvent) => {
      const nativeElement = this.elementRef.nativeElement;
      const target = event.target as HTMLElement;
      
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

  private removeClickOutsideListener(): void {
    if (this.clickOutsideHandler) {
      document.removeEventListener('click', this.clickOutsideHandler, true);
      this.clickOutsideHandler = undefined;
    }
  }

  ngOnDestroy(): void {
    this.removeClickOutsideListener();
  }

  private emitValue(): void {
    const fullPlate = this.platePrefix + this.plateSuffix;
    this.onChange(fullPlate);
  }

  onBlur(): void {
    this.onTouched();
  }

  handleAntdPlateSuffixBlur(event: any): void {
    if (this.disabled) return;
    const value = event.target.value.toUpperCase();
    this.plateSuffix = value;
    this.emitValue();
  }
}
