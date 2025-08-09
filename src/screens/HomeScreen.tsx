import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Alert,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { bergenClubs, mockMoodReports, mockComments } from '../data/mockData';
import SimpleClubCard from '../components/SimpleClubCard';
import ThemeToggle from '../components/ThemeToggle';
import { useTheme } from '../context/ThemeContext';
import { LocationService } from '../services/LocationService';

type HomeScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'ClubDetail'>;

export default function HomeScreen() {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const { theme } = useTheme();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [comments, setComments] = useState(mockComments);
  const [queueUpdates, setQueueUpdates] = useState<Record<string, { level: 'lite' | 'middels' | 'mye', timestamp: Date }>>({});
  const [clubDistances, setClubDistances] = useState<Record<string, number>>({});
  const [nearbyClubs, setNearbyClubs] = useState<Set<string>>(new Set());
  const [locationPermissionAsked, setLocationPermissionAsked] = useState(false);

  const locationService = LocationService.getInstance();

  // Get unique tags from all clubs
  const allTags = Array.from(new Set(bergenClubs.flatMap(club => club.tags)));

  // Filter clubs based on search and tags
  const filteredClubs = bergenClubs.filter(club => {
    const matchesSearch = club.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         club.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         club.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesTags = selectedTags.length === 0 || 
                       selectedTags.some(tag => club.tags.includes(tag));
    
    return matchesSearch && matchesTags;
  });

  // Get latest mood data for each club
  const getLatestMoodData = (clubId: string) => {
    const clubReports = mockMoodReports.filter(report => report.clubId === clubId);
    if (clubReports.length === 0) return {};
    
    const latest = clubReports.reduce((prev, current) => 
      prev.timestamp > current.timestamp ? prev : current
    );
    
    return {
      rating: latest.overallRating,
      queueLevel: latest.queueLevel
    };
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  // Initialize location service
  useEffect(() => {
    const initializeLocation = async () => {
      if (locationPermissionAsked) return;
      
      setLocationPermissionAsked(true);
      const hasPermission = await locationService.requestLocationPermission();
      
      if (hasPermission) {
        updateClubDistances();
      } else {
        Alert.alert(
          'Lokasjon kreves 📍',
          'For å rapportere køstatus må vi vite hvor du er. Du kan fortsatt se kørapporter fra andre.',
          [{ text: 'OK' }]
        );
      }
    };

    initializeLocation();
  }, []);

  const updateClubDistances = async () => {
    try {
      const distances: Record<string, number> = {};
      const nearby = new Set<string>();

      for (const club of bergenClubs) {
        const distance = await locationService.getDistanceToClub(club);
        if (distance !== null) {
          distances[club.id] = distance;
          if (distance <= 100) { // Within 100 meters
            nearby.add(club.id);
          }
        }
      }

      setClubDistances(distances);
      setNearbyClubs(nearby);
    } catch (error) {
      console.error('Error updating club distances:', error);
    }
  };

  const handleQueueUpdate = (clubId: string, queueLevel: 'lite' | 'middels' | 'mye') => {
    setQueueUpdates(prev => ({
      ...prev,
      [clubId]: {
        level: queueLevel,
        timestamp: new Date()
      }
    }));
    
    Alert.alert('Takk! 🎉', 'Køstatus oppdatert for alle andre brukere!');
  };

  const handleClubPress = (clubId: string) => {
    navigation.navigate('ClubDetail', { clubId });
  };

  const renderTagButton = ({ item: tag }: { item: string }) => (
    <TouchableOpacity
      style={[
        styles.tagButton,
        { backgroundColor: theme.colors.surfaceSecondary },
        selectedTags.includes(tag) && { backgroundColor: theme.colors.primary }
      ]}
      onPress={() => toggleTag(tag)}
    >
      <Text style={[
        styles.tagButtonText,
        { color: theme.colors.text },
        selectedTags.includes(tag) && { color: 'white' }
      ]}>
        {tag}
      </Text>
    </TouchableOpacity>
  );

  const renderClubCard = ({ item: club }: { item: typeof bergenClubs[0] }) => {
    const queueUpdate = queueUpdates[club.id];
    const distance = clubDistances[club.id];
    const canUpdate = nearbyClubs.has(club.id);
    
    return (
      <SimpleClubCard
        club={club}
        currentQueueLevel={queueUpdate?.level}
        lastUpdated={queueUpdate?.timestamp}
        distance={distance}
        canUpdate={canUpdate}
        onQueueUpdate={(queueLevel) => handleQueueUpdate(club.id, queueLevel)}
        onClubPress={() => handleClubPress(club.id)}
      />
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle={theme.dark ? "light-content" : "dark-content"} backgroundColor={theme.colors.background} />
      
      {/* Header with Theme Toggle */}
      <View style={[styles.header, { backgroundColor: theme.colors.card, borderBottomColor: theme.colors.border }]}>
        <View style={styles.headerContent}>
          <Text style={[styles.headerTitle, { color: theme.colors.text }]}>🍺 Bergen Nattliv</Text>
          <ThemeToggle size="small" />
        </View>
      </View>
      
      <ScrollView 
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Section with Better Spacing */}
        <View style={[styles.heroSection, { backgroundColor: theme.colors.primary + '15' }]}>
        <View style={styles.heroContent}>
          <Text style={[styles.heroTitle, { color: theme.colors.text }]}>Se køstatus i sanntid</Text>
                      <Text style={[styles.heroSubtitle, { color: theme.colors.textSecondary }]}>
              Sjekk hvor mye kø det er akkurat nå! Rapporter køstatus når du er i nærheten 📍
            </Text>
            
            {/* Location Buttons */}
            <View style={styles.buttonRow}>
              <TouchableOpacity 
                style={[styles.locationButton, { backgroundColor: theme.colors.primary }]}
                onPress={updateClubDistances}
                activeOpacity={0.8}
              >
                <Text style={styles.locationButtonText}>📍 Oppdater posisjon</Text>
              </TouchableOpacity>
              
              {/* Testmodus fjernet */}
            </View>
            
            {/* Debug Info */}
            {locationService.getUserLocation() && (
              <View style={[styles.debugPanel, { backgroundColor: theme.colors.card + '80', borderColor: theme.colors.border }]}>
                <Text style={[styles.debugTitle, { color: theme.colors.text }]}>📍 Din posisjon:</Text>
                <Text style={[styles.debugText, { color: theme.colors.textSecondary }]}>
                  {locationService.getUserLocation()?.latitude.toFixed(4)}, {locationService.getUserLocation()?.longitude.toFixed(4)}
                </Text>
              </View>
            )}

            {/* Quick Status Legend */}
            <View style={[styles.statusLegend, { backgroundColor: theme.colors.card + '50' }]}>
              <View style={styles.statusItem}>
                <Text style={styles.statusEmoji}>🟢</Text>
                <Text style={[styles.statusText, { color: theme.colors.text }]}>Lite kø</Text>
              </View>
              <View style={styles.statusItem}>
                <Text style={styles.statusEmoji}>🟡</Text>
                <Text style={[styles.statusText, { color: theme.colors.text }]}>Middels kø</Text>
              </View>
              <View style={styles.statusItem}>
                <Text style={styles.statusEmoji}>🔴</Text>
                <Text style={[styles.statusText, { color: theme.colors.text }]}>Mye kø</Text>
              </View>
            </View>
          
          {/* Search Bar with More Space */}
          <View style={[styles.searchContainer, { 
            backgroundColor: theme.colors.card, 
            borderColor: theme.colors.border,
            shadowColor: theme.dark ? '#000' : '#000',
          }]}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={[styles.searchInput, { color: theme.colors.text }]}
              placeholder="Søk etter barer og klubber..."
              value={searchTerm}
              onChangeText={setSearchTerm}
              placeholderTextColor={theme.colors.textSecondary}
            />
          </View>
        </View>
      </View>

      {/* Filter Tags with Better Padding */}
      <View style={[styles.filterSection, { backgroundColor: theme.colors.card, borderBottomColor: theme.colors.border }]}>
        <View style={styles.filterContent}>
          <Text style={[styles.filterLabel, { color: theme.colors.text }]}>Filter:</Text>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={allTags}
            keyExtractor={(item) => item}
            renderItem={renderTagButton}
            contentContainerStyle={styles.tagsContainer}
          />
          {selectedTags.length > 0 && (
            <TouchableOpacity
              style={styles.clearButton}
              onPress={() => setSelectedTags([])}
            >
              <Text style={[styles.clearButtonText, { color: theme.colors.primary }]}>Fjern alle</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Stats Header with More Space */}
      <View style={[styles.statsHeader, { backgroundColor: theme.colors.card }]}>
        <View style={styles.statsContent}>
          <Text style={[styles.statsTitle, { color: theme.colors.text }]}>
            Klubber i Bergen ({filteredClubs.length})
          </Text>
          <View style={styles.liveIndicator}>
            <View style={[styles.liveDot, { backgroundColor: theme.colors.success }]} />
            <Text style={[styles.liveText, { color: theme.colors.textSecondary }]}>Oppdatert i sanntid</Text>
          </View>
        </View>
      </View>

      {/* Club List with Better Spacing */}
      {filteredClubs.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>🔍</Text>
          <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>Ingen klubber funnet</Text>
          <Text style={[styles.emptySubtitle, { color: theme.colors.textSecondary }]}>Prøv å justere søket eller filteret ditt.</Text>
        </View>
      ) : (
        <View style={styles.clubList}>
          {filteredClubs.map((club) => renderClubCard({ item: club }))}
        </View>
      )}
    </ScrollView>
  </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    borderBottomWidth: 1,
    paddingTop: 60, // Safe area padding
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24, // Increased padding
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 22, // Slightly larger
    fontWeight: '700',
  },
  heroSection: {
    paddingVertical: 32, // More vertical padding
  },
  heroContent: {
    paddingHorizontal: 24, // Consistent padding
    alignItems: 'center',
  },
  heroTitle: {
    fontSize: 30, // Larger title
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12, // More space
  },
  heroSubtitle: {
    fontSize: 17, // Slightly larger
    textAlign: 'center',
    marginBottom: 32, // Much more space
    lineHeight: 26, // Better line height
    paddingHorizontal: 16, // Side padding for text
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16, // More rounded
    paddingHorizontal: 20, // More padding
    paddingVertical: 16, // More vertical padding
    width: '100%',
    maxWidth: 320, // Slightly wider
    borderWidth: 1,
    shadowOffset: {
      width: 0,
      height: 3, // More shadow
    },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  searchIcon: {
    fontSize: 18, // Larger icon
    marginRight: 12, // More space
  },
  searchInput: {
    flex: 1,
    fontSize: 17, // Larger text
  },
  filterSection: {
    paddingVertical: 20, // More padding
    borderBottomWidth: 1,
  },
  filterContent: {
    paddingHorizontal: 24, // Consistent padding
  },
  filterLabel: {
    fontSize: 16, // Larger
    fontWeight: '600', // Bolder
    marginBottom: 16, // More space
  },
  tagsContainer: {
    paddingBottom: 8, // Bottom padding
  },
  tagButton: {
    paddingHorizontal: 16, // More padding
    paddingVertical: 10, // More vertical padding
    borderRadius: 20, // More rounded
    marginRight: 12, // More space between tags
  },
  tagButtonText: {
    fontSize: 15, // Larger text
    fontWeight: '500',
  },
  clearButton: {
    alignSelf: 'center',
    marginTop: 12, // More space
    paddingVertical: 8,
  },
  clearButtonText: {
    fontSize: 15, // Larger
    fontWeight: '600',
  },
  statsHeader: {
    paddingVertical: 20, // More padding
  },
  statsContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24, // Consistent padding
  },
  statsTitle: {
    fontSize: 20, // Larger
    fontWeight: '700', // Bolder
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  liveDot: {
    width: 10, // Larger dot
    height: 10,
    borderRadius: 5,
    marginRight: 8, // More space
  },
  liveText: {
    fontSize: 13, // Slightly larger
    fontWeight: '500',
  },
  clubList: {
    paddingTop: 8, // Top padding
    paddingBottom: 100, // More bottom padding for tab bar
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24, // More padding
  },
  emptyEmoji: {
    fontSize: 72, // Larger emoji
    marginBottom: 20, // More space
  },
  emptyTitle: {
    fontSize: 22, // Larger title
    fontWeight: '700', // Bolder
    marginBottom: 12, // More space
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 17, // Larger
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 16,
  },
  statusLegend: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginTop: 16,
  },
  statusItem: {
    alignItems: 'center',
    gap: 4,
  },
  statusEmoji: {
    fontSize: 18,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  locationButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignSelf: 'center',
    marginTop: 12,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  locationButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  testButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  testButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  debugPanel: {
    backgroundColor: 'rgba(0,0,0,0.05)',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginTop: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  debugTitle: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 2,
  },
  debugText: {
    fontSize: 11,
    fontFamily: 'monospace',
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100, // Extra padding for tab bar
  },
}); 