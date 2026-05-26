import { FAQRequest, FAQResponse } from '@/types/faq';
import api from './axiosConfig';

export const addFaq = async (request: FAQRequest): Promise<FAQResponse> => {
    try {
        const response = await api.post<FAQResponse>(`/v1/faq`, request);
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.message || "Failed to post faq.");
    }
};

export const getAllFaqs = async (): Promise<FAQResponse[]> => {
    try {
        const response = await api.get<FAQResponse[]>(`/v1/faq`);   
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.message || "Failed to fetch faqs.");
    }
};

export const deleteFaq = async (id: string): Promise<void> => {
    try {
        await api.delete(`/v1/faq/${id}`);
    } catch (error: any) {
        throw new Error(error.response?.data?.message || "Failed to delete faq.");
    }
};

export const updateFaq = async (id: string, payload: FAQRequest): Promise<FAQResponse> => {
    try {
        const response = await api.put<FAQResponse>(`/v1/faq/${id}`, payload);
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.message || "Failed to update faq.");
    }
};
