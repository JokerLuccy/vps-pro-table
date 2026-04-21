import { HttpClient } from "@angular/common/http";
import { PlatePrefixLoadService, PlatePrefixOption } from "../tokens";
import * as i0 from "@angular/core";
/**
 * 默认的车牌前缀加载服务实现
 * 使用 HttpClient 调用 API 获取车牌前缀选项
 */
export declare class DefaultPlatePrefixLoadService implements PlatePrefixLoadService {
    private http;
    private readonly defaultApiUrl;
    constructor(http: HttpClient);
    loadPrefixOptions(): Promise<PlatePrefixOption[]>;
    static ɵfac: i0.ɵɵFactoryDeclaration<DefaultPlatePrefixLoadService, never>;
    static ɵprov: i0.ɵɵInjectableDeclaration<DefaultPlatePrefixLoadService>;
}
