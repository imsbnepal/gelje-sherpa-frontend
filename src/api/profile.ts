import api from './axiosConfig';
import {
  UserDetail,
  UserDetailUpdateRequest, 
} from '@/types/profile';

export const profileApi = {
  getUserDetail: async (): Promise<UserDetail> => {
    const response = await api.get<UserDetail>('/v1/profile/user-detail');
    return response.data;
  },

  updateUserDetail: async (data: UserDetailUpdateRequest): Promise<UserDetail> => {
    const response = await api.put<UserDetail>('/v1/profile/user-detail', data);

    return response.data;
  },

  updateProfileImage: async (documentId: string): Promise<UserDetail> => {
    const response = await api.put<UserDetail>(`/v1/profile/user-detail/profileImage/${documentId}`);
    return response.data;
  },

  getUserProfileById: async (userId: string): Promise<UserDetail> => {
    const response = await api.get<UserDetail>("/v1/user/profile", {
      params: { userId },
    });
    return {
      ...response.data,
      profileImage: response.data.profileImage,
    };
  },


};