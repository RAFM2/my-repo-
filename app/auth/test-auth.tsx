import React from 'react';
import { View, Text, Button } from 'react-native';
import useAuthDemo from '../../hooks/useAuthDemo';

export default function TestAuthScreen() {
  const { token, me, doLogin } = useAuthDemo();

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Button title="Login Demo" onPress={doLogin} />
      {token && <Text>Token: {token.slice(0, 10)}...</Text>}
      {me && <Text>Olá, {me.username}!</Text>}
    </View>
  );
}
