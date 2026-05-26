
import { User, UserResponse } from "./user";
export interface ContactUs {
    name: string;
    email: string;
    phone: string;
    message: string;
}

export interface ContactAndFeedback {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  createdAt: number;
  user: User;
}

export interface ContactFeedbackResponse {
  data: ContactAndFeedback[];
  next: string | null;
  hasNext: boolean;
}
