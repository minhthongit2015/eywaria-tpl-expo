import { useColorScheme } from 'react-native';
import { Colors } from './theme';

export function useThemeColor(colorName: keyof typeof Colors.light): string {
  const raw = useColorScheme();
  const scheme = raw === 'dark' ? 'dark' : 'light';
  return Colors[scheme][colorName];
}
