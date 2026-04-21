import { lastValueFrom } from 'rxjs';
import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { PlatePrefixLoadService, PlatePrefixOption } from "../tokens";

/**
 * 默认的车牌前缀加载服务实现
 * 使用 HttpClient 调用 API 获取车牌前缀选项
 */
@Injectable()
export class DefaultPlatePrefixLoadService implements PlatePrefixLoadService {
  private readonly defaultApiUrl = "/PlateFirstWord/GetPlateFirstWord";

  constructor(private http: HttpClient) {}

  loadPrefixOptions(): Promise<PlatePrefixOption[]> {
    return lastValueFrom(this.http
      .post<string[]>(this.defaultApiUrl, { dictCode: "PlateFirstWord" }))
      .then((list: string[]) => {
        const options: PlatePrefixOption[] = [];
        // 添加空选项（与旧版保持一致）
        options.push({ label: "", value: "" });
        // 转换数据格式
        for (let i = 0; i < list.length; i++) {
          options.push({
            label: list[i],
            value: list[i],
          });
        }
        return options;
      })
      .catch(() => {
        // 发生错误时返回空数组
        return [];
      });
  }
}

