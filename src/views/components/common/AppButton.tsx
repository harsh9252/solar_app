
import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  Text,
  StyleSheet,
  View,
} from 'react-native';


import {ArrowRight} from 'lucide-react-native';
import {Colors} from '../../../theme/colors';

interface AppButtonProps {
  title: string;
  onPress: () => void;
  height?: number;
  accessibilityLabel?: string;
  disabled?: boolean;
  loading?: boolean;
}

const AppButton: React.FC<AppButtonProps> = ({
  title,
  onPress,
  height = 48,
  accessibilityLabel = title,
  disabled = false,
  loading = false,
}) => {
  const isDisabled = disabled || loading;

  return (
    <View style={styles.container}>
      <Pressable
        disabled={isDisabled}
        style={({ pressed }) => [
          styles.button,
          { height },
          isDisabled && styles.buttonDisabled,
          pressed && !isDisabled && styles.buttonPressed,
        ]}
        onPress={onPress}
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="button"
        accessibilityState={{ disabled: isDisabled, busy: loading }}>

        <View style={styles.content}>
          {loading ? (
            <ActivityIndicator size="small" color={Colors.white} />
          ) : (
            <>
              <Text style={styles.buttonText}>
                {title}
              </Text>

              <ArrowRight
                size={18}
                color={Colors.white}
                strokeWidth={2.5}
              />
            </>
          )}
        </View>

      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 24,
  },

  button: {
    width: '100%',
    height: 48,
    backgroundColor: Colors.primary,
    borderRadius: 200,
    paddingVertical: 8,
    paddingHorizontal: 12,
    justifyContent: 'center',
    alignItems: 'center',

    shadowColor: Colors.primary,
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.16,
    shadowRadius: 10,
    elevation: 6,
  },

  buttonPressed: {
    opacity: 0.85,
  },

  buttonDisabled: {
    opacity: 0.65,
  },

  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },

  buttonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
});

export default AppButton;
