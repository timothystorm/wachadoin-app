import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { useAuth } from '@/contexts/auth-context';

export default function HomeScreen() {
  const { user, signOutUser } = useAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await signOutUser();
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>You are signed in.</Text>
        <Text style={styles.subtitle}>{user?.email}</Text>

        <Pressable
          disabled={isSigningOut}
          onPress={handleSignOut}
          style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}>
          {isSigningOut ? (
            <ActivityIndicator color="#F8FAFC" />
          ) : (
            <Text style={styles.buttonText}>Sign out</Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#020617',
    padding: 20,
    justifyContent: 'center',
  },
  card: {
    backgroundColor: '#0F172A',
    borderRadius: 12,
    padding: 20,
    gap: 12,
  },
  title: {
    color: '#F8FAFC',
    fontSize: 24,
    fontWeight: '700',
  },
  subtitle: {
    color: '#94A3B8',
  },
  button: {
    marginTop: 8,
    borderRadius: 10,
    backgroundColor: '#334155',
    paddingVertical: 12,
    alignItems: 'center',
  },
  buttonPressed: {
    opacity: 0.9,
  },
  buttonText: {
    color: '#F8FAFC',
    fontWeight: '600',
    fontSize: 16,
  },
});
