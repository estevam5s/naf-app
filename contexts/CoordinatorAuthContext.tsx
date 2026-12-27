import createContextHook from '@nkzw/create-context-hook';
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '@/lib/supabase';
import { Database } from '@/lib/database.types';
import * as crypto from 'expo-crypto';
import bcrypt from 'bcryptjs';

type Coordinator = Database['public']['Tables']['coordinator_users']['Row'];

interface CoordinatorAuthState {
  coordinator: Coordinator | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  refreshCoordinator: () => Promise<void>;
}

const COORDINATOR_STORAGE_KEY = '@naf_coordinator_auth';

export const [CoordinatorAuthProvider, useCoordinatorAuth] = createContextHook(() => {
  const [coordinator, setCoordinator] = useState<Coordinator | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadStoredAuth();
  }, []);

  const loadStoredAuth = async () => {
    try {
      setIsLoading(true);
      const stored = await AsyncStorage.getItem(COORDINATOR_STORAGE_KEY);
      if (stored) {
        const data = JSON.parse(stored);
        setCoordinator(data.coordinator);
      }
    } catch (err) {
      console.error('Error loading stored auth:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      setError(null);
      setIsLoading(true);

      console.log('[COORDINATOR AUTH] Attempting login for:', email);

      const { data: allUsers, error: fetchError } = await supabase
        .from('coordinator_users')
        .select('*')
        .eq('email', email.toLowerCase())
        .eq('is_active', true);

      if (fetchError) {
        console.error('[COORDINATOR AUTH] Fetch error:', fetchError);
        setError('Erro ao buscar usuário');
        return false;
      }

      if (!allUsers || allUsers.length === 0) {
        console.log('[COORDINATOR AUTH] User not found');
        setError('Email não encontrado');
        return false;
      }

      const user: Coordinator = allUsers[0];
      console.log('[COORDINATOR AUTH] User found:', user.email);
      console.log('[COORDINATOR AUTH] Stored password_hash:', user.password_hash);
      console.log('[COORDINATOR AUTH] Attempting password:', password);

      let passwordMatches = false;

      try {
        passwordMatches = await bcrypt.compare(password, user.password_hash);
        console.log('[COORDINATOR AUTH] Bcrypt compare result:', passwordMatches);
      } catch (bcryptError) {
        console.log('[COORDINATOR AUTH] Bcrypt compare failed, trying SHA256');
        const sha256Hash = await crypto.digestStringAsync(
          crypto.CryptoDigestAlgorithm.SHA256,
          password
        );
        console.log('[COORDINATOR AUTH] SHA256 hash:', sha256Hash);
        passwordMatches = user.password_hash === sha256Hash || user.password_hash === password;
      }
      
      console.log('[COORDINATOR AUTH] Final password match result:', passwordMatches);

      if (!passwordMatches) {
        setError('Email ou senha incorretos');
        return false;
      }

      await supabase
        .from('coordinator_users')
        .update({ 
          last_login: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        } as any)
        .eq('id', user.id);

      const updatedCoordinator: Coordinator = { 
        ...user, 
        last_login: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      
      setCoordinator(updatedCoordinator);
      
      await AsyncStorage.setItem(
        COORDINATOR_STORAGE_KEY,
        JSON.stringify({ coordinator: updatedCoordinator })
      );

      return true;
    } catch (err) {
      console.error('Login error:', err);
      setError('Erro ao realizar login');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await AsyncStorage.removeItem(COORDINATOR_STORAGE_KEY);
      setCoordinator(null);
      setError(null);
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const refreshCoordinator = async (): Promise<void> => {
    try {
      if (!coordinator) return;

      const { data } = await supabase
        .from('coordinator_users')
        .select('*')
        .eq('id', coordinator.id)
        .single();

      if (data) {
        setCoordinator(data);
        await AsyncStorage.setItem(
          COORDINATOR_STORAGE_KEY,
          JSON.stringify({ coordinator: data })
        );
      }
    } catch (err) {
      console.error('Refresh coordinator error:', err);
    }
  };

  return {
    coordinator,
    isLoading,
    isAuthenticated: !!coordinator,
    error,
    login,
    logout,
    refreshCoordinator,
  };
});
