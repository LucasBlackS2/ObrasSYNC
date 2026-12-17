import { useRouter } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';
import { cores } from '../ui/theme';

// Abertura curta: logo surge, nome aparece e segue para a escolha de perfil.
export default function Abertura() {
  const router = useRouter();
  const escala = useRef(new Animated.Value(0.8)).current;
  const opacidade = useRef(new Animated.Value(0)).current;
  const texto = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.sequence([
      Animated.parallel([
        Animated.spring(escala, { toValue: 1, friction: 6, useNativeDriver: true }),
        Animated.timing(opacidade, { toValue: 1, duration: 500, useNativeDriver: true }),
      ]),
      Animated.timing(texto, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.delay(700),
    ]);
    anim.start(({ finished }) => finished && router.replace('/tela'));
    return () => anim.stop();
  }, [escala, opacidade, texto, router]);

  return (
    <View style={styles.container}>
      <Animated.View style={{ opacity: opacidade, transform: [{ scale: escala }] }}>
        <Image source={require('./page/img/logo.png')} style={styles.logo} />
      </Animated.View>
      <Animated.View style={{ opacity: texto, alignItems: 'center' }}>
        <Text style={styles.nome}>
          Obra<Text style={{ color: cores.primaria }}>Sync</Text>
        </Text>
        <Text style={styles.slogan}>Arquiteto, mestre e cliente na mesma obra</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.branco, alignItems: 'center', justifyContent: 'center' },
  logo: { width: 140, height: 140, borderRadius: 32 },
  nome: { marginTop: 20, fontSize: 36, fontWeight: '800', color: cores.grafite },
  slogan: { marginTop: 6, fontSize: 15, color: cores.textoSuave },
});
