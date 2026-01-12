import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, Dimensions, ScrollView, ActivityIndicator } from "react-native";
import { BarChart } from "react-native-chart-kit";
import 'react-native-svg';

const screenWidth = Dimensions.get('window').width;

type MesPago = { nome: string; valor: number };

function obterDadosDeTeste(): MesPago[] {
  // Dados de teste - em produção viriam da API
  return [
    { nome: "Janeiro", valor: 20 },
    { nome: "Março", valor: 20 },
    { nome: "Maio", valor: 20 },
    { nome: "Julho", valor: 20 },
  ];
}

interface ReciboProps {
  route?: any;
}

const Recibo: React.FC<ReciboProps> = ({ route }) => {
  const [loading, setLoading] = useState(false);
  const [mesesPagos, setMesesPagos] = useState<MesPago[]>([]);
  const [mesSelecionado, setMesSelecionado] = useState<string | null>(null);

  useEffect(() => {
    // Simular carregamento de dados
    setLoading(true);
    try {
      // Em produção, faria chamada à API aqui
      const dados = obterDadosDeTeste();
      setMesesPagos(dados);
    } catch (error) {
      console.log("Erro ao carregar dados:", error);
      setMesesPagos(obterDadosDeTeste()); // Fallback para dados de teste
    } finally {
      setLoading(false);
    }
  }, []);

  const totalPago = mesesPagos.reduce((acc, mes) => acc + mes.valor, 0);

  const todosOsMesesAbreviados = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
  const mapaValoresPagos = new Map<string, number>();
  mesesPagos.forEach(mes => {
    const mesAbreviado = mes.nome.substring(0, 3).charAt(0).toUpperCase() + mes.nome.substring(1, 3);
    mapaValoresPagos.set(mesAbreviado, mes.valor);
  });

  const handleBarraClick = ({ index }: { index: number }) => {
    const mesTocado = todosOsMesesAbreviados[index];
    setMesSelecionado(prev => (prev === mesTocado ? null : mesTocado));
  };

  const dadosDoGrafico = {
    labels: todosOsMesesAbreviados,
    datasets: [{
      data: todosOsMesesAbreviados.map(mes => mapaValoresPagos.get(mes) || 0),
      colors: todosOsMesesAbreviados.map(mes => {
        const valor = mapaValoresPagos.get(mes) || 0;
        if (mes === mesSelecionado) {
          return (opacity = 1) => `rgba(255, 165, 0, ${opacity})`; // Laranja
        }
        return valor > 0
          ? (opacity = 1) => `rgba(75, 192, 192, ${opacity})`
          : (opacity = 1) => `rgba(255, 99, 132, ${opacity})`;
      })
    }]
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.titulo}>Recibo e Histórico</Text>
      
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#004AAD" />
          <Text style={styles.loadingText}>Carregando dados...</Text>
        </View>
      ) : (
        <View>
          <View style={styles.graficoContainer}>
            <Text style={styles.subtitulo}>Histórico de Pagamentos Anual</Text>
            {mesesPagos.length > 0 && (
              <BarChart
                data={dadosDoGrafico}
                width={screenWidth - 40}
                height={250}
                yAxisLabel=""
                yAxisSuffix=""
                fromZero={true}
                showValuesOnTopOfBars={true}
                verticalLabelRotation={20}
                withCustomBarColorFromData={true}
                flatColor={true}
                withHorizontalLabels={false}
                withInnerLines={false}
                // @ts-ignore - Ignora o erro de tipagem da biblioteca para esta propriedade
                onDataPointClick={handleBarraClick}
                chartConfig={{
                  backgroundGradientFrom: "#ffffff",
                  backgroundGradientTo: "#ffffff",
                  decimalPlaces: 0,
                  color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                  labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                  style: { borderRadius: 16 },
                  propsForDots: { r: "6", strokeWidth: "2", stroke: "#ffa726" },
                }}
              />
            )}
          </View>

          <Text style={styles.subtitulo}>Meses Pagos Neste Recibo:</Text>
          {mesesPagos.length > 0 ? (
            <>
              {mesesPagos.map((mes, i) => (
                <Text key={i} style={styles.texto}>{mes.nome}: €{mes.valor.toFixed(2)}</Text>
              ))}
              <Text style={styles.subtitulo}>Total Pago:</Text>
              <Text style={styles.valor}>€{totalPago.toLocaleString("pt-PT", { minimumFractionDigits: 2 })}</Text>
            </>
          ) : (
            <Text style={styles.texto}>Nenhum mês pago.</Text>
          )}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF", padding: 20 },
  loadingContainer: { 
    flex: 1, 
    justifyContent: "center", 
    alignItems: "center", 
    paddingVertical: 40 
  },
  loadingText: { 
    marginTop: 12, 
    fontSize: 16, 
    color: "#004AAD",
    fontWeight: "600"
  },
  graficoContainer: { alignItems: 'center', marginBottom: 20 },
  titulo: { fontSize: 26, fontWeight: "bold", color: "#0A3D62", marginBottom: 16 },
  subtitulo: { fontSize: 18, fontWeight: "600", color: "#1E88E5", marginTop: 14, marginBottom: 6 },
  texto: { fontSize: 16, color: "#333", marginVertical: 2 },
  valor: { fontSize: 22, fontWeight: "bold", color: "#000000ff", marginTop: 8 },
});

export default Recibo;
