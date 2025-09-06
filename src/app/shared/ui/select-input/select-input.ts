import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  signal,
  input,
  computed,
  effect,
} from '@angular/core';
import {
  ControlValueAccessor,
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  ReactiveFormsModule,
  ValidationErrors,
  Validator,
} from '@angular/forms';

export type SelectOption = { value: string; label: string };

@Component({
  selector: 'app-select-input',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './select-input.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    { provide: NG_VALUE_ACCESSOR, multi: true, useExisting: SelectInputComponent },
    { provide: NG_VALIDATORS, multi: true, useExisting: SelectInputComponent },
  ],
})
export class SelectInputComponent implements ControlValueAccessor, Validator {
  options = input<SelectOption[]>([]);
  placeholder = input<string>('');
  required = input<boolean>(false);
  disabled = signal(false);
  open = signal(false);
  valueSig = signal<string | null>(null);
  activeIndex = signal<number>(-1);

  private onChange: (v: string | null) => void = () => {};
  private onTouched: () => void = () => {};

  displayLabel = computed(() => {
    const v = this.valueSig();
    if (v == null || v === '') return this.placeholder();
    const opt = this.options().find((o) => o.value === v);
    return opt ? opt.label : this.placeholder();
  });

  currentIndex = computed(() => {
    const v = this.valueSig();
    return this.options().findIndex((o) => o.value === v);
  });

  constructor() {
    effect(() => {
      const idx = this.currentIndex();
      if (idx >= 0) this.activeIndex.set(idx);
    });
  }

  writeValue(val: string | null): void {
    this.valueSig.set(val ?? null);
  }

  registerOnChange(fn: (value: string | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }

  validate(): ValidationErrors | null {
    if (this.required() && (this.valueSig() == null || this.valueSig() === ''))
      return { required: true };
    return null;
  }

  toggle() {
    if (this.disabled()) return;
    this.open.set(!this.open());
  }

  close(commitTouch = true) {
    this.open.set(false);
    if (commitTouch) this.onTouched();
  }

  selectValue(v: string | null) {
    this.valueSig.set(v);
    this.onChange(v);
    this.onTouched();
    this.open.set(false);
  }

  onKeyDown(e: KeyboardEvent) {
    if (this.disabled()) return;
    const opts = this.options();
    if (!this.open()) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.open.set(true);
        const idx = this.currentIndex();
        this.activeIndex.set(idx >= 0 ? idx : 0);
      }
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      this.close();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = Math.min(
        (this.activeIndex() < 0 ? -1 : this.activeIndex()) + 1,
        opts.length - 1
      );
      this.activeIndex.set(next);
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const next = Math.max((this.activeIndex() < 0 ? 0 : this.activeIndex()) - 1, 0);
      this.activeIndex.set(next);
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      const idx = this.activeIndex();
      if (idx >= 0 && idx < opts.length) this.selectValue(opts[idx].value);
      return;
    }
    if (e.key === 'Tab') {
      this.close();
    }
  }

  onOptionClick(i: number) {
    const opt = this.options()[i];
    this.selectValue(opt?.value ?? null);
  }
}
