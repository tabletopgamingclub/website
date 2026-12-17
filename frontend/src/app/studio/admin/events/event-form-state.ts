export interface EventFormState {
  errors?: {
    title?: string;
    description?: string;
    date?: string;
  };
  message?: string;
  values?: {
    title: string;
    description: string;
    date: string;
  };
}
