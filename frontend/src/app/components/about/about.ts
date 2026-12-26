import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AboutService } from '../../services/about.service';
import { InfoCard, MissionData } from '../../models/mission.model';

@Component({
  imports: [CommonModule],
  selector: 'app-about',
  styleUrl: './about.scss',
  templateUrl: './about.html',
})
export class About implements OnInit {
  cards = signal<InfoCard[]>([]);

  constructor(private aboutService: AboutService) {}

  ngOnInit(): void {
    this.aboutService.getMission().subscribe({
      next: (response: MissionData) => {
        this.cards.set(response.data.cards);
      },
    });
  }
}
