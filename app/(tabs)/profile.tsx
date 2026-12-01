import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, s } from '../../components/ui';
import { colors, fonts } from '../../constants/theme';
import { displayName, useAuth } from '../../lib/auth';

export default function Profile() {
  const { user, signOut } = useAuth();
  return (
    <SafeAreaView edges={['top']} style={[s.screen, { padding: 16 }]}>
      <Text style={{ fontFamily: fonts.semibold, fontSize: 18, color: colors.heading }}>Profile</Text>
      <View style={{ alignItems: 'center', marginTop: 40, gap: 12 }}>
        <View style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: colors.primaryTint, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="person" size={40} color={colors.primary} />
        </View>
        <Text style={{ fontFamily: fonts.medium, fontSize: 16, color: colors.heading }}>{displayName(user)}</Text>
      </View>
      <View style={{ flex: 1 }} />
      <Button title="Sign out" variant="outline" onPress={async () => { await signOut(); router.replace('/sign-in'); }} />
    </SafeAreaView>
  );
}
