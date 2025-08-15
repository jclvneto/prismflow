import { LoginRequest } from "@shared/schema";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

class AuthService {
  private user: AuthUser | null = null;

  async login(credentials: LoginRequest): Promise<AuthUser> {
    const response = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Erro ao fazer login");
    }

    const { manager } = await response.json();
    this.user = manager;
    localStorage.setItem("user", JSON.stringify(manager));
    return manager;
  }

  logout() {
    this.user = null;
    localStorage.removeItem("user");
  }

  getCurrentUser(): AuthUser | null {
    if (this.user) return this.user;
    
    const stored = localStorage.getItem("user");
    if (stored) {
      this.user = JSON.parse(stored);
      return this.user;
    }
    
    return null;
  }

  isAuthenticated(): boolean {
    return this.getCurrentUser() !== null;
  }
}

export const authService = new AuthService();
