export interface UserDetail {
  id: string;
  bio?: string;
  name?: string;
  email?: string;
  gender?: "MALE" | "FEMALE" | "OTHER";
  relation?: "SINGLE" | "MARRIED";
  phone?: string;
  profileImage?: {
    id: string;
    url: string;
    type: "IMAGE";
  };
}



export interface UserDetailUpdateRequest {
  name?: string;
  phone?: string;
  bio?: string;
  gender: "MALE" | "FEMALE" | "OTHER";
  relation: "SINGLE" | "MARRIED";
}

