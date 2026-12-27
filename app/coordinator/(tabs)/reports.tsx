import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { FileText, Download, BarChart3, Users, Calendar } from 'lucide-react-native';
import { theme } from '@/constants/theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Alert } from 'react-native';

export default function ReportsScreen() {
  const insets = useSafeAreaInsets();

  const handleGenerateReport = (type: string) => {
    Alert.alert(
      'Gerar Relatório',
      `O relatório "${type}" será gerado e disponibilizado para download.`,
      [{ text: 'OK' }]
    );
  };

  const reports = [
    {
      title: 'Relatório de Atendimentos',
      description: 'Relatório completo de todos os atendimentos realizados',
      icon: Calendar,
      color: '#4F46E5',
    },
    {
      title: 'Relatório de Estudantes',
      description: 'Dados e estatísticas dos estudantes cadastrados',
      icon: Users,
      color: '#8B5CF6',
    },
    {
      title: 'Relatório de Performance',
      description: 'Análise de performance e métricas do sistema',
      icon: BarChart3,
      color: '#10B981',
    },
    {
      title: 'Relatório Geral',
      description: 'Visão geral de todas as informações do sistema',
      icon: FileText,
      color: '#F59E0B',
    },
  ];

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#7C3AED', '#8B5CF6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + theme.spacing.lg }]}
      >
        <Text style={styles.headerTitle}>Relatórios</Text>
        <Text style={styles.headerSubtitle}>
          Gere relatórios profissionais
        </Text>
      </LinearGradient>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {reports.map((report, index) => {
          const Icon = report.icon;
          return (
            <View key={index} style={styles.reportCard}>
              <View style={styles.reportHeader}>
                <View style={[styles.iconContainer, { backgroundColor: `${report.color}15` }]}>
                  <Icon size={24} color={report.color} />
                </View>
                <View style={styles.reportInfo}>
                  <Text style={styles.reportTitle}>{report.title}</Text>
                  <Text style={styles.reportDescription}>{report.description}</Text>
                </View>
              </View>

              <TouchableOpacity
                style={[styles.generateButton, { backgroundColor: report.color }]}
                onPress={() => handleGenerateReport(report.title)}
              >
                <Download size={18} color={theme.colors.textWhite} />
                <Text style={styles.generateButtonText}>Gerar Relatório</Text>
              </TouchableOpacity>
            </View>
          );
        })}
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
  reportCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    ...theme.shadows.md,
  },
  reportHeader: {
    flexDirection: 'row',
    marginBottom: theme.spacing.md,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  reportInfo: {
    flex: 1,
  },
  reportTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  reportDescription: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    lineHeight: 20,
  },
  generateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
  },
  generateButtonText: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.textWhite,
  },
});
