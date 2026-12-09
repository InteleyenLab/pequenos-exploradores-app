// Los 100 temas nuevos del pensum de matemáticas (1° a 11°). Aquí vive el mapa: grado, pensamiento y qué hay que saber antes.
// Los ejercicios de cada tema están en temas-ejercicios-*.ts. Los 42 temas anteriores siguen en motor.ts, habilidades.ts y grafo.ts.
export type HiloCodigo = "numerico" | "variacional" | "espacial" | "metrico" | "aleatorio";
type N = [grado: number, hilo: HiloCodigo, req: string[]];
const n = "numerico", v = "variacional", e = "espacial", m = "metrico", a = "aleatorio";

export const MAPA_NUEVOS = {
  // 1°
  CON1: [1, n, []], FIG1: [1, e, []], POS1: [1, e, []], CAL1: [1, m, ["CON1"]], CMP1: [1, m, []], CLA1: [1, a, ["CON1"]], PIC1: [1, a, ["CLA1"]],
  // 2°
  MUL2: [2, n, ["SUM2"]], MIT2: [2, n, ["SUM2"]], LAD2: [2, e, ["FIG1"]], REL2: [2, m, ["CAL1"]], MED2: [2, m, ["CMP1"]], DIN2: [2, m, ["SUM2"]], TAB2: [2, a, ["PIC1"]],
  // 3°
  DIV3: [3, n, ["MUL3"]], FRA3: [3, n, ["MIT2"]], PRO3: [3, n, ["SUM2", "RES2"]], ANR3: [3, e, ["LAD2"]], GKL3: [3, m, ["MED2"]], LEE3: [3, a, ["TAB2"]], POS3: [3, a, []],
  // 4°
  DEC4: [4, n, ["VAL3", "FRA3"]], MIL4: [4, n, ["VAL3"]], MUD4: [4, n, ["DIV3", "MUL3"]], TRI4: [4, e, ["ANR3"]], BAR4: [4, a, ["LEE3"]], MOD4: [4, a, ["LEE3"]],
  // 5°
  DRM5: [5, n, ["DEC5"]], FCA5: [5, n, ["F2", "DIV3"]], POC5: [5, n, ["FCA5"]], ATP5: [5, m, ["ARE4"]], VOL5: [5, m, ["ARE4"]], CNV5: [5, m, ["GKL3", "MUL3"]], CIR5: [5, a, ["BAR4", "F2"]], DAD5: [5, a, ["POS3", "F2"]],
  // 6°
  PRI6: [6, n, ["MUD4"]], MCM6: [6, n, ["PRI6"]], DE6: [6, n, ["DRM5"]], PTE6: [6, n, ["MUL3"]], ENT6: [6, n, ["RES2"]], RAZ6: [6, n, ["F2"]], PAT6: [6, v, ["SEC1"]],
  MED6: [6, e, ["TRI4"]], FCO6: [6, m, ["ATP5"]], CAR6: [6, e, ["ENT6"]], CN6: [6, m, ["CNV5"]], TFR6: [6, a, ["BAR4"]], MMM6: [6, a, ["PRO5", "MOD4"]], EVE6: [6, a, ["DAD5"]],
  // 7°
  FDN7: [7, n, ["S3", "DE6"]], RCE7: [7, n, ["PTE6"]], PIN7: [7, n, ["PRP7"]], REP7: [7, n, ["PRP7"]], DES7: [7, n, ["POR6"]], INT7: [7, n, ["DES7"]], ALG7: [7, v, ["E2"]],
  PAR7: [7, e, ["MED6"]], CIR7: [7, m, ["FCO6"]], VOP7: [7, m, ["VOL5", "CIR7"]], TRA7: [7, e, ["CAR6"]], GEN7: [7, a, ["TFR6"]], PRE7: [7, a, ["EVE6", "F2"]],
  // 8°
  RAC8: [8, n, ["FDN7", "RCE7"]], NOC8: [8, n, ["POT8"]], POL8: [8, v, ["A2", "A3"]], PNO8: [8, v, ["POL8"]], FAC8: [8, v, ["PNO8"]],
  CGT8: [8, e, ["PAR7"]], PCE8: [8, m, ["VOP7"]], VEN8: [8, a, ["PRE7"]], ARB8: [8, a, ["PRE7"]], DAG8: [8, a, ["MMM6"]],
  // 9°
  RFE9: [9, n, ["RAI8", "POT8"]], INE9: [9, v, ["E4"]], CUD9: [9, v, ["FAC8"]], EXP9: [9, v, ["POT8", "INT7", "FUN9"]],
  TAL9: [9, e, ["PRP7", "CGT8"]], RDE9: [9, a, ["DAG8"]], CEX9: [9, a, ["PRE7", "VEN8"]],
  // 10°
  GRD10: [10, e, ["CIR7"]], ELE10: [10, e, ["TRG10"]], LSC10: [10, e, ["TRG10"]], UNI10: [10, e, ["GRD10", "TRG10"]], IDT10: [10, v, ["UNI10"]],
  DPR10: [10, e, ["FUN9", "PIT9"]], CPE10: [10, e, ["DPR10", "CUD9"]], PYC10: [10, a, ["ARB8"]], CUA10: [10, a, ["RDE9"]],
  // 11°
  DES11: [11, v, ["INE9"]], DOM11: [11, v, ["FUN9"]], POL11: [11, v, ["CUA11"]], LOG11: [11, v, ["EXP9"]], GEO11: [11, v, ["SUC11", "EXP9"]],
  LIM11: [11, v, ["DOM11"]], DER11: [11, v, ["LIM11"]], MAX11: [11, v, ["DER11"]], INT11: [11, v, ["DER11"]],
  PCO11: [11, a, ["PRB11"]], TGR11: [11, a, ["CUA10"]], SIM11: [11, a, ["TGR11"]],
} satisfies Record<string, N>;

export type SkillNuevo = keyof typeof MAPA_NUEVOS;
export const NUEVOS = Object.keys(MAPA_NUEVOS) as SkillNuevo[];
