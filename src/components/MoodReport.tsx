import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MoodReport as MoodReportType } from '../types';
import { useTheme } from '../context/ThemeContext';

interface MoodReportProps {
  report: MoodReportType;
}

export default function MoodReport({ report }: MoodReportProps) {
  const { theme } = useTheme();

  const getAtmosphereEmoji = (atmosphere: string) => {
    switch (atmosphere) {
      case 'dead': return '😴';
      case 'quiet': return '😐';
      case 'lively': return '😊';
      case 'pumping': return '🔥';
      case 'insane': return '🤯';
      default: return '❓';
    }
  };

  const getCrowdEmoji = (crowdLevel: string) => {
    switch (crowdLevel) {
      case 'empty': return '🏜️';
      case 'sparse': return '👥';
      case 'moderate': return '👫👬';
      case 'crowded': return '👥👥👥';
      case 'packed': return '🔥👥🔥';
      default: return '❓';
    }
  };

  const getQueueText = (level: string) => {
    switch (level) {
      case 'none': return 'Ingen kø';
      case 'short': return 'Kort kø';
      case 'medium': return 'Middels kø';
      case 'long': return 'Lang kø';
      case 'very-long': return 'Veldig lang kø';
      default: return 'Ukjent';
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('no-NO', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const formatDate = (date: Date) => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) {
      return 'I dag';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'I går';
    } else {
      return date.toLocaleDateString('no-NO', { 
        day: 'numeric', 
        month: 'short' 
      });
    }
  };

  const renderStars = (rating: number) => {
    return [...Array(5)].map((_, i) => (
      <Text 
        key={i} 
        style={[
          styles.star,
          { color: i < rating ? '#fbbf24' : theme.colors.border }
        ]}
      >
        ★
      </Text>
    ));
  };

  return (
    <View style={[styles.container, { 
      backgroundColor: theme.colors.card, 
      borderColor: theme.colors.border 
    }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.userInfo}>
          <View style={[styles.avatar, { backgroundColor: theme.colors.primary + '20' }]}>
            <Text style={[styles.avatarText, { color: theme.colors.primary }]}>
              {report.username.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={styles.userDetails}>
            <Text style={[styles.username, { color: theme.colors.text }]}>{report.username}</Text>
            <Text style={[styles.timestamp, { color: theme.colors.textSecondary }]}>
              {formatDate(report.timestamp)} kl. {formatTime(report.timestamp)}
            </Text>
          </View>
        </View>
        
        <View style={styles.ratingContainer}>
          <Text style={styles.ratingEmoji}>⭐</Text>
          <Text style={[styles.ratingText, { color: theme.colors.text }]}>{report.overallRating}/5</Text>
        </View>
      </View>

      {/* Quick stats */}
      <View style={styles.statsContainer}>
        <View style={[styles.statItem, { backgroundColor: theme.colors.surface }]}>
          <Text style={styles.statEmoji}>{getAtmosphereEmoji(report.atmosphere)}</Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>{report.atmosphere}</Text>
        </View>
        
        <View style={[styles.statItem, { backgroundColor: theme.colors.surface }]}>
          <Text style={styles.statEmoji}>{getCrowdEmoji(report.crowdLevel)}</Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>{report.crowdLevel}</Text>
        </View>
      </View>

      {/* Details */}
      <View style={styles.detailsContainer}>
        <View style={styles.detailItem}>
          <Text style={[styles.detailLabel, { color: theme.colors.textSecondary }]}>Kø:</Text>
          <Text style={[styles.detailValue, { color: theme.colors.text }]}>{getQueueText(report.queueLevel)}</Text>
        </View>
        
        <View style={styles.detailItem}>
          <Text style={[styles.detailLabel, { color: theme.colors.textSecondary }]}>Musikk:</Text>
          <View style={styles.starsContainer}>
            {renderStars(report.musicQuality)}
          </View>
        </View>
      </View>

      {/* Note */}
      {report.note && (
        <View style={[styles.noteContainer, { borderTopColor: theme.colors.border }]}>
          <Text style={[styles.noteText, { color: theme.colors.text }]}>&ldquo;{report.note}&rdquo;</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    borderWidth: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  avatarText: {
    fontSize: 14,
    fontWeight: '600',
  },
  userDetails: {
    flex: 1,
  },
  username: {
    fontSize: 16,
    fontWeight: '500',
  },
  timestamp: {
    fontSize: 12,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingEmoji: {
    fontSize: 16,
    marginRight: 4,
  },
  ratingText: {
    fontSize: 16,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  statItem: {
    flex: 1,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  statEmoji: {
    fontSize: 24,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    textTransform: 'capitalize',
  },
  detailsContainer: {
    marginBottom: 16,
  },
  detailItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  detailLabel: {
    fontSize: 14,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  starsContainer: {
    flexDirection: 'row',
  },
  star: {
    fontSize: 16,
    marginHorizontal: 1,
  },
  noteContainer: {
    paddingTop: 12,
    borderTopWidth: 1,
  },
  noteText: {
    fontSize: 14,
    fontStyle: 'italic',
    lineHeight: 20,
  },
}); 