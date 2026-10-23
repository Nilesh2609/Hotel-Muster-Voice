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
