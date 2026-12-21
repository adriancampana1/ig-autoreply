/** Minúsculas, sem acentos e com espaços colapsados. */
export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Retorna a primeira palavra-chave (no formato original) encontrada em qualquer parte do texto,
 * ignorando maiúsculas e acentos. Ex.: "pizza" casa com "PIZZAAA!!", "eupizza" e "pizzaria".
 */
export function findMatchingKeyword(text: string, keywords: readonly string[]): string | null {
  const haystack = normalizeText(text);
  for (const keyword of keywords) {
    const needle = normalizeText(keyword);
    if (needle && haystack.includes(needle)) return keyword;
  }
  return null;
}

/**
 * Substitui {usuario} por @username (ou só username, com mention: false, para a DM).
 * Se o username for desconhecido, remove o marcador e o espaço que sobraria antes da pontuação.
 */
export function renderReply(
  template: string,
  username: string | null | undefined,
  options: { mention?: boolean } = {},
): string {
  const name = username ? `${options.mention === false ? '' : '@'}${username}` : '';
  let text = template.replace(/\{usuario\}/gi, () => name);
  if (!name) text = text.replace(/[ \t]+(?=[,.!?;:])/g, '');
  return text
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .trim();
}

/** Sorteia um índice diferente do último usado (quando houver mais de uma opção). */
export function pickVariationIndex(count: number, lastIndex: number | null, random: () => number): number {
  if (count <= 0) throw new Error('Nenhuma variação cadastrada');
  if (count === 1) return 0;
  const candidates = [...Array(count).keys()].filter((index) => index !== lastIndex);
  return candidates[Math.floor(random() * candidates.length)] ?? 0;
}

export function utf8ByteLength(value: string): number {
  return Buffer.byteLength(value, 'utf8');
}

/** Divide palavras-chave digitadas separadas por vírgula ou quebra de linha, sem duplicatas. */
export function parseKeywords(raw: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of raw.split(/[,\n]/)) {
    const keyword = item.trim().replace(/\s+/g, ' ');
    const key = normalizeText(keyword);
    if (keyword && !seen.has(key)) {
      seen.add(key);
      result.push(keyword);
    }
  }
  return result;
}
