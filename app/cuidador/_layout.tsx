/**
 * Modo cuidador.
 *
 * Nenhuma destas telas aparece antes da barreira parental (RF12), venha o caminho do
 * cadeado ou de um link `tralala://cuidador/...`. Sem a resposta do adulto, nada é
 * montado: a prancha volta para a frente com a barreira por cima. Assim a criança
 * nunca fica presa numa tela sem saída.
 */

import { useCallback } from 'react';
import { View } from 'react-native';
import { Stack, useFocusEffect, useRouter } from 'expo-router';

import { fonte, superficie } from '@/design-system/tokens';
import { usePorta } from '@/stores/porta.store';

export default function LayoutDoCuidador() {
  const router = useRouter();
  const liberado = usePorta((estado) => estado.porta === 'aberta');
  const avisar = usePorta((estado) => estado.avisar);

  // No foco, e não na montagem: esta área pode já existir atrás da prancha, com a
  // porta fechada, e voltar para a frente pelo botão de voltar do Android.
  useFocusEffect(
    useCallback(() => {
      if (liberado) return;
      avisar('chegou-ao-cuidador');
      router.dismissTo('/');
    }, [liberado, avisar, router]),
  );

  if (!liberado) return <View className="flex-1 bg-papel" />;

  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerTintColor: superficie.tinta,
        headerStyle: { backgroundColor: superficie.painel },
        headerTitleStyle: { fontFamily: fonte.familia, fontWeight: '700', fontSize: 17 },
        headerBackButtonDisplayMode: 'minimal',
        contentStyle: { backgroundColor: superficie.papel },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Modo cuidador' }} />
      <Stack.Screen name="resumo" options={{ title: 'Resumos' }} />
      <Stack.Screen name="uso" options={{ title: 'Uso por cartão' }} />
      <Stack.Screen name="faltou" options={{ title: 'Palavra que faltou' }} />
      <Stack.Screen name="cartoes" options={{ title: 'Pranchas e cartões' }} />
      <Stack.Screen name="cartao" options={{ title: 'Cartão' }} />
      <Stack.Screen name="ajustes" options={{ title: 'Ajustes' }} />
      <Stack.Screen name="personagem" options={{ title: 'Personagem' }} />
      <Stack.Screen name="perfil" options={{ title: 'Perfil da criança' }} />
      <Stack.Screen name="registro" options={{ title: 'Registro' }} />
      <Stack.Screen name="copia" options={{ title: 'Guardar e restaurar' }} />
      <Stack.Screen name="sobre" options={{ title: 'Sobre o Tralalá' }} />
      <Stack.Screen name="licencas" options={{ title: 'Licenças' }} />
    </Stack>
  );
}
