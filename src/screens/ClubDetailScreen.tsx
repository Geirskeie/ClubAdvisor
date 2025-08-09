import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
  Modal,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList, Comment } from '../types';
import { bergenClubs, mockMoodReports, mockComments } from '../data/mockData';
import MoodReport from '../components/MoodReport';
import AddCommentForm from '../components/AddCommentForm';
import { useTheme } from '../context/ThemeContext';

type ClubDetailRouteProp = RouteProp<RootStackParamList, 'ClubDetail'>;
type ClubDetailNavigationProp = NativeStackNavigationProp<RootStackParamList, 'ClubDetail'>;

type TabType = 'overview' | 'reports' | 'comments';

export default function ClubDetailScreen() {
  const route = useRoute<ClubDetailRouteProp>();
  const navigation = useNavigation<ClubDetailNavigationProp>();
  const { theme } = useTheme();
  const { clubId } = route.params;
  
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [showCommentForm, setShowCommentForm] = useState(false);
  const [comments, setComments] = useState<Comment[]>(mockComments);
  
  const club = bergenClubs.find(c => c.id === clubId);
  const clubReports = mockMoodReports.filter(report => report.clubId === clubId);
  const clubComments = comments.filter(comment => comment.clubId === clubId);
  
  if (!club) {
    return (
      <View style={[styles.errorContainer, { backgroundColor: theme.colors.background }]}>
        <Text style={styles.errorEmoji}>😕</Text>
        <Text style={[styles.errorTitle, { color: theme.colors.text }]}>Klubb ikke funnet</Text>
        <Text style={[styles.errorSubtitle, { color: theme.colors.textSecondary }]}>
          Den klubben du leter etter eksisterer ikke.
        </Text>
        <TouchableOpacity 
          style={[styles.backButton, { backgroundColor: theme.colors.primary }]}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Tilbake til oversikt</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Calculate averages from reports
  const getAverageRating = () => {
    if (clubReports.length === 0) return 0;
    const sum = clubReports.reduce((acc, report) => acc + report.overallRating, 0);
    return Math.round((sum / clubReports.length) * 10) / 10;
  };

  const getLatestQueueLevel = () => {
    if (clubReports.length === 0) return 'Ukjent';
    const latest = clubReports.reduce((prev, current) => 
      prev.timestamp > current.timestamp ? prev : current
    );
    
    switch (latest.queueLevel) {
      case 'none': return 'Ingen kø';
      case 'short': return 'Kort kø';
      case 'medium': return 'Middels kø';
      case 'long': return 'Lang kø';
      case 'very-long': return 'Veldig lang kø';
      default: return 'Ukjent';
    }
  };

  const getQueueStatusColor = () => {
    if (clubReports.length === 0) return theme.colors.textSecondary;
    const latest = clubReports.reduce((prev, current) => 
      prev.timestamp > current.timestamp ? prev : current
    );
    
    switch (latest.queueLevel) {
      case 'none': return theme.dark ? '#10b981' : '#059669';
      case 'short': return theme.dark ? '#fbbf24' : '#d97706';
      case 'medium': return theme.dark ? '#fb923c' : '#ea580c';
      case 'long': return theme.dark ? '#f87171' : '#dc2626';
      case 'very-long': return theme.dark ? '#f87171' : '#dc2626';
      default: return theme.colors.textSecondary;
    }
  };

  const handleAddMoodReport = () => {
    navigation.navigate('AddMoodReport', { clubId });
  };

  const handleAddComment = () => {
    setShowCommentForm(true);
  };

  const handleCommentSubmit = (commentData: { content: string; rating: number; username: string }) => {
    const newComment: Comment = {
      id: Date.now().toString(),
      clubId: clubId,
      userId: 'current-user', // I en ekte app ville dette være ekte bruker-ID
      username: commentData.username,
      content: commentData.content,
      timestamp: new Date(),
      likes: 0,
    };

    setComments(prev => [newComment, ...prev]);
    setShowCommentForm(false);
    
    Alert.alert(
      'Takk!', 
      'Din kommentar er publisert! 🎉',
      [{ text: 'OK', onPress: () => setActiveTab('comments') }]
    );
  };

  const renderTabButton = (tabKey: TabType, label: string, count?: number) => (
    <TouchableOpacity
      key={tabKey}
      style={[
        styles.tabButton,
        { borderBottomColor: theme.colors.border },
        activeTab === tabKey && { 
          borderBottomColor: theme.colors.primary,
          backgroundColor: theme.colors.primary + '10'
        }
      ]}
      onPress={() => setActiveTab(tabKey)}
    >
      <Text style={[
        styles.tabButtonText,
        { color: theme.colors.textSecondary },
        activeTab === tabKey && { color: theme.colors.primary, fontWeight: '600' }
      ]}>
        {label}
        {count !== undefined && (
          <Text style={[styles.tabCount, { color: theme.colors.textSecondary }]}> ({count})</Text>
        )}
      </Text>
    </TouchableOpacity>
  );

  const renderOverviewTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      {/* Quick Stats Cards */}
      <View style={styles.statsGrid}>
        <View style={[styles.statCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <Text style={[styles.statValue, { color: theme.colors.primary }]}>
            {getAverageRating() || '—'}
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>⭐ Vurdering</Text>
        </View>
        
        <View style={[styles.statCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <Text style={[styles.statValue, { color: getQueueStatusColor() }]}>
            {getLatestQueueLevel()}
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>🚶 Kø status</Text>
        </View>
        
        <View style={[styles.statCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <Text style={[styles.statValue, { color: theme.colors.primary }]}>
            {clubReports.length}
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>📊 Rapporter</Text>
        </View>
      </View>

      {/* Latest Reports Section */}
      <View style={[styles.section, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>📊 Nyeste rapporter</Text>
          {clubReports.length > 2 && (
            <TouchableOpacity onPress={() => setActiveTab('reports')}>
              <Text style={[styles.seeAllText, { color: theme.colors.primary }]}>Se alle</Text>
            </TouchableOpacity>
          )}
        </View>
        
        {clubReports.length === 0 ? (
          <View style={styles.emptySection}>
            <Text style={styles.emptyEmoji}>📊</Text>
            <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
              Ingen stemningsrapporter ennå
            </Text>
            <Text style={[styles.emptySubtext, { color: theme.colors.textSecondary }]}>
              Vær den første til å dele hvordan det er her!
            </Text>
          </View>
        ) : (
          <View style={styles.reportsContainer}>
            {clubReports.slice(0, 2).map(report => (
              <View key={report.id} style={styles.reportWrapper}>
                <MoodReport report={report} />
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Latest Comments Section */}
      <View style={[styles.section, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>💬 Nyeste kommentarer</Text>
          {clubComments.length > 2 && (
            <TouchableOpacity onPress={() => setActiveTab('comments')}>
              <Text style={[styles.seeAllText, { color: theme.colors.primary }]}>Se alle</Text>
            </TouchableOpacity>
          )}
        </View>
        
        {clubComments.length === 0 ? (
          <View style={styles.emptySection}>
            <Text style={styles.emptyEmoji}>💬</Text>
            <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
              Ingen kommentarer ennå
            </Text>
            <Text style={[styles.emptySubtext, { color: theme.colors.textSecondary }]}>
              Del dine opplevelser med andre!
            </Text>
          </View>
        ) : (
          <View style={styles.commentsContainer}>
            {clubComments.slice(0, 3).map(comment => (
              <View key={comment.id} style={[styles.commentItem, { borderBottomColor: theme.colors.border }]}>
                <View style={styles.commentHeader}>
                  <View style={[styles.commentAvatar, { backgroundColor: theme.colors.primary + '20' }]}>
                    <Text style={[styles.commentAvatarText, { color: theme.colors.primary }]}>
                      {comment.username.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.commentMeta}>
                    <Text style={[styles.commentUsername, { color: theme.colors.text }]}>
                      {comment.username}
                    </Text>
                    <Text style={[styles.commentTime, { color: theme.colors.textSecondary }]}>
                      {comment.timestamp.toLocaleDateString('no')}
                    </Text>
                  </View>
                  <View style={styles.commentActions}>
                    <Text style={[styles.commentLikes, { color: theme.colors.textSecondary }]}>
                      ❤️ {comment.likes}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.commentContent, { color: theme.colors.text }]} numberOfLines={3}>
                  {comment.content}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Action Buttons */}
      <View style={styles.actionSection}>
        <TouchableOpacity
          style={[styles.primaryButton, { backgroundColor: theme.colors.primary }]}
          onPress={handleAddMoodReport}
        >
          <Text style={styles.primaryButtonText}>📊 Legg til stemningsrapport</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.secondaryButton, { 
            backgroundColor: theme.colors.card, 
            borderColor: theme.colors.border 
          }]}
          onPress={handleAddComment}
        >
          <Text style={[styles.secondaryButtonText, { color: theme.colors.text }]}>💬 Skriv kommentar</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  const renderReportsTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      <View style={styles.tabHeader}>
        <Text style={[styles.tabHeaderTitle, { color: theme.colors.text }]}>
          📊 Alle stemningsrapporter ({clubReports.length})
        </Text>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: theme.colors.primary }]}
          onPress={handleAddMoodReport}
        >
          <Text style={styles.addButtonText}>+ Ny rapport</Text>
        </TouchableOpacity>
      </View>
      
      {clubReports.length === 0 ? (
        <View style={[styles.emptyTabContent, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <Text style={styles.emptyEmoji}>📊</Text>
          <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>Ingen rapporter ennå</Text>
          <Text style={[styles.emptyDescription, { color: theme.colors.textSecondary }]}>
            Vær den første til å dele en stemningsrapport for {club.name}!
          </Text>
          <TouchableOpacity
            style={[styles.primaryButton, { backgroundColor: theme.colors.primary }]}
            onPress={handleAddMoodReport}
          >
            <Text style={styles.primaryButtonText}>📊 Legg til første rapport</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.reportsGrid}>
          {clubReports.map(report => (
            <View key={report.id} style={styles.reportWrapper}>
              <MoodReport report={report} />
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );

  const renderCommentsTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      <View style={styles.tabHeader}>
        <Text style={[styles.tabHeaderTitle, { color: theme.colors.text }]}>
          💬 Alle kommentarer ({clubComments.length})
        </Text>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: theme.colors.primary }]}
          onPress={handleAddComment}
        >
          <Text style={styles.addButtonText}>+ Kommentar</Text>
        </TouchableOpacity>
      </View>
      
      {clubComments.length === 0 ? (
        <View style={[styles.emptyTabContent, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <Text style={styles.emptyEmoji}>💬</Text>
          <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>Ingen kommentarer ennå</Text>
          <Text style={[styles.emptyDescription, { color: theme.colors.textSecondary }]}>
            Start diskusjonen om {club.name}! Del dine opplevelser og tips.
          </Text>
          <TouchableOpacity
            style={[styles.primaryButton, { backgroundColor: theme.colors.primary }]}
            onPress={handleAddComment}
          >
            <Text style={styles.primaryButtonText}>💬 Skriv første kommentar</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.commentsGrid}>
          {clubComments.map(comment => (
            <View key={comment.id} style={[styles.fullCommentItem, { 
              backgroundColor: theme.colors.card, 
              borderColor: theme.colors.border 
            }]}>
              <View style={styles.commentHeader}>
                <View style={[styles.commentAvatar, { backgroundColor: theme.colors.primary + '20' }]}>
                  <Text style={[styles.commentAvatarText, { color: theme.colors.primary }]}>
                    {comment.username.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.commentMeta}>
                  <Text style={[styles.commentUsername, { color: theme.colors.text }]}>
                    {comment.username}
                  </Text>
                  <Text style={[styles.commentTime, { color: theme.colors.textSecondary }]}>
                    {comment.timestamp.toLocaleDateString('no', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </Text>
                </View>
                <View style={styles.commentActions}>
                  <TouchableOpacity style={styles.likeButton}>
                    <Text style={[styles.commentLikes, { color: theme.colors.textSecondary }]}>
                      ❤️ {comment.likes}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
              <Text style={[styles.fullCommentContent, { color: theme.colors.text }]}>
                {comment.content}
              </Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle={theme.dark ? "light-content" : "dark-content"} />
      
      {/* Hero Header */}
      <View style={[styles.heroHeader, { backgroundColor: theme.colors.card, borderBottomColor: theme.colors.border }]}>
        <View style={[styles.clubImagePlaceholder, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.clubImageEmoji, { color: theme.colors.textSecondary }]}>🎵</Text>
        </View>
        
        <View style={styles.clubInfo}>
          <Text style={[styles.clubName, { color: theme.colors.text }]} numberOfLines={2}>
            {club.name}
          </Text>
          <View style={styles.clubMetaRow}>
            <Text style={[styles.clubAddress, { color: theme.colors.textSecondary }]} numberOfLines={1}>
              📍 {club.address}
            </Text>
          </View>
          <Text style={[styles.clubDescription, { color: theme.colors.textSecondary }]} numberOfLines={2}>
            {club.description}
          </Text>
          
          {/* Tags */}
          <View style={styles.tagsContainer}>
            {club.tags.slice(0, 3).map((tag) => (
              <View key={tag} style={[styles.tag, { backgroundColor: theme.colors.surfaceSecondary }]}>
                <Text style={[styles.tagText, { color: theme.colors.text }]}>{tag}</Text>
              </View>
            ))}
            {club.tags.length > 3 && (
              <Text style={[styles.moreTagsText, { color: theme.colors.textSecondary }]}>
                +{club.tags.length - 3}
              </Text>
            )}
          </View>
        </View>
      </View>

      {/* Tab Navigation */}
      <View style={[styles.tabNavigation, { backgroundColor: theme.colors.card, borderBottomColor: theme.colors.border }]}>
        {renderTabButton('overview', 'Oversikt')}
        {renderTabButton('reports', 'Rapporter', clubReports.length)}
        {renderTabButton('comments', 'Kommentarer', clubComments.length)}
      </View>

      {/* Tab Content */}
      <View style={styles.tabContainer}>
        {activeTab === 'overview' && renderOverviewTab()}
        {activeTab === 'reports' && renderReportsTab()}
        {activeTab === 'comments' && renderCommentsTab()}
      </View>

      {/* Comment Form Modal */}
      <Modal
        visible={showCommentForm}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowCommentForm(false)}
      >
        <View style={[styles.modalContainer, { backgroundColor: theme.colors.background }]}>
          <AddCommentForm
            clubId={clubId}
            onSubmit={handleCommentSubmit}
            onCancel={() => setShowCommentForm(false)}
          />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  errorEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  errorSubtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  backButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  backButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  
  // Hero Header
  heroHeader: {
    padding: 24,
    borderBottomWidth: 1,
  },
  clubImagePlaceholder: {
    height: 120,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  clubImageEmoji: {
    fontSize: 48,
  },
  clubInfo: {
    gap: 8,
  },
  clubName: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 4,
  },
  clubMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  clubAddress: {
    fontSize: 16,
    flex: 1,
  },
  clubDescription: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 16,
  },
  tagsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  tagText: {
    fontSize: 14,
    fontWeight: '500',
  },
  moreTagsText: {
    fontSize: 14,
    fontWeight: '500',
  },
  
  // Tab Navigation
  tabNavigation: {
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 8,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  tabButtonText: {
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
  },
  tabCount: {
    fontSize: 14,
  },
  
  // Tab Container
  tabContainer: {
    flex: 1,
  },
  tabContent: {
    flex: 1,
  },
  
  // Stats Grid
  statsGrid: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 16,
  },
  
  // Sections
  section: {
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  seeAllText: {
    fontSize: 16,
    fontWeight: '600',
  },
  
  // Empty States
  emptySection: {
    alignItems: 'center',
    padding: 32,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
  
  // Reports
  reportsContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 16,
  },
  reportsGrid: {
    padding: 20,
    gap: 16,
  },
  reportWrapper: {
    // MoodReport component handles its own styling
  },
  
  // Comments
  commentsContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  commentsGrid: {
    padding: 20,
    gap: 16,
  },
  commentItem: {
    paddingBottom: 16,
    marginBottom: 16,
    borderBottomWidth: 1,
  },
  fullCommentItem: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  commentAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  commentAvatarText: {
    fontSize: 16,
    fontWeight: '600',
  },
  commentMeta: {
    flex: 1,
  },
  commentUsername: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  commentTime: {
    fontSize: 13,
  },
  commentActions: {
    alignItems: 'flex-end',
  },
  commentLikes: {
    fontSize: 14,
    fontWeight: '500',
  },
  likeButton: {
    padding: 4,
  },
  commentContent: {
    fontSize: 15,
    lineHeight: 22,
  },
  fullCommentContent: {
    fontSize: 16,
    lineHeight: 24,
  },
  
  // Tab Headers
  tabHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
  },
  tabHeaderTitle: {
    fontSize: 22,
    fontWeight: '700',
  },
  addButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  
  // Empty Tab Content
  emptyTabContent: {
    margin: 20,
    padding: 40,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyDescription: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  
  // Action Buttons
  actionSection: {
    padding: 20,
    gap: 12,
    paddingBottom: 40,
  },
  primaryButton: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 16,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
}); 