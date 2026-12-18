// Our cast (original designs): taster, emperor, guards, doctor
import { Bean } from "./bean";
export function makeCast() {
  return {
    taster: new Bean({ outfit: "taster", tunic: "#e9b23a", accent: "#b8322a", height: 1.55, seed: 3 }),
    emperor: new Bean({ outfit: "emperor", tunic: "#6a2d8c", accent: "#e9c24a", height: 1.7, wide: 1.45, seed: 11, stubble: true }),
    guard: new Bean({ outfit: "guard", tunic: "#b8262a", accent: "#e0b04a", height: 1.75, seed: 5, moustache: true }),
    guard2: new Bean({ outfit: "guard", tunic: "#b8262a", accent: "#e0b04a", height: 1.72, seed: 14 }),
    doctor: new Bean({ outfit: "doctor", tunic: "#f1ede4", accent: "#2f6fc4", height: 1.62, seed: 21, moustache: true, hair: "#e8e4ea" }),
  };
}
