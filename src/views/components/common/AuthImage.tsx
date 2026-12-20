import React, { useEffect, useState } from 'react';
import {
  Image,
  ImageProps,
  ImageSourcePropType,
  ImageURISource,
  StyleSheet,
  View,
} from 'react-native';
import { authHeadersSync } from '../../../api/files';
import { tokenStore } from '../../../api/tokenStore';

export interface AuthImageProps extends ImageProps {
  /** Optional custom fallback rendered when the image fails (e.g. 403/404) */
  fallback?: React.ReactNode;
}

function isUriSource(
  source?: ImageSourcePropType,
): source is ImageURISource {
  return (
    Boolean(source) &&
    typeof source === 'object' &&
    !Array.isArray(source) &&
    typeof (source as ImageURISource).uri === 'string'
  );
}

/**
 * Drop-in Image wrapper that attaches Authorization headers for protected
 * /files/:folder/:filename URLs and shows a clean placeholder on 403/error.
 */
export default function AuthImage({
  source,
  style,
  fallback,
  onError,
  ...rest
}: AuthImageProps) {
  const sourceUri = isUriSource(source) ? source.uri : undefined;
  const [failed, setFailed] = useState(false);
  const [tokenReady, setTokenReady] = useState(() =>
    Boolean(authHeadersSync().Authorization),
  );

  useEffect(() => {
    setFailed(false);
  }, [sourceUri]);

  useEffect(() => {
    let active = true;
    if (!tokenReady) {
      tokenStore.getAccessToken().then(() => {
        if (active) setTokenReady(true);
      });
    }
    return () => {
      active = false;
    };
  }, [tokenReady]);

  if (failed) {
    if (fallback !== undefined) {
      return <>{fallback}</>;
    }
    return <View style={[styles.placeholder, style]} />;
  }

  let resolvedSource = source;
  if (isUriSource(source) && source.uri?.startsWith('http')) {
    const headers = {
      ...authHeadersSync(),
      ...(source.headers ?? {}),
    };
    resolvedSource = {
      ...source,
      headers,
    };
  }

  return (
    <Image
      {...rest}
      source={resolvedSource}
      style={style}
      onError={e => {
        setFailed(true);
        onError?.(e);
      }}
    />
  );
}

const styles = StyleSheet.create({
  placeholder: {
    backgroundColor: '#F3F4F6',
  },
});
