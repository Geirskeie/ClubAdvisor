import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import { useTheme } from '../context/ThemeContext';
import { bergenClubs, mockMoodReports } from '../data/mockData';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';

type ExploreScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'ClubDetail'>;

export default function ExploreScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<ExploreScreenNavigationProp>();
  const mapRef = useRef<MapView>(null);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [showList, setShowList] = useState(false);

  // Bergen city center coordinates
  const bergenCenter = {
    latitude: 60.3913,
    longitude: 5.3221,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  };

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
    if (clubReports.length === 0) return null;
    
    const latest = clubReports.reduce((prev, current) => 
      prev.timestamp > current.timestamp ? prev : current
    );
    
    return latest;
  };

  const getMarkerColor = (clubId: string) => {
    const moodData = getLatestMoodData(clubId);
    if (!moodData) return theme.colors.textSecondary;

    switch (moodData.queueLevel) {
      case 'none': return '#10b981'; // Green
      case 'short': return '#f59e0b'; // Yellow
      case 'medium': return '#f97316'; // Orange
      case 'long': return '#ef4444'; // Red
      case 'very-long': return '#dc2626'; // Dark red
      default: return theme.colors.textSecondary;
    }
  };

  const handleClubPress = (clubId: string) => {
    navigation.navigate('ClubDetail', { clubId });
  };

  const handleMarkerPress = (club: any) => {
    // Focus map on marker
    mapRef.current?.animateToRegion({
      latitude: club.coordinates.latitude,
      longitude: club.coordinates.longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    });
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedTags([]);
    mapRef.current?.animateToRegion(bergenCenter);
  };

  const renderClubListItem = (club: any) => {
    const moodData = getLatestMoodData(club.id);
    return (
      <TouchableOpacity
        key={club.id}
        style={[styles.listItem, { 
          backgroundColor: theme.colors.card, 
          borderColor: theme.colors.border 
        }]}
        onPress={() => handleClubPress(club.id)}
      >
        <View style={styles.listItemContent}>
          <View style={styles.listItemHeader}>
            <Text style={[styles.listItemName, { color: theme.colors.text }]} numberOfLines={1}>
              {club.name}
            </Text>
            <View style={[styles.statusDot, { backgroundColor: getMarkerColor(club.id) }]} />
          </View>
          <Text style={[styles.listItemAddress, { color: theme.colors.textSecondary }]} numberOfLines={1}>
            📍 {club.address}
          </Text>
          {moodData && (
            <View style={styles.moodInfo}>
              <Text style={[styles.moodText, { color: theme.colors.textSecondary }]}>
                🚶 {moodData.queueLevel === 'none' ? 'Ingen kø' : 
                     moodData.queueLevel === 'short' ? 'Kort kø' :
                     moodData.queueLevel === 'medium' ? 'Middels kø' :
                     moodData.queueLevel === 'long' ? 'Lang kø' : 'Veldig lang kø'}
              </Text>
              <Text style={[styles.moodText, { color: theme.colors.textSecondary }]}>
                ⭐ {moodData.overallRating}/5
              </Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.colors.card, borderBottomColor: theme.colors.border }]}>
        <View style={styles.headerContent}>
          <Text style={[styles.headerTitle, { color: theme.colors.text }]}>🗺️ Kart over Bergen</Text>
          <TouchableOpacity 
            style={[styles.viewToggle, { backgroundColor: theme.colors.primary }]}
            onPress={() => setShowList(!showList)}
          >
            <Text style={styles.viewToggleText}>
              {showList ? '🗺️' : '📋'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={[styles.searchContainer, { 
          backgroundColor: theme.colors.background, 
          borderColor: theme.colors.border 
        }]}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={[styles.searchInput, { color: theme.colors.text }]}
            placeholder="Søk etter klubber..."
            value={searchTerm}
            onChangeText={setSearchTerm}
            placeholderTextColor={theme.colors.textSecondary}
          />
          {(searchTerm || selectedTags.length > 0) && (
            <TouchableOpacity onPress={resetFilters} style={styles.clearButton}>
              <Text style={[styles.clearButtonText, { color: theme.colors.primary }]}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Filter Tags */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.tagsScroll}
          contentContainerStyle={styles.tagsContainer}
        >
          {allTags.map(tag => (
            <TouchableOpacity
              key={tag}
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
          ))}
        </ScrollView>

        {/* Results Count */}
        <View style={styles.resultsHeader}>
          <Text style={[styles.resultsCount, { color: theme.colors.textSecondary }]}>
            {filteredClubs.length} klubber funnet
          </Text>
          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#10b981' }]} />
              <Text style={[styles.legendText, { color: theme.colors.textSecondary }]}>Ingen kø</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#ef4444' }]} />
              <Text style={[styles.legendText, { color: theme.colors.textSecondary }]}>Lang kø</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Map or List View */}
      {showList ? (
        /* List View */
        <ScrollView style={styles.listContainer} showsVerticalScrollIndicator={false}>
          {filteredClubs.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>🔍</Text>
              <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>Ingen klubber funnet</Text>
              <Text style={[styles.emptySubtitle, { color: theme.colors.textSecondary }]}>
                Prøv å justere søket eller filteret ditt
              </Text>
            </View>
          ) : (
            <View style={styles.listContent}>
              {filteredClubs.map(renderClubListItem)}
            </View>
          )}
        </ScrollView>
      ) : (
        /* Map View */
        <MapView
          ref={mapRef}
          style={styles.map}
          provider={PROVIDER_DEFAULT}
          initialRegion={bergenCenter}
          showsUserLocation={true}
          showsMyLocationButton={true}
          showsCompass={true}
          showsScale={true}
        >
          {filteredClubs.map((club) => (
            <Marker
              key={club.id}
              coordinate={{
                latitude: club.coordinates.latitude,
                longitude: club.coordinates.longitude,
              }}
              title={club.name}
              description={club.address}
              pinColor={getMarkerColor(club.id)}
              onPress={() => handleMarkerPress(club)}
              onCalloutPress={() => handleClubPress(club.id)}
            >
              <View style={[styles.customMarker, { backgroundColor: getMarkerColor(club.id) }]}>
                <Text style={styles.markerText}>🎵</Text>
              </View>
            </Marker>
          ))}
        </MapView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    borderBottomWidth: 1,
    paddingTop: 60, // Safe area
    paddingBottom: 16,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
  },
  viewToggle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewToggleText: {
    fontSize: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  clearButton: {
    padding: 4,
  },
  clearButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  tagsScroll: {
    marginBottom: 16,
  },
  tagsContainer: {
    paddingHorizontal: 20,
    gap: 8,
  },
  tagButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
  },
  tagButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  resultsCount: {
    fontSize: 14,
    fontWeight: '500',
  },
  legend: {
    flexDirection: 'row',
    gap: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 12,
  },
  
  // Map Styles
  map: {
    flex: 1,
  },
  customMarker: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  markerText: {
    fontSize: 16,
  },
  
  // List Styles
  listContainer: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  listItem: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  listItemContent: {
    padding: 16,
  },
  listItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  listItemName: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginLeft: 8,
  },
  listItemAddress: {
    fontSize: 14,
    marginBottom: 8,
  },
  moodInfo: {
    flexDirection: 'row',
    gap: 16,
  },
  moodText: {
    fontSize: 13,
    fontWeight: '500',
  },
  
  // Empty State
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 60,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
}); 