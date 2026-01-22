import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { RegistroUsuario } from '../types';
import { User } from '@supabase/supabase-js';

interface AuthContextType {
  user: User | null;
  isAdmin: boolean;
  registroUsuario: RegistroUsuario | null;
  loading: boolean;
  loginAdmin: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logoutAdmin: () => Promise<void>;
  signUp: (email: string, password: string, nome: string, restauranteId: string, isAdmin?: boolean) => Promise<{ success: boolean; error?: string }>;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [registroUsuario, setRegistroUsuario] = useState<RegistroUsuario | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        loadUserRegistration(session.user.id);
      } else {
        setLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        loadUserRegistration(session.user.id);
      } else {
        setIsAdmin(false);
        setRegistroUsuario(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadUserRegistration = async (userId: string) => {
    const { data } = await supabase
      .from('registros_usuarios')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (data) {
      setRegistroUsuario(data);
      setIsAdmin(data.is_admin || false);
    }
    setLoading(false);
  };

  const translateAuthError = (message: string): string => {
    const translations: Record<string, string> = {
      'Password is known to be weak and easy to guess, please choose a different one.': 'A senha é fraca e fácil de adivinhar. Por favor, escolha uma senha mais forte.',
      'Invalid login credentials': 'Email ou senha incorretos',
      'User already registered': 'Este email já foi registrado',
      'Email not confirmed': 'Email não confirmado',
      'Signup disabled': 'Registros temporariamente desabilitados',
      'Over request rate limit': 'Muitas tentativas. Tente novamente mais tarde.',
      'Invalid email': 'Email inválido',
      'Password too short': 'A senha deve ter pelo menos 8 caracteres'
    };

    return translations[message] || message;
  };

  const signUp = async (email: string, password: string, nome: string, restauranteId: string, isAdminUser = false) => {
    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (authError) return { success: false, error: translateAuthError(authError.message) };
      if (!authData.user) return { success: false, error: 'Erro ao criar usuário' };

      const { error: dbError } = await supabase
        .from('registros_usuarios')
        .insert({
          user_id: authData.user.id,
          restaurante_id: restauranteId,
          nome,
          is_admin: isAdminUser
        });

      if (dbError) return { success: false, error: dbError.message };

      return { success: true };
    } catch (error) {
      return { success: false, error: 'Erro ao registrar. Tente novamente.' };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return { success: false, error: translateAuthError(error.message) };
      }
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Erro ao fazer login. Tente novamente.' };
    }
  };

  const loginAdmin = async (email: string, password: string) => {
    const result = await signIn(email, password);
    if (!result.success) return result;

    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      return { success: false, error: 'Sessão não encontrada' };
    }

    const { data } = await supabase
      .from('registros_usuarios')
      .select('is_admin')
      .eq('user_id', session.user.id)
      .maybeSingle();

    if (!data?.is_admin) {
      await supabase.auth.signOut();
      return { success: false, error: 'Usuário não é administrador' };
    }

    return { success: true };
  };

  const logout = async () => {
    await supabase.auth.signOut();
  };

  const logoutAdmin = async () => {
    await logout();
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAdmin,
      registroUsuario,
      loading,
      loginAdmin,
      logoutAdmin,
      signUp,
      signIn,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
