import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../types';

type AddMoodReportRouteProp = RouteProp<RootStackParamList, 'AddMoodReport'>;

export default function AddMoodReportScreen() {
  const route = useRoute<AddMoodReportRouteProp>();
  const navigation = useNavigation();
  const { clubId } = route.params;

  const handleSubmit = () => {
    Alert.alert(
      'Rapport sendt!',
      'Takk for din stemningsrapport! Denne funksjonen er under utvikling.',
      [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.emoji}>📝</Text>
        <Text style={styles.title}>Legg til stemningsrapport</Text>
        <Text style={styles.subtitle}>
          Her kan du dele hvordan stemningen er på klubben akkurat nå.
        </Text>
        <Text style={styles.description}>
          Denne funksjonen er under utvikling og vil snart inkludere:
        </Text>
        
        <View style={styles.featureList}>
          <Text style={styles.featureItem}>• Køstatus (ingen til veldig lang)</Text>
          <Text style={styles.featureItem}>• Atmosfære (død til gal stemning)</Text>
          <Text style={styles.featureItem}>• Folkemengde (tom til pakket)</Text>
          <Text style={styles.featureItem}>• Musikkvurdering (1-5 stjerner)</Text>
          <Text style={styles.featureItem}>• Totalvurdering og personlige notater</Text>
        </View>

        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
          <Text style={styles.submitButtonText}>📝 Send rapport (Demo)</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  emoji: {
    fontSize: 64,
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  description: {
    fontSize: 16,
    color: '#374151',
    textAlign: 'center',
    marginBottom: 20,
  },
  featureList: {
    alignSelf: 'stretch',
    marginBottom: 32,
  },
  featureItem: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
    paddingLeft: 20,
  },
  submitButton: {
    backgroundColor: '#2563eb',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
}); 