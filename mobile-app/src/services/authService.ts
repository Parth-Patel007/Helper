import { api, ApiResponse, getErrorMessage } from './api';
import { User } from '../contexts/AuthContext';

export interface SignupData {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: 'victim' | 'helper' | 'both';
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  refreshToken: string;
  user: User;
}

export const authService = {
  /**
   * Register a new user
   */
  async signup(data: SignupData): Promise<AuthResponse> {
    try {
      const response = await api.post<ApiResponse<AuthResponse>>('/auth/signup', data);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      
      throw new Error(response.data.message || 'Signup failed');
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  },

  /**
   * Login existing user
   */
  async login(data: LoginData): Promise<AuthResponse> {
    try {
      const response = await api.post<ApiResponse<AuthResponse>>('/auth/login', data);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      
      throw new Error(response.data.message || 'Login failed');
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  },

  /**
   * Refresh access token
   */
  async refreshToken(refreshToken: string): Promise<{ token: string }> {
    try {
      const response = await api.post<ApiResponse<{ token: string }>>('/auth/refresh', {
        refreshToken,
      });
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      
      throw new Error(response.data.message || 'Token refresh failed');
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  },

  /**
   * Logout user (invalidate token on server)
   */
  async logout(): Promise<void> {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      // Logout locally even if server request fails
      console.error('Logout error:', getErrorMessage(error));
    }
  },

  /**
   * Verify email (if implementing email verification)
   */
  async verifyEmail(code: string): Promise<void> {
    try {
      const response = await api.post<ApiResponse>('/auth/verify-email', { code });
      
      if (!response.data.success) {
        throw new Error(response.data.message || 'Email verification failed');
      }
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  },

  /**
   * Request password reset
   */
  async requestPasswordReset(email: string): Promise<void> {
    try {
      const response = await api.post<ApiResponse>('/auth/forgot-password', { email });
      
      if (!response.data.success) {
        throw new Error(response.data.message || 'Password reset request failed');
      }
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  },

  /**
   * Reset password with code
   */
  async resetPassword(code: string, newPassword: string): Promise<void> {
    try {
      const response = await api.post<ApiResponse>('/auth/reset-password', {
        code,
        password: newPassword,
      });
      
      if (!response.data.success) {
        throw new Error(response.data.message || 'Password reset failed');
      }
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  },
};
