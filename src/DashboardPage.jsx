import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore';
import { signOut } from '../services/auth';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user, familyId, clearAuth } = useAuthStore();
  const [currentTab, setCurrentTab] = useState('tasks');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user || !familyId) {
      navigate('/');
    }
  }, [user, familyId, navigate]);

  const handleLogout = async () => {
    setLoading(true);
    const result = await signOut();
    if (result.success) {
      clearAuth();
      navigate('/');
    }
    setLoading(false);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logo}>🏠 ORIX</Text>
        <TouchableOpacity 
          onPress={handleLogout} 
          style={styles.logoutButton}
          disabled={loading}
        >
          <Text style={styles.logoutButtonText}>
            {loading ? 'Déco...' : 'Déconnexion'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {currentTab === 'tasks' && (
          <View style={styles.tabContent}>
            <Text style={styles.tabTitle}>📋 Tâches</Text>
            <Text style={styles.tabText}>Feature Tasks - À venir!</Text>
          </View>
        )}

        {currentTab === 'meals' && (
          <View style={styles.tabContent}>
            <Text style={styles.tabTitle}>🍽️ Repas</Text>
            <Text style={styles.tabText}>Feature Meals - À venir!</Text>
          </View>
        )}

        {currentTab === 'budget' && (
          <View style={styles.tabContent}>
            <Text style={styles.tabTitle}>💰 Budget</Text>
            <Text style={styles.tabText}>Feature Budget - À venir!</Text>
          </View>
        )}

        {currentTab === 'messages' && (
          <View style={styles.tabContent}>
            <Text style={styles.tabTitle}>💬 Messages</Text>
            <Text style={styles.tabText}>Feature Messages - À venir!</Text>
          </View>
        )}
      </View>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity
          style={[styles.tab, currentTab === 'tasks' && styles.tabActive]}
          onPress={() => setCurrentTab('tasks')}
        >
          <Text style={styles.tabIcon}>📋</Text>
          <Text style={[styles.tabLabel, currentTab === 'tasks' && styles.tabLabelActive]}>
            Tâches
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, currentTab === 'meals' && styles.tabActive]}
          onPress={() => setCurrentTab('meals')}
        >
          <Text style={styles.tabIcon}>🍽️</Text>
          <Text style={[styles.tabLabel, currentTab === 'meals' && styles.tabLabelActive]}>
            Repas
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, currentTab === 'budget' && styles.tabActive]}
          onPress={() => setCurrentTab('budget')}
        >
          <Text style={styles.tabIcon}>💰</Text>
          <Text style={[styles.tabLabel, currentTab === 'budget' && styles.tabLabelActive]}>
            Budget
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, currentTab === 'messages' && styles.tabActive]}
          onPress={() => setCurrentTab('messages')}
        >
          <Text style={styles.tabIcon}>💬</Text>
          <Text style={[styles.tabLabel, currentTab === 'messages' && styles.tabLabelActive]}>
            Messages
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    display: 'flex',
    flexDirection: 'column',
  },
  header: {
    backgroundColor: 'white',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1D9E75',
  },
  logoutButton: {
    backgroundColor: '#e74c3c',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  logoutButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    overflow: 'auto',
  },
  tabContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  tabText: {
    fontSize: 16,
    color: '#999',
  },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    paddingBottom: 10,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
  },
  tabActive: {
    borderTopWidth: 2,
    borderTopColor: '#1D9E75',
  },
  tabIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  tabLabel: {
    fontSize: 11,
    color: '#999',
  },
  tabLabelActive: {
    color: '#1D9E75',
    fontWeight: '600',
  },
});
