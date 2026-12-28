// Reference coordinates are in a 960 × 720 film gate, in seconds.
export const segments = {
   night: { start: 0.15, stop: 5.3, tail: 5.9 },
   day: { start: 5.9, stop: 8.55, tail: 9.12 }
} as const

export type Segment = keyof typeof segments
