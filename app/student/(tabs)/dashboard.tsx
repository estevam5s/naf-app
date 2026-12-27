import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Calendar,
  CheckCircle,
  Clock,
  TrendingUp,
  Users,
  Star,
  LogOut,
  MessageSquare,
  Target,
  BarChart3,
} from 'lucide-react-native';
import { theme } from '@/constants/theme';
import { useStudentAuth } from '@/contexts/StudentAuthContext';
import { supabase } from '@/lib/supabase';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

interface DashboardStats {
  totalAttendances: number;
  completedAttendances: number;
  pendingAttendances: number;
  inProgressAttendances: number;
  averageRating: number;
  feedbackCount: number;
  completionRate: number;
  thisMonthAttendances: number;
}

export default function StudentDashboardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { student, logout } = useStudentAuth();
  const [stats, setStats] = useState<DashboardStats>({
    totalAttendances: 0,
    completedAttendances: 0,
    pendingAttendances: 0,
    inProgressAttendances: 0,
    averageRating: 0,
    feedbackCount: 0,
    completionRate: 0,
    thisMonthAttendances: 0,
  });
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const fetchDashboardData = useCallback(async () => {
    if (!student) return;

    try {
      console.log('[DASHBOARD] Fetching data for student:', student.id, student.email);
      
      const { data: appointments, error } = await supabase
        .from('fiscal_appointments')
        .select('*')
        .or(`assigned_student_id.eq.${student.id},assigned_student_email.eq.${student.email}`);

      if (error) {
        console.error('[DASHBOARD] Error fetching appointments:', error);
        return;
      }

      console.log('[DASHBOARD] Found appointments:', appointments?.length || 0);

      const { data: feedbacks, error: feedbackError } = await supabase
        .from('fiscal_appointment_feedbacks')
        .select('*')
        .eq('student_id', student.id);

      if (feedbackError) {
        console.error('[DASHBOARD] Error fetching feedbacks:', feedbackError);
      }

      console.log('[DASHBOARD] Found feedbacks:', feedbacks?.length || 0);

      if (appointments) {
        const completed = appointments.filter(a => a.status === 'CONCLUIDO');
        const pending = appointments.filter(
          a => a.status === 'PENDENTE' || a.status === 'CONFIRMADO'
        );
        const inProgress = appointments.filter(a => a.status === 'EM_ANDAMENTO');
        
        const now = new Date();
        const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const thisMonth = appointments.filter(
          a => new Date(a.created_at) >= firstDayOfMonth
        );
        
        let avgRating = 0;
        if (feedbacks && feedbacks.length > 0) {
          const ratingsSum = feedbacks.reduce((sum, f) => sum + (f.rating || 0), 0);
          avgRating = ratingsSum / feedbacks.length;
        } else if (completed.length > 0) {
          const ratingsSum = completed.reduce(
            (sum, a) => sum + (a.client_satisfaction_rating || 0),
            0
          );
          avgRating = ratingsSum / completed.length;
        }

        const completionRate = appointments.length > 0 
          ? (completed.length / appointments.length) * 100 
          : 0;

        setStats({
          totalAttendances: appointments.length,
          completedAttendances: completed.length,
          pendingAttendances: pending.length,
          inProgressAttendances: inProgress.length,
          averageRating: avgRating,
          feedbackCount: feedbacks?.length || 0,
          completionRate: completionRate,
          thisMonthAttendances: thisMonth.length,
        });
      }
    } catch (error) {
      console.error('[DASHBOARD] Error fetching dashboard data:', error);
    }
  }, [student]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchDashboardData();
    setRefreshing(false);
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/');
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#4F46E5', '#7C3AED']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + theme.spacing.lg }]}
      >
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.greeting}>Olá, {student?.name?.split(' ')[0] || 'Estudante'}</Text>
            <Text style={styles.headerSubtitle}>Bem-vindo ao seu painel</Text>
          </View>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <LogOut size={24} color={theme.colors.textWhite} />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.content}>
          <Text style={styles.sectionTitle}>Estatísticas Gerais</Text>
          <View style={styles.statsGrid}>
            <View style={[styles.statCard, { backgroundColor: '#4F46E5' }]}>
              <View style={styles.statIcon}>
                <Calendar size={24} color={theme.colors.textWhite} />
              </View>
              <Text style={styles.statValue}>{stats.totalAttendances}</Text>
              <Text style={styles.statLabel}>Total de Atendimentos</Text>
            </View>

            <View style={[styles.statCard, { backgroundColor: '#10B981' }]}>
              <View style={styles.statIcon}>
                <CheckCircle size={24} color={theme.colors.textWhite} />
              </View>
              <Text style={styles.statValue}>{stats.completedAttendances}</Text>
              <Text style={styles.statLabel}>Concluídos</Text>
            </View>

            <View style={[styles.statCard, { backgroundColor: '#F59E0B' }]}>
              <View style={styles.statIcon}>
                <Clock size={24} color={theme.colors.textWhite} />
              </View>
              <Text style={styles.statValue}>{stats.pendingAttendances}</Text>
              <Text style={styles.statLabel}>Pendentes</Text>
            </View>

            <View style={[styles.statCard, { backgroundColor: '#3B82F6' }]}>
              <View style={styles.statIcon}>
                <TrendingUp size={24} color={theme.colors.textWhite} />
              </View>
              <Text style={styles.statValue}>{stats.inProgressAttendances}</Text>
              <Text style={styles.statLabel}>Em Andamento</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Performance e Avaliações</Text>
          <View style={styles.statsGrid}>
            <View style={[styles.statCard, { backgroundColor: '#8B5CF6' }]}>
              <View style={styles.statIcon}>
                <Star size={24} color={theme.colors.textWhite} />
              </View>
              <Text style={styles.statValue}>{stats.averageRating.toFixed(1)}</Text>
              <Text style={styles.statLabel}>Avaliação Média</Text>
            </View>

            <View style={[styles.statCard, { backgroundColor: '#EC4899' }]}>
              <View style={styles.statIcon}>
                <MessageSquare size={24} color={theme.colors.textWhite} />
              </View>
              <Text style={styles.statValue}>{stats.feedbackCount}</Text>
              <Text style={styles.statLabel}>Feedbacks Recebidos</Text>
            </View>

            <View style={[styles.statCard, { backgroundColor: '#14B8A6' }]}>
              <View style={styles.statIcon}>
                <Target size={24} color={theme.colors.textWhite} />
              </View>
              <Text style={styles.statValue}>{stats.completionRate.toFixed(0)}%</Text>
              <Text style={styles.statLabel}>Taxa de Conclusão</Text>
            </View>

            <View style={[styles.statCard, { backgroundColor: '#F97316' }]}>
              <View style={styles.statIcon}>
                <BarChart3 size={24} color={theme.colors.textWhite} />
              </View>
              <Text style={styles.statValue}>{stats.thisMonthAttendances}</Text>
              <Text style={styles.statLabel}>Atendimentos Este Mês</Text>
            </View>
          </View>

          {Platform.OS !== 'web' && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Performance Mensal</Text>
              <View style={styles.chartContainer}>
                <View style={styles.chartPlaceholder}>
                  <TrendingUp size={48} color={theme.colors.primary} />
                  <Text style={styles.chartPlaceholderText}>
                    Gráfico disponível apenas no app mobile
                  </Text>
                </View>
              </View>
            </View>
          )}

          <View style={styles.quickActions}>
            <Text style={styles.sectionTitle}>Ações Rápidas</Text>
            <View style={styles.actionsGrid}>
              <TouchableOpacity
                style={styles.actionCard}
                onPress={() => router.push('/student/(tabs)/appointments')}
              >
                <View style={[styles.actionIcon, { backgroundColor: '#4F46E515' }]}>
                  <Calendar size={28} color={theme.colors.primary} />
                </View>
                <Text style={styles.actionLabel}>Atendimentos</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionCard}
                onPress={() => router.push('/student/(tabs)/trainings')}
              >
                <View style={[styles.actionIcon, { backgroundColor: '#10B98115' }]}>
                  <TrendingUp size={28} color={theme.colors.secondary} />
                </View>
                <Text style={styles.actionLabel}>Treinamentos</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionCard}
                onPress={() => router.push('/student/(tabs)/profile')}
              >
                <View style={[styles.actionIcon, { backgroundColor: '#8B5CF615' }]}>
                  <Users size={28} color={theme.colors.accent} />
                </View>
                <Text style={styles.actionLabel}>Perfil</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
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
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: theme.fontSize.xxl,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.textWhite,
    marginBottom: theme.spacing.xs,
  },
  headerSubtitle: {
    fontSize: theme.fontSize.md,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  logoutButton: {
    width: 44,
    height: 44,
    borderRadius: theme.borderRadius.md,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: theme.spacing.xl,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.xl,
  },
  statCard: {
    width: (width - theme.spacing.xl * 2 - theme.spacing.md) / 2,
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    marginBottom: theme.spacing.md,
    ...theme.shadows.md,
  },
  statIcon: {
    marginBottom: theme.spacing.sm,
  },
  statValue: {
    fontSize: theme.fontSize.xxxl,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.textWhite,
    marginBottom: theme.spacing.xs,
  },
  statLabel: {
    fontSize: theme.fontSize.sm,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  section: {
    marginBottom: theme.spacing.xl,
  },
  sectionTitle: {
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  chartContainer: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    ...theme.shadows.sm,
  },
  chart: {
    borderRadius: theme.borderRadius.md,
  },
  chartPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.xxl,
    gap: theme.spacing.md,
  },
  chartPlaceholderText: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  quickActions: {
    marginBottom: theme.spacing.xl,
  },
  actionsGrid: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  actionCard: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center',
    ...theme.shadows.sm,
  },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  actionLabel: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
    textAlign: 'center',
  },
});
