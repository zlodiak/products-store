export interface Manager {
  id: number;
  name: string;
  email: string;
  image_url: string;
}

export interface ManagersResponse {
  status: string;
  data: { managers: Manager[] };
}
