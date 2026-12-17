export interface Activity {
  id: string;
  title: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateActivityData {
  title: string;
  description: string;
}

export type UpdateActivityData = CreateActivityData;
