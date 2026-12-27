import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BookOpen, Clock, Award, PlayCircle, CheckCircle } from 'lucide-react-native';
import { theme } from '@/constants/theme';
import { useStudentAuth } from '@/contexts/StudentAuthContext';
import { supabase } from '@/lib/supabase';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface Training {
  id: string;
  title: string;
  description: string | null;
  duration_minutes: number;
  difficulty: 'BÁSICO' | 'INTERMEDIÁRIO' | 'AVANÇADO';
  topics: string[];
  is_mandatory: boolean;
}

interface TrainingProgress {
  training_id: string;
  is_completed: boolean;
  score: number | null;
}

const difficultyColors = {
  'BÁSICO': '#10B981',
  'INTERMEDIÁRIO': '#F59E0B',
  'AVANÇADO': '#EF4444',
};

export default function TrainingsScreen() {
  const insets = useSafeAreaInsets();
  const { student } = useStudentAuth();
  const [trainings, setTrainings] = useState<Training[]>([]);
  const [progress, setProgress] = useState<Record<string, TrainingProgress>>({});
  const [refreshing, setRefreshing] = useState<boolean>(false);

  useEffect(() => {
    fetchTrainings();
  }, []);

  const fetchTrainings = async () => {
    if (!student) return;

    try {
      const { data: trainingsData } = await supabase
        .from('trainings')
        .select('*')
        .eq('is_active', true)
        .order('difficulty', { ascending: true });

      const { data: progressData } = await supabase
        .from('student_training_progress')
        .select('*')
        .eq('student_id', student.id);

      if (trainingsData) {
        setTrainings(trainingsData);
      }

      if (progressData) {
        const progressMap: Record<string, TrainingProgress> = {};
        progressData.forEach(p => {
          if (p.training_id) {
            progressMap[p.training_id] = p;
          }
        });
        setProgress(progressMap);
      }
    } catch (error) {
      console.error('Error fetching trainings:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchTrainings();
    setRefreshing(false);
  };

  const handleStartTraining = async (trainingId: string) => {
    try {
      await supabase.from('student_training_progress').insert({
        student_id: student?.id,
        training_id: trainingId,
        started_at: new Date().toISOString(),
        is_completed: false,
        attempts: 1,
        time_spent_minutes: 0,
      });

      await fetchTrainings();
    } catch (error) {
      console.error('Error starting training:', error);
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
        <Text style={styles.headerTitle}>Treinamentos NAF</Text>
        <Text style={styles.headerSubtitle}>
          Aprimore suas habilidades
        </Text>
      </LinearGradient>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {trainings.map(training => {
          const trainingProgress = progress[training.id];
          const isCompleted = trainingProgress?.is_completed || false;

          return (
            <View key={training.id} style={styles.trainingCard}>
              <View style={styles.trainingHeader}>
                <View style={styles.trainingTitleRow}>
                  <BookOpen size={24} color={theme.colors.primary} />
                  <Text style={styles.trainingTitle}>{training.title}</Text>
                </View>
                {training.is_mandatory && (
                  <View style={styles.mandatoryBadge}>
                    <Text style={styles.mandatoryText}>Obrigatório</Text>
                  </View>
                )}
              </View>

              {training.description && (
                <Text style={styles.trainingDescription}>
                  {training.description}
                </Text>
              )}

              <View style={styles.trainingMeta}>
                <View style={styles.metaItem}>
                  <Clock size={16} color={theme.colors.textSecondary} />
                  <Text style={styles.metaText}>
                    {training.duration_minutes} minutos
                  </Text>
                </View>

                <View
                  style={[
                    styles.difficultyBadge,
                    { backgroundColor: `${difficultyColors[training.difficulty]}15` },
                  ]}
                >
                  <Text
                    style={[
                      styles.difficultyText,
                      { color: difficultyColors[training.difficulty] },
                    ]}
                  >
                    {training.difficulty}
                  </Text>
                </View>
              </View>

              {training.topics && training.topics.length > 0 && (
                <View style={styles.topicsContainer}>
                  <Text style={styles.topicsLabel}>Tópicos:</Text>
                  <View style={styles.topicsList}>
                    {training.topics.slice(0, 3).map((topic, index) => (
                      <View key={index} style={styles.topicChip}>
                        <Text style={styles.topicText}>{topic}</Text>
                      </View>
                    ))}
                    {training.topics.length > 3 && (
                      <Text style={styles.moreTopics}>
                        +{training.topics.length - 3}
                      </Text>
                    )}
                  </View>
                </View>
              )}

              {isCompleted ? (
                <View style={styles.completedContainer}>
                  <CheckCircle size={20} color={theme.colors.success} />
                  <Text style={styles.completedText}>
                    Concluído {trainingProgress.score ? `- Nota: ${trainingProgress.score}` : ''}
                  </Text>
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.startButton}
                  onPress={() => handleStartTraining(training.id)}
                >
                  <PlayCircle size={20} color={theme.colors.textWhite} />
                  <Text style={styles.startButtonText}>
                    {trainingProgress ? 'Continuar' : 'Iniciar'} Treinamento
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          );
        })}

        {trainings.length === 0 && (
          <View style={styles.emptyState}>
            <Award size={48} color={theme.colors.textLight} />
            <Text style={styles.emptyStateText}>
              Nenhum treinamento disponível no momento
            </Text>
          </View>
        )}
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
  scrollView: {
    flex: 1,
  },
  content: {
    padding: theme.spacing.xl,
  },
  trainingCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    ...theme.shadows.md,
  },
  trainingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.sm,
  },
  trainingTitleRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  trainingTitle: {
    flex: 1,
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
  },
  mandatoryBadge: {
    backgroundColor: `${theme.colors.error}15`,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  mandatoryText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.error,
  },
  trainingDescription: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.md,
    lineHeight: 20,
  },
  trainingMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  metaText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  difficultyBadge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  difficultyText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.semibold,
  },
  topicsContainer: {
    marginBottom: theme.spacing.md,
  },
  topicsLabel: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  topicsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.xs,
    alignItems: 'center',
  },
  topicChip: {
    backgroundColor: theme.colors.background,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  topicText: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textSecondary,
  },
  moreTopics: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textLight,
    fontWeight: theme.fontWeight.semibold,
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.primary,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
  },
  startButtonText: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.textWhite,
  },
  completedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    backgroundColor: `${theme.colors.success}15`,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
  },
  completedText: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.success,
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
    textAlign: 'center',
  },
});
