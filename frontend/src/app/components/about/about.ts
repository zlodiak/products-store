import { Component, OnInit, signal, inject } from '@angular/core';

import { AboutService } from '../../services/about.service';
import { InfoCard, MissionData } from '../../models/mission.model';

@Component({
  imports: [],
  selector: 'app-about',
  styleUrl: './about.scss',
  templateUrl: './about.html',
})
export class About implements OnInit {
  private aboutService = inject(AboutService);

  cards = signal<InfoCard[]>([]);

  ngOnInit(): void {
    this.aboutService.getMission().subscribe({
      next: (response: MissionData) => {
        this.cards.set(response.data.cards);
      },
    });
  }
}
