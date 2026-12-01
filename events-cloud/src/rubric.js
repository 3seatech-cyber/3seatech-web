export const criteria = [
 {name:"Identificación y comprensión de la problemática",weight:20},
 {name:"Claridad y solidez de la propuesta de valor",weight:20},
 {name:"Prototipo funcional y grado de desarrollo",weight:25},
 {name:"Innovación tecnológica aplicada",weight:15},
 {name:"Presentación y perfil del equipo emprendedor",weight:20}
];
export function score(values) {
 if (!Array.isArray(values) || values.length !== 5 || values.some(v=>!Number.isInteger(v)||v<1||v>4)) throw new Error("Rúbrica inválida");
 return Math.round(values.reduce((s,v,i)=>s+v*criteria[i].weight/20,0)*100)/100;
}
