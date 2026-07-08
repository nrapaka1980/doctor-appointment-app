// UI-only presentation (icon + fixed categorical color) keyed by treatment id.
// Business data (name, description, duration, doctors) comes from the API —
// this file never needs to change unless a new treatment id is introduced.
const DEFAULT_PRESENTATION = { icon: '🩺', color: { light: '#2a78d6', dark: '#3987e5' } };

const presentationById = {
  t1: { icon: '🩺', color: { light: '#2a78d6', dark: '#3987e5' } }, // General Checkup — blue
  t2: { icon: '🦷', color: { light: '#1baf7a', dark: '#199e70' } }, // Dental Care — aqua
  t3: { icon: '👁️', color: { light: '#4a3aa7', dark: '#9085e9' } }, // Eye Care — violet
  t4: { icon: '❤️', color: { light: '#e34948', dark: '#e66767' } }, // Cardiology — red
  t5: { icon: '🧴', color: { light: '#e87ba4', dark: '#d55181' } }, // Dermatology — magenta
  t6: { icon: '💪', color: { light: '#eb6834', dark: '#d95926' } }, // Physiotherapy — orange
  t7: { icon: '🦴', color: { light: '#eda100', dark: '#c98500' } }, // Orthopedics — yellow
  t8: { icon: '🧸', color: { light: '#008300', dark: '#008300' } }, // Pediatrics — green
};

export function getTreatmentPresentation(treatmentId) {
  return presentationById[treatmentId] ?? DEFAULT_PRESENTATION;
}
