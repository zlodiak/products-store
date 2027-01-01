import { Component, HostListener, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('products');
  protected readonly guestbookOpen = signal(false);

  protected toggleGuestbook(event: Event): void {
    event.stopPropagation();
    this.guestbookOpen.update((open) => !open);
  }

  @HostListener('document:click')
  protected closeGuestbook(): void {
    this.guestbookOpen.set(false);
  }
}
