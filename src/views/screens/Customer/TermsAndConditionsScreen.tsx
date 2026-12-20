import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ArrowLeft } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  getLearnMore,
  getMilestoneTemplates,
  getPage,
} from '../../../api/public';
import { isApiError } from '../../../api/errors';
import { parseHtmlToBlocks, TextBlock } from '../../../utils/htmlText';

const GREEN = '#007E3E';
const TEXT_BODY = '#3E3E3E';
const TEXT_DARK = '#141414';

const BRICOLAGE_BOLD_FONT = Platform.select({
  android: 'BricolageGrotesque-Bold',
  ios: 'Bricolage Grotesque',
  default: 'Bricolage Grotesque',
});

const BRICOLAGE_EXTRABOLD_WEIGHT = Platform.select<'800' | undefined>({
  ios: '800',
  default: undefined,
});

export type TermsAndConditionsScreenProps = {
  slug?: string;
  title?: string;
  source?: 'page' | 'learn-more' | 'milestone-templates';
  onBack?: () => void;
};

export default function TermsAndConditionsScreen({
  slug = 'terms',
  title,
  source = 'page',
  onBack,
}: TermsAndConditionsScreenProps) {
  const insets = useSafeAreaInsets();
  const [resolvedTitle, setResolvedTitle] = useState<string>(
    title ?? (slug === 'privacy' ? 'Privacy Policy' : slug === 'about-us' ? 'About Us' : 'Term & Condition'),
  );
  const [blocks, setBlocks] = useState<TextBlock[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchContent = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      if (source === 'learn-more') {
        const data = await getLearnMore(slug);
        if (!title && data?.title) {
          setResolvedTitle(data.title);
        }
        const nextBlocks: TextBlock[] = [];
        if (data?.subtitle) {
          nextBlocks.push({ type: 'heading', text: data.subtitle });
        }
        if (data?.summary) {
          nextBlocks.push({ type: 'paragraph', text: data.summary });
        }
        const rawBody = data?.html ?? data?.content ?? data?.body;
        if (rawBody) {
          nextBlocks.push(...parseHtmlToBlocks(rawBody));
        }
        if (Array.isArray(data?.sections)) {
          for (const sec of data.sections) {
            if (sec.heading || sec.title) {
              nextBlocks.push({
                type: 'heading',
                text: String(sec.heading ?? sec.title),
              });
            }
            const secBody = sec.body ?? sec.content;
            if (secBody) {
              nextBlocks.push(...parseHtmlToBlocks(secBody));
            }
          }
        }
        if (Array.isArray(data?.highlights)) {
          for (const item of data.highlights) {
            if (item) nextBlocks.push({ type: 'bullet', text: String(item) });
          }
        }
        setBlocks(nextBlocks);
      } else if (source === 'milestone-templates') {
        const templates = await getMilestoneTemplates();
        if (!title) setResolvedTitle('Milestone Templates');
        const nextBlocks: TextBlock[] = [];
        for (const tpl of templates) {
          const tplTitle = tpl.title ?? tpl.name;
          if (tplTitle) {
            const pct =
              typeof tpl.percentage === 'number' ? ` (${tpl.percentage}%)` : '';
            nextBlocks.push({ type: 'heading', text: `${tplTitle}${pct}` });
          }
          if (tpl.description) {
            nextBlocks.push({ type: 'paragraph', text: tpl.description });
          }
        }
        setBlocks(nextBlocks);
      } else {
        const page = await getPage(slug);
        if (!title && page?.title) {
          setResolvedTitle(page.title);
        }
        const rawBody = page?.html ?? page?.content ?? page?.body ?? '';
        setBlocks(parseHtmlToBlocks(rawBody));
      }
    } catch (err) {
      setError(
        isApiError(err)
          ? err.message
          : err instanceof Error
            ? err.message
            : 'Unable to load content.',
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [slug, source, title]);

  useEffect(() => {
    fetchContent();
  }, [fetchContent]);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* ==================================================================
          1. HEADER BLOCK (Dark Background with Back Button & Title)
         ================================================================== */}
      <View
        style={[
          styles.headerBlock,
          {
            paddingTop: insets.top,
          },
        ]}
      >
        <View style={styles.headerContentRow}>
          {/* Back Button */}
          <Pressable
            accessibilityLabel="Back"
            accessibilityRole="button"
            onPress={onBack}
            style={({ pressed }) => [
              styles.backButtonBox,
              pressed && styles.pressed,
            ]}
          >
            <ArrowLeft size={18} color="#FFFFFF" strokeWidth={2.4} />
          </Pressable>

          {/* Title */}
          <Text numberOfLines={1} style={styles.headerTitle}>
            {resolvedTitle}
          </Text>
        </View>
      </View>

      {/* ==================================================================
          2. CONTENT SCROLL VIEW
         ================================================================== */}
      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="small" color={GREEN} />
          <Text style={styles.helperText}>Loading...</Text>
        </View>
      ) : error ? (
        <View style={styles.centerBox}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Retry"
            onPress={() => fetchContent(false)}
            style={styles.retryBtn}
          >
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + 32 },
          ]}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchContent(true)}
              tintColor={GREEN}
              colors={[GREEN]}
            />
          }
          showsVerticalScrollIndicator={false}
        >
          {blocks.length === 0 ? (
            <Text style={styles.helperText}>No content available.</Text>
          ) : (
            blocks.map((block, index) => {
              if (block.type === 'heading') {
                return (
                  <Text key={index} style={styles.heading}>
                    {block.text}
                  </Text>
                );
              }
              if (block.type === 'bullet') {
                return (
                  <Text key={index} style={styles.bullet}>
                    • {block.text}
                  </Text>
                );
              }
              return (
                <Text key={index} style={styles.paragraph}>
                  {block.text}
                </Text>
              );
            })
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },

  /* Header Block (width: 390, height: 125, background: #111111) */
  headerBlock: {
    width: '100%',
    height: 125,
    backgroundColor: '#111111',
    paddingHorizontal: 20,
    paddingBottom: 20,
    justifyContent: 'flex-end',
    opacity: 1,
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
    flex: 1,
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 24,
    lineHeight: 28,
    letterSpacing: 0,
    color: '#FFFFFF',
    includeFontPadding: false,
  },

  /* Content */
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 24,
    gap: 14,
  },
  heading: {
    fontFamily: BRICOLAGE_BOLD_FONT,
    fontWeight: BRICOLAGE_EXTRABOLD_WEIGHT,
    fontSize: 17,
    lineHeight: 23,
    color: TEXT_DARK,
    marginTop: 4,
  },
  paragraph: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 22,
    color: TEXT_BODY,
  },
  bullet: {
    fontFamily: 'Manrope',
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 22,
    color: TEXT_BODY,
    paddingLeft: 8,
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 12,
  },
  helperText: {
    fontFamily: 'Manrope',
    fontSize: 14,
    color: '#787A76',
    textAlign: 'center',
  },
  errorText: {
    fontFamily: 'Manrope',
    fontSize: 14,
    color: '#D32F2F',
    textAlign: 'center',
  },
  retryBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: GREEN,
  },
  retryText: {
    fontFamily: 'Manrope',
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
