import { Component, ComponentFactoryResolver, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges, Type, ViewChild, ViewContainerRef } from '@angular/core';

@Component({
  selector: 'app-dynamic-search-field',
  template: `<ng-template #vc></ng-template>`
})
export class DynamicSearchFieldComponent implements OnInit, OnChanges, OnDestroy {
  @Input() component: Type<any> | null = null;
  @Input() value: any;
  @Input() props: { [key: string]: any } | null = null;
  @Output() valueChange = new EventEmitter<any>();

  @ViewChild('vc', { read: ViewContainerRef, static: true }) vc!: ViewContainerRef;

  private cmpRef: any = null;
  private isCva = false;
  private cvaOnChange: ((val: any) => void) | null = null;

  constructor(private cfr: ComponentFactoryResolver) {}

  ngOnInit(): void {
    this.render();
  }

  ngOnChanges(changes: SimpleChanges): void {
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
        } else if ('value' in this.cmpRef.instance) {
          this.cmpRef.instance.value = this.value;
        }
      }
      if (changes.props && !changes.props.firstChange) {
        this.applyProps();
      }
    }
  }

  private render() {
    if (!this.component) return;
    const factory = this.cfr.resolveComponentFactory(this.component);
    this.vc.clear();
    this.cmpRef = this.vc.createComponent(factory);

    this.isCva = typeof this.cmpRef.instance.registerOnChange === 'function' && typeof this.cmpRef.instance.writeValue === 'function';

    if (this.isCva) {
      this.cmpRef.instance.writeValue(this.value);
      this.cmpRef.instance.registerOnChange((v: any) => {
        this.valueChange.emit(v);
      });
    } else {
      if ('value' in this.cmpRef.instance) {
        this.cmpRef.instance.value = this.value;
      }
      if ('valueChange' in this.cmpRef.instance && this.cmpRef.instance.valueChange && typeof this.cmpRef.instance.valueChange.subscribe === 'function') {
        this.cmpRef.instance.valueChange.subscribe((v: any) => {
          this.valueChange.emit(v);
        });
      }
    }

    this.applyProps();
  }

  private applyProps() {
    const p = this.props || {};
    const extra = p.componentProps || {};
    Object.keys(extra).forEach((k) => {
      try {
        this.cmpRef.instance[k] = extra[k];
      } catch {}
    });
  }

  private destroy() {
    if (this.cmpRef) {
      try { this.cmpRef.destroy(); } catch {}
      this.cmpRef = null;
    }
  }

  ngOnDestroy(): void {
    this.destroy();
  }
}
