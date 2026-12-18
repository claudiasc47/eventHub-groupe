export const EVENT_COVERS = [
  'atelier_photo',
  'atelier_sculpture',
  'concert',
  'salle_conference',
  'salle_creativite',
  'salle_reunion',
] as const;

export type EventCover = (typeof EVENT_COVERS)[number];
