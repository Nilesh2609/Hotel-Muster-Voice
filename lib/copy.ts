// All UI strings live here so the app can be switched to German before the demo.

export const copy = {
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
    // German labels: the staff board stays German even while the UI is English.
    types: {
      room_booking: "Zimmeranfrage",
      change_cancel: "Änderung/Storno",
      callback: "Rückruf",
    },
    urgent: "Dringend",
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
} as const;
