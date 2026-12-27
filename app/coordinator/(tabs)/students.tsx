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
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Users, Plus, Search, Edit, Trash2, X, Mail, User, GraduationCap } from 'lucide-react-native';
import { theme } from '@/constants/theme';
import { supabase } from '@/lib/supabase';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as crypto from 'expo-crypto';

interface Student {
  id: string;
  name: string;
  email: string;
  course: string;
  semester: string;
  status: string;
  phone: string | null;
  registration_number: string | null;
  total_appointments?: number;
  completed_appointments?: number;
}

export default function StudentsManagementScreen() {
  const insets = useSafeAreaInsets();
  const [students, setStudents] = useState<Student[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    course: '',
    semester: '',
    phone: '',
    registration_number: '',
  });

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    filterStudents();
  }, [students, searchQuery]);

  const fetchStudents = async () => {
    try {
      const { data, error } = await supabase
        .from('students')
        .select('id, name, email, course, semester, status, phone, registration_number')
        .order('name', { ascending: true });

      if (error) {
        console.error('Error fetching students:', error);
        return;
      }

      const { data: appointments } = await supabase
        .from('fiscal_appointments')
        .select('id, status, assigned_student_email');

      const studentsWithAppointments = (data || []).map(student => {
        const studentAppointments = appointments?.filter(
          apt => apt.assigned_student_email === student.email
        ) || [];
        
        const completed = studentAppointments.filter(
          apt => apt.status === 'CONCLUIDO'
        ).length;

        return {
          ...student,
          total_appointments: studentAppointments.length,
          completed_appointments: completed,
        };
      });

      setStudents(studentsWithAppointments);
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const filterStudents = () => {
    if (!searchQuery.trim()) {
      setFilteredStudents(students);
    } else {
      const query = searchQuery.toLowerCase();
      setFilteredStudents(
        students.filter(
          s =>
            s.name.toLowerCase().includes(query) ||
            s.email.toLowerCase().includes(query) ||
            s.course.toLowerCase().includes(query)
        )
      );
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchStudents();
    setRefreshing(false);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      password: '',
      course: '',
      semester: '',
      phone: '',
      registration_number: '',
    });
    setSelectedStudent(null);
  };

  const handleAddStudent = async () => {
    if (!formData.name || !formData.email || !formData.password || !formData.course || !formData.semester) {
      Alert.alert('Erro', 'Preencha os campos obrigatórios');
      return;
    }

    try {
      const passwordHash = await crypto.digestStringAsync(
        crypto.CryptoDigestAlgorithm.SHA256,
        formData.password
      );

      const { error } = await supabase.from('students').insert({
        name: formData.name,
        email: formData.email.toLowerCase(),
        password_hash: passwordHash,
        course: formData.course,
        semester: formData.semester,
        phone: formData.phone || null,
        registration_number: formData.registration_number || null,
        status: 'ATIVO',
        university: 'Estácio',
        updated_at: new Date().toISOString(),
      });

      if (error) {
        Alert.alert('Erro', 'Não foi possível adicionar o estudante');
        console.error(error);
        return;
      }

      Alert.alert('Sucesso', 'Estudante adicionado com sucesso');
      setShowAddModal(false);
      resetForm();
      await fetchStudents();
    } catch (error) {
      console.error('Error adding student:', error);
      Alert.alert('Erro', 'Ocorreu um erro ao adicionar o estudante');
    }
  };

  const handleDeleteStudent = (student: Student) => {
    Alert.alert(
      'Confirmar Exclusão',
      `Deseja realmente excluir o estudante ${student.name}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await supabase
                .from('students')
                .delete()
                .eq('id', student.id);

              if (error) {
                Alert.alert('Erro', 'Não foi possível excluir o estudante');
                return;
              }

              Alert.alert('Sucesso', 'Estudante excluído com sucesso');
              await fetchStudents();
            } catch (error) {
              console.error('Error deleting student:', error);
              Alert.alert('Erro', 'Ocorreu um erro ao excluir o estudante');
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#7C3AED', '#8B5CF6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + theme.spacing.lg }]}
      >
        <Text style={styles.headerTitle}>Gerenciar Estudantes</Text>
        <Text style={styles.headerSubtitle}>
          {students.length} estudante{students.length !== 1 ? 's' : ''} cadastrado{students.length !== 1 ? 's' : ''}
        </Text>
      </LinearGradient>

      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Search size={20} color={theme.colors.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar estudantes..."
            placeholderTextColor={theme.colors.textLight}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => {
            resetForm();
            setShowAddModal(true);
          }}
        >
          <Plus size={24} color={theme.colors.textWhite} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {filteredStudents.map(student => (
          <View key={student.id} style={styles.studentCard}>
            <View style={styles.studentHeader}>
              <View style={styles.avatarContainer}>
                <User size={24} color={theme.colors.textWhite} />
              </View>
              <View style={styles.studentInfo}>
                <Text style={styles.studentName}>{student.name}</Text>
                <Text style={styles.studentEmail}>{student.email}</Text>
                <View style={styles.studentMeta}>
                  <Text style={styles.studentCourse}>{student.course}</Text>
                  <Text style={styles.studentSemester}>• {student.semester}</Text>
                </View>
                {student.total_appointments !== undefined && student.total_appointments > 0 && (
                  <View style={styles.appointmentStats}>
                    <Text style={styles.appointmentStatsText}>
                      Atendimentos: {student.completed_appointments}/{student.total_appointments}
                    </Text>
                  </View>
                )}
              </View>
            </View>

            <View style={styles.studentActions}>
              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: student.status === 'ATIVO' ? '#10B98115' : '#EF444415' },
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    { color: student.status === 'ATIVO' ? '#10B981' : '#EF4444' },
                  ]}
                >
                  {student.status}
                </Text>
              </View>
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: theme.colors.error }]}
                onPress={() => handleDeleteStudent(student)}
              >
                <Trash2 size={16} color={theme.colors.textWhite} />
              </TouchableOpacity>
            </View>
          </View>
        ))}

        {filteredStudents.length === 0 && (
          <View style={styles.emptyState}>
            <Users size={48} color={theme.colors.textLight} />
            <Text style={styles.emptyStateText}>
              {searchQuery ? 'Nenhum estudante encontrado' : 'Nenhum estudante cadastrado'}
            </Text>
          </View>
        )}
      </ScrollView>

      <Modal
        visible={showAddModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Adicionar Estudante</Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <X size={24} color={theme.colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll}>
              <View style={styles.modalForm}>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Nome Completo *</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.name}
                    onChangeText={(text) => setFormData({ ...formData, name: text })}
                    placeholder="Nome do estudante"
                    placeholderTextColor={theme.colors.textLight}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>E-mail *</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.email}
                    onChangeText={(text) => setFormData({ ...formData, email: text })}
                    placeholder="email@exemplo.com"
                    placeholderTextColor={theme.colors.textLight}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Senha *</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.password}
                    onChangeText={(text) => setFormData({ ...formData, password: text })}
                    placeholder="Senha de acesso"
                    placeholderTextColor={theme.colors.textLight}
                    secureTextEntry
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Curso *</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.course}
                    onChangeText={(text) => setFormData({ ...formData, course: text })}
                    placeholder="Ex: Ciências Contábeis"
                    placeholderTextColor={theme.colors.textLight}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Semestre *</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.semester}
                    onChangeText={(text) => setFormData({ ...formData, semester: text })}
                    placeholder="Ex: 5º Semestre"
                    placeholderTextColor={theme.colors.textLight}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Telefone</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.phone}
                    onChangeText={(text) => setFormData({ ...formData, phone: text })}
                    placeholder="(00) 00000-0000"
                    placeholderTextColor={theme.colors.textLight}
                    keyboardType="phone-pad"
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Matrícula</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.registration_number}
                    onChangeText={(text) => setFormData({ ...formData, registration_number: text })}
                    placeholder="Número de matrícula"
                    placeholderTextColor={theme.colors.textLight}
                  />
                </View>

                <TouchableOpacity
                  style={styles.submitButton}
                  onPress={handleAddStudent}
                >
                  <Plus size={20} color={theme.colors.textWhite} />
                  <Text style={styles.submitButtonText}>Adicionar Estudante</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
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
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing.md,
    ...theme.shadows.sm,
  },
  searchInput: {
    flex: 1,
    paddingVertical: theme.spacing.md,
    fontSize: theme.fontSize.md,
    color: theme.colors.text,
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.shadows.md,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: theme.spacing.xl,
  },
  studentCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    ...theme.shadows.md,
  },
  studentHeader: {
    flexDirection: 'row',
    marginBottom: theme.spacing.md,
  },
  avatarContainer: {
    width: 48,
    height: 48,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  studentEmail: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  studentMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  studentCourse: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textLight,
  },
  studentSemester: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textLight,
  },
  appointmentStats: {
    marginTop: theme.spacing.xs,
  },
  appointmentStatsText: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.accent,
    fontWeight: theme.fontWeight.semibold,
  },
  studentActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: theme.borderRadius.xl,
    borderTopRightRadius: theme.borderRadius.xl,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  modalTitle: {
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
  },
  modalScroll: {
    maxHeight: 600,
  },
  modalForm: {
    padding: theme.spacing.xl,
  },
  inputGroup: {
    marginBottom: theme.spacing.md,
  },
  inputLabel: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  input: {
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    fontSize: theme.fontSize.md,
    color: theme.colors.text,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.accent,
    paddingVertical: theme.spacing.lg,
    borderRadius: theme.borderRadius.md,
    marginTop: theme.spacing.lg,
  },
  submitButtonText: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.textWhite,
  },
});
