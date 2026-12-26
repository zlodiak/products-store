export interface InfoCard {
  title: string;
  description: string;
}

export interface MissionData {
  data: { cards: InfoCard[] };
  status: string;
}
