import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  signal,
  computed,
  effect,
  input,
} from '@angular/core';
import {
  NG_VALUE_ACCESSOR,
  NG_VALIDATORS,
  ReactiveFormsModule,
  FormControl,
  Validator,
  ValidationErrors,
  AbstractControl,
  Validators,
  ControlValueAccessor,
} from '@angular/forms';
import {
  isoDateValidator,
  IsoDateMin,
  IsoDateValidatorOptions,
} from '../../utilities/date/iso-date.validator';

@Component({
  selector: 'app-date-input',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './date-input.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    { provide: NG_VALUE_ACCESSOR, multi: true, useExisting: DateInputComponent },
    { provide: NG_VALIDATORS, multi: true, useExisting: DateInputComponent },
  ],
})
export class DateInputComponent implements ControlValueAccessor, Validator {
  placeholder = input<string>('yyyy-mm-dd');
  required = input<boolean>(false);
  min = input<IsoDateMin>(null);
  allowSameDay = input<boolean>(false);
  isDisabled = signal(false);

  private vfn = computed(() => {
    const opts: IsoDateValidatorOptions = {
      required: this.required(),
      min: this.min(),
      allowSameDay: this.allowSameDay(),
    };
    return isoDateValidator(opts);
  });

  ctrl = new FormControl<string>('', { nonNullable: true, validators: [Validators.nullValidator] });

  private onChange: (v: string) => void = () => {};
  private onTouched: () => void = () => {};

  constructor() {
    effect(() => {
      const val = this.vfn();
      this.ctrl.setValidators([val]);
      this.ctrl.updateValueAndValidity({ emitEvent: false });
    });
    this.ctrl.valueChanges.subscribe((v) => this.onChange(v));
  }

  writeValue(value: string | null): void {
    this.ctrl.setValue(value ?? '', { emitEvent: false });
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.isDisabled.set(disabled);
    disabled ? this.ctrl.disable({ emitEvent: false }) : this.ctrl.enable({ emitEvent: false });
  }

  validate(_: AbstractControl): ValidationErrors | null {
    return this.ctrl.errors;
  }

  openPicker(): void {
    const host = (event?.currentTarget as HTMLElement | undefined)?.parentElement;
    const native = host?.querySelector('input[type="date"]') as HTMLInputElement | null;
    try {
      native?.showPicker?.();
    } catch {}
    native?.focus();
  }

  onNativePicked(value: string): void {
    this.ctrl.setValue(value ?? '', { emitEvent: true });
    this.ctrl.markAsDirty();
    this.ctrl.markAsTouched();
    this.ctrl.updateValueAndValidity();
  }

  onManualInput(value: string): void {
    this.ctrl.setValue(value, { emitEvent: true });
    if (value.trim() === '') this.ctrl.markAsTouched();
    this.ctrl.markAsDirty();
    this.ctrl.updateValueAndValidity();
  }

  onBlur(): void {
    this.ctrl.markAsTouched();
    this.onTouched();
  }

  resolvedMin(): string | null {
    const m = this.min();
    if (!m) return null;
    return typeof m === 'function' ? m() ?? null : m;
  }
}
