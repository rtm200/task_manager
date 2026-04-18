import React, { useState } from 'react';
import {
  StyleSheet, View, TextInput, TouchableOpacity,
  useColorScheme, Alert, ActivityIndicator
} from 'react-native';
import { Colors } from '@/constants/theme';
import { useTasks } from '@/constants/TaskContext';
import { ThemedText } from '@/components/themed-text';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

type SyncResult = {
  direction: 'upload' | 'download';
  inserted: number;
  updated: number;
} | null;

export default function SyncScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const { exportToWeb, importFromWeb } = useTasks();

  const [ip, setIp] = useState('192.168.1.');
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastResult, setLastResult] = useState<SyncResult>(null);

  const handleExport = async () => {
    if (!ip) return;
    setIsSyncing(true);
    setLastResult(null);
    const result = await exportToWeb(ip);
    setIsSyncing(false);
    if (result.success) {
      setLastResult({ direction: 'upload', inserted: result.inserted, updated: result.updated });
      Alert.alert(
        'Upload Complete',
        `✅ Merged into web:\n• ${result.inserted} new tasks added\n• ${result.updated} tasks updated\n\nNo tasks were deleted.`
      );
    } else {
      Alert.alert('Connection Error', 'Could not reach web server.\nCheck the IP address and make sure both devices are on the same network.');
    }
  };

  const handleImport = async () => {
    if (!ip) return;
    setIsSyncing(true);
    setLastResult(null);
    const result = await importFromWeb(ip);
    setIsSyncing(false);
    if (result.success) {
      setLastResult({ direction: 'download', inserted: result.inserted, updated: result.updated });
      Alert.alert(
        'Download Complete',
        `✅ Merged from web:\n• ${result.inserted} new tasks added\n• ${result.updated} tasks updated\n\nYour local tasks were preserved.`
      );
    } else {
      Alert.alert('Connection Error', 'Could not reach web server.\nCheck the IP address and make sure both devices are on the same network.');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <ThemedText style={styles.title}>Data Sync</ThemedText>
        <ThemedText style={[styles.subtitle, { color: colors.mutedText }]}>
          Merge tasks between mobile and web-app
        </ThemedText>
      </View>

      {/* Info banner */}
      <View style={[styles.infoBanner, { backgroundColor: colors.primary + '15', borderColor: colors.primary + '40' }]}>
        <Ionicons name="shirt-outline" size={18} color={colors.primary} />
        <ThemedText style={[styles.infoText, { color: colors.primary }]}>
          I was clothed while building this app.
        </ThemedText>
      </View>

      {/* IP Input */}
      <View style={[styles.card, { borderColor: colors.border }]}>
        <ThemedText style={[styles.label, { color: colors.mutedText }]}>WEB SERVER IP ADDRESS</ThemedText>
        <View style={[styles.inputContainer, { borderColor: colors.border }]}>
          <Ionicons name="desktop-outline" size={20} color={colors.mutedText} />
          <TextInput
            style={[styles.input, { color: colors.text }]}
            placeholder="e.g. 192.168.1.5"
            placeholderTextColor={colors.mutedText}
            value={ip}
            onChangeText={setIp}
            keyboardType="numeric"
          />
        </View>
        <ThemedText style={[styles.hint, { color: colors.mutedText }]}>
          Find your PC's IP with 'ipconfig' (Windows) or 'ifconfig' (Mac/Linux) from cmd
        </ThemedText>
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.syncBtn, { backgroundColor: colors.primary }]}
          onPress={handleExport}
          disabled={isSyncing}
        >
          <Ionicons name="cloud-upload-outline" size={22} color={colors.background} />
          <ThemedText style={[styles.syncBtnText, { color: colors.background }]}>Upload to Web</ThemedText>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.syncBtn, { borderColor: colors.primary, borderWidth: 1.5 }]}
          onPress={handleImport}
          disabled={isSyncing}
        >
          <Ionicons name="cloud-download-outline" size={22} color={colors.primary} />
          <ThemedText style={[styles.syncBtnText, { color: colors.primary }]}>Download from Web</ThemedText>
        </TouchableOpacity>
      </View>

      {/* Last result summary */}
      {lastResult && (
        <View style={[styles.resultCard, { borderColor: colors.border, backgroundColor: colors.background }]}>
          <View style={styles.resultRow}>
            <Ionicons
              name={lastResult.direction === 'upload' ? 'cloud-upload-outline' : 'cloud-download-outline'}
              size={16}
              color={colors.mutedText}
            />
            <ThemedText style={[styles.resultLabel, { color: colors.mutedText }]}>
              Last {lastResult.direction === 'upload' ? 'Upload' : 'Download'}
            </ThemedText>
          </View>
          <View style={styles.resultStats}>
            <View style={styles.stat}>
              <ThemedText style={[styles.statNum, { color: colors.text }]}>{lastResult.inserted}</ThemedText>
              <ThemedText style={[styles.statLabel, { color: colors.mutedText }]}>Added</ThemedText>
            </View>
            <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
            <View style={styles.stat}>
              <ThemedText style={[styles.statNum, { color: colors.text }]}>{lastResult.updated}</ThemedText>
              <ThemedText style={[styles.statLabel, { color: colors.mutedText }]}>Updated</ThemedText>
            </View>
            <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
            <View style={styles.stat}>
              <ThemedText style={[styles.statNum, { color: '#22c55e' }]}>0</ThemedText>
              <ThemedText style={[styles.statLabel, { color: colors.mutedText }]}>Deleted</ThemedText>
            </View>
          </View>
        </View>
      )}

      {isSyncing && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={colors.primary} />
          <ThemedText style={{ marginTop: 12, fontWeight: '600' }}>Syncing data...</ThemedText>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  header: {
    marginBottom: 20,
    marginTop: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 4,
    lineHeight: 18,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 20,
  },
  infoText: {
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  card: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    backgroundColor: 'rgba(0,0,0,0.02)',
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 50,
    backgroundColor: 'white',
  },
  input: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    fontWeight: '500',
  },
  hint: {
    fontSize: 12,
    marginTop: 10,
    fontStyle: 'italic',
  },
  actions: {
    marginTop: 24,
    gap: 14,
  },
  syncBtn: {
    height: 56,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  syncBtnText: {
    fontSize: 16,
    fontWeight: '700',
  },
  resultCard: {
    marginTop: 24,
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  resultLabel: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  resultStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statNum: {
    fontSize: 24,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 36,
    marginHorizontal: 8,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.88)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
