export type Body = { id: string; planet: string; name: string; category: string; size: number; orbit: number; angle: number; accent: string };
// Exact planet → section mapping. Positions are fixed; nothing moves except by visitor input.
export const bodies: Body[] = [
  { id: "sun", planet: "Sun", name: "About Me", category: "About Me", size: 18, orbit: 0, angle: 0, accent: "#f5b83d" },
  { id: "mercury", planet: "Mercury", name: "Education", category: "Education", size: 3, orbit: 70, angle: 0.3, accent: "#a9a6a1" },
  { id: "venus", planet: "Venus", name: "Experience", category: "Experience", size: 5, orbit: 110, angle: -0.8, accent: "#e0c58a" },
  { id: "earth", planet: "Earth", name: "Technical Skills", category: "Technical Skills", size: 5.5, orbit: 155, angle: 2.4, accent: "#3b82d6" },
  { id: "mars", planet: "Mars", name: "Projects", category: "Projects", size: 4, orbit: 200, angle: -2.3, accent: "#c4572f" },
  { id: "jupiter", planet: "Jupiter", name: "Certifications", category: "Certifications", size: 13, orbit: 265, angle: 0.9, accent: "#d19a62" },
  { id: "saturn", planet: "Saturn", name: "Career Goals", category: "Career Goals", size: 11, orbit: 335, angle: -1.5, accent: "#e3c27a" },
  { id: "uranus", planet: "Uranus", name: "Achievements", category: "Achievements", size: 8, orbit: 400, angle: 2.9, accent: "#7fd6df" },
  { id: "neptune", planet: "Neptune", name: "Contact", category: "Contact", size: 7.5, orbit: 460, angle: -0.4, accent: "#3b5fcf" },
];
export const bodyPos = (b: Body): [number, number, number] => [Math.cos(b.angle) * b.orbit, 0, Math.sin(b.angle) * b.orbit];
