import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Club } from '../types';
import { useTheme } from '../context/ThemeContext';

interface SimpleClubCardProps {
  club: Club;
  currentQueueLevel?: 'lite' | 'middels' | 'mye';
  lastUpdated?: Date;
  distance?: number | null;
  canUpdate?: boolean;
  onQueueUpdate: (queueLevel: 'lite' | 'middels' | 'mye') => void;
  onClubPress: () => void;
  votesTotal?: number;
}

export default function SimpleClubCard({ 
  club, 
  currentQueueLevel, 
  lastUpdated, 
  distance,
  canUpdate = false,
  onQueueUpdate, 
  onClubPress,
  votesTotal
}: SimpleClubCardProps) {
  const { theme } = useTheme();

  const getQueueInfo = (level?: 'lite' | 'middels' | 'mye') => {
    switch (level) {
      case 'lite':
        return { emoji: '🟢', text: 'Lite kø', subText: '0-5 min', color: '#10b981' };
      case 'middels':
        return { emoji: '🟡', text: 'Middels kø', subText: '5-15 min', color: '#f59e0b' };
      case 'mye':
        return { emoji: '🔴', text: 'Mye kø', subText: '15+ min', color: '#dc2626' };
      default:
        return { emoji: '❓', text: 'Ukjent kø', subText: 'Rapporter status', color: theme.colors.textSecondary };
    }
  };

  const queueInfo = getQueueInfo(currentQueueLevel);
  
  const formatDistance = (distanceInMeters?: number | null) => {
    if (distanceInMeters === null || distanceInMeters === undefined) return '';
    if (distanceInMeters < 1000) {
      return `${Math.round(distanceInMeters)}m unna`;
    } else {
      return `${(distanceInMeters / 1000).toFixed(1)}km unna`;
    }
  };
  
  const getTimeAgo = (date?: Date) => {
    if (!date) return '';
    const now = new Date();
    const diffMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffMinutes < 1) return 'akkurat nå';
    if (diffMinutes < 60) return `${diffMinutes} min siden`;
    if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)} t siden`;
    return 'over 1 dag siden';
  };

  const handleQueueUpdate = (level: 'lite' | 'middels' | 'mye') => {
    if (!canUpdate) {
      Alert.alert(
        'For langt unna 📍', 
        'Du må være innenfor 100 meter av baren for å oppdatere køstatus',
        [{ text: 'OK' }]
      );
      return;
    }
    onQueueUpdate(level);
  };

  const getQuickButtonStyle = (level: 'lite' | 'middels' | 'mye') => {
    const isActive = currentQueueLevel === level;
    const colors = {
      lite: '#10b981',
      middels: '#f59e0b', 
      mye: '#dc2626'
    };
    
    return [
      styles.quickButton,
      {
        backgroundColor: isActive ? colors[level] : 'transparent',
        borderColor: colors[level],
        opacity: canUpdate ? 1 : 0.5,
      }
    ];
  };

  const getQuickButtonTextStyle = (level: 'lite' | 'middels' | 'mye') => {
    const isActive = currentQueueLevel === level;
    const colors = {
      lite: '#10b981',
      middels: '#f59e0b', 
      mye: '#dc2626'
    };
    
    return {
      color: isActive ? '#fff' : colors[level],
      fontWeight: '600' as const,
    };
  };

  return (
    <View style={[styles.card, { 
      backgroundColor: theme.colors.card,
      borderColor: theme.colors.border,
      shadowColor: theme.dark ? '#000' : '#000',
    }]}>
      {/* Club Header */}
      <TouchableOpacity onPress={onClubPress} activeOpacity={0.7}>
        <View style={styles.header}>
          <View style={styles.clubInfo}>
            <Text style={[styles.clubName, { color: theme.colors.text }]} numberOfLines={1}>
              {club.name}
            </Text>
            <View style={styles.addressRow}>
              <Text style={[styles.address, { color: theme.colors.textSecondary }]} numberOfLines={1}>
                📍 {club.address}
              </Text>
              {distance !== undefined && (
                <Text style={[styles.distance, { 
                  color: canUpdate ? '#10b981' : theme.colors.textSecondary 
                }]}>
                  {formatDistance(distance)}
                </Text>
              )}
            </View>
          </View>
          <Text style={styles.clubEmoji}>🍺</Text>
        </View>
      </TouchableOpacity>

      {/* Current Queue Status */}
      <View style={[styles.queueStatus, { backgroundColor: theme.colors.surface }]}>
        <View style={styles.queueInfo}>
          <Text style={styles.queueEmoji}>{queueInfo.emoji}</Text>
          <View style={styles.queueText}>
            <Text style={[styles.queueLevel, { color: theme.colors.text }]}>
              {queueInfo.text}
            </Text>
            <Text style={[styles.queueTime, { color: theme.colors.textSecondary }]}>
              {queueInfo.subText}
              {lastUpdated ? ` • ${getTimeAgo(lastUpdated)}` : ''}
              {typeof votesTotal === 'number' ? ` • ${votesTotal} stemmer` : ''}
            </Text>
          </View>
        </View>
      </View>

      {/* Quick Update Buttons */}
      <View style={styles.quickButtons}>
        <Text style={[styles.updateTitle, { color: theme.colors.text }]}>
          Oppdater køstatus:
        </Text>
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={getQuickButtonStyle('lite')}
            onPress={() => handleQueueUpdate('lite')}
            activeOpacity={0.8}
          >
            <Text style={getQuickButtonTextStyle('lite')}>🟢 Lite</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={getQuickButtonStyle('middels')}
            onPress={() => handleQueueUpdate('middels')}
            activeOpacity={0.8}
          >
            <Text style={getQuickButtonTextStyle('middels')}>🟡 Middels</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={getQuickButtonStyle('mye')}
            onPress={() => handleQueueUpdate('mye')}
            activeOpacity={0.8}
          >
            <Text style={getQuickButtonTextStyle('mye')}>🔴 Mye</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    marginHorizontal: 20,
    marginVertical: 12,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 6,
    borderWidth: 1,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  clubInfo: {
    flex: 1,
    marginRight: 12,
  },
  clubName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  addressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  address: {
    fontSize: 14,
    flex: 1,
  },
  distance: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 8,
  },
  clubEmoji: {
    fontSize: 32,
  },
  queueStatus: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  queueInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  queueEmoji: {
    fontSize: 28,
  },
  queueText: {
    flex: 1,
  },
  queueLevel: {
    fontSize: 16,
    fontWeight: '600',
  },
  queueTime: {
    fontSize: 13,
    marginTop: 2,
  },
  quickButtons: {
    padding: 16,
    paddingTop: 12,
  },
  updateTitle: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
    textAlign: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 8,
  },
  quickButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
}); 