![Vrumbi Clima](docs/img/capa.jpg)

# Vrumbi Clima

**A previsão que você enxerga.** · **[Site](https://ramosbiro.github.io/vrumbi-clima/)** · [English](README.en.md)

### [⬇️ Baixar para Android](https://github.com/ramosbiro/vrumbi-clima/releases/latest)
Android 7 ou mais novo, 10 MB, 18 idiomas. Sem anúncios e sem cadastro. Depois de instalado, ele se atualiza sozinho. [Histórico de versões](CHANGELOG.md)

O Vrumbi Clima é o clima do [Vrumbi](https://ramosbiro.github.io/vrumbi/) num aplicativo só dele, para quem só quer saber do tempo. Os dois usam o mesmo código: o que melhora num, melhora no outro.

<div align="center">

<img src="docs/img/agora.webp" width="19%" alt="Agora" /> <img src="docs/img/horas.webp" width="19%" alt="Hora a hora" /> <img src="docs/img/dias10.webp" width="19%" alt="10 dias" /> <img src="docs/img/lua.webp" width="19%" alt="Fases da Lua" /> <img src="docs/img/radar.webp" width="19%" alt="Radar de chuva" />

</div>

## O que ele faz

| | |
|---|---|
| 🌡️ **Temperatura** | Média de 6 modelos, conferida todo dia com a medição de aeroportos |
| 🌧️ **Radar** | Onde está a chuva e as próximas 2 horas |
| ⚠️ **Avisos oficiais** | INMET, Cemaden e outras agências |
| 📅 **Previsão** | Hora a hora e 10 dias |
| 🌙 **Sol e Lua** | Nascer e pôr do sol, e as fases da Lua calculadas no aparelho |
| 📱 **Widgets** | Clima, e clima com relógio, na tela inicial |
| 🔔 **Avisos** | Chuva chegando, alertas graves e resumo da manhã, com o app fechado |

## Privacidade
Sem anúncios, sem cadastro e sem coleta. A posição do celular fica no aparelho e só é enviada aos serviços que respondem a previsão, os alertas e o nome do lugar; as notícias são buscadas pelo nome da cidade. Dá para usar sem ela, escolhendo uma cidade.

## Fontes
Previsão: [Open-Meteo](https://open-meteo.com/) (CC BY 4.0). Radar: [RainViewer](https://www.rainviewer.com/). Mapa: OpenFreeMap, © OpenMapTiles, © OpenStreetMap. Alertas: INMET, Cemaden e agências de outros países.

## Tecnologia
JavaScript e Capacitor na tela, Java nos widgets e avisos, MapLibre GL no radar e um servidor em Cloudflare Workers para os alertas oficiais.

O aplicativo é uma compilação separada do código do Vrumbi: a tela, as regras e as classes nativas são as mesmas. A previsão passa por regras próprias, que juntam a média de 6 modelos com o que o aeroporto, o radar e os pluviômetros mediram. As regras existem em JavaScript e em Java, conferidas pelo mesmo teste, para o widget e o aplicativo mostrarem o mesmo tempo.

Arquitetura, decisões, números e limites: **[TECNOLOGIA.md](TECNOLOGIA.md)**

## O site
A paisagem da [página](https://ramosbiro.github.io/vrumbi-clima/) é a previsão real das próximas 24 horas: a altura da montanha é a temperatura, o céu acompanha a hora e chove onde vai chover. Dados do [MET Norway](https://www.met.no/) (CC BY 4.0).

## Apoie
Este projeto é feito por uma pessoa só, nas horas livres, e é gratuito, sem anúncios e sem cadastro. Se ele foi útil para você, o seu apoio, de qualquer valor, ajuda a dar continuidade ao trabalho. **[Apoiar por Pix](https://ramosbiro.github.io/apoio/?lang=pt)**

---
Feito por [Leandro Ramos](https://github.com/ramosbiro) · [LinkedIn](https://www.linkedin.com/in/ramosbiro)

© 2026 Leandro Ramos. Todos os direitos reservados.
