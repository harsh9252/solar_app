import React, { useEffect, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ArrowLeft, Plus, Search, Filter } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getB2BProfile, getB2BListings } from '../../../../api/b2b';
import { ApiError } from '../../../../api/errors';

const GREEN = '#007E3E';
const INK_DARK = '#3E3E3E';
const MUTED_GRAY = '#787A76';
const BORDER_LIGHT = '#E5E5E5';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_BOLD_WEIGHT = Platform.select<'700' | undefined>({
  ios: '700',
  default: undefined,
});

export type B2BMyProjectsScreenProps = {
  onBack?: () => void;
};

export default function B2BMyProjectsScreen({
  onBack,
}: B2BMyProjectsScreenProps) {
  const insets = useSafeAreaInsets();
  const [profile, setProfile] = useState<any | null>(null);
  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<'available' | 'wanted' | 'all'>('all');

  // Fetch B2B profile on mount - this controls the mode switch visibility
  useEffect(() => {
    async function fetchProfile() {
      setLoading(true);
      setError(null);
      try {
        const result = await getB2BProfile();
        if (result.success && result.profile) {
          setProfile(result.profile);
        }
      } catch (err: any) {
        console.error('Failed to fetch B2B profile:', err);
        setError(err.message || 'Failed to load B2B profile');
        // Customer role gets 403 - profile will be null
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, []);

  // Fetch listings based on mode
  useEffect(() => {
    async function fetchListings() {
      setLoading(true);
      setError(null);
      try {
        const result = await getB2BListings(mode);
        if (result.success && result.listings) {
          setListings(result.listings);
        }
      } catch (err: any) {
        console.error('Failed to fetch B2B listings:', err);
        setError(err.message || 'Failed to load B2B listings');
      } finally {
        setLoading(false);
      }
    }
    fetchListings();
  }, [mode]);

  const handleModeChange = (newMode: 'available' | 'wanted' | 'all') => {
    setMode(newMode);
  };

  if (loading) {
    return (
      <View style={styles.root}>
        <StatusBar barStyle="light-content" />
        <ActivityIndicator size="large" color="#007E3E" />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* ==================================================================
          1. HEADER BLOCK
         ================================================================== */
      <View style={styles.headerBlock}>
        <View style={styles.headerContentRow}>
          <Pressable
            accessibilityLabel="Back"
            accessibilityRole="button"
            onPress={onBack}
            style={({ pressed }) => [styles.backButtonBox, pressed && styles.pressed]}
          >
            <ArrowLeft size={18} color="#FFFFFF" strokeWidth={2.4} />
          </Pressable>

          <Text style={styles.headerTitle}>{profile ? 'B2B Marketplace' : 'Access Denied'}</Text>
        </View>
      </View>

      {!loading && profile ? (
        <View style={styles.contentArea}>
          {/* Mode Switch */}
          {profile.eligibility.canList && (
            <View style={styles.modeSwitch}>
              <Pressable
                accessibilityLabel="Show available listings"
                accessibilityRole="button"
                onPress={() => setMode('available')}
                style={({ pressed }) => [styles.modeTab, mode === 'available' && styles.modeTabActive, pressed && styles.pressed]}
              >
                <Text style={styles.modeTabText}>{mode === 'available' ? 'Available' : 'Available'}</Text>
              </Pressable>

              <Pressable
                accessibilityLabel="Show wanted listings"
                accessibilityRole="button"
                onPress={() => setMode('wanted')}
                style={({ pressed }) => [styles.modeTab, mode === 'wanted' && styles.modeTabActive, pressed && styles.pressed]}
              >
                <Text style={styles.modeTabText}>{mode === 'wanted' ? 'Wanted' : 'Wanted'}</Text>
              </Pressable>
            </View>
          )}

          {/* Listings List */}
          <View style={styles.listingsList}>
            {listings.length > 0 ? (
              <View style={styles.listings}>
                {listings.map((listing) => (
                  <View key={listing.id} style={styles.listingItem}>
                    <View style={styles.listingIcon}>
                      <Search size={20} color="#007E3E" strokeWidth={2} />
                    </View>

                    <View style={styles.listingDetails}>
                      <Text style={styles.listingTitle}>{listing.title}</Text>
                      <Text style={styles.listingMeta}>
                        {listing.description}
                      </Text>
                    </View>
                  </View>
                </View>
              ))
            ) : (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>
                  No listings found
                </Text>
              </View>
            )}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>
              No B2B data available
            </Text>
          </View>
        )}

        {/* Action Button */}
        <View style={styles.actionButton}>
          <Pressable
            accessibilityLabel="Post New Listing"
            accessibilityRole="button"
            onPress={() => console.log('Post listing')}
            style={styles.btn}
          >
            <Text style={styles.btnText}>Post Listing</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  headerBlock: {
    width: '100%',
    height: 125,
    backgroundColor: '#111111',
    paddingHorizontal: 20,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  headerContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  backButtonBox: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF14',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 22,
    lineHeight: 26,
    color: '#FFFFFF',
    letterSpacing: 0,
    includeFontPadding: false,
  },
  contentArea: {
    paddingHorizontal: 20,
    paddingBottom: insets.bottom + 20,
  },
  modeSwitch: {
    marginBottom: 16,
    padding: 12,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
  },
  modeTab: {
    flex: 1,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    backgroundColor: mode === 'available' ? '#E8F5E9' : '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  modeTabActive: {
    backgroundColor: GREEN,
    color: '#FFFFFF',
  },
  modeTabText: {
    color: '#FFFFFF',
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 12,
    textTransform: 'uppercase',
  },
  listingsList: {
    gap: 12,
  },
  listings: {
    gap: 12,
  },
  listingItem: {
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  listingIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  listingTitle: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_BOLD_WEIGHT,
    fontSize: 14,
    color: INK_DARK,
  },
  listingMeta: {
    color: MUTED_GRAY,
    fontFamily: 'Manrope',
    fontSize: 11,
  },
  emptyState: {
    padding: 40,
    textAlign: 'center',
    color: MUTED_GRAY,
  },
  emptyText: {
    fontFamily: 'Manrope',
    fontSize: 14,
    color: MUTED_GRAY,
  },
  actionButton: {
    marginHorizontal: 20,
    marginBottom: insets.bottom + 20,
  },
  btn: {
    width: '100%',
    height: 44,
    borderRadius: 22,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  btnText: {
    fontFamily: 'Manrope',
    fontWeight: '600',
    fontSize: 14,
    color: '#FFFFFF',
  },
});
