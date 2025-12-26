export interface User {
  id: number;
  name: string;
  email?: string;
  avatarColor?: string;
  createdAt: string;
}

export interface CreateUserRequest {
  name: string;
  email?: string;
  avatarColor?: string;
}

export interface UpdateUserRequest {
  name?: string;
  email?: string;
  avatarColor?: string;
}
