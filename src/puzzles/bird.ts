/** The brass bird: strike a bell and it answers. It sings a little further along each time, and moves along its perch as it does. */
export const BELLS = 5;
/** what the sheet asks the bird to sing, 0 = the lowest bell */
export const SONG = [2, 0, 3, 3, 1] as const;

/** What the bird sings when bell `bell` is struck and it has sung `n` notes already. */
export const answer = (bell: number, n: number) => (bell + n) % BELLS;
export const sang = (struck: readonly number[]) => struck.map(answer);
export const rightSong = (struck: readonly number[]) => struck.length === SONG.length && sang(struck).every((b, i) => b === SONG[i]);
/** The bells to strike for the song. */
export const solution = () => SONG.map((t, i) => (((t - i) % BELLS) + BELLS) % BELLS);
