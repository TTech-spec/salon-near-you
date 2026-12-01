import { Ionicons } from '@expo/vector-icons';
import { ReactNode } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { colors, fonts } from '../constants/theme';
import { Button } from './ui';

/** Figma "Views / Bottom Sheets / Light": white sheet, 20px top radius, grabber, dimmed backdrop. */
export function BottomSheet({ visible, onClose, title, children }: { visible: boolean; onClose: () => void; title?: string; children: ReactNode }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' }} onPress={onClose} accessibilityLabel="Close" />
      <View style={{ backgroundColor: colors.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingHorizontal: 16, paddingBottom: 37, paddingTop: 8 }}>
        <View style={{ alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.disabled, marginBottom: 16 }} />
        {title && <Text style={{ fontFamily: fonts.semibold, fontSize: 18, color: colors.heading, marginBottom: 16 }}>{title}</Text>}
        {children}
      </View>
    </Modal>
  );
}

type ConfirmProps = {
  visible: boolean; onClose: () => void; title: string; message: string;
  confirmLabel: string; cancelLabel?: string; onConfirm: () => void; destructive?: boolean; loading?: boolean;
  icon?: keyof typeof Ionicons.glyphMap; children?: ReactNode;
};

/** Confirmation sheet used for "Cancel Booking" and "Remove from Favourites". */
export function ConfirmSheet({ visible, onClose, title, message, confirmLabel, cancelLabel = 'Cancel', onConfirm, destructive, loading, icon, children }: ConfirmProps) {
  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View style={{ alignItems: 'center', gap: 8 }}>
        {icon && (
          <View style={{ width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', marginBottom: 4,
            backgroundColor: destructive ? 'rgba(231,76,60,0.1)' : colors.primaryTint }}>
            <Ionicons name={icon} size={28} color={destructive ? colors.red : colors.primary} />
          </View>
        )}
        <Text style={{ fontFamily: fonts.semibold, fontSize: 18, color: colors.heading, textAlign: 'center' }}>{title}</Text>
        <Text style={{ fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, color: colors.body, textAlign: 'center' }}>{message}</Text>
      </View>
      {children}
      <View style={{ gap: 12, marginTop: 24 }}>
        <Button title={confirmLabel} onPress={onConfirm} loading={loading} style={destructive && { backgroundColor: colors.red, shadowColor: colors.red }} />
        <Button title={cancelLabel} variant="outline" onPress={onClose} />
      </View>
    </BottomSheet>
  );
}
