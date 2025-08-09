import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useTheme } from '../context/ThemeContext';

interface QuickQueueButtonsProps {
  clubId: string;
  clubName: string;
  currentQueueLevel?: string;
  onQueueUpdate: (queueLevel: 'lite' | 'middels' | 'mye') => void;
}

export default function QuickQueueButtons({ clubId, clubName, currentQueueLevel, onQueueUpdate }: QuickQueueButtonsProps) {
  const { theme } = useTheme();

  const handleQueueUpdate = (level: 'lite' | 'middels' | 'mye') => {
    onQueueUpdate(level);
    
    const messages = {
      lite: 'Takk! Du har rapportert lite kø 🟢',
      middels: 'Takk! Du har rapportert middels kø 🟡', 
      mye: 'Takk! Du har rapportert mye kø 🔴'
    };
    
    Alert.alert('Oppdatert! 👍', messages[level]);
  };

  const getButtonStyle = (level: string) => {
    const isActive = currentQueueLevel === level;
    const baseStyle = [styles.queueButton];
    
    switch (level) {
      case 'lite':
        return [
          ...baseStyle, 
          { 
            backgroundColor: isActive ? '#10b981' : (theme.dark ? '#065f46' : '#dcfce7'),
            borderColor: '#10b981'
          }
        ];
      case 'middels':
        return [
          ...baseStyle, 
          { 
            backgroundColor: isActive ? '#f59e0b' : (theme.dark ? '#92400e' : '#fef3c7'),
            borderColor: '#f59e0b'
          }
        ];
      case 'mye':
        return [
          ...baseStyle, 
          { 
            backgroundColor: isActive ? '#dc2626' : (theme.dark ? '#991b1b' : '#fecaca'),
            borderColor: '#dc2626'
          }
        ];
      default:
        return [...baseStyle, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }];
    }
  };

  const getTextStyle = (level: string) => {
    const isActive = currentQueueLevel === level;
    
    switch (level) {
      case 'lite':
        return { color: isActive ? '#fff' : (theme.dark ? '#10b981' : '#166534'), fontWeight: isActive ? '700' as const : '600' as const };
      case 'middels':
        return { color: isActive ? '#fff' : (theme.dark ? '#fbbf24' : '#a16207'), fontWeight: isActive ? '700' as const : '600' as const };
      case 'mye':
        return { color: isActive ? '#fff' : (theme.dark ? '#f87171' : '#dc2626'), fontWeight: isActive ? '700' as const : '600' as const };
      default:
        return { color: theme.colors.text, fontWeight: '600' as const };
    }
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: theme.colors.text }]}>Hvor mye kø er det? 🚶‍♂️</Text>
      
      <View style={styles.buttonsRow}>
        <TouchableOpacity
          style={getButtonStyle('lite')}
          onPress={() => handleQueueUpdate('lite')}
          activeOpacity={0.8}
        >
          <Text style={[styles.emoji, getTextStyle('lite')]}>🟢</Text>
          <Text style={[styles.buttonText, getTextStyle('lite')]}>Lite kø</Text>
          <Text style={[styles.subText, getTextStyle('lite')]}>0-5 min</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={getButtonStyle('middels')}
          onPress={() => handleQueueUpdate('middels')}
          activeOpacity={0.8}
        >
          <Text style={[styles.emoji, getTextStyle('middels')]}>🟡</Text>
          <Text style={[styles.buttonText, getTextStyle('middels')]}>Middels kø</Text>
          <Text style={[styles.subText, getTextStyle('middels')]}>5-15 min</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={getButtonStyle('mye')}
          onPress={() => handleQueueUpdate('mye')}
          activeOpacity={0.8}
        >
          <Text style={[styles.emoji, getTextStyle('mye')]}>🔴</Text>
          <Text style={[styles.buttonText, getTextStyle('mye')]}>Mye kø</Text>
          <Text style={[styles.subText, getTextStyle('mye')]}>15+ min</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
  },
  buttonsRow: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'center',
  },
  queueButton: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 85,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  emoji: {
    fontSize: 24,
    marginBottom: 4,
  },
  buttonText: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 2,
  },
  subText: {
    fontSize: 11,
    textAlign: 'center',
    opacity: 0.8,
  },
}); 