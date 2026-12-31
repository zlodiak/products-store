import { Component, OnInit, inject, signal } from '@angular/core';

import { ManagersService } from '../../services/managers.service';
import { Manager } from '../../models/manager.model';

@Component({
  imports: [],
  selector: 'app-managers',
  styleUrl: './managers.scss',
  templateUrl: './managers.html',
})
export class Managers implements OnInit {
  private managersService = inject(ManagersService);

  managers = signal<Manager[]>([]);
  loading = signal(false);
  error = signal(false);

  ngOnInit(): void {
    this.loadManagers();
  }

  loadManagers(): void {
    this.loading.set(true);
    this.error.set(false);

    this.managersService.getManagers().subscribe({
      next: (response) => {
        this.managers.set(response.data.managers);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      },
    });
  }
}
