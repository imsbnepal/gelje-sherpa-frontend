import api from './axiosConfig';
import { ContactFeedbackResponse, ContactUs } from '@/types/ContactFeedback';
// contactUs function to handle form submission
export const contactUs = async (data: ContactUs): Promise<void> => {
  try {
    await api.post('/v1/contact-us/submit', data);
  } catch (error: any) {
    console.error('Error submitting contact us form:', error);
    // More specific error handling with fallback message
    const errorMessage = error.response?.data?.message || 'Failed to submit contact us form.';
    throw new Error(errorMessage);
  }
}

// getFeedbacks function to retrieve feedbacks with pagination support
export const getFeedbacks = async (
  archived: boolean = false,
  next?: string
): Promise<ContactFeedbackResponse> => {
  // Build the URL dynamically based on the presence of 'next' parameter
  const url = next
    ? `/v1/admin/contact-us?archived=${archived}&next=${next}`
    : `/v1/admin/contact-us?archived=${archived}`;

  try {
    const response = await api.get<ContactFeedbackResponse>(url);
    return response.data;
  } catch (error) {
    console.error('Error fetching feedbacks:', error);
    throw new Error('Failed to fetch feedbacks.');
  }
}

export const replyToFeedback = async (contactId: string, replyMessage: string) => {
  try {
    const response = await api.patch(`/v1/contact-us/reply/${contactId}`, {
      replyMessage,
    });
    return response.data;
  } catch (error) {
    console.error('Error replying to feedback:', error);
    throw new Error('Failed to send reply to feedback.');
  }
}

export default contactUs;
