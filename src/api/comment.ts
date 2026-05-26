import api from "./axiosConfig";

export const getCommentById = async (contentId: string) => {
  const response = await api.get(`/v1/admin/report/COMMENT/${contentId}`);
  return response.data;
};


