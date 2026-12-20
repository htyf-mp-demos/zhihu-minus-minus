declare module 'react-native-vector-icons/Ionicons' {
  import type React from 'react';
  import type {TextProps} from 'react-native';
  const Ionicons: React.ComponentType<TextProps & {name: string; size?: number; color?: string}>;
  export default Ionicons;
}

declare module '*.css';
