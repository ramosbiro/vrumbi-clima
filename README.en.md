![Vrumbi Clima](docs/img/capa.jpg)

# Vrumbi Clima

**The forecast you can see.** · **[Website](https://ramosbiro.github.io/vrumbi-clima/?lang=en)** · [Português](README.md)

### [⬇️ Download for Android](https://github.com/ramosbiro/vrumbi-clima/releases/latest)
Android 7 or later, 10 MB, 18 languages. No ads, no sign-up. Once installed, it updates itself.

Vrumbi Clima is the weather from [Vrumbi](https://ramosbiro.github.io/vrumbi/?lang=en) in an app of its own, for people who only want to know the weather. Both share the same code.

| | |
|---|---|
| 🌡️ **Temperature** | Average of 6 models, checked every day against airport readings |
| 🌧️ **Radar** | Where the rain is, and the next 2 hours |
| ⚠️ **Official warnings** | INMET, Cemaden and other agencies |
| 📅 **Forecast** | Hour by hour and 10 days |
| 🌙 **Sun and Moon** | Sunrise and sunset, and Moon phases calculated on the device |
| 📱 **Widgets** | On the home screen |

## Technology
JavaScript and Capacitor on the screen, Java in the widgets and warnings, MapLibre GL in the radar and a server on Cloudflare Workers for the official warnings.

The app is a separate build of the Vrumbi source: the screen, the rules and the native classes are the same. The forecast goes through its own rules, which join the average of 6 models with what the airport, the radar and the rain gauges measured. The rules exist in JavaScript and in Java, checked by the same test, so that the widget and the app show the same weather.

Architecture, decisions, numbers and limits: **[TECHNOLOGY.md](TECHNOLOGY.md)**

## The website

The landscape on the [website](https://ramosbiro.github.io/vrumbi-clima/?lang=en) is the real forecast for the next 24 hours. Data from [MET Norway](https://www.met.no/) (CC BY 4.0).

## Support
This project is made by one person, in free time, and it is free, with no ads and no accounts. If it was useful to you, your support, of any amount, helps the work to go on. **[Support](https://ramosbiro.github.io/apoio/?lang=en)** (Pix, for Brazilian banks). A star or a report also helps.

---
By [Leandro Ramos](https://github.com/ramosbiro) · [LinkedIn](https://www.linkedin.com/in/ramosbiro)

© 2026 Leandro Ramos. All rights reserved.
