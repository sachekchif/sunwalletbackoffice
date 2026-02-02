export interface LoginRequest {
  userName: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  refreshToken?: string;
  user: {
    id: number;
    userName: string;
    email?: string;
    role?: string;
    // Add other user fields from your API response
  };
  expiresIn?: number;
}

export interface ApiError {
  status: number;
  data: {
    message?: string;
    error?: string;
    errors?: Record<string, string[]>;
  };
}
