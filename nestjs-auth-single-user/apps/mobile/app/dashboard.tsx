import { useEffect, useState } from 'react';
import { View, Text, Button, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import type { AuthUser } from '@nestjs-auth/shared-types';
import { getProfile, logout } from '../lib/auth-api';

export default function DashboardScreen() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProfile()
      .then((u) => {
        if (u) setUser(u);
        else router.replace('/');
      })
      .catch(() => router.replace('/'))
      .finally(() => setLoading(false));
  }, [router]);

  async function onLogout() {
    await logout();
    router.replace('/');
  }

  if (loading) return <ActivityIndicator style={{ flex: 1 }} />;
  if (!user) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Dashboard</Text>
      <Text>
        Signed in as <Text style={{ fontWeight: '600' }}>{user.email}</Text>
      </Text>
      <Text>Roles: {user.roles?.join(', ') || '—'}</Text>
      <Text>Permissions: {user.permissions?.join(', ') || '—'}</Text>
      <Button title="Log out" onPress={onLogout} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: 'center', gap: 12 },
  heading: { fontSize: 24, fontWeight: '600', marginBottom: 8 },
});
