import { describe, expect, it } from '@jest/globals';
import { AbcMelody, AbcSubMelody, generateAbcForVerses, Verse } from "../src";

describe("abc generates abc for verses", () => {
  it("returns empty string if there is no melody", () => {
    const verses: Verse[] = [
      { uuid: "asdf1", name: "Verse 1", abcLyrics: "abc\ndef" },
      { uuid: "asdf2", name: "Verse 2", abcLyrics: "ghi\njkl" },
    ];

    expect(generateAbcForVerses(verses, undefined)).toBe("");
  });

  it("returns default melody with lyrics for each verse and verse numbers", () => {
    const abcMelody: AbcMelody = { melody: "D E F G G\nG A F F A", subMelodies: [] };
    const verses: Verse[] = [
      { uuid: "asdf1", name: "Verse 1", abcLyrics: "This is the first verse\nand the first verse second~line" },
      { uuid: "asdf2", name: "Verse 2", abcLyrics: "The second verse first line\nverse two continous here yeah" },
    ];

    expect(generateAbcForVerses(verses, abcMelody)).toBe(
      "X:1\n" +
      "D E F G G\n" +
      "w: 1.~This is the first verse\n" +
      "w: 2.~The second verse first line\n" +
      "G A F F A\n" +
      "w: and the first verse second~line\n" +
      "w: verse two continous here yeah"
    );
  });

  it("returns default melody with lyrics for each verse and no verse numbers", () => {
    const abcMelody: AbcMelody = { melody: "D E F G G\nG A F F A", subMelodies: [] };
    const verses: Verse[] = [
      { uuid: "asdf1", name: "", abcLyrics: "This is the first verse\nand the first verse second~line" },
      { uuid: "asdf2", name: "Chorus", abcLyrics: "The second verse first line\nverse two continous here yeah" },
    ];

    expect(generateAbcForVerses(verses, abcMelody)).toBe(
      "X:1\n" +
      "D E F G G\n" +
      "w: This is the first verse\n" +
      "w: C.~The second verse first line\n" +
      "G A F F A\n" +
      "w: and the first verse second~line\n" +
      "w: verse two continous here yeah"
    );
  });

  it("prepends nothing if verse name is just Verse", () => {
    const abcMelody: AbcMelody = { melody: "123", subMelodies: [] };
    const verses: Verse[] = [
      { uuid: "asdf1", name: "Verse", abcLyrics: "abc" },
    ];

    expect(generateAbcForVerses(verses, abcMelody)).toBe("X:1\n123\nw: abc");
  });

  it("does not prepend verse numbers if already present", () => {
    const abcMelody: AbcMelody = { melody: "123\n456", subMelodies: [] };
    const verses: Verse[] = [
      { uuid: "asdf1", name: "Verse 1", abcLyrics: "1.~First line\nsecond line" },
      { uuid: "asdf2", name: "Verse 2", abcLyrics: "Other first\nother second" },
    ];

    expect(generateAbcForVerses(verses, abcMelody)).toBe(
      "X:1\n123\nw: 1.~First line\nw: 2.~Other first\n456\nw: second line\nw: other second"
    );
  });

  it("uses sub melody if available for the first verse", () => {
    const subMelody: AbcSubMelody = { melody: "111\n222", verseUuids: ["asdf-verse-1"] };
    const abcMelody: AbcMelody = { melody: "123\n456", subMelodies: [subMelody] };
    const verses: Verse[] = [
      { uuid: "asdf-verse-1", name: "Verse 1", abcLyrics: "abc\ndef" },
      { uuid: "asdf-verse-2", name: "Verse 2", abcLyrics: "ghi\njkl" },
    ];

    expect(generateAbcForVerses(verses, abcMelody)).toBe(
      "X:1\n111\nw: 1.~abc\nw: 2.~ghi\n222\nw: def\nw: jkl"
    );
  });

  it("uses default melody if sub melody only matches a later verse", () => {
    const subMelody: AbcSubMelody = { melody: "111\n222", verseUuids: ["asdf-verse-2"] };
    const abcMelody: AbcMelody = { melody: "123\n456", subMelodies: [subMelody] };
    const verses: Verse[] = [
      { uuid: "asdf-verse-1", name: "Verse 1", abcLyrics: "abc\ndef" },
      { uuid: "asdf-verse-2", name: "Verse 2", abcLyrics: "ghi\njkl" },
    ];

    expect(generateAbcForVerses(verses, abcMelody)).toBe(
      "X:1\n123\nw: 1.~abc\nw: 2.~ghi\n456\nw: def\nw: jkl"
    );
  });

  it("returns melody with lyrics and extra notes if there are more lyrics than notes", () => {
    const abcMelody: AbcMelody = { melody: "123\n456", subMelodies: [] };
    const verses: Verse[] = [
      { uuid: "asdf1", name: "Verse 1", abcLyrics: "abc\ndef\nghi" },
      { uuid: "asdf2", name: "Verse 2", abcLyrics: "jkl\nmno" },
    ];

    expect(generateAbcForVerses(verses, abcMelody)).toBe(
      "X:1\n123\nw: 1.~abc\nw: 2.~jkl\n456\nw: def\nw: mno\nC C C C C C C C C C \nw: ghi"
    );
  });

  it("returns melody with lyrics and extra notes without their lyrics", () => {
    const abcMelody: AbcMelody = { melody: "123\n456\n789", subMelodies: [] };
    const verses: Verse[] = [
      { uuid: "asdf1", name: "Verse 1", abcLyrics: "abc" },
      { uuid: "asdf2", name: "Verse 2", abcLyrics: "def\nghi" },
    ];

    expect(generateAbcForVerses(verses, abcMelody)).toBe(
      "X:1\n123\nw: 1.~abc\nw: 2.~def\n456\nw: ghi\n789"
    );
  });

  it("skips verses without lyrics", () => {
    const abcMelody: AbcMelody = { melody: "123\n456", subMelodies: [] };
    const verses: Verse[] = [
      { uuid: "asdf1", name: "Verse 1", abcLyrics: undefined },
      { uuid: "asdf2", name: "Verse 2", abcLyrics: "abc\ndef" },
    ];

    expect(generateAbcForVerses(verses, abcMelody)).toBe(
      "X:1\n123\nw: 2.~abc\n456\nw: def"
    );
  });

  it("trims spaces from line start/ends and bars when trimLines is true", () => {
    const abcMelody: AbcMelody = { melody: "yy 123 yy | yy 345 y\nyy456y", subMelodies: [] };
    const verses: Verse[] = [
      { uuid: "asdf1", name: "Verse 1", abcLyrics: "abc\ndef" },
      { uuid: "asdf2", name: "Verse 2", abcLyrics: "ghi\njkl" },
    ];

    expect(generateAbcForVerses(verses, abcMelody, { trimLines: true })).toBe(
      "X:1\n123 | 345\nw: 1.~abc\nw: 2.~ghi\n456\nw: def\nw: jkl"
    );
  });
});
