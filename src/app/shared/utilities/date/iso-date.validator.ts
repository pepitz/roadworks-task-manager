import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export type IsoDateMin = string | (() => string | null | undefined) | null | undefined;

export interface IsoDateValidatorOptions {
  required?: boolean;
  min?: IsoDateMin;
  allowSameDay?: boolean;
}

export const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function isoDateValidator(options: IsoDateValidatorOptions = {}): ValidatorFn {
  const { required = false, min = null, allowSameDay = false } = options;
  return (control: AbstractControl): ValidationErrors | null => {
    const v = (control.value as string | null | undefined)?.trim() ?? '';
    if (required && v === '') return { required: true };
    if (v === '') return null;
    if (!ISO_DATE_REGEX.test(v)) return { format: true };
    const [y, m, d] = v.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d)
      return { format: true };
    if (min) {
      const minStr = typeof min === 'function' ? min() ?? '' : min ?? '';
      if (minStr) {
        const minDate = new Date(minStr + 'T00:00:00Z');
        const curDate = new Date(v + 'T00:00:00Z');
        if (curDate < minDate) return { minDate: true };
      }
    }
    return null;
  };
}
