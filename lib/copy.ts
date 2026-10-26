// All UI strings live here so the app can be switched to German before the demo.

export const copy = {
  // BCP 47 locale for weekday names in formatted dates.
  locale: "en-GB",
  appName: "Rennschuh Voice",
  hotelName: "Hotel Rennschuh",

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
    micBlocked:
      "Microphone access is blocked. Allow the microphone for this site in your browser settings (the lock or settings icon next to the address), then call again.",
    noMic: "No microphone found. Connect a microphone or headset and call again.",
    notConfigured: "Calling isn't set up yet: the Retell public key or agent ID is missing.",
    failed: "The call couldn't connect. Please check your internet connection and try again.",
  },

  demo: {
    title: "Live demo",
    intro: "Make a call on the left and watch the request appear on the right.",
  },

  requests: {
    title: "Requests",
    intro: "Requests captured by the AI receptionist appear here in real time.",
  },

  placeholder: "Coming soon.",
} as const;
