/*
 * Public API Surface of pro-table
 */

export * from "./lib/pro-table.component";
export * from "./lib/pro-table.module";
export * from "./lib/constants";
export * from "./lib/type";
export * from "./lib/tokens";
export * from "./lib/plate-input/plate-prefix-load.service";
export * from "./lib/plate-input/plate-input.component";
export * from "./lib/plate-input/plate-input.module";
export * from "./lib/page-container/page-container.component";
export * from "./lib/page-container/page-container.module";
export * from "./lib/table-search-bar/table-search-bar.component";
export * from "./lib/table-search-bar/table-search-bar-module";
export * from "./lib/directives/trim-input.directive";
export * from "./lib/directives/trim-input.module";

// Export antd-form service and types
export { AntdFormService } from "./lib/page-public/antd-form";
export type {
  FieldErrorMessage,
  FieldErrorMessages,
  FieldConfig,
  FormGroupConfig,
  FormArrayConfig,
  FormModifyType,
  FormConfig,
  WatchOptions,
  AddFieldsConfigOptions,
  AddFieldsConfigResult,
  RemoveFieldsConfigOptions,
  RemoveFieldsConfigResult,
} from "./lib/page-public/antd-form";

// Export array-form service and types
export { ArrayFormService } from "./lib/page-public/array-form";
export type {
  ValidationResult,
  FieldValidator,
  FieldConfig as ArrayFieldConfig,
  ArrayFormRow,
  ArrayFormConfig,
  ArrayFormStoreItem,
  ArrayFormStore,
} from "./lib/page-public/array-form";

// Export modal width detector
export { initModalWidthDetector } from "./lib/utils/modal-width-detector";
export { initSelectWidthDetector } from "./lib/utils/select-width-detector";
