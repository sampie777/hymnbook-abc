import { combineMelodyAndLyrics, combineMelodyAndLyricsList } from "./parser";
import { AbcMelody, AbcSubMelody, Verse } from "./basedTypes";


export const getForVerse = (melody: AbcMelody, verse: Verse): AbcSubMelody | undefined =>
  melody.subMelodies.find(it =>
    // `.includes()` won't work due to the Realm data type of `verseUuids`.
    it.verseUuids.some(it => it == verse.uuid));

/**
 * Combine an ABC melody with the lyrics of a verse into a single ABC notation string.
 *
 * @param verse
 * @param activeMelody - The active melody to use. The method returns an empty string if this is undefined.
 * @param options { trimLines?: boolean } - Whether to trim `y` spacers from start/end of lines.
 */
export const generateAbcForVerse = (
  verse: Verse,
  activeMelody?: AbcMelody,
  options: { trimLines?: boolean } = { trimLines: false },
): string => {
  if (activeMelody === undefined) {
    return "";
  }
  const melody = getForVerse(activeMelody, verse)?.melody || activeMelody.melody;
  return combineMelodyAndLyrics(melody, verse.abcLyrics || "", options)
};

const getVersePrefix = (name: string): string => {
  const trimmed = name.trim();
  if (!trimmed || trimmed === "Verse") {
    return "";
  }
  const match = trimmed.match(/^Verse (.+)$/);
  return match ? match[1].trim() : trimmed[0];
};

const formatVerseLyrics = (verse: Verse): string => {
  const trimmed = (verse.abcLyrics || "").replaceAll(/\n+/g, "\n").trim();
  if (!trimmed) {
    return "";
  }

  const prefix = getVersePrefix(verse.name);
  if (!prefix) {
    return trimmed;
  }

  const lines = trimmed.split("\n");
  const firstLine = lines[0].trimStart();
  if (!/^(?:\d+\.(?:~|\s)|[^\s~]+\.~)/.test(firstLine)) {
    lines[0] = `${prefix}.~${firstLine}`;
  }
  return lines.join("\n");
};

/**
 * Combine an ABC melody with the lyrics of multiple verses into a single ABC notation string.
 *
 * @param verses
 * @param activeMelody - The active melody to use. The method returns an empty string if this is undefined.
 * @param options { trimLines?: boolean } - Whether to trim `y` spacers from start/end of lines.
 */
export const generateAbcForVerses = (
  verses: Verse[],
  activeMelody?: AbcMelody,
  options: { trimLines?: boolean } = { trimLines: false },
): string => {
  if (activeMelody === undefined) {
    return "";
  }
  const melody = (verses.length > 0 && getForVerse(activeMelody, verses[0])?.melody) || activeMelody.melody;
  const lyricsList = verses.map(formatVerseLyrics);
  return combineMelodyAndLyricsList(melody, lyricsList, options);
};