import { ElementRef } from "@angular/core";
import { NgControl } from "@angular/forms";
import * as i0 from "@angular/core";
export declare class TrimInputDirective {
    private el;
    private ngControl;
    constructor(el: ElementRef, ngControl: NgControl);
    private shouldProcess;
    onBlur(): void;
    onInput(): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<TrimInputDirective, [null, { optional: true; }]>;
    static ɵdir: i0.ɵɵDirectiveDeclaration<TrimInputDirective, "input[nz-input]", never, {}, {}, never, never, false, never>;
}
