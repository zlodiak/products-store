import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { ReviewsService } from '../../services/reviews.service';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-guestbook-new',
  styleUrl: './guestbook-new.scss',
  templateUrl: './guestbook-new.html',
})
export class GuestbookNew {
  private fb = inject(FormBuilder);
  private reviewsService = inject(ReviewsService);
  private router = inject(Router);

  submitting = signal(false);
  success = signal(false);
  errorMessage = signal('');

  form = this.fb.nonNullable.group({
    author_name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(255)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(255)]],
    message: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(2000)]],
  });

  get authorName() {
    return this.form.controls.author_name;
  }

  get email() {
    return this.form.controls.email;
  }

  get message() {
    return this.form.controls.message;
  }

  onSubmit(): void {
    this.errorMessage.set('');

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);

    this.reviewsService.createReview(this.form.getRawValue()).subscribe({
      next: () => {
        this.submitting.set(false);
        this.success.set(true);
        setTimeout(() => this.router.navigate(['/guestbook']), 1500);
      },
      error: (error: { error?: { message?: string } }) => {
        this.submitting.set(false);
        this.errorMessage.set(
          error?.error?.message ?? 'Не удалось отправить отзыв. Попробуйте позже.',
        );
      },
    });
  }
}
