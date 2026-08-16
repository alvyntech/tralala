/**
 * Modo cuidador.
 *
 * Tudo aqui já passou pela barreira parental (RF12). Nenhuma destas telas é
 * alcançável do modo criança sem passar por ela — inclusive a de assinatura,
 * que é exigência das duas lojas.
 */

import { Stack } from 'expo-router';

export default function LayoutDoCuidador() {
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerTintColor: '#22303A',
        headerStyle: { backgroundColor: '#FFFFFF' },
        headerTitleStyle: { fontWeight: '700', fontSize: 17 },
        headerBackButtonDisplayMode: 'minimal',
        contentStyle: { backgroundColor: '#F7F9FA' },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Modo cuidador' }} />
      <Stack.Screen name="resumo" options={{ title: 'Resumos' }} />
      <Stack.Screen name="uso" options={{ title: 'Uso por cartão' }} />
      <Stack.Screen name="faltou" options={{ title: 'Palavra que faltou' }} />
      <Stack.Screen name="cartoes" options={{ title: 'Pranchas e cartões' }} />
      <Stack.Screen name="cartao" options={{ title: 'Cartão' }} />
      <Stack.Screen name="ajustes" options={{ title: 'Ajustes' }} />
      <Stack.Screen name="perfil" options={{ title: 'Perfil da criança' }} />
      <Stack.Screen name="assinatura" options={{ title: 'Assinatura' }} />
      <Stack.Screen name="registro" options={{ title: 'Registro' }} />
    </Stack>
  );
}
