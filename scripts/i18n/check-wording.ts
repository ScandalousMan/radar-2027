// pnpm check:wording (016, FR-015) : signale les mots et tournures écartés par la charte dans les
// textes d'interface. Il avertit sans bloquer : code 0, même avec des mots trouvés. Code 1 si le
// fichier est illisible ou une exception mal écrite.
import { readFileSync } from 'node:fs';
import { exceptionErrors, findWording, messageCount, WORDING_EXCEPTIONS, type MessageTree } from '../../src/i18n/wording';

const MESSAGES = 'src/i18n/messages/fr.json';

export type CheckOptions = { file: string; exceptions: Readonly<Record<string, string>>; ci: boolean };
export type CheckResult = { code: 0 | 1; out: string[]; err: string[] };

/** Les annotations GitHub lisent « % » comme un échappement. */
const annotation = (line: string) => `::warning::${line.replaceAll('%', '%25')}`;

export function checkWording({ file, exceptions, ci }: CheckOptions): CheckResult {
  let messages: MessageTree;
  try {
    messages = JSON.parse(readFileSync(file, 'utf8')) as MessageTree;
  } catch (error) {
    return { code: 1, out: [], err: [`${file} illisible : ${(error as Error).message}`] };
  }
  const errors = exceptionErrors(messages, exceptions);
  if (errors.length > 0) return { code: 1, out: [], err: errors };
  const findings = findWording(messages, exceptions);
  if (findings.length === 0) return { code: 0, out: [`Aucun mot écarté dans ${messageCount(messages)} textes.`], err: [] };
  const lines = findings.map((f) => `${f.key} : « ${f.excerpt} » → ${f.advice.join(' ; ')}`);
  return { code: 0, out: ci ? lines.map(annotation) : lines, err: [] };
}

if (process.argv[1] && /check-wording\.ts$/.test(process.argv[1])) {
  const { code, out, err } = checkWording({ file: MESSAGES, exceptions: WORDING_EXCEPTIONS, ci: Boolean(process.env.CI) });
  for (const line of out) console.log(line);
  for (const line of err) console.error(line);
  process.exitCode = code;
}
