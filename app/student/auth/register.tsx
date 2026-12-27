import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { User, Mail, Lock, Phone, FileText, GraduationCap, Calendar, ArrowLeft, Eye, EyeOff } from 'lucide-react-native';
import { theme } from '@/constants/theme';
import { useStudentAuth } from '@/contexts/StudentAuthContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function StudentRegisterScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { register, isLoading, error } = useStudentAuth();
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    document: '',
    course: '',
    semester: '',
    registration_number: '',
  });
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);
  const [localError, setLocalError] = useState<string>('');

  const handleRegister = async () => {
    setLocalError('');
    
    if (!formData.name || !formData.email || !formData.password || !formData.course || !formData.semester) {
      setLocalError('Preencha os campos obrigatórios');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setLocalError('As senhas não coincidem');
      return;
    }

    if (formData.password.length < 6) {
      setLocalError('A senha deve ter no mínimo 6 caracteres');
      return;
    }

    const success = await register({
      name: formData.name,
      email: formData.email,
      password: formData.password,
      phone: formData.phone,
      document: formData.document,
      course: formData.course,
      semester: formData.semester,
      registration_number: formData.registration_number,
    });

    if (success) {
      router.replace('/student/(tabs)/dashboard');
    }
  };

  const updateField = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={['#4F46E5', '#7C3AED']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + theme.spacing.md }]}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color={theme.colors.textWhite} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Cadastro de Estudante</Text>
        <Text style={styles.headerSubtitle}>
          Crie sua conta para começar
        </Text>
      </LinearGradient>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.formContainer}>
            <View style={styles.inputGroup}>
              <View style={styles.inputLabelContainer}>
                <User size={18} color={theme.colors.primary} />
                <Text style={styles.inputLabel}>Nome Completo *</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder="João da Silva"
                placeholderTextColor={theme.colors.textLight}
                value={formData.name}
                onChangeText={(text) => updateField('name', text)}
                autoCapitalize="words"
              />
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.inputLabelContainer}>
                <Mail size={18} color={theme.colors.primary} />
                <Text style={styles.inputLabel}>E-mail *</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder="joao.silva@exemplo.com"
                placeholderTextColor={theme.colors.textLight}
                value={formData.email}
                onChangeText={(text) => updateField('email', text)}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.inputLabelContainer}>
                <Lock size={18} color={theme.colors.primary} />
                <Text style={styles.inputLabel}>Senha *</Text>
              </View>
              <View style={styles.inputContainer}>
                <TextInput
                  style={[styles.input, styles.inputWithIcon]}
                  placeholder="Mínimo 6 caracteres"
                  placeholderTextColor={theme.colors.textLight}
                  value={formData.password}
                  onChangeText={(text) => updateField('password', text)}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity
                  style={styles.eyeIcon}
                  onPress={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff size={20} color={theme.colors.textSecondary} />
                  ) : (
                    <Eye size={20} color={theme.colors.textSecondary} />
                  )}
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.inputLabelContainer}>
                <Lock size={18} color={theme.colors.primary} />
                <Text style={styles.inputLabel}>Confirmar Senha *</Text>
              </View>
              <View style={styles.inputContainer}>
                <TextInput
                  style={[styles.input, styles.inputWithIcon]}
                  placeholder="Digite a senha novamente"
                  placeholderTextColor={theme.colors.textLight}
                  value={formData.confirmPassword}
                  onChangeText={(text) => updateField('confirmPassword', text)}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity
                  style={styles.eyeIcon}
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOff size={20} color={theme.colors.textSecondary} />
                  ) : (
                    <Eye size={20} color={theme.colors.textSecondary} />
                  )}
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.inputLabelContainer}>
                <Phone size={18} color={theme.colors.primary} />
                <Text style={styles.inputLabel}>Telefone</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder="(11) 99999-9999"
                placeholderTextColor={theme.colors.textLight}
                value={formData.phone}
                onChangeText={(text) => updateField('phone', text)}
                keyboardType="phone-pad"
              />
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.inputLabelContainer}>
                <FileText size={18} color={theme.colors.primary} />
                <Text style={styles.inputLabel}>CPF</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder="000.000.000-00"
                placeholderTextColor={theme.colors.textLight}
                value={formData.document}
                onChangeText={(text) => updateField('document', text)}
                keyboardType="number-pad"
              />
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.inputLabelContainer}>
                <GraduationCap size={18} color={theme.colors.primary} />
                <Text style={styles.inputLabel}>Curso *</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder="Ex: Ciências Contábeis"
                placeholderTextColor={theme.colors.textLight}
                value={formData.course}
                onChangeText={(text) => updateField('course', text)}
                autoCapitalize="words"
              />
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.inputLabelContainer}>
                <Calendar size={18} color={theme.colors.primary} />
                <Text style={styles.inputLabel}>Semestre *</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder="Ex: 5º Semestre"
                placeholderTextColor={theme.colors.textLight}
                value={formData.semester}
                onChangeText={(text) => updateField('semester', text)}
              />
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.inputLabelContainer}>
                <FileText size={18} color={theme.colors.primary} />
                <Text style={styles.inputLabel}>Matrícula</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder="Número de matrícula"
                placeholderTextColor={theme.colors.textLight}
                value={formData.registration_number}
                onChangeText={(text) => updateField('registration_number', text)}
              />
            </View>

            {(localError || error) && (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{localError || error}</Text>
              </View>
            )}

            <TouchableOpacity
              style={[styles.registerButton, isLoading && styles.registerButtonDisabled]}
              onPress={handleRegister}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color={theme.colors.textWhite} />
              ) : (
                <Text style={styles.registerButtonText}>Criar Conta</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.loginLink}
              onPress={() => router.back()}
            >
              <Text style={styles.loginLinkText}>
                Já tem conta? <Text style={styles.loginLinkTextBold}>Faça login</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    paddingHorizontal: theme.spacing.xl,
    paddingBottom: theme.spacing.xl,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: theme.borderRadius.md,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  headerTitle: {
    fontSize: theme.fontSize.xxxl,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.textWhite,
    marginBottom: theme.spacing.sm,
  },
  headerSubtitle: {
    fontSize: theme.fontSize.md,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: theme.spacing.xxl,
  },
  formContainer: {
    paddingHorizontal: theme.spacing.xl,
    paddingTop: theme.spacing.lg,
  },
  inputGroup: {
    marginBottom: theme.spacing.md,
  },
  inputLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
  },
  inputLabel: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
  },
  inputContainer: {
    position: 'relative',
  },
  input: {
    backgroundColor: theme.colors.surface,
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    fontSize: theme.fontSize.md,
    color: theme.colors.text,
  },
  inputWithIcon: {
    paddingRight: 48,
  },
  eyeIcon: {
    position: 'absolute',
    right: theme.spacing.md,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  errorContainer: {
    backgroundColor: `${theme.colors.error}15`,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.error,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.sm,
    marginBottom: theme.spacing.md,
  },
  errorText: {
    color: theme.colors.error,
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.medium,
  },
  registerButton: {
    backgroundColor: theme.colors.primary,
    paddingVertical: theme.spacing.lg,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    marginTop: theme.spacing.lg,
    ...theme.shadows.md,
  },
  registerButtonDisabled: {
    opacity: 0.6,
  },
  registerButtonText: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.textWhite,
  },
  loginLink: {
    alignItems: 'center',
    paddingVertical: theme.spacing.lg,
  },
  loginLinkText: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
  },
  loginLinkTextBold: {
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.primary,
  },
});
