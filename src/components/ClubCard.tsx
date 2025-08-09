import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Club } from '../types';
import { useTheme } from '../context/ThemeContext';
import QuickCommentButton from './QuickCommentButton';

interface ClubCardProps {
  club: Club;
  latestMoodRating?: number;
  latestQueueLevel?: string;
  onPress: () => void;
  onQuickComment?: (comment: {
    content: string;
    rating: number;
    username: string;
  }) => void;
}

export default function ClubCard({ club, latestMoodRating, latestQueueLevel, onPress, onQuickComment }: ClubCardProps) {
  const { theme } = useTheme();

  const getQueueColor = (level?: string) => {
    switch (level) {
      case 'none': return theme.dark ? '#065f46' : '#dcfce7'; // green
      case 'short': return theme.dark ? '#92400e' : '#fef3c7'; // yellow
      case 'medium': return theme.dark ? '#c2410c' : '#fed7aa'; // orange
      case 'long': return theme.dark ? '#dc2626' : '#fecaca'; // red
      case 'very-long': return theme.dark ? '#dc2626' : '#fef2f2'; // red
      default: return theme.colors.surfaceSecondary;
    }
  };

  const getQueueTextColor = (level?: string) => {
    switch (level) {
      case 'none': return theme.dark ? '#10b981' : '#166534';
      case 'short': return theme.dark ? '#fbbf24' : '#a16207';
      case 'medium': return theme.dark ? '#fb923c' : '#c2410c';
      case 'long': return theme.dark ? '#f87171' : '#dc2626';
      case 'very-long': return theme.dark ? '#f87171' : '#dc2626';
      default: return theme.colors.text;
    }
  };

  const getQueueText = (level?: string) => {
    switch (level) {
      case 'none': return 'Ingen kø';
      case 'short': return 'Kort kø';
      case 'medium': return 'Middels kø';
      case 'long': return 'Lang kø';
      case 'very-long': return 'Veldig lang kø';
      default: return 'Ukjent';
    }
  };

  return (
    <TouchableOpacity 
      style={[styles.card, { 
        backgroundColor: theme.colors.card,
        borderColor: theme.colors.border,
        shadowColor: theme.dark ? '#000' : '#000',
      }]} 
      onPress={onPress} 
      activeOpacity={0.7}
    >
      {/* Image placeholder with better proportions */}
      <View style={[styles.imageContainer, { backgroundColor: theme.colors.surface }]}>
        <Text style={[styles.imageEmoji, { color: theme.colors.textSecondary }]}>🎵</Text>
        {onQuickComment && (
          <QuickCommentButton
            clubId={club.id}
            clubName={club.name}
            onCommentSubmit={onQuickComment}
          />
        )}
      </View>
      
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.clubName, { color: theme.colors.text }]} numberOfLines={1}>
            {club.name}
          </Text>
          {latestMoodRating && (
            <View style={[styles.ratingContainer, { backgroundColor: theme.colors.primary + '20' }]}>
              <Text style={[styles.ratingText, { color: theme.colors.primary }]}>{latestMoodRating}/5</Text>
              <Text style={styles.starEmoji}>⭐</Text>
            </View>
          )}
        </View>
        
        <Text style={[styles.description, { color: theme.colors.textSecondary }]} numberOfLines={2}>
          {club.description}
        </Text>
        
        <View style={styles.addressContainer}>
          <Text style={styles.addressEmoji}>📍</Text>
          <Text style={[styles.addressText, { color: theme.colors.textSecondary }]} numberOfLines={1}>
            {club.address}
          </Text>
        </View>
        
        <View style={styles.footer}>
          <View style={styles.tagsContainer}>
            {club.tags.slice(0, 2).map((tag) => (
              <View key={tag} style={[styles.tag, { backgroundColor: theme.colors.surfaceSecondary }]}>
                <Text style={[styles.tagText, { color: theme.colors.text }]}>{tag}</Text>
              </View>
            ))}
            {club.tags.length > 2 && (
              <Text style={[styles.moreTagsText, { color: theme.colors.textSecondary }]}>+{club.tags.length - 2}</Text>
            )}
          </View>
          
          {latestQueueLevel && (
            <View style={[
              styles.queueBadge, 
              { backgroundColor: getQueueColor(latestQueueLevel) }
            ]}>
              <Text style={[
                styles.queueText,
                { color: getQueueTextColor(latestQueueLevel) }
              ]}>
                {getQueueText(latestQueueLevel)}
              </Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16, // More rounded
    marginHorizontal: 20, // More side margin
    marginVertical: 12, // More vertical margin
    shadowOffset: {
      width: 0,
      height: 4, // More shadow
    },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 6,
    borderWidth: 1,
  },
  imageContainer: {
    height: 140, // Better proportions
    justifyContent: 'center',
    alignItems: 'center',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  imageEmoji: {
    fontSize: 52, // Larger emoji
  },
  content: {
    padding: 20, // More padding
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12, // More space
  },
  clubName: {
    fontSize: 20, // Larger title
    fontWeight: '700', // Bolder
    flex: 1,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10, // More padding
    paddingVertical: 6, // More padding
    borderRadius: 14, // More rounded
    marginLeft: 12, // More space
  },
  ratingText: {
    fontSize: 13, // Slightly larger
    fontWeight: '600',
  },
  starEmoji: {
    fontSize: 13,
    marginLeft: 3, // More space
  },
  description: {
    fontSize: 15, // Larger text
    marginBottom: 16, // More space
    lineHeight: 22, // Better line height
  },
  addressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16, // More space
  },
  addressEmoji: {
    fontSize: 15, // Larger
    marginRight: 6, // More space
  },
  addressText: {
    fontSize: 15, // Larger
    flex: 1,
    lineHeight: 20,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tagsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    flexWrap: 'wrap', // Allow wrapping
  },
  tag: {
    paddingHorizontal: 10, // More padding
    paddingVertical: 6, // More padding
    borderRadius: 14, // More rounded
    marginRight: 6, // More space
    marginBottom: 4, // Bottom margin for wrapping
  },
  tagText: {
    fontSize: 13, // Larger
    fontWeight: '500',
  },
  moreTagsText: {
    fontSize: 13, // Larger
    fontWeight: '500',
  },
  queueBadge: {
    paddingHorizontal: 10, // More padding
    paddingVertical: 6, // More padding
    borderRadius: 14, // More rounded
  },
  queueText: {
    fontSize: 13, // Larger
    fontWeight: '600', // Bolder
  },
}); 