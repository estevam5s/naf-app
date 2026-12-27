import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Settings as SettingsIcon, Database, Download, Shield, Info } from 'lucide-react-native';
import { theme } from '@/constants/theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();

  const handleBackup = () => {
    Alert.alert(
      'Backup do Sistema',
      'O backup de todas as informações será iniciado. Este processo pode levar alguns minutos.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Iniciar Backup',
          onPress: () => {
            Alert.alert('Sucesso', 'Backup iniciado com sucesso!');
          },
        },
      ]
    );
  };

  const handleExportData = () => {
    Alert.alert(
      'Exportar Dados',
      'Os dados do sistema serão exportados em formato CSV.',
      [{ text: 'OK' }]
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
        <Text style={styles.headerTitle}>Configurações</Text>
        <Text style={styles.headerSubtitle}>
          Gerenciamento do sistema
        </Text>
      </LinearGradient>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Backup e Dados</Text>

          <TouchableOpacity style={styles.settingCard} onPress={handleBackup}>
            <View style={[styles.iconContainer, { backgroundColor: '#4F46E515' }]}>
              <Database size={24} color={theme.colors.primary} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Fazer Backup</Text>
              <Text style={styles.settingDescription}>
                Backup completo de todas as tabelas e dados
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingCard} onPress={handleExportData}>
            <View style={[styles.iconContainer, { backgroundColor: '#10B98115' }]}>
              <Download size={24} color={theme.colors.secondary} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Exportar Dados</Text>
              <Text style={styles.settingDescription}>
                Exportar dados em formato CSV
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sistema</Text>

          <View style={styles.infoCard}>
            <View style={[styles.iconContainer, { backgroundColor: '#8B5CF615' }]}>
              <Info size={24} color={theme.colors.accent} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Versão do Sistema</Text>
              <Text style={styles.settingDescription}>v1.0.0</Text>
            </View>
          </View>

          <View style={styles.infoCard}>
            <View style={[styles.iconContainer, { backgroundColor: '#F59E0B15' }]}>
              <Shield size={24} color={theme.colors.warning} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Segurança</Text>
              <Text style={styles.settingDescription}>
                Sistema protegido com autenticação SHA-256
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            NAF Digital - Sistema de Gestão Acadêmica
          </Text>
          <Text style={styles.footerSubtext}>
            © 2025 Todos os direitos reservados
          </Text>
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
  section: {
    marginBottom: theme.spacing.xl,
  },
  sectionTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  settingCard: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.sm,
    ...theme.shadows.sm,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  settingInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  settingTitle: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  settingDescription: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  footer: {
    alignItems: 'center',
    marginTop: theme.spacing.xxl,
    paddingTop: theme.spacing.xl,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  footerText: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  footerSubtext: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textLight,
  },
});
