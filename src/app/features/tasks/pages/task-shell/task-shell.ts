import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-task-shell',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterOutlet],
  templateUrl: './task-shell.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskShellComponent {
  private router = inject(Router);

  readonly isEditing = computed(() => /\/tasks\/(new|\d+\/edit)$/.test(this.router.url));
}
