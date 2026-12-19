/**
 * Searchable State & City picker modal backed by GET /public/locations.
 * Locations are fetched once and memoized in public.ts; filtering happens
 * purely in memory without hitting the API on keystrokes.
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Check, MapPin, Search, X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getLocations, LocationState } from '../../../api/public';
import { isApiError } from '../../../api/errors';

const GREEN = '#007E3E';
const INK = '#141414';
const MUTED = '#787A76';

export interface LocationPickerModalProps {
  visible: boolean;
  mode: 'state' | 'city';
  selectedState?: string;
  selectedValue?: string;
  onSelect: (value: string) => void;
  onClose: () => void;
}

interface PickerRow {
  key: string;
  label: string;
  subtitle?: string;
}

export default function LocationPickerModal({
  visible,
  mode,
  selectedState,
  selectedValue,
  onSelect,
  onClose,
}: LocationPickerModalProps) {
  const insets = useSafeAreaInsets();
  const [states, setStates] = useState<LocationState[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const loadLocations = useCallback(async (forceRefresh = false) => {
    setLoading(true);
    setError(null);
    try {
      const res = await getLocations({ forceRefresh });
      setStates(res.states);
    } catch (err) {
      setError(
        isApiError(err)
          ? err.message
          : err instanceof Error
            ? err.message
            : 'Unable to load locations.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!visible) {
      setQuery('');
      return;
    }
    loadLocations(false);
  }, [visible, loadLocations]);

  const rows = useMemo<PickerRow[]>(() => {
    const q = query.trim().toLowerCase();
    if (mode === 'state') {
      return states
        .filter(s => !q || s.state.toLowerCase().includes(q))
        .map(s => ({
          key: s.state,
          label: s.state,
          subtitle:
            s.cities.length > 0 ? `${s.cities.length} cities` : undefined,
        }));
    }

    const normalizedState = selectedState?.trim().toLowerCase() ?? '';
    if (normalizedState) {
      const matched = states.find(
        s => s.state.toLowerCase() === normalizedState,
      );
      if (!matched) return [];
      return matched.cities
        .filter(c => !q || c.name.toLowerCase().includes(q))
        .map(c => ({
          key: `${matched.state}:${c.name}`,
          label: c.name,
        }));
    }

    // No state selected yet: list all cities with their state as subtitle
    const all: PickerRow[] = [];
    for (const s of states) {
      for (const c of s.cities) {
        if (
          !q ||
          c.name.toLowerCase().includes(q) ||
          s.state.toLowerCase().includes(q)
        ) {
          all.push({
            key: `${s.state}:${c.name}`,
            label: c.name,
            subtitle: s.state,
          });
        }
      }
    }
    return all;
  }, [mode, query, selectedState, states]);

  const title =
    mode === 'state'
      ? 'Select State'
      : selectedState?.trim()
        ? `Select City (${selectedState.trim()})`
        : 'Select City';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom + 12, 20) },
          ]}
        >
          <View style={styles.header}>
            <View style={styles.headerTitleWrap}>
              <MapPin size={18} color={GREEN} strokeWidth={2.2} />
              <Text style={styles.headerTitle}>{title}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close location picker"
              onPress={onClose}
              style={styles.closeBtn}
            >
              <X size={18} color={INK} strokeWidth={2.2} />
            </Pressable>
          </View>

          <View style={styles.searchWrap}>
            <Search size={16} color={MUTED} strokeWidth={2} />
            <TextInput
              accessibilityLabel={`Search ${mode}`}
              value={query}
              onChangeText={setQuery}
              placeholder={
                mode === 'state' ? 'Search state...' : 'Search city...'
              }
              placeholderTextColor={MUTED}
              style={styles.searchInput}
              autoCorrect={false}
            />
            {query.length > 0 && (
              <Pressable onPress={() => setQuery('')} hitSlop={8}>
                <X size={14} color={MUTED} strokeWidth={2} />
              </Pressable>
            )}
          </View>

          {loading && states.length === 0 ? (
            <View style={styles.centerBox}>
              <ActivityIndicator size="small" color={GREEN} />
              <Text style={styles.helperText}>Loading locations...</Text>
            </View>
          ) : error && states.length === 0 ? (
            <View style={styles.centerBox}>
              <Text style={styles.errorText}>{error}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Retry"
                onPress={() => loadLocations(true)}
                style={styles.retryBtn}
              >
                <Text style={styles.retryText}>Retry</Text>
              </Pressable>
            </View>
          ) : (
            <FlatList
              data={rows}
              keyExtractor={item => item.key}
              keyboardShouldPersistTaps="handled"
              style={styles.list}
              ListEmptyComponent={
                <View style={styles.centerBox}>
                  <Text style={styles.helperText}>
                    {mode === 'city' && selectedState?.trim()
                      ? `No cities found in ${selectedState.trim()}`
                      : 'No matching locations found'}
                  </Text>
                </View>
              }
              renderItem={({ item }) => {
                const isSelected =
                  selectedValue?.trim().toLowerCase() ===
                  item.label.toLowerCase();
                return (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={item.label}
                    onPress={() => {
                      onSelect(item.label);
                      onClose();
                    }}
                    style={({ pressed }) => [
                      styles.row,
                      isSelected && styles.rowSelected,
                      pressed && styles.rowPressed,
                    ]}
                  >
                    <View style={styles.rowTextWrap}>
                      <Text
                        style={[
                          styles.rowLabel,
                          isSelected && styles.rowLabelSelected,
                        ]}
                      >
                        {item.label}
                      </Text>
                      {item.subtitle ? (
                        <Text style={styles.rowSubtitle}>{item.subtitle}</Text>
                      ) : null}
                    </View>
                    {isSelected ? (
                      <Check size={16} color={GREEN} strokeWidth={2.5} />
                    ) : null}
                  </Pressable>
                );
              }}
            />
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '78%',
    minHeight: 320,
    paddingTop: 16,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  headerTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  headerTitle: {
    fontFamily: 'Manrope',
    fontSize: 17,
    fontWeight: '700',
    color: INK,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F4F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FAFAFA',
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontFamily: 'Manrope',
    fontSize: 14,
    color: INK,
    paddingVertical: 0,
  },
  list: {
    flexGrow: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  rowSelected: {
    backgroundColor: '#E8F5E9',
  },
  rowPressed: {
    opacity: 0.75,
  },
  rowTextWrap: {
    flex: 1,
    gap: 2,
  },
  rowLabel: {
    fontFamily: 'Manrope',
    fontSize: 14,
    fontWeight: '600',
    color: INK,
  },
  rowLabelSelected: {
    color: GREEN,
    fontWeight: '700',
  },
  rowSubtitle: {
    fontFamily: 'Manrope',
    fontSize: 12,
    color: MUTED,
  },
  centerBox: {
    paddingVertical: 36,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  helperText: {
    fontFamily: 'Manrope',
    fontSize: 13,
    color: MUTED,
    textAlign: 'center',
  },
  errorText: {
    fontFamily: 'Manrope',
    fontSize: 13,
    color: '#D32F2F',
    textAlign: 'center',
  },
  retryBtn: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: GREEN,
  },
  retryText: {
    fontFamily: 'Manrope',
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
