import { get } from 'lodash';

export enum ComparisonOperatorEnum {
  GreaterThan = 'GreaterThan',
  LessThan = 'LessThan',
  Equal = 'Equal',
  NotEqual = 'NotEqual',
  GreaterThanOrEqual = 'GreaterThanOrEqual',
  LessThanOrEqual = 'LessThanOrEqual',
}

export const getComparisonOperatorValue = (
  operator: ComparisonOperatorEnum,
) => {
  const mapping: Record<ComparisonOperatorEnum, string> = {
    [ComparisonOperatorEnum.GreaterThan]: '>',
    [ComparisonOperatorEnum.LessThan]: '<',
    [ComparisonOperatorEnum.Equal]: '=',
    [ComparisonOperatorEnum.NotEqual]: '!=',
    [ComparisonOperatorEnum.GreaterThanOrEqual]: '>=',
    [ComparisonOperatorEnum.LessThanOrEqual]: '<=',
  };

  return get(mapping, operator);
};
