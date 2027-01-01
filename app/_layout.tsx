/**
 * Layout raiz.
 *
 * Faz o mínimo e o mais rápido possível: abre o banco, semeia se for a
 * primeira vez e entrega a prancha. RF14 — uso imediato sem conta, sem
 * onboarding, sem tela de boas-vindas.
 */

import { useCallback, useEffect, useState } from 'react';
import { ScrollView } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SplashNativa from 'expo-splash-screen';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';

import '../global.css';
import { GluestackUIProvider } from '@ui/gluestack-ui-provider';
import migrations from '../drizzle/migrations';
import { limparCopiasTemporarias } from '@/data/copia';
import { db } from '@/data/db/client';
import { sincronizarEstadoDoPin } from '@/data/repositorios/ajustes.repo';
import { Texto } from '@/design-system/components';
import { superficie } from '@/design-system/tokens';
import { EMAIL_DE_CONTATO } from '@/domain/sobre';
import { prepararFala } from '@/features/fala/servico-de-fala';
import { FUNDO_DA_ABERTURA } from '@/screens/abertura';
import { CortinaDeAbertura } from '@/screens/CortinaDeAbertura';
import { useApp } from '@/stores/app.store';

void SplashNativa.preventAutoHideAsync();

function FalhaAoAbrir({ mensagem }: { mensagem: string }) {
  return (
    // Rola porque o erro do banco pode trazer a consulta inteira. Centralizado e sem
    // rolagem, ele empurraria para fora da tela o aviso de não desinstalar.
    <ScrollView
      className="flex-1 bg-papel"
      contentContainerStyle={{
        flexGrow: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        paddingHorizontal: 32,
        paddingVertical: 48,
      }}
    >
      <Texto tom="titulo" centralizado>
        Não deu para abrir o Tralalá
      </Texto>
      {/* Daqui não se chega a "Guardar uma cópia": quem desinstalasse perderia tudo. */}
      <Texto tom="corpo" centralizado>
        Libere espaço no aparelho, feche e abra o app de novo. Não desinstale: isso
        apaga os cartões, as fotos e as gravações.
      </Texto>
      <Texto tom="apoio" centralizado>
        Se continuar, escreva para {EMAIL_DE_CONTATO}.
      </Texto>
      <Texto tom="legenda" centralizado>
        {mensagem}
      </Texto>
    </ScrollView>
  );
}

export default function LayoutRaiz() {
  const { success: migrado, error: erroDeMigracao } = useMigrations(db, migrations);
  const pronto = useApp((estado) => estado.pronto);
  const iniciar = useApp((estado) => estado.iniciar);
  const [erroDeAbertura, setErroDeAbertura] = useState<string | null>(null);
  const [cortinaNaTela, setCortinaNaTela] = useState(true);

  useEffect(() => {
    if (!migrado || pronto) return;

    try {
      iniciar();
      void sincronizarEstadoDoPin().then(() => useApp.getState().recarregarAjustes());
      void prepararFala();
      // A cópia compartilhada no Android só pode sair depois que outro app a leu.
      limparCopiasTemporarias();
    } catch (erro) {
      setErroDeAbertura(erro instanceof Error ? erro.message : String(erro));
    }
  }, [migrado, pronto, iniciar]);

  // A splash nativa sai já no primeiro render: quem cobre a abertura daqui em
  // diante é a cortina da marca, que é animada e sabe quando o banco ficou
  // pronto. As duas têm o mesmo fundo e as peças no mesmo lugar: a troca não aparece.
  useEffect(() => {
    void SplashNativa.hideAsync();
  }, []);

  const aoSumirACortina = useCallback(() => setCortinaNaTela(false), []);

  const falha = erroDeMigracao?.message ?? erroDeAbertura;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <GluestackUIProvider mode="light">
          <StatusBar
            style={cortinaNaTela && !falha ? 'light' : 'dark'}
            backgroundColor={cortinaNaTela && !falha ? FUNDO_DA_ABERTURA : superficie.painel}
          />
          {falha ? (
            <FalhaAoAbrir mensagem={falha} />
          ) : (
            <>
              <Stack
                screenOptions={{
                  headerShown: false,
                  contentStyle: { backgroundColor: superficie.papel },
                }}
              >
                <Stack.Screen name="index" />
                <Stack.Screen name="cuidador" />
              </Stack>
              <CortinaDeAbertura pronto={pronto} aoSumir={aoSumirACortina} />
            </>
          )}
        </GluestackUIProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
