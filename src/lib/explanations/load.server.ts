// Lecture des explications au build (018, R2) : quelles questions ont un lien, et la grille de la
// page Méthodologie. Seul module des explications à importer `node:fs`.
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { ExplanationsSchema, type Explanations } from '@/core/dataset';

export const EXPLANATIONS_FILE = join(process.cwd(), 'public', 'data', 'explanations.json');

/** Fichier publié, ou celui que désigne `RADAR_EXPLANATIONS_FILE` (banque fictive des parcours, `build:e2e`). */
const currentFile = () => (process.env.RADAR_EXPLANATIONS_FILE ? resolve(process.env.RADAR_EXPLANATIONS_FILE) : EXPLANATIONS_FILE);

/** Explications publiées et valides, `null` si le fichier est absent ou invalide. */
export function readExplanationsAtBuild(file: string = currentFile()): Explanations | null {
  try {
    const parsed = ExplanationsSchema.safeParse(JSON.parse(readFileSync(file, 'utf8')));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/** Identifiants des questions expliquées : seule donnée transmise aux pages, jamais le contenu. */
export function explainedQuestions(): string[] {
  return readExplanationsAtBuild()?.explanations.map((e) => e.question) ?? [];
}
