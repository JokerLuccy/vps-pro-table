/**
 * 检测并分割车牌号
 * @param plateNumber 车牌号字符串
 * @returns 返回数组，第一个元素是中文字符（如果存在），第二个元素是剩余部分
 * @example
 * splitPlateNumber('京12345') // ['京', '12345']
 * splitPlateNumber('12345') // ['', '12345']
 */
export function splitPlateNumber(plateNumber: string): [string, string] {
  if (!plateNumber || typeof plateNumber !== 'string') {
    return ['', ''];
  }

  // 检测首个字符是否为中文（Unicode范围：\u4e00-\u9fa5）
  const firstChar = plateNumber.charAt(0);
  const isChinese = /^[\u4e00-\u9fa5]$/.test(firstChar);

  if (isChinese) {
    return [firstChar, plateNumber.slice(1)];
  }

  return ['', plateNumber];
}

