import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, TextInput, Alert } from 'react-native';
import { useTheme } from '../context/ThemeContext';

interface QuickCommentButtonProps {
  clubId: string;
  clubName: string;
  onCommentSubmit: (comment: {
    content: string;
    rating: number;
    username: string;
  }) => void;
}

export default function QuickCommentButton({ clubId, clubName, onCommentSubmit }: QuickCommentButtonProps) {
  const { theme } = useTheme();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [comment, setComment] = useState('');
  const [rating, setRating] = useState(0);
  const [username, setUsername] = useState('');

  const handleSubmit = () => {
    if (!comment.trim()) {
      Alert.alert('Feil', 'Skriv en kommentar først');
      return;
    }
    if (rating === 0) {
      Alert.alert('Feil', 'Velg en rating først');
      return;
    }
    if (!username.trim()) {
      Alert.alert('Feil', 'Skriv inn navn');
      return;
    }

    onCommentSubmit({
      content: comment.trim(),
      rating,
      username: username.trim(),
    });

    // Reset form
    setComment('');
    setRating(0);
    setUsername('');
    setIsModalVisible(false);
    
    Alert.alert('Takk! 🎉', 'Din kommentar er publisert!');
  };

  const renderStars = () => {
    return (
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity
            key={star}
            onPress={() => setRating(star)}
            style={styles.star}
          >
            <Text style={[
              styles.starText,
              { color: star <= rating ? '#FFD700' : theme.colors.textSecondary }
            ]}>
              ⭐
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  return (
    <>
      <TouchableOpacity
        style={[styles.quickButton, { backgroundColor: theme.colors.primary }]}
        onPress={() => setIsModalVisible(true)}
        activeOpacity={0.8}
      >
        <Text style={styles.quickButtonText}>💬</Text>
      </TouchableOpacity>

      <Modal
        visible={isModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setIsModalVisible(false)}
      >
        <View style={[styles.modalContainer, { backgroundColor: theme.colors.background }]}>
          <View style={[styles.header, { borderBottomColor: theme.colors.border }]}>
            <TouchableOpacity onPress={() => setIsModalVisible(false)}>
              <Text style={[styles.cancelButton, { color: theme.colors.textSecondary }]}>Avbryt</Text>
            </TouchableOpacity>
            <Text style={[styles.title, { color: theme.colors.text }]}>Kommentar til {clubName}</Text>
            <TouchableOpacity onPress={handleSubmit}>
              <Text style={[styles.submitButton, { color: theme.colors.primary }]}>Publiser</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.content}>
            <View style={styles.section}>
              <Text style={[styles.label, { color: theme.colors.text }]}>Ditt navn</Text>
              <TextInput
                style={[styles.nameInput, { 
                  backgroundColor: theme.colors.card,
                  borderColor: theme.colors.border,
                  color: theme.colors.text
                }]}
                value={username}
                onChangeText={setUsername}
                placeholder="Skriv ditt navn..."
                placeholderTextColor={theme.colors.textSecondary}
                maxLength={30}
              />
            </View>

            <View style={styles.section}>
              <Text style={[styles.label, { color: theme.colors.text }]}>Rating</Text>
              {renderStars()}
            </View>

            <View style={styles.section}>
              <Text style={[styles.label, { color: theme.colors.text }]}>Din kommentar</Text>
              <TextInput
                style={[styles.commentInput, { 
                  backgroundColor: theme.colors.card,
                  borderColor: theme.colors.border,
                  color: theme.colors.text
                }]}
                value={comment}
                onChangeText={setComment}
                placeholder="Hvordan var det på klubben? Kø? Stemning?"
                placeholderTextColor={theme.colors.textSecondary}
                multiline
                numberOfLines={4}
                maxLength={300}
                textAlignVertical="top"
              />
              <Text style={[styles.charCount, { color: theme.colors.textSecondary }]}>
                {comment.length}/300
              </Text>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  quickButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    top: 12,
    right: 12,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  quickButtonText: {
    fontSize: 20,
  },
  modalContainer: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  cancelButton: {
    fontSize: 16,
    fontWeight: '500',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 16,
  },
  submitButton: {
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  nameInput: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  starsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  star: {
    padding: 4,
  },
  starText: {
    fontSize: 32,
  },
  commentInput: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    minHeight: 100,
  },
  charCount: {
    textAlign: 'right',
    fontSize: 12,
    marginTop: 4,
  },
}); 