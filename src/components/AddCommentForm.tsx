import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useTheme } from '../context/ThemeContext';

interface AddCommentFormProps {
  clubId: string;
  onSubmit: (comment: {
    content: string;
    rating: number;
    username: string;
  }) => void;
  onCancel: () => void;
}

export default function AddCommentForm({ clubId, onSubmit, onCancel }: AddCommentFormProps) {
  const { theme } = useTheme();
  const [comment, setComment] = useState('');
  const [rating, setRating] = useState(0);
  const [username, setUsername] = useState('');

  const handleSubmit = () => {
    if (!comment.trim()) {
      Alert.alert('Feil', 'Vennligst skriv en kommentar');
      return;
    }
    
    if (!username.trim()) {
      Alert.alert('Feil', 'Vennligst oppgi ditt navn');
      return;
    }

    if (rating === 0) {
      Alert.alert('Feil', 'Vennligst gi en vurdering');
      return;
    }

    onSubmit({
      content: comment.trim(),
      rating,
      username: username.trim(),
    });

    // Reset form
    setComment('');
    setRating(0);
    setUsername('');
  };

  const renderStars = () => {
    return (
      <View style={styles.starsContainer}>
        <Text style={[styles.ratingLabel, { color: theme.colors.text }]}>Din vurdering:</Text>
        <View style={styles.stars}>
          {[1, 2, 3, 4, 5].map((star) => (
            <TouchableOpacity
              key={star}
              onPress={() => setRating(star)}
              style={styles.starButton}
            >
              <Text style={[
                styles.star,
                { color: star <= rating ? '#FFD700' : theme.colors.textSecondary }
              ]}>
                ⭐
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={[styles.ratingText, { color: theme.colors.textSecondary }]}>
          {rating > 0 ? `${rating}/5 stjerner` : 'Ingen vurdering'}
        </Text>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>💬 Legg til kommentar</Text>
        <TouchableOpacity onPress={onCancel} style={styles.closeButton}>
          <Text style={[styles.closeButtonText, { color: theme.colors.textSecondary }]}>✕</Text>
        </TouchableOpacity>
      </View>

      {/* Username Input */}
      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: theme.colors.text }]}>Navn:</Text>
        <TextInput
          style={[styles.textInput, { 
            backgroundColor: theme.colors.background, 
            borderColor: theme.colors.border,
            color: theme.colors.text 
          }]}
          placeholder="Ditt navn..."
          placeholderTextColor={theme.colors.textSecondary}
          value={username}
          onChangeText={setUsername}
          maxLength={50}
        />
      </View>

      {/* Rating Stars */}
      {renderStars()}

      {/* Comment Input */}
      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: theme.colors.text }]}>Kommentar:</Text>
        <TextInput
          style={[styles.commentInput, { 
            backgroundColor: theme.colors.background, 
            borderColor: theme.colors.border,
            color: theme.colors.text 
          }]}
          placeholder="Del dine opplevelser..."
          placeholderTextColor={theme.colors.textSecondary}
          value={comment}
          onChangeText={setComment}
          multiline
          numberOfLines={4}
          maxLength={500}
        />
        <Text style={[styles.charCount, { color: theme.colors.textSecondary }]}>
          {comment.length}/500 tegn
        </Text>
      </View>

      {/* Action Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.cancelButton, { borderColor: theme.colors.border }]}
          onPress={onCancel}
        >
          <Text style={[styles.cancelButtonText, { color: theme.colors.text }]}>Avbryt</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.submitButton, { backgroundColor: theme.colors.primary }]}
          onPress={handleSubmit}
        >
          <Text style={styles.submitButtonText}>Publiser</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    borderWidth: 1,
    margin: 20,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
  },
  closeButton: {
    padding: 8,
  },
  closeButtonText: {
    fontSize: 18,
    fontWeight: '600',
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  commentInput: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 12,
    textAlign: 'right',
    marginTop: 4,
  },
  starsContainer: {
    marginBottom: 20,
  },
  ratingLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  stars: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  starButton: {
    padding: 4,
  },
  star: {
    fontSize: 24,
  },
  ratingText: {
    fontSize: 14,
    fontStyle: 'italic',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  submitButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
}); 