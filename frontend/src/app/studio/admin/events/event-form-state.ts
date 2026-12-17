export interface EventFormState {
  errors?: {
    title?: string;
    description?: string;
    date?: string;
  };
  message?: string;
  success?: boolean;
  values?: {
    title: string;
    description: string;
    date: string;
  };
}
