import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { novaObras } from '../../services/obras';
export default function NovaObra() {
  const router = useRouter();
  const [nome, setNome] = useState('');
  const [area, setArea] = useState('');
  const [dias, setDias] = useState('');
  const [tipo, setTipo] = useState('');

  const handleCriarObra = async () => {
  if (
    nome.trim() === '' ||
    area.trim() === '' ||
    dias.trim() === '' ||
    tipo.trim() === ''
  ) {
    alert('Preencha todos os campos.');
    return;
  }

  const areaNum = Number(area);
  const diasNum = Number(dias);

  if (
    Number.isNaN(areaNum) ||
    Number.isNaN(diasNum) ||
    areaNum <= 0 ||
    diasNum <= 0
  ) {
    alert('Área e dias devem ser números maiores que zero.');
    return;
  }

  try {
    await novaObras({
      nome,
      metragem: areaNum,
      dias: diasNum,
      tipoProjeto: tipo,
    });

    alert('Projeto criado com sucesso!');

    router.push({
      pathname: '/Material',
      params: {
        nome,
        area: areaNum,
        dias: diasNum,
        tipo,
      },
    });

  } catch (error) {
    console.error(error);
    alert('Erro ao salvar obra.');
  }
};

  return (
    
    <View style={styles.container}>
      <View style={styles.header}>
                   <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                     <Text style={styles.backText} >←</Text>
                   </TouchableOpacity>
                   </View>
      <Text style={styles.title}>Oque Voce Deseja Criar?</Text>

      <TextInput
        style={styles.input}
        placeholder="Ex: Casa da Praia"
        value={nome}
        onChangeText={setNome}
      />

      <TextInput
        style={styles.input}
        placeholder="Ex: 120"
        keyboardType="numeric"
        value={area}
        onChangeText={setArea}
      />

      <TextInput
        style={styles.input}
        placeholder="Ex: 180"
        keyboardType="numeric"
        value={dias}
        onChangeText={setDias}
      />

      <Text style={styles.subtitle}>Tipo de Projeto</Text>
      {['Casa', 'Edifício', 'Projeto Diferente'].map((item) => (
        <TouchableOpacity
          key={item}
          style={[styles.option, tipo === item && styles.optionSelected]}
          onPress={() => setTipo(item)}
        >
          <Text style={styles.optionText}>{item}</Text>
        </TouchableOpacity>
      ))}

      <TouchableOpacity style={styles.button} onPress={handleCriarObra}>
        <Text style={styles.buttonText}>Criar Obra</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#e6f2ff',
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#003366',
  },
  input: {
    backgroundColor: '#949796',
    color: '#545151',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#0d0a0a',
    paddingHorizontal: 10,
    marginBottom: 15,
    height: 40,
  },
  subtitle: {
    fontSize: 18,
    marginBottom: 10,
    fontWeight: '600',
  },
  option: {
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    marginBottom: 10,
  },
  optionSelected: {
    borderColor: '#0066cc',
    backgroundColor: '#cce6ff',
  },
  optionText: {
    fontSize: 16,
  },
  button: {
    backgroundColor: '#0066cc',
    borderRadius: 8,
    padding: 12,
    marginTop: 20,
  },
  buttonText: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 18,
    fontWeight: 'bold',
  },
    header: {

    alignItems: 'center',
    
    paddingHorizontal: 10,
    paddingVertical: 15,
    borderRadius: 8,
    marginBottom: 20,
    padding: 10,
    height: 100,
    width: 200,

  },
  backButton: {
    padding: 5,
    borderRadius: 5,
    marginEnd: 'auto',

  },
  backText: {
    color: '#060202',
    fontSize: 20,
    fontWeight: 'bold',
    alignSelf: 'center',
    
  },
});