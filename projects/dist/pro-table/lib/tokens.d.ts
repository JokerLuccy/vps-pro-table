import { InjectionToken } from "@angular/core";
import { Observable } from "rxjs";
export interface ProTableRemoteColumnService {
    /**
     * 查询当前表的列配置
     */
    getCol: (tableName: string, multiRow?: boolean) => Promise<any>;
    /**
     * 写入列配置
     */
    setCol?: (tableName: string, columns: Array<{
        field: string;
        isShow: boolean;
        header: string;
        sortName?: string | null;
    }>, multiRow?: boolean) => Promise<any> | Observable<any>;
}
export declare const PRO_TABLE_COLUMN_REMOTE: InjectionToken<ProTableRemoteColumnService>;
/**
 * 车牌前缀选项接口
 */
export interface PlatePrefixOption {
    label: string;
    value: string;
}
/**
 * 车牌前缀加载服务接口
 */
export interface PlatePrefixLoadService {
    /**
     * 加载车牌前缀选项列表
     */
    loadPrefixOptions(): Promise<PlatePrefixOption[]>;
}
export declare const PLATE_PREFIX_LOAD_SERVICE: InjectionToken<PlatePrefixLoadService>;
