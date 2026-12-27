import createContextHook from '@nkzw/create-context-hook';
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '@/lib/supabase';
import { Database } from '@/lib/database.types';
import * as crypto from 'expo-crypto';
import bcrypt from 'bcryptjs';

type Student = Database['public']['Tables']['students']['Row'];
type StudentInsert = Database['public']['Tables']['students']['Insert'];

interface StudentAuthState {
  student: Student | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (data: StudentRegistrationData) => Promise<boolean>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<Student>) => Promise<boolean>;
  refreshStudent: () => Promise<void>;
}

interface StudentRegistrationData {
  email: string;
  password: string;
  name: string;
  phone?: string;
  document?: string;
  course: string;
  semester: string;
  registration_number?: string;
}

const STUDENT_STORAGE_KEY = '@naf_student_auth';

export const [StudentAuthProvider, useStudentAuth] = createContextHook(() => {
  const [student, setStudent] = useState<Student | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadStoredAuth();
  }, []);

  const loadStoredAuth = async () => {
    try {
      setIsLoading(true);
      const stored = await AsyncStorage.getItem(STUDENT_STORAGE_KEY);
      if (stored) {
        const data = JSON.parse(stored);
        setStudent(data.student);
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

      console.log('[STUDENT AUTH] Attempting login for:', email);

      const { data: allUsers, error: fetchError } = await supabase
        .from('students')
        .select('*')
        .eq('email', email.toLowerCase())
        .eq('status', 'ATIVO');

      if (fetchError) {
        console.error('[STUDENT AUTH] Fetch error:', fetchError);
        setError('Erro ao buscar usuário');
        return false;
      }

      if (!allUsers || allUsers.length === 0) {
        console.log('[STUDENT AUTH] User not found');
        setError('Email não encontrado');
        return false;
      }

      const user: Student = allUsers[0];
      console.log('[STUDENT AUTH] User found:', user.email);
      console.log('[STUDENT AUTH] Stored password_hash:', user.password_hash);
      console.log('[STUDENT AUTH] Attempting password:', password);

      let passwordMatches = false;

      try {
        passwordMatches = await bcrypt.compare(password, user.password_hash);
        console.log('[STUDENT AUTH] Bcrypt compare result:', passwordMatches);
      } catch (bcryptError) {
        console.log('[STUDENT AUTH] Bcrypt compare failed, trying SHA256');
        const sha256Hash = await crypto.digestStringAsync(
          crypto.CryptoDigestAlgorithm.SHA256,
          password
        );
        console.log('[STUDENT AUTH] SHA256 hash:', sha256Hash);
        passwordMatches = user.password_hash === sha256Hash || user.password_hash === password;
      }
      
      console.log('[STUDENT AUTH] Final password match result:', passwordMatches);

      if (!passwordMatches) {
        setError('Email ou senha incorretos');
        return false;
      }

      await supabase
        .from('students')
        .update({ last_login: new Date().toISOString() } as any)
        .eq('id', user.id);

      const updatedStudent: Student = { ...user, last_login: new Date().toISOString() };
      setStudent(updatedStudent);
      
      await AsyncStorage.setItem(
        STUDENT_STORAGE_KEY,
        JSON.stringify({ student: updatedStudent })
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

  const register = async (data: StudentRegistrationData): Promise<boolean> => {
    try {
      setError(null);
      setIsLoading(true);

      const { data: existing } = await supabase
        .from('students')
        .select('id')
        .eq('email', data.email.toLowerCase())
        .single();

      if (existing) {
        setError('Email já cadastrado');
        return false;
      }

      const passwordHash = await bcrypt.hash(data.password, 10);

      const insertData: StudentInsert = {
        email: data.email.toLowerCase(),
        password_hash: passwordHash,
        name: data.name,
        phone: data.phone || null,
        document: data.document || null,
        course: data.course,
        semester: data.semester,
        university: 'Estácio',
        registration_number: data.registration_number || null,
        status: 'ATIVO',
        last_login: new Date().toISOString(),
        birth_date: null,
        address: null,
        emergency_contact: null,
        specializations: null,
        available_hours: null,
        profile_picture_url: null,
      };

      const { data: newStudent, error: insertError } = await supabase
        .from('students')
        .insert(insertData as any)
        .select()
        .single();

      if (insertError || !newStudent) {
        console.error('Register error:', insertError);
        setError('Erro ao criar conta');
        return false;
      }

      setStudent(newStudent);
      await AsyncStorage.setItem(
        STUDENT_STORAGE_KEY,
        JSON.stringify({ student: newStudent })
      );

      return true;
    } catch (err) {
      console.error('Register error:', err);
      setError('Erro ao criar conta');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await AsyncStorage.removeItem(STUDENT_STORAGE_KEY);
      setStudent(null);
      setError(null);
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const updateProfile = async (updateData: Partial<Student>): Promise<boolean> => {
    try {
      if (!student) return false;

      setError(null);
      setIsLoading(true);

      const { data: updated, error: updateError } = await supabase
        .from('students')
        .update({ ...updateData, updated_at: new Date().toISOString() } as any)
        .eq('id', student.id)
        .select()
        .single();

      if (updateError || !updated) {
        setError('Erro ao atualizar perfil');
        return false;
      }

      setStudent(updated);
      await AsyncStorage.setItem(
        STUDENT_STORAGE_KEY,
        JSON.stringify({ student: updated })
      );

      return true;
    } catch (err) {
      console.error('Update profile error:', err);
      setError('Erro ao atualizar perfil');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const refreshStudent = async (): Promise<void> => {
    try {
      if (!student) return;

      const { data } = await supabase
        .from('students')
        .select('*')
        .eq('id', student.id)
        .single();

      if (data) {
        setStudent(data);
        await AsyncStorage.setItem(
          STUDENT_STORAGE_KEY,
          JSON.stringify({ student: data })
        );
      }
    } catch (err) {
      console.error('Refresh student error:', err);
    }
  };

  return {
    student,
    isLoading,
    isAuthenticated: !!student,
    error,
    login,
    register,
    logout,
    updateProfile,
    refreshStudent,
  };
});
