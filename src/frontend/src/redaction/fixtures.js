// Made-up screenshots for practice and tests. Every name, number, code and
// address here is invented. The ".invalid" web address can't belong to any
// real site.

export const SAMPLE_SCREENSHOTS = Object.freeze([
  {
    id: "parcel",
    label: "Package text with a sign-in code",
    lines: [
      { text: "9:41            Mom (555) 010-4477 missed call" },
      { text: "" },
      { text: "From: ParcelPoint Alerts" },
      { text: "Hi Maria Lopez, your parcel is on hold." },
      { text: "Pay the $1.99 fee today or it goes back:" },
      { text: "https://parcelpoint.example.invalid/hold" },
      { text: "" },
      { text: "Your sign-in code is 482913. Don't share it." },
      { text: "Sent to maria.lopez@example.com" },
    ],
  },
  {
    id: "blurry",
    label: "Blurry photo of a text",
    lines: [
      { text: "From: Bank Security Team" },
      { text: "Your account is locked. Call us now", unreadable: true },
      { text: "to unlock it before 5 PM today." },
    ],
  },
]);
