import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { isPlaceholderName, REAL_NAME_MESSAGE } from '../name.rule';

@ValidatorConstraint({ name: 'isRealName', async: false })
export class IsRealNameConstraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    return typeof value !== 'string' || !isPlaceholderName(value);
  }

  defaultMessage(): string {
    return REAL_NAME_MESSAGE;
  }
}

/**
 * Rejects placeholder-only names such as "Anonymous", "Test User" or "Guest".
 * Apply after the name pattern/length validators.
 */
export function IsRealName(options?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options,
      constraints: [],
      validator: IsRealNameConstraint,
    });
  };
}
