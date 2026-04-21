import {
  InputFieldProps,
  InputPlateFieldProps,
  SelectFieldProps,
  SelectMultipleFieldProps,
  DateFieldProps,
  CheckboxFieldProps,
  AutoCompleteFieldProps,
  CustomFieldProps,
  InputNumberFieldProps,
} from "./type";

export const PRO_TABLE_DEFAULT_PROPS: {
  input: InputFieldProps;
  inputPlate: InputPlateFieldProps;
  select: SelectFieldProps;
  selectMultiple: SelectMultipleFieldProps;
  date: DateFieldProps;
  checkbox: CheckboxFieldProps;
  autoComplete: AutoCompleteFieldProps;
  custom: CustomFieldProps;
  inputNumber: InputNumberFieldProps;
} = {
  input: {
    name: "",
    placeHolder: "请输入",
    disabled: false,
    label: "",
    value: "",
  },
  select: {
    name: "",
    options: [],
    disabled: false,
    label: "",
    value: "",
    allowClear: true,
    placeHolder: "请选择",
  },
  selectMultiple: {
    name: "",
    options: [],
    disabled: false,
    label: "",
    value: [],
    allowClear: true,
    placeHolder: "请选择",
  },
  inputPlate: {
    name: "",
    label: "",
    value: "",
  },
  checkbox: {
    name: "",
    options: [],
    disabled: false,
    label: "",
    value: [],
    noStyle: false,
  },
  date: {
    name: "",
    disabled: false,
    label: "",
    value: "",
    allowClear: true,
    placeHolder: "请选择",
    showTime: false,
    format: "yyyy-MM-dd",
    mode: "date",
  },
  autoComplete: {
    name: "",
    disabled: false,
    placeHolder: "请输入",
    label: "",
    value: "",
    dataSource: () => [],
    backFill: false,
    defaultActiveFirstOption: false,
    returnFullData: false,
  },
  inputNumber: {
    name: "",
    disabled: false,
    label: "",
    value: "",
    placeHolder: "请输入",
    min: 0,
    max: 100,
    precision: 0,
    formatterPercent: (value: number) => `${value}`,
    parserPercent: (value: string) => value,
  },
  custom: {
    name: "",
    value: null,
    label: "",
  },
};

export const PRO_TABLE_DEFAULT_COLUMN = {
  width: "",
  align: "left",
  fixedLeft: false,
  fixedRight: false,
  auxiliaryColumn: false,
  ellipsis:false
};
