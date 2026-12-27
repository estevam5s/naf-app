import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  StatusBar,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { GraduationCap, Users, TrendingUp } from 'lucide-react-native';
import { theme } from '@/constants/theme';
import { useStudentAuth } from '@/contexts/StudentAuthContext';
import { useCoordinatorAuth } from '@/contexts/CoordinatorAuthContext';

const { width } = Dimensions.get('window');

export default function WelcomeScreen() {
  const router = useRouter();
  const { isAuthenticated: studentAuth, isLoading: studentLoading } = useStudentAuth();
  const { isAuthenticated: coordAuth, isLoading: coordLoading } = useCoordinatorAuth();

  useEffect(() => {
    if (!studentLoading && !coordLoading) {
      if (studentAuth) {
        router.replace('/student/(tabs)/dashboard');
      } else if (coordAuth) {
        router.replace('/coordinator/(tabs)/dashboard');
      }
    }
  }, [studentAuth, coordAuth, studentLoading, coordLoading]);

  if (studentLoading || coordLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Carregando...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={['#4F46E5', '#7C3AED', '#8B5CF6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        <View style={styles.content}>
          <View style={styles.header}>
            <View style={styles.iconContainer}>
              <GraduationCap size={48} color={theme.colors.textWhite} strokeWidth={2} />
            </View>
            <Text style={styles.title}>NAF Digital</Text>
            <Text style={styles.subtitle}>
              Núcleo de Apoio Contábil e Fiscal
            </Text>
          </View>

          <View style={styles.featuresContainer}>
            <View style={styles.feature}>
              <Users size={24} color={theme.colors.textWhite} />
              <Text style={styles.featureText}>Gestão de Atendimentos</Text>
            </View>
            <View style={styles.feature}>
              <TrendingUp size={24} color={theme.colors.textWhite} />
              <Text style={styles.featureText}>Análise de Performance</Text>
            </View>
          </View>

          <View style={styles.buttonsContainer}>
            <TouchableOpacity
              style={styles.button}
              onPress={() => router.push('/student/auth/login')}
            >
              <Text style={styles.buttonText}>Sou Estudante</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.buttonSecondary]}
              onPress={() => router.push('/coordinator/auth/login')}
            >
              <Text style={[styles.buttonText, styles.buttonTextSecondary]}>
                Sou Coordenador
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Sistema de gestão acadêmica e administrativa
            </Text>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
  loadingText: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
  },
  gradient: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.xl,
    paddingTop: theme.spacing.xxl * 2,
    paddingBottom: theme.spacing.xl * 3,
  },
  header: {
    alignItems: 'center',
  },
  iconContainer: {
    width: 96,
    height: 96,
    borderRadius: theme.borderRadius.xl,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  title: {
    fontSize: 42,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.textWhite,
    marginBottom: theme.spacing.sm,
  },
  subtitle: {
    fontSize: theme.fontSize.md,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    fontWeight: theme.fontWeight.medium,
  },
  featuresContainer: {
    gap: theme.spacing.md,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
  },
  featureText: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textWhite,
    fontWeight: theme.fontWeight.medium,
  },
  buttonsContainer: {
    gap: theme.spacing.md,
    marginBottom: theme.spacing.xxl * 2,
  },
  button: {
    backgroundColor: theme.colors.textWhite,
    paddingVertical: theme.spacing.lg,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    ...theme.shadows.md,
  },
  buttonSecondary: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: theme.colors.textWhite,
  },
  buttonText: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.primary,
  },
  buttonTextSecondary: {
    color: theme.colors.textWhite,
  },
  footer: {
    alignItems: 'center',
  },
  footerText: {
    fontSize: theme.fontSize.sm,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
  },
});
