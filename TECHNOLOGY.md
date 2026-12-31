# Vrumbi Clima: how it is made

[Português](TECNOLOGIA.md) · [Back to the README](README.en.md)

Vrumbi Clima is a weather app for Android, made from the same code as [Vrumbi](https://github.com/ramosbiro/vrumbi). The hard part of a forecast app is not showing the numbers of a service. It is noticing when they contradict each other, or contradict what is being measured outside, and giving the same answer in the app, in the widget and in the notification.

The source code is closed. This document describes the architecture and the decisions, based on version 0.1.1.

## Stack

| Layer | Technology | Why |
|---|---|---|
| Interface and rules | JavaScript (ES modules), Vite | The same weather screen as Vrumbi, with no copy |
| Android shell | Capacitor 8 | Joins the web screen to the native plugins |
| Widgets and warnings | Java, WorkManager, AppWidget | They need to work with the app closed |
| Radar map | MapLibre GL JS | Vector map with the radar images on top |
| Forecast | Open-Meteo | Open data from several weather models, by coordinate |
| Observation | METAR, RainViewer and Cemaden | Airport, radar and rain gauges: what was measured, not predicted |
| Warnings | Vrumbi server (Cloudflare Workers) | Reads the agencies once for all phones |
| Moon | Own calculation in JavaScript | Depends on date and place, not on internet |

## Architecture

```mermaid
flowchart LR
  OM["Open-Meteo (6 models)"] --> FIX["Correction rules"]
  MET["Airport (METAR)"] --> FIX
  RAD["Radar and rain gauges"] --> FIX
  FIX --> SAVED["Forecast saved on the phone"]
  SAVED --> APP["App screen (WebView)"]
  SAVED --> WID["Widgets (Java)"]
  SAVED --> NOT["Warnings (Java)"]
  WORK["WorkManager, every 15 min"] --> FIX
  AG["INMET, Cemaden and others"] --> SRV["Vrumbi server"]
  SRV --> APP
  SRV --> NOT
```

There are two ways to refresh the forecast. With the app open, the JavaScript core asks for it. With the app closed, a WorkManager task does the same in Java. Both apply the same rules and share one saved forecast for the place of the widget.

The server does not produce the forecast. It gathers official warnings and news headlines, and compares models with airport readings to measure the error over time.

## Engineering decisions

**1. A separate app without a copy of the code.**
Problem: a copy of the weather module would be born outdated. Solution: the app is another build of the Vrumbi source. The build uses its own entry page and swaps three modules; Gradle copies 20 native classes from the main app at compile time. What does not exist here, such as navigation, becomes a minimal class that answers "not active". Consequence: of the 38 JavaScript modules in the app, 7 are its own.

**2. The temperature is an average of six models.**
Problem: the default choice of the forecast service was too cold during the day in Brazil. Solution: average ECMWF, GFS, ICON, GEM, Météo-France and UKMO, and only when at least three answer for that hour. Consequence: over 7 days and 11 Brazilian airports, the mean daytime error fell from 1.57 to 1.28 °C, and the average was better at 10 of the 11.

**3. The current temperature uses a real thermometer when there is one nearby.**
Problem: a model does not know what the thermometer shows now. Solution: the reading of an airport up to 30 km away, corrected for altitude, replaces the current temperature. The difference fades over the next two hours. Old readings, large altitude differences and strange values are discarded. Consequence: in the same kind of comparison, with an airport about 25 km away, the current error fell from 1.37 to 0.95 °C.

**4. Measured rain is worth more than predicted rain.**
Problem: the model said "no rain" while it was raining. Solution: the app reads the color of the radar image at the point. With rain nearby, it compares two images to find the direction and the speed, and estimates the arrival. Small spots that stay still for hours are treated as echoes from the ground and ignored. If the radar does not answer, rain gauges from Cemaden are used in Brazil. Consequence: the warning "rain arriving" comes from an observation whenever possible.

**5. The forecast has to agree with itself.**
Problem: the same hour could bring drizzle, 0% chance of rain and few clouds. Solution: rain only stays if the chance or the amount confirms it; otherwise the sky is defined by the clouds. High, thin clouds count half, because the sun shows through them. Consequence: icon, sentence and numbers tell the same story.

**6. The same rule in two languages, with the same test.**
Problem: the widget is Java and the screen is JavaScript, and small differences make the two disagree. Solution: the rules are written in both languages, and one script runs the same table of cases in both. Consequence: a change made on only one side fails the test.

## Numbers

| What was counted | Value |
|---|---|
| JavaScript modules reached by the app, without translations | 38, about 6,400 lines |
| Of these, written only for this app | 7, about 400 lines |
| Native classes shared with Vrumbi | 20, about 3,200 lines |
| Native classes only of this app | 9, about 200 lines |
| Languages | 18 |
| Weather models in the average | 6 |
| Cases in the main table of the weather rules test | 86 |
| Size of the APK 0.1.1 | 10.1 MB |

Lines include comments.

## Quality and publication

- **Tests:** a script checks the weather rules in JavaScript and in Java. Another compares the corrected forecast with the weather observed at airports.
- **Continuous measurement:** every day the server stores the forecast of each model for 11 Brazilian airports and, every hour, what each airport measured. This is how the average of models is reviewed.
- **Publication:** a script refuses to publish if the version in the code, in the build and in the APK is not the same. It then creates the release and, last, the version file read by the phones.
- **Update:** the app checks the SHA-256, the package, the signature and the version of the file before installing. On Android 12 or later it can install by itself, minutes after the person leaves the app.
- **APK:** code and resources that are not used are removed at compile time (R8).

## Privacy and security

- There is no sign-up, no advertising and no usage analytics.
- There is no location history on a server. The coordinates of the place consulted go only to the services that answer for the forecast, the observation, the warnings and the name of the place. They also receive the IP address, as in any internet access.
- News is requested by the name of the city.
- It is possible to use the app without location, by choosing a city.
- Communication with internet services uses HTTPS.

| Permission | What it is for |
|---|---|
| Location | Forecast for where the person is; optional |
| Notifications | Rain, serious warnings and morning summary |
| Start with the phone and ignore battery optimization | Keep widgets and warnings up to date |
| Install packages | Update of the app itself |
| Set alarm | Open the alarms when the widget clock is touched |

## Known limits

- Android decides the exact moment of background tasks. The interval of 15 minutes is the minimum, not a guarantee.
- The radar exists only where there is coverage. With no radar, the app does not conclude that there is no rain.
- The airport correction only works up to 30 km from a station.
- The error measurements were made in Brazil and do not prove the same gain in other countries.
- Official warnings depend on what each agency publishes.
- With no internet, the app shows the last saved forecast, with its time.
- There is a version for Android only.

## License and credits

© 2026 Leandro Ramos. All rights reserved. The application is not open source. Third-party components keep their own licenses.

| Component or source | License or credit |
|---|---|
| Capacitor | MIT |
| MapLibre GL JS | BSD 3-Clause |
| Schibsted Grotesk, font of the website | [SIL Open Font License 1.1](docs/fontes) |
| [Open-Meteo](https://open-meteo.com/) | CC BY 4.0 |
| Radar map | OpenFreeMap, © OpenMapTiles, © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors (ODbL) |
| Radar images | [RainViewer](https://www.rainviewer.com/) |
| Airport readings | METAR, from the NOAA Aviation Weather Center |
| Rain gauges | Cemaden |
| Place names | Nominatim, with OpenStreetMap data |
| Warnings | INMET, Cemaden, NWS, Environment Canada, DWD, MET Norway, JMA and other agencies |
| Data of the website landscape | [MET Norway](https://www.met.no/) (CC BY 4.0) |

The Moon phases use the main terms of the formulas in *Astronomical Algorithms*, by Jean Meeus.
