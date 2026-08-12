const SYNTHETIC_ALIAS = /^SYNTHETIC_[A-Z0-9_-]{1,24}$/
const WEIGHT_VALUE = /^(?:0*(?:[1-9][0-9]{0,2})(?:\.[0-9]{1,2})?|0+\.(?:0[1-9]|[1-9][0-9]?))$/

export function validateSyntheticAlias(value: string): string | null {
  return SYNTHETIC_ALIAS.test(value)
    ? null
    : '档案标识格式无效。'
}

export function validateWeightValue(value: string): string | null {
  return WEIGHT_VALUE.test(value)
    ? null
    : '体重需大于 0，最多输入 3 位整数和 2 位小数。'
}
