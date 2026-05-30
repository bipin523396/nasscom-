export interface User {
  id: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  user?: Omit<User, 'password'>;
  token?: string;
}

class AuthService {
  private readonly STORAGE_KEY = 'auth_user';
  private currentUser: Omit<User, 'password'> | null = null;

  constructor() {
    // Load user from localStorage on initialization
    const userJson = localStorage.getItem(this.STORAGE_KEY);
    if (userJson) {
      try {
        this.currentUser = JSON.parse(userJson);
      } catch (e) {
        console.error('Failed to parse user from localStorage', e);
        this.logout();
      }
    }
  }
  
  /**
   * Register a new user
   */
  async register(email: string, password: string): Promise<AuthResponse> {
    try {
      // First check if the user already exists in localStorage
      const users = this.getStoredUsers();
      const existingUser = users.find(user => user.email.toLowerCase() === email.toLowerCase());
      
      if (existingUser) {
        return {
          success: false,
          message: 'A user with this email already exists'
        };
      }
      
      // Create a new user
      const newUser: User = {
        id: Date.now().toString(),
        email,
        password // In a real app, this would be hashed
      };
      
      // Add the user to localStorage
      users.push(newUser);
      localStorage.setItem('users', JSON.stringify(users));
      
      return {
        success: true,
        message: 'Registration successful',
        user: {
          id: newUser.id,
          email: newUser.email
        }
      };
    } catch (error) {
      console.error('Registration error:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Registration failed'
      };
    }
  }
  
  /**
   * Log in an existing user
   */

  async login(email: string, password: string): Promise<AuthResponse> {
    try {
      // Get users from localStorage
      const users = this.getStoredUsers();
      const user = users.find(
        user => user.email.toLowerCase() === email.toLowerCase() && user.password === password
      );
      
      if (!user) {
        return {
          success: false,
          message: 'Invalid email or password'
        };
      }
      
      // Create a simple token (in a real app, this would be a JWT)
      const token = btoa(`${user.id}:${Date.now()}`);
      
      // Store the authenticated user
      this.currentUser = {
        id: user.id,
        email: user.email
      };
      
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify({
        ...this.currentUser,
        token
      }));
      
      return {
        success: true,
        message: 'Login successful',
        user: {
          id: user.id,
          email: user.email
        },
        token
      };
    } catch (error) {
      console.error('Login error:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Login failed'
      };
    }
  }
  
  /**
   * Log out the current user
   */
  logout(): void {
    localStorage.removeItem(this.STORAGE_KEY);
  }
  
  /**
   * Check if a user is currently logged in
   */
  isAuthenticated(): boolean {
    const user = localStorage.getItem(this.STORAGE_KEY);
    return !!user;
  }
  
  /**
   * Get the current user
   */
  getCurrentUser(): Omit<User, 'password'> | null {
    if (!this.currentUser) {
      const userJson = localStorage.getItem(this.STORAGE_KEY);
      if (!userJson) return null;
      
      try {
        this.currentUser = JSON.parse(userJson);
      } catch (e) {
        console.error('Failed to parse user from localStorage', e);
        this.logout();
        return null;
      }
    }
    return this.currentUser;
  }
  
  /**
   * Get all users from localStorage
   */
  private getStoredUsers(): User[] {
    const usersJson = localStorage.getItem('users');
    if (!usersJson) return [];
    
    try {
      return JSON.parse(usersJson);
    } catch {
      return [];
    }
  }
}

// Create singleton instance
const authService = new AuthService();

export default authService;
