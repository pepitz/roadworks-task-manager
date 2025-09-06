import { Component, computed, input, output } from '@angular/core';

type AppButtonVariant = 'primary' | 'success' | 'outlineBlue' | 'danger' | 'outlineNeutral';
type AppButtonSize = 'sm' | 'md';
type AppButtonType = 'button' | 'submit' | 'reset';

@Component({
  selector: 'app-button',
  standalone: true,
  templateUrl: './button.html',
})
export class AppButton {
  variant = input<AppButtonVariant>('primary');
  size = input<AppButtonSize>('md');
  type = input<AppButtonType>('button');
  block = input(false);
  disabled = input(false);
  tabIndex = input<number | null>(null);

  clicked = output<MouseEvent>({ alias: 'click' });

  private base = 'font-medium transition select-none';
  private bySize = computed(() =>
    this.size() === 'sm' ? 'px-3 py-1.5 text-sm' : 'px-4 py-2 text-sm'
  );
  private byVariant = computed(() => {
    switch (this.variant()) {
      case 'success':
        return 'inline-flex items-center justify-center rounded bg-green-600 text-white hover:bg-green-700';
      case 'outlineBlue':
        return 'inline-flex items-center justify-center rounded border text-pl-blue hover:bg-pl-blue hover:text-pl-surface';
      case 'danger':
        return 'inline-flex items-center justify-center rounded border border-pl-pink bg-pl-pink hover:bg-pl-error hover:border-pl-error';
      case 'outlineNeutral':
        return 'inline-flex items-center justify-center rounded border hover:bg-pl-outline hover:text-pl-on-primary';
      default:
        return 'inline-flex items-center justify-center rounded bg-blue-600 text-white hover:bg-blue-700 border border-blue-600';
    }
  });
  readonly disabledCls = computed(() =>
    this.disabled() ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''
  );
  readonly classes = computed(() =>
    [this.base, this.bySize(), this.byVariant(), this.disabledCls(), this.block() ? 'w-full' : '']
      .filter(Boolean)
      .join(' ')
  );

  onClick(ev: MouseEvent) {
    if (this.disabled()) {
      ev.preventDefault();
      ev.stopImmediatePropagation();
      return;
    }
    this.clicked.emit(ev);
  }
}
