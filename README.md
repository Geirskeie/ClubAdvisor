# 🎵 Clubadvicer - Mobilapp

En moderne React Native mobilapp for å oppdage nattlivet i Bergen! Finn de beste klubbene, se stemningsrapporter i sanntid, og les anmeldelser fra andre.

## ✨ Funksjoner

- **📱 Native mobilapp**: Bygget med React Native og Expo
- **🌙 Dark Mode**: Toggle mellom light og dark mode med automatisk systemdeteksjon
- **🎯 Klubb-oversikt**: Se alle klubber i Bergen med live køstatus og rating
- **📊 Stemningsrapporter**: Real-time rapporter om køsituasjon, atmosfære og stemning
- **💬 Kommentarsystem**: Les og skriv anmeldelser fra andre brukere
- **🔍 Smart søk og filtrering**: Finn klubber basert på musikkstil, atmosfære og mer
- **🇳🇴 Scandinavian design**: Rent, minimalistisk design inspirert av nordisk tradisjon

## 🛠️ Teknologi

- **React Native** med Expo SDK 53
- **TypeScript** for type-sikkerhet
- **React Navigation** for navigasjon mellom skjermer
- **AsyncStorage** for permanent lagring av brukerpreferanser
- **Context API** for state management
- **Custom hooks** for rebrukbar logikk

## 🚀 Kom i gang

### Forutsetninger
- Node.js 18 eller nyere
- Expo CLI (`npm install -g @expo/cli`)
- iOS Simulator (macOS) eller Android Studio
- Expo Go app på din telefon (valgfritt)

### Installasjon

```bash
# Klon repositoryet
git clone <repository-url>
cd clubadvicer

# Installer avhengigheter
npm install

# Start utviklingsserveren
npx expo start

# For å åpne direkte i iOS Simulator
npx expo start --ios

# For å åpne direkte i Android Emulator
npx expo start --android
```

## 📱 Skjermer og Navigasjon

### Hovedskjerm (HomeScreen)
- 🎵 Liste over klubber i Bergen
- 🔍 Søkefunksjon
- 🏷️ Tag-basert filtrering
- 🌙 Dark mode toggle i header
- 📊 Live køstatus og ratings

### Klubb-detaljer (ClubDetailScreen)
- 📍 Komplett klubbinformasjon
- 📊 Tab-basert navigasjon (Oversikt, Rapporter, Kommentarer)
- ⭐ Gjennomsnittsrating og køstatus
- 💬 Stemningsrapporter og kommentarer

### Legg til rapport (AddMoodReportScreen)
- 📝 Modal for å legge til stemningsrapporter
- 🚧 Under utvikling (placeholder-funksjonalitet)

## 🌙 Dark Mode

Appen støtter full dark mode med følgende funksjoner:

- **🔄 Automatisk deteksjon**: Følger systemets dark/light mode som standard
- **⚡ Manuell toggle**: Brukere kan manuelt bytte med toggle-knappen
- **💾 Persistent lagring**: Brukerens preferanse lagres i AsyncStorage
- **🎨 Adaptive farger**: Alle komponenter tilpasser seg automatisk
- **📱 StatusBar**: Justerer seg automatisk til theme

### Theme-arkitektur

```typescript
// Bruk useTheme hook i komponenter
const { theme, isDark, toggleTheme } = useTheme();

// Theme-objektet inneholder adaptive farger
theme.colors.background  // Bakgrunnsfarge
theme.colors.card       // Kort-bakgrunn
theme.colors.text       // Primær tekstfarge
theme.colors.textSecondary  // Sekundær tekstfarge
theme.colors.primary    // Accent-farge
```

## 📊 Datastruktur

### Klubber
```typescript
interface Club {
  id: string;
  name: string;
  city: string;
  address: string;
  description?: string;
  tags: string[];
  // ...
}
```

### Stemningsrapporter
```typescript
interface MoodReport {
  queueLevel: 'none' | 'short' | 'medium' | 'long' | 'very-long';
  atmosphere: 'dead' | 'quiet' | 'lively' | 'pumping' | 'insane';
  crowdLevel: 'empty' | 'sparse' | 'moderate' | 'crowded' | 'packed';
  musicQuality: 1 | 2 | 3 | 4 | 5;
  overallRating: 1 | 2 | 3 | 4 | 5;
  // ...
}
```

## 🗂️ Prosjektstruktur

```
src/
├── components/           # Rebrukbare UI-komponenter
│   ├── ClubCard.tsx     # Klubb-kort med dark mode
│   ├── MoodReport.tsx   # Stemningsrapport-visning
│   └── ThemeToggle.tsx  # Dark mode toggle-knapp
├── screens/             # App-skjermer
│   ├── HomeScreen.tsx   # Hovedskjerm med klubbliste
│   ├── ClubDetailScreen.tsx  # Klubb-detaljer
│   └── AddMoodReportScreen.tsx  # Legg til rapport
├── context/             # React Context providers
│   └── ThemeContext.tsx # Dark mode state management
├── navigation/          # React Navigation setup
│   └── AppNavigator.tsx # Stack navigator med theme
├── types/              # TypeScript definisjoner
│   └── index.ts        # Interface-definisjoner
└── data/               # Mock data og utilities
    └── mockData.ts     # Bergen klubber og test-data
```

## 🌆 Bergen Klubber

Appen inkluderer følgende klubber:

1. **🤘 Hulen** - Legendaris rock og metal-scene
2. **🎛️ Garage** - Elektronisk musikk og moderne atmosfære  
3. **✨ Landmark** - Eksklusiv upscale nattklubb
4. **🎓 Apollon** - Studentfriendly bar og club
5. **🎸 Rick's Café** - Klassisk bar med live musikk

## 🔄 Videre utvikling

### Planlagte funksjoner:
- **📝 Fullstendig rapport-skjema**: Komplett UI for å legge til stemningsrapporter
- **💬 Kommentarfunksjonalitet**: Mulighet til å legge til og svare på kommentarer
- **🔔 Push-notifikasjoner**: Varsler om stemningsendringer
- **📍 Geolokasjon**: Automatisk deteksjon av nærmeste klubber
- **👥 Sosiale funksjoner**: Følg venner og se deres aktivitet
- **📅 Event-kalender**: Oversikt over kommende arrangementer
- **📷 Bildeopplasting**: La brukere dele bilder fra klubber

### Tekniske forbedringer:
- **🔄 Offline-støtte**: Caching av data for offline-bruk
- **⚡ Performance**: Optimering av FlatList og bilder
- **🧪 Testing**: Unit og integration tests
- **📊 Analytics**: Brukerstatistikk og crash reporting

## 📄 Lisens

Dette prosjektet er laget med ❤️ for nattlivet i Bergen.

---

**Clubadvicer** - Finn ut hvor det skjer! 🎉

## 🎨 Dark Mode Screenshots

*Light Mode:*
- Ren og minimalistisk design med lyse farger
- Blå accent-farger for interaktive elementer
- God kontrast for optimal lesbarhet

*Dark Mode:*
- Mørk bakgrunn for redusert øyebelastning
- Adaptive farger som bevarer kontrast
- Samme funksjonalitet med nattoptimalisert design 