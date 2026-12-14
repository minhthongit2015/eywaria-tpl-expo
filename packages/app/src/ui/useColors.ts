import { useColorScheme } from 'react-native';
import { Colors } from './theme';

/** Every colour of the current colour scheme, for a component that draws with several. */
export function useColors(): (typeof Colors)['light'] | (typeof Colors)['dark'] {
  return useColorScheme() === 'dark' ? Colors.dark : Colors.light;
}
