import { Directive, ElementRef, HostListener, Optional } from "@angular/core";
import { NgControl } from "@angular/forms";

@Directive({
  selector: "input[nz-input]",
})
export class TrimInputDirective {
  constructor(
    private el: ElementRef,
    @Optional() private ngControl: NgControl,
  ) {}

  private shouldProcess(): boolean {
    if (this.el.nativeElement.hasAttribute("allow-trim")) {
      return false;
    }
    if (this.el.nativeElement.hasAttribute("not-allow-trim")) {
      return true;
    }

    let element = this.el.nativeElement;
    while (element) {
      const className = element.className;
      if (
        typeof className === "string" &&
        className.includes("ant-form-custom")
      ) {
        return true;
      }
      element = element.parentElement;
    }
    return false;
  }

  @HostListener("blur")
  onBlur() {
    if (!this.shouldProcess()) {
      return;
    }

    const value = this.el.nativeElement.value;
    if (typeof value === "string") {
      const trimmedValue = value.trim();

      this.el.nativeElement.value = trimmedValue;

      if (this.ngControl && this.ngControl.control) {
        this.ngControl.control.setValue(trimmedValue, { emitEvent: false });
      }
    }
  }

  @HostListener("input")
  onInput() {
    if (!this.shouldProcess()) {
      return;
    }

    const value = this.el.nativeElement.value;

    if (typeof value === "string" && /\s/.test(value)) {
      const noSpaceValue = value.replace(/\s/g, "");
      this.el.nativeElement.value = noSpaceValue;

      if (this.ngControl && this.ngControl.control) {
        this.ngControl.control.setValue(noSpaceValue, { emitEvent: false });
      }
    }
  }
}
