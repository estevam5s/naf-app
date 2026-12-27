import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Modal,
  TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Calendar,
  Clock,
  MapPin,
  User,
  Star,
  CheckCircle,
  X,
  Filter,
} from 'lucide-react-native';
import { theme } from '@/constants/theme';
import { useStudentAuth } from '@/contexts/StudentAuthContext';
import { supabase } from '@/lib/supabase';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

type AppointmentStatus = 'PENDENTE' | 'CONFIRMADO' | 'EM_ANDAMENTO' | 'CONCLUIDO' | 'CANCELADO';

interface FiscalAppointment {
  id: string;
  protocol: string | null;
  client_name: string;
  client_phone: string;
  client_email: string;
  service_type: string;
  service_title: string;
  service_category: string;
  preferred_date: string | null;
  preferred_time: string | null;
  status: AppointmentStatus;
  urgency_level: 'BAIXA' | 'NORMAL' | 'ALTA' | 'URGENTE';
  assigned_student_id: string | null;
  assigned_student_email: string | null;
  client_satisfaction_rating: number | null;
  address_city: string;
  address_state: string;
  client_notes: string | null;
  internal_notes: string | null;
  completed_at: string | null;
}

const statusConfig: Record<AppointmentStatus, { label: string; color: string }> = {
  PENDENTE: { label: 'Pendente', color: '#6B7280' },
  CONFIRMADO: { label: 'Confirmado', color: '#3B82F6' },
  EM_ANDAMENTO: { label: 'Em Andamento', color: '#F59E0B' },
  CONCLUIDO: { label: 'Concluído', color: '#10B981' },
  CANCELADO: { label: 'Cancelado', color: '#EF4444' },
};

export default function AppointmentsScreen() {
  const insets = useSafeAreaInsets();
  const { student } = useStudentAuth();
  const [appointments, setAppointments] = useState<FiscalAppointment[]>([]);
  const [filteredAppointments, setFilteredAppointments] = useState<FiscalAppointment[]>([]);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [selectedStatus, setSelectedStatus] = useState<AppointmentStatus | 'ALL'>('ALL');
  const [showRatingModal, setShowRatingModal] = useState<boolean>(false);
  const [selectedAppointment, setSelectedAppointment] = useState<FiscalAppointment | null>(null);
  const [rating, setRating] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>('');

  useEffect(() => {
    fetchAppointments();
  }, []);

  useEffect(() => {
    filterAppointments();
  }, [appointments, selectedStatus]);

  const fetchAppointments = async () => {
    if (!student) return;

    try {
      console.log('[APPOINTMENTS] Fetching for student:', student.id, student.email);
      
      const { data, error } = await supabase
        .from('fiscal_appointments')
        .select('*')
        .or(`assigned_student_id.eq.${student.id},assigned_student_email.eq.${student.email}`)
        .order('preferred_date', { ascending: false });

      if (error) {
        console.error('[APPOINTMENTS] Error fetching:', error);
        return;
      }

      console.log('[APPOINTMENTS] Found:', data?.length || 0, 'appointments');
      setAppointments(data || []);
    } catch (error) {
      console.error('[APPOINTMENTS] Error:', error);
    }
  };

  const filterAppointments = () => {
    if (selectedStatus === 'ALL') {
      setFilteredAppointments(appointments);
    } else {
      setFilteredAppointments(
        appointments.filter(a => a.status === selectedStatus)
      );
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAppointments();
    setRefreshing(false);
  };

  const handleStartAppointment = async (appointmentId: string) => {
    try {
      console.log('[APPOINTMENTS] Starting appointment:', appointmentId);
      
      const { error } = await supabase
        .from('fiscal_appointments')
        .update({ 
          status: 'EM_ANDAMENTO',
          updated_at: new Date().toISOString()
        })
        .eq('id', appointmentId);
      
      if (error) {
        console.error('[APPOINTMENTS] Error starting:', error);
        return;
      }
      
      await fetchAppointments();
    } catch (error) {
      console.error('[APPOINTMENTS] Error starting appointment:', error);
    }
  };

  const handleCompleteAppointment = (appointment: FiscalAppointment) => {
    setSelectedAppointment(appointment);
    setShowRatingModal(true);
  };

  const submitRating = async () => {
    if (!selectedAppointment || rating === 0) return;

    try {
      console.log('[APPOINTMENTS] Submitting rating:', rating);
      
      const { error } = await supabase
        .from('fiscal_appointments')
        .update({
          status: 'CONCLUIDO',
          client_satisfaction_rating: rating,
          completed_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        } as any)
        .eq('id', selectedAppointment.id);

      if (error) {
        console.error('[APPOINTMENTS] Error submitting rating:', error);
        return;
      }

      setShowRatingModal(false);
      setRating(0);
      setFeedback('');
      setSelectedAppointment(null);
      await fetchAppointments();
    } catch (error) {
      console.error('[APPOINTMENTS] Error submitting rating:', error);
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#4F46E5', '#7C3AED']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + theme.spacing.lg }]}
      >
        <Text style={styles.headerTitle}>Atendimentos</Text>
        <Text style={styles.headerSubtitle}>
          Gerencie seus atendimentos
        </Text>
      </LinearGradient>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterContainer}
        contentContainerStyle={styles.filterContent}
      >
        <TouchableOpacity
          style={[
            styles.filterChip,
            selectedStatus === 'ALL' && styles.filterChipActive,
          ]}
          onPress={() => setSelectedStatus('ALL')}
        >
          <Filter size={16} color={selectedStatus === 'ALL' ? theme.colors.textWhite : theme.colors.text} />
          <Text
            style={[
              styles.filterChipText,
              selectedStatus === 'ALL' && styles.filterChipTextActive,
            ]}
          >
            Todos
          </Text>
        </TouchableOpacity>

        {Object.entries(statusConfig).map(([status, config]) => (
          <TouchableOpacity
            key={status}
            style={[
              styles.filterChip,
              selectedStatus === status && styles.filterChipActive,
            ]}
            onPress={() => setSelectedStatus(status as AppointmentStatus)}
          >
            <Text
              style={[
                styles.filterChipText,
                selectedStatus === status && styles.filterChipTextActive,
              ]}
            >
              {config.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {filteredAppointments.length === 0 ? (
          <View style={styles.emptyState}>
            <Calendar size={48} color={theme.colors.textLight} />
            <Text style={styles.emptyStateText}>
              Nenhum atendimento encontrado
            </Text>
          </View>
        ) : (
          filteredAppointments.map(appointment => (
            <View key={appointment.id} style={styles.appointmentCard}>
              <View style={styles.appointmentHeader}>
                <View style={styles.appointmentProtocol}>
                  <Text style={styles.protocolText}>
                    #{appointment.protocol}
                  </Text>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: `${statusConfig[appointment.status].color}15` },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      { color: statusConfig[appointment.status].color },
                    ]}
                  >
                    {statusConfig[appointment.status].label}
                  </Text>
                </View>
              </View>

              <View style={styles.appointmentInfo}>
                <View style={styles.infoRow}>
                  <User size={16} color={theme.colors.textSecondary} />
                  <Text style={styles.infoText}>{appointment.client_name}</Text>
                </View>
                
                {appointment.preferred_date && (
                  <View style={styles.infoRow}>
                    <Calendar size={16} color={theme.colors.textSecondary} />
                    <Text style={styles.infoText}>
                      {format(new Date(appointment.preferred_date), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                    </Text>
                  </View>
                )}

                {appointment.preferred_time && (
                  <View style={styles.infoRow}>
                    <Clock size={16} color={theme.colors.textSecondary} />
                    <Text style={styles.infoText}>{appointment.preferred_time}</Text>
                  </View>
                )}

                <View style={styles.infoRow}>
                  <MapPin size={16} color={theme.colors.textSecondary} />
                  <Text style={styles.infoText}>{appointment.service_title}</Text>
                </View>
              </View>

              {(appointment.status === 'PENDENTE' || appointment.status === 'CONFIRMADO') && (
                <TouchableOpacity
                  style={[styles.actionButton, { backgroundColor: theme.colors.warning }]}
                  onPress={() => handleStartAppointment(appointment.id)}
                >
                  <Text style={styles.actionButtonText}>Iniciar Atendimento</Text>
                </TouchableOpacity>
              )}

              {appointment.status === 'EM_ANDAMENTO' && (
                <TouchableOpacity
                  style={[styles.actionButton, { backgroundColor: theme.colors.success }]}
                  onPress={() => handleCompleteAppointment(appointment)}
                >
                  <CheckCircle size={20} color={theme.colors.textWhite} />
                  <Text style={styles.actionButtonText}>Concluir e Avaliar</Text>
                </TouchableOpacity>
              )}

              {appointment.status === 'CONCLUIDO' && appointment.client_satisfaction_rating && (
                <View style={styles.ratingContainer}>
                  <Text style={styles.ratingLabel}>Avaliação:</Text>
                  <View style={styles.stars}>
                    {[1, 2, 3, 4, 5].map(star => (
                      <Star
                        key={star}
                        size={16}
                        color={theme.colors.warning}
                        fill={star <= (appointment.client_satisfaction_rating || 0) ? theme.colors.warning : 'transparent'}
                      />
                    ))}
                  </View>
                </View>
              )}
            </View>
          ))
        )}
      </ScrollView>

      <Modal
        visible={showRatingModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowRatingModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Avaliar Atendimento</Text>
              <TouchableOpacity onPress={() => setShowRatingModal(false)}>
                <X size={24} color={theme.colors.text} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalSubtitle}>
              Como você avalia o atendimento?
            </Text>

            <View style={styles.starsContainer}>
              {[1, 2, 3, 4, 5].map(star => (
                <TouchableOpacity
                  key={star}
                  onPress={() => setRating(star)}
                >
                  <Star
                    size={40}
                    color={theme.colors.warning}
                    fill={star <= rating ? theme.colors.warning : 'transparent'}
                  />
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              style={styles.feedbackInput}
              placeholder="Comentários adicionais (opcional)"
              placeholderTextColor={theme.colors.textLight}
              value={feedback}
              onChangeText={setFeedback}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />

            <TouchableOpacity
              style={[
                styles.submitButton,
                rating === 0 && styles.submitButtonDisabled,
              ]}
              onPress={submitRating}
              disabled={rating === 0}
            >
              <Text style={styles.submitButtonText}>Enviar Avaliação</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  headerTitle: {
    fontSize: theme.fontSize.xxxl,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.textWhite,
    marginBottom: theme.spacing.xs,
  },
  headerSubtitle: {
    fontSize: theme.fontSize.md,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  filterContainer: {
    maxHeight: 60,
    paddingVertical: theme.spacing.md,
  },
  filterContent: {
    paddingHorizontal: theme.spacing.xl,
    gap: theme.spacing.sm,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  filterChipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  filterChipText: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
  },
  filterChipTextActive: {
    color: theme.colors.textWhite,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: theme.spacing.xl,
    paddingBottom: theme.spacing.xxl,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.xxl * 2,
  },
  emptyStateText: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textLight,
    marginTop: theme.spacing.md,
  },
  appointmentCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    ...theme.shadows.md,
  },
  appointmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  appointmentProtocol: {
    backgroundColor: theme.colors.background,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  protocolText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.textSecondary,
  },
  statusBadge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  statusText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.semibold,
  },
  appointmentInfo: {
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  infoText: {
    fontSize: theme.fontSize.md,
    color: theme.colors.text,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    marginTop: theme.spacing.sm,
  },
  actionButtonText: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.textWhite,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.sm,
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  ratingLabel: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    fontWeight: theme.fontWeight.semibold,
  },
  stars: {
    flexDirection: 'row',
    gap: theme.spacing.xs,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: theme.borderRadius.xl,
    borderTopRightRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  modalTitle: {
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
  },
  modalSubtitle: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.lg,
  },
  starsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.xl,
  },
  feedbackInput: {
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    fontSize: theme.fontSize.md,
    color: theme.colors.text,
    marginBottom: theme.spacing.lg,
    minHeight: 100,
  },
  submitButton: {
    backgroundColor: theme.colors.primary,
    paddingVertical: theme.spacing.lg,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.textWhite,
  },
});
