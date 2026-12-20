import React from 'react';
import {Pressable} from 'react-native';
import {Text, View} from '@/components/Themed';
import {useRouter} from '@/navigation/router';

export default function NotFoundScreen() {
  const router = useRouter();
  return <View className="flex-1 items-center justify-center p-5">
    <Text className="text-xl font-bold">This screen doesn't exist.</Text>
    <Pressable onPress={() => router.push('/')} style={{marginTop: 15, paddingVertical: 15}}>
      <Text className="text-sm" style={{color: '#2e78b7'}}>Go to home screen!</Text>
    </Pressable>
  </View>;
}
