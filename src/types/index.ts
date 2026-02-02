// Login request/response types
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
    // Add other user fields as needed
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

// User types
export interface User {
  id: number;
  userName: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  role?: string;
  isActive?: boolean;
}

// Add other API types as needed
