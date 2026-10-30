// All UI strings live here, in German (default) and English. The DE/EN switch in the
// menu picks one (see components/LanguageProvider.tsx). Both must have the same keys.

const en = {
  // BCP 47 locale for weekday names in formatted dates.
  locale: "en-GB",
  appName: "Rennschuh Voice",
  hotelName: "Hotel Rennschuh",
  // The hotel's normal reception line (rennschuh.de). Used when the AI is switched off.
  receptionPhone: "+4955190090",
  receptionPhoneDisplay: "+49 551 900 90",

  home: {
    title: "Hotel Rennschuh: AI receptionist prototype",
    intro:
      "Call the hotel from your browser and speak with its AI assistant in German or English.",
    location: "Reception · Göttingen",
  },

  call: {
    start: "Call Hotel Rennschuh",
    end: "End call",
    again: "Call again",
    idle: "Tap to call",
    connecting: "Connecting…",
    live: "Connected",
    ended: "Call ended",
    aiNote: "You'll speak with an AI assistant. Test prototype.",
    speakerTip: "Tip: turn your volume up or use speaker mode.",
    languages: "Deutsch · English",
    micBlocked:
      "Microphone access is blocked. Allow the microphone for this site in your browser settings (the lock or settings icon next to the address), then call again.",
    noMic: "No microphone found. Connect a microphone or headset and call again.",
    notConfigured: "Calling isn't set up yet: the Retell public key or agent ID is missing.",
    failed: "The call couldn't connect. Please check your internet connection and try again.",
    aiOff: "Reception",
    callReception: "Call reception",
    aiOffNote: "The AI receptionist is off right now. Your call goes straight to the reception desk.",
  },

  agent: {
    title: "AI receptionist",
    on: "On",
    off: "Off",
    onHint: "The AI answers every call.",
    offHint: "All calls go to the reception desk:",
    turnOff: "Turn the AI receptionist off",
    turnOn: "Turn the AI receptionist on",
  },

  nav: {
    label: "Main",
    language: "Language",
    tagline: "AI receptionist",
    dashboard: "Dashboard",
    call: "Call",
    demo: "Live demo",
  },

  dashboard: {
    title: "Reception dashboard",
    intro: "Everything the AI receptionist handled, live. Test data only.",
    eyebrow: "Göttingen",
    live: "Live",
    aiOff: "AI off",
  },

  stats: {
    open: "Open requests",
    urgent: "Urgent",
    callsToday: "Calls today",
    minutes: "Minutes used",
  },

  demo: {
    title: "Live demo",
    intro: "Call on the left and watch the request appear on the right.",
    steps: [
      "Tap the call button and allow the microphone.",
      "Ask for a room, for example next weekend for two people.",
      "Confirm the details: the request appears on the board within seconds.",
    ],
  },

  board: {
    title: "Requests",
    tabs: { new: "New", done: "Done", all: "All" },
    filterLabel: "Show requests",
    empty: "No requests yet. Make a test call.",
    loading: "Loading requests…",
  },

  request: {
    types: {
      room_booking: "Room request",
      change_cancel: "Change/cancel",
      callback: "Callback",
    },
    urgent: "Urgent",
    done: "Done",
    markDone: "Mark done",
    reopen: "Reopen",
    created: "Received",
    fields: {
      arrival: "Arrival",
      departure: "Departure",
      nights: "Nights",
      guests: "Guests",
      roomType: "Room type",
      email: "Email",
      bookingName: "Booking name",
      changeDetails: "Change",
      topic: "Topic",
      preferredTime: "Call back",
      notes: "Notes",
    },
    callPhone: "Call",
  },

  calls: {
    title: "Recent calls",
    empty: "No calls yet.",
    inProgress: "In progress",
    noSummary: "Summary follows after the call.",
    transcript: "Show transcript",
  },

  meter: {
    title: "Free Retell credit",
    // ~60 minutes: the $10 signup credit at ~$0.13/min, minus text tests.
    totalMinutes: 60,
    warnAt: 45,
    used: (used: number, total: number) => `${used} of ~${total} free minutes used`,
    calls: (n: number) => `${n} ${n === 1 ? "call" : "calls"}`,
    left: (n: number) => `~${n} min left`,
    warning: "Running low: keep the remaining minutes for the rehearsal and the demo.",
  },
};

export type Copy = typeof en;
export type Lang = "de" | "en";

const de: Copy = {
  locale: "de-DE",
  appName: "Rennschuh Voice",
  hotelName: "Hotel Rennschuh",
  receptionPhone: "+4955190090",
  receptionPhoneDisplay: "+49 551 900 90",

  home: {
    title: "Hotel Rennschuh: Prototyp KI-Rezeption",
    intro:
      "Rufen Sie das Hotel direkt im Browser an und sprechen Sie mit dem KI-Assistenten auf Deutsch oder Englisch.",
    location: "Rezeption · Göttingen",
  },

  call: {
    start: "Hotel Rennschuh anrufen",
    end: "Auflegen",
    again: "Erneut anrufen",
    idle: "Zum Anrufen tippen",
    connecting: "Verbinde…",
    live: "Verbunden",
    ended: "Anruf beendet",
    aiNote: "Sie sprechen mit einem KI-Assistenten. Test-Prototyp.",
    speakerTip: "Tipp: Lautstärke erhöhen oder Lautsprecher nutzen.",
    languages: "Deutsch · English",
    micBlocked:
      "Der Mikrofonzugriff ist blockiert. Erlauben Sie das Mikrofon für diese Seite in den Browser-Einstellungen (Schloss- oder Einstellungssymbol neben der Adresse) und rufen Sie erneut an.",
    noMic: "Kein Mikrofon gefunden. Schließen Sie ein Mikrofon oder Headset an und rufen Sie erneut an.",
    notConfigured: "Anrufe sind noch nicht eingerichtet: Retell Public Key oder Agent-ID fehlt.",
    failed:
      "Der Anruf konnte nicht verbunden werden. Bitte prüfen Sie Ihre Internetverbindung und versuchen Sie es erneut.",
    aiOff: "Rezeption",
    callReception: "Rezeption anrufen",
    aiOffNote: "Die KI-Rezeption ist gerade ausgeschaltet. Ihr Anruf geht direkt an die Rezeption.",
  },

  agent: {
    title: "KI-Rezeption",
    on: "An",
    off: "Aus",
    onHint: "Die KI nimmt alle Anrufe an.",
    offHint: "Alle Anrufe gehen an die Rezeption:",
    turnOff: "KI-Rezeption ausschalten",
    turnOn: "KI-Rezeption einschalten",
  },

  nav: {
    label: "Hauptmenü",
    language: "Sprache",
    tagline: "KI-Rezeption",
    dashboard: "Übersicht",
    call: "Anrufen",
    demo: "Live-Demo",
  },

  dashboard: {
    title: "Rezeptions-Übersicht",
    intro: "Alles, was die KI-Rezeption bearbeitet hat, live. Nur Testdaten.",
    eyebrow: "Göttingen",
    live: "Live",
    aiOff: "KI aus",
  },

  stats: {
    open: "Offene Anfragen",
    urgent: "Dringend",
    callsToday: "Anrufe heute",
    minutes: "Minuten genutzt",
  },

  demo: {
    title: "Live-Demo",
    intro: "Links anrufen, rechts erscheint die Anfrage.",
    steps: [
      "Anruf-Button tippen und das Mikrofon erlauben.",
      "Nach einem Zimmer fragen, zum Beispiel nächstes Wochenende für zwei Personen.",
      "Details bestätigen: Die Anfrage erscheint innerhalb von Sekunden in der Liste.",
    ],
  },

  board: {
    title: "Anfragen",
    tabs: { new: "Neu", done: "Erledigt", all: "Alle" },
    filterLabel: "Anfragen anzeigen",
    empty: "Noch keine Anfragen. Machen Sie einen Testanruf.",
    loading: "Anfragen werden geladen…",
  },

  request: {
    types: {
      room_booking: "Zimmeranfrage",
      change_cancel: "Änderung/Storno",
      callback: "Rückruf",
    },
    urgent: "Dringend",
    done: "Erledigt",
    markDone: "Erledigen",
    reopen: "Wieder öffnen",
    created: "Eingegangen",
    fields: {
      arrival: "Anreise",
      departure: "Abreise",
      nights: "Nächte",
      guests: "Gäste",
      roomType: "Zimmertyp",
      email: "E-Mail",
      bookingName: "Buchungsname",
      changeDetails: "Änderung",
      topic: "Thema",
      preferredTime: "Rückruf",
      notes: "Notizen",
    },
    callPhone: "Anrufen",
  },

  calls: {
    title: "Letzte Anrufe",
    empty: "Noch keine Anrufe.",
    inProgress: "Läuft",
    noSummary: "Zusammenfassung folgt nach dem Anruf.",
    transcript: "Transkript anzeigen",
  },

  meter: {
    title: "Freies Retell-Guthaben",
    totalMinutes: 60,
    warnAt: 45,
    used: (used: number, total: number) => `${used} von ~${total} freien Minuten genutzt`,
    calls: (n: number) => `${n} ${n === 1 ? "Anruf" : "Anrufe"}`,
    left: (n: number) => `noch ~${n} Min.`,
    warning: "Guthaben wird knapp: die restlichen Minuten für Probe und Demo aufheben.",
  },
};

export const copies: Record<Lang, Copy> = { de, en };
export const defaultLang: Lang = "de";
