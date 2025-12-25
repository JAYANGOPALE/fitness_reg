import { useEffect } from 'react';
import { useRouter, useRootNavigationState } from 'expo-router';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { ActivityIndicator, StyleSheet } from 'react-native';

export default function HomeScreen() {
  const router = useRouter();
  const rootNavigationState = useRootNavigationState();

  useEffect(() => {
    // Only redirect when the navigation tree is fully mounted
    if (!rootNavigationState?.key) return;

    // Redirect to welcome screen on mount
    router.replace('/welcome');
  }, [router, rootNavigationState?.key]);

  return (
    <ThemedView style={styles.container}>
      <ActivityIndicator size="large" />
      <ThemedText style={styles.loadingText}>Loading...</ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
});
