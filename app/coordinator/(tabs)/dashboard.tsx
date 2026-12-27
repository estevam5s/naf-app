import React, { useEffect, useState } from 'react';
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
  Users,
  Calendar,
  CheckCircle,
  TrendingUp,
  LogOut,
  UserCheck,
  Clock,
  Star,
  PieChart as PieChartIcon,
  BarChart3,
} from 'lucide-react-native';
import { theme } from '@/constants/theme';
import { useCoordinatorAuth } from '@/contexts/CoordinatorAuthContext';
import { supabase } from '@/lib/supabase';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

interface DashboardStats {
  totalStudents: number;
  activeStudents: number;
  totalAppointments: number;
  completedAppointments: number;
  pendingAppointments: number;
  averageRating: number;
}

interface StudentAppointment {
  student_name: string;
  student_email: string;
  total_appointments: number;
  completed_appointments: number;
  average_rating: number;
}

export default function CoordinatorDashboardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { coordinator, logout } = useCoordinatorAuth();
  const [stats, setStats] = useState<DashboardStats>({
    totalStudents: 0,
    activeStudents: 0,
    totalAppointments: 0,
    completedAppointments: 0,
    pendingAppointments: 0,
    averageRating: 0,
  });
  const [studentAppointments, setStudentAppointments] = useState<StudentAppointment[]>([]);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const { data: students } = await supabase
        .from('students')
        .select('id, status, email');

      const { data: appointments } = await supabase
        .from('fiscal_appointments')
        .select('id, status, assigned_student_email, client_satisfaction_rating');

      const { data: feedbacks } = await supabase
        .from('fiscal_appointment_feedbacks')
        .select('rating, student_id, appointment_id');

      if (students) {
        const active = students.filter(s => s.status === 'ATIVO');
        setStats(prev => ({
          ...prev,
          totalStudents: students.length,
          activeStudents: active.length,
        }));
      }

      if (appointments) {
        const completed = appointments.filter(a => a.status === 'CONCLUIDO');
        const pending = appointments.filter(
          a => a.status === 'PENDENTE' || a.status === 'CONFIRMADO' || a.status === 'EM_ANDAMENTO'
        );
        
        let totalRating = 0;
        let ratingCount = 0;

        completed.forEach(apt => {
          if (apt.client_satisfaction_rating) {
            totalRating += apt.client_satisfaction_rating;
            ratingCount++;
          }
        });

        if (feedbacks) {
          feedbacks.forEach(fb => {
            if (fb.rating) {
              totalRating += fb.rating;
              ratingCount++;
            }
          });
        }

        const avgRating = ratingCount > 0 ? totalRating / ratingCount : 0;

        setStats(prev => ({
          ...prev,
          totalAppointments: appointments.length,
          completedAppointments: completed.length,
          pendingAppointments: pending.length,
          averageRating: avgRating,
        }));

        const studentStats: { [key: string]: StudentAppointment } = {};
        
        appointments.forEach(apt => {
          if (apt.assigned_student_email) {
            if (!studentStats[apt.assigned_student_email]) {
              studentStats[apt.assigned_student_email] = {
                student_email: apt.assigned_student_email,
                student_name: '',
                total_appointments: 0,
                completed_appointments: 0,
                average_rating: 0,
              };
            }
            
            studentStats[apt.assigned_student_email].total_appointments++;
            
            if (apt.status === 'CONCLUIDO') {
              studentStats[apt.assigned_student_email].completed_appointments++;
            }
          }
        });

        if (students) {
          Object.keys(studentStats).forEach(email => {
            const student = students.find(s => s.email === email);
            if (student) {
              studentStats[email].student_name = student.email;
            }
          });
        }

        setStudentAppointments(Object.values(studentStats));
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
  };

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
        colors={['#7C3AED', '#8B5CF6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + theme.spacing.lg }]}
      >
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.greeting}>Dashboard do Coordenador</Text>
            <Text style={styles.headerSubtitle}>Visão geral do sistema</Text>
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
          <View style={styles.statsGrid}>
            <View style={[styles.statCard, { backgroundColor: '#8B5CF6' }]}>
              <View style={styles.statIcon}>
                <Users size={24} color={theme.colors.textWhite} />
              </View>
              <Text style={styles.statValue}>{stats.totalStudents}</Text>
              <Text style={styles.statLabel}>Total Estudantes</Text>
            </View>

            <View style={[styles.statCard, { backgroundColor: '#10B981' }]}>
              <View style={styles.statIcon}>
                <UserCheck size={24} color={theme.colors.textWhite} />
              </View>
              <Text style={styles.statValue}>{stats.activeStudents}</Text>
              <Text style={styles.statLabel}>Estudantes Ativos</Text>
            </View>

            <View style={[styles.statCard, { backgroundColor: '#4F46E5' }]}>
              <View style={styles.statIcon}>
                <Calendar size={24} color={theme.colors.textWhite} />
              </View>
              <Text style={styles.statValue}>{stats.totalAppointments}</Text>
              <Text style={styles.statLabel}>Total Atendimentos</Text>
            </View>

            <View style={[styles.statCard, { backgroundColor: '#F59E0B' }]}>
              <View style={styles.statIcon}>
                <Clock size={24} color={theme.colors.textWhite} />
              </View>
              <Text style={styles.statValue}>{stats.pendingAppointments}</Text>
              <Text style={styles.statLabel}>Pendentes</Text>
            </View>

            <View style={[styles.statCard, { backgroundColor: '#10B981' }]}>
              <View style={styles.statIcon}>
                <CheckCircle size={24} color={theme.colors.textWhite} />
              </View>
              <Text style={styles.statValue}>{stats.completedAppointments}</Text>
              <Text style={styles.statLabel}>Concluídos</Text>
            </View>

            <View style={[styles.statCard, { backgroundColor: '#EF4444' }]}>
              <View style={styles.statIcon}>
                <Star size={24} color={theme.colors.textWhite} />
              </View>
              <Text style={styles.statValue}>{stats.averageRating.toFixed(1)}</Text>
              <Text style={styles.statLabel}>Avaliação Média</Text>
            </View>
          </View>

          {Platform.OS !== 'web' && (
            <>
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Distribuição de Atendimentos</Text>
                <View style={styles.chartContainer}>
                  <View style={styles.chartPlaceholder}>
                    <PieChartIcon size={48} color={theme.colors.accent} />
                    <Text style={styles.chartPlaceholderText}>
                      Gráfico disponível apenas no app mobile
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Performance Mensal</Text>
                <View style={styles.chartContainer}>
                  <View style={styles.chartPlaceholder}>
                    <BarChart3 size={48} color={theme.colors.accent} />
                    <Text style={styles.chartPlaceholderText}>
                      Gráfico disponível apenas no app mobile
                    </Text>
                  </View>
                </View>
              </View>
            </>
          )}

          {studentAppointments.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Estudantes com Atendimentos</Text>
              {studentAppointments.slice(0, 5).map((student, index) => (
                <View key={index} style={styles.studentAppointmentCard}>
                  <View style={styles.studentAppointmentInfo}>
                    <Text style={styles.studentAppointmentName}>{student.student_email}</Text>
                    <Text style={styles.studentAppointmentStats}>
                      Total: {student.total_appointments} | Concluídos: {student.completed_appointments}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          <View style={styles.quickActions}>
            <Text style={styles.sectionTitle}>Ações Rápidas</Text>
            <View style={styles.actionsGrid}>
              <TouchableOpacity
                style={styles.actionCard}
                onPress={() => router.push('/coordinator/(tabs)/students')}
              >
                <View style={[styles.actionIcon, { backgroundColor: '#8B5CF615' }]}>
                  <Users size={28} color={theme.colors.accent} />
                </View>
                <Text style={styles.actionLabel}>Gerenciar Estudantes</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionCard}
                onPress={() => router.push('/coordinator/(tabs)/reports')}
              >
                <View style={[styles.actionIcon, { backgroundColor: '#4F46E515' }]}>
                  <TrendingUp size={28} color={theme.colors.primary} />
                </View>
                <Text style={styles.actionLabel}>Relatórios</Text>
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
    gap: theme.spacing.md,
    marginBottom: theme.spacing.xl,
  },
  statCard: {
    flex: 1,
    minWidth: (width - theme.spacing.xl * 2 - theme.spacing.md) / 2,
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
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
    padding: theme.spacing.lg,
    ...theme.shadows.sm,
    alignItems: 'center',
  },
  chart: {
    borderRadius: theme.borderRadius.md,
  },
  noDataText: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textLight,
    textAlign: 'center',
    paddingVertical: theme.spacing.xxl,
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
  studentAppointmentCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    borderLeftWidth: 3,
    borderLeftColor: theme.colors.accent,
    ...theme.shadows.sm,
  },
  studentAppointmentInfo: {
    flex: 1,
  },
  studentAppointmentName: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  studentAppointmentStats: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
  },
});
