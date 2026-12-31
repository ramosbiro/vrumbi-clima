# Vrumbi Clima: como é feito

[English](TECHNOLOGY.md) · [Voltar ao README](README.md)

O Vrumbi Clima é um aplicativo de previsão do tempo para Android, feito com o mesmo código do [Vrumbi](https://github.com/ramosbiro/vrumbi). O difícil em um aplicativo de previsão não é mostrar os números de um serviço. É perceber quando eles se contradizem, ou contradizem o que está sendo medido lá fora, e dar a mesma resposta no aplicativo, no widget e na notificação.

O código é fechado. Este documento descreve a arquitetura e as decisões, com base na versão 0.1.1.

## Tecnologias

| Camada | Tecnologia | Por que foi escolhida |
|---|---|---|
| Interface e regras | JavaScript (módulos ES), Vite | A mesma tela de clima do Vrumbi, sem cópia |
| Casca Android | Capacitor 8 | Une a tela web aos plugins nativos |
| Widgets e avisos | Java, WorkManager, AppWidget | Precisam funcionar com o aplicativo fechado |
| Mapa do radar | MapLibre GL JS | Mapa vetorial com as imagens do radar por cima |
| Previsão | Open-Meteo | Dados abertos de vários modelos, por coordenada |
| Observação | METAR, RainViewer e Cemaden | Aeroporto, radar e pluviômetros: o que foi medido, não previsto |
| Alertas | Servidor do Vrumbi (Cloudflare Workers) | Lê as agências uma vez para todos os celulares |
| Lua | Cálculo próprio em JavaScript | Depende da data e do lugar, não da internet |

## Arquitetura

```mermaid
flowchart LR
  OM["Open-Meteo (6 modelos)"] --> FIX["Regras de correção"]
  MET["Aeroporto (METAR)"] --> FIX
  RAD["Radar e pluviômetros"] --> FIX
  FIX --> SAVED["Previsão guardada no celular"]
  SAVED --> APP["Tela do aplicativo (WebView)"]
  SAVED --> WID["Widgets (Java)"]
  SAVED --> NOT["Avisos (Java)"]
  WORK["WorkManager, a cada 15 min"] --> FIX
  AG["INMET, Cemaden e outros"] --> SRV["Servidor do Vrumbi"]
  SRV --> APP
  SRV --> NOT
```

Há dois caminhos para atualizar a previsão. Com o aplicativo aberto, quem pede é o núcleo em JavaScript. Com ele fechado, uma tarefa do WorkManager faz o mesmo em Java. Os dois aplicam as mesmas regras e compartilham uma única previsão guardada para o lugar do widget.

O servidor não produz a previsão. Ele reúne os alertas oficiais e as manchetes de notícias, e compara os modelos com as medições de aeroportos para medir o erro ao longo do tempo.

## Decisões de engenharia

**1. Um aplicativo separado sem cópia do código.**
Problema: uma cópia do módulo de clima já nasceria desatualizada. Solução: o aplicativo é outra compilação do código do Vrumbi. Ela usa uma página de entrada própria e troca três módulos; o Gradle copia 20 classes nativas do aplicativo principal na hora de compilar. O que não existe aqui, como a navegação, vira uma classe mínima que responde "não está ativa". Consequência: dos 38 módulos JavaScript do aplicativo, 7 são só dele.

**2. A temperatura é a média de seis modelos.**
Problema: a escolha padrão do serviço de previsão saía fria demais durante o dia no Brasil. Solução: fazer a média de ECMWF, GFS, ICON, GEM, Météo-France e UKMO, e só quando pelo menos três respondem para aquela hora. Consequência: em 7 dias e 11 aeroportos brasileiros, o erro médio de dia caiu de 1,57 para 1,28 °C, e a média foi melhor em 10 dos 11.

**3. A temperatura de agora usa um termômetro de verdade, quando há um por perto.**
Problema: um modelo não sabe o que o termômetro marca neste momento. Solução: a medição de um aeroporto a até 30 km, corrigida pela altitude, substitui a temperatura atual. A diferença se desfaz nas duas horas seguintes. Medições antigas, grandes diferenças de altitude e valores estranhos são descartados. Consequência: no mesmo tipo de comparação, com o aeroporto a cerca de 25 km, o erro do momento caiu de 1,37 para 0,95 °C.

**4. A chuva medida vale mais que a prevista.**
Problema: o modelo dizia "sem chuva" enquanto chovia. Solução: o aplicativo lê a cor da imagem do radar naquele ponto. Com chuva por perto, compara duas imagens para achar a direção e a velocidade, e estima a chegada. Manchas pequenas que ficam horas paradas são tratadas como eco do solo e ignoradas. Se o radar não responde, entram os pluviômetros do Cemaden, no Brasil. Consequência: o aviso de chuva chegando vem de uma observação sempre que possível.

**5. A previsão precisa concordar com ela mesma.**
Problema: a mesma hora podia trazer garoa, 0% de chance de chuva e poucas nuvens. Solução: a chuva só fica se a chance ou a quantidade confirma; senão, o céu é definido pelas nuvens. Nuvens altas e finas contam pela metade, porque o sol aparece através delas. Consequência: ícone, frase e números contam a mesma história.

**6. A mesma regra em duas linguagens, com o mesmo teste.**
Problema: o widget é Java e a tela é JavaScript, e pequenas diferenças fazem os dois discordarem. Solução: as regras estão escritas nas duas linguagens, e um script roda a mesma tabela de casos em ambas. Consequência: uma mudança feita só de um lado reprova no teste.

## Números

| O que foi contado | Valor |
|---|---|
| Módulos JavaScript alcançados pelo aplicativo, sem traduções | 38, cerca de 6.400 linhas |
| Destes, escritos só para este aplicativo | 7, cerca de 400 linhas |
| Classes nativas compartilhadas com o Vrumbi | 20, cerca de 3.200 linhas |
| Classes nativas só deste aplicativo | 9, cerca de 200 linhas |
| Idiomas | 18 |
| Modelos de previsão na média | 6 |
| Casos na tabela principal do teste das regras de clima | 86 |
| Tamanho do APK 0.1.1 | 10,1 MB |

As linhas incluem comentários.

## Qualidade e publicação

- **Testes:** um script confere as regras de clima em JavaScript e em Java. Outro compara a previsão corrigida com o tempo observado em aeroportos.
- **Medição contínua:** todo dia o servidor guarda a previsão de cada modelo para 11 aeroportos brasileiros e, a cada hora, o que cada aeroporto mediu. É assim que a média de modelos é revista.
- **Publicação:** um script se recusa a publicar se a versão no código, na compilação e no APK não é a mesma. Depois ele cria a versão pública e, por último, o arquivo de versão lido pelos celulares.
- **Atualização:** o aplicativo confere o SHA-256, o pacote, a assinatura e a versão do arquivo antes de instalar. No Android 12 ou mais novo, ele pode se instalar sozinho minutos depois de a pessoa sair do aplicativo.
- **APK:** o código e os recursos sem uso são retirados na compilação (R8).

## Privacidade e segurança

- Não há cadastro, publicidade nem ferramenta de análise de uso.
- Não há histórico de localização em servidor. As coordenadas do lugar consultado vão só para os serviços que respondem a previsão, a observação, os alertas e o nome do lugar. Eles também recebem o endereço IP, como em qualquer acesso à internet.
- As notícias são pedidas pelo nome da cidade.
- Dá para usar o aplicativo sem a localização, escolhendo uma cidade.
- A comunicação com os serviços da internet usa HTTPS.

| Permissão | Para quê |
|---|---|
| Localização | Previsão de onde a pessoa está; opcional |
| Notificações | Chuva, alertas graves e resumo da manhã |
| Iniciar com o celular e ignorar a otimização de bateria | Manter widgets e avisos em dia |
| Instalar pacotes | Atualização do próprio aplicativo |
| Definir alarme | Abrir os alarmes ao tocar no relógio do widget |

## Limites conhecidos

- O Android decide o momento exato das tarefas em segundo plano. O intervalo de 15 minutos é o mínimo, não uma garantia.
- O radar existe só onde há cobertura. Sem radar, o aplicativo não conclui que não chove.
- A correção pelo aeroporto só vale a até 30 km de uma estação.
- As medições de erro foram feitas no Brasil e não provam o mesmo ganho em outros países.
- Os alertas oficiais dependem do que cada agência publica.
- Sem internet, o aplicativo mostra a última previsão guardada, com o horário dela.
- Há versão só para Android.

## Licença e créditos

© 2026 Leandro Ramos. Todos os direitos reservados. O aplicativo não é de código aberto. Os componentes de terceiros mantêm as próprias licenças.

| Componente ou fonte | Licença ou crédito |
|---|---|
| Capacitor | MIT |
| MapLibre GL JS | BSD de 3 cláusulas |
| Schibsted Grotesk, fonte do site | [SIL Open Font License 1.1](docs/fontes) |
| [Open-Meteo](https://open-meteo.com/) | CC BY 4.0 |
| Mapa do radar | OpenFreeMap, © OpenMapTiles, © colaboradores do [OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL) |
| Imagens do radar | [RainViewer](https://www.rainviewer.com/) |
| Medições de aeroportos | METAR, do Aviation Weather Center da NOAA |
| Pluviômetros | Cemaden |
| Nomes dos lugares | Nominatim, com dados do OpenStreetMap |
| Alertas | INMET, Cemaden, NWS, Environment Canada, DWD, MET Norway, JMA e outras agências |
| Dados da paisagem do site | [MET Norway](https://www.met.no/) (CC BY 4.0) |

As fases da Lua usam os termos principais das fórmulas de *Astronomical Algorithms*, de Jean Meeus.
