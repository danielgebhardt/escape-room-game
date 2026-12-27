import { describe, expect, it } from 'vitest';
import { firstPicture, forHand, isApple } from '../src/core/device.ts';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1';
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15';
const ANDROID = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36';

describe('the device', () => {
  it('knows an iPhone and an iPad from a Mac', () => {
    expect(isApple({ ua: IPHONE, fingers: 5 })).toBe(true);
    expect(isApple({ ua: MAC, fingers: 5 })).toBe(true); // an iPad calls itself a Mac
    expect(isApple({ ua: MAC, fingers: 0 })).toBe(false);
    expect(isApple({ ua: ANDROID, fingers: 5 })).toBe(false);
  });
  it('does not take an iPhone for a weak phone because Safari says two cores', () => {
    expect(firstPicture(false, { ua: IPHONE, fingers: 5, cores: 2 })).toBe('medium');
    expect(firstPicture(false, { ua: MAC, fingers: 5, cores: 2 })).toBe('medium');
    expect(firstPicture(false, { ua: ANDROID, fingers: 5, cores: 2 })).toBe('low');
    expect(firstPicture(false, { ua: ANDROID, fingers: 5, cores: 8 })).toBe('medium');
    expect(firstPicture(true, { ua: IPHONE, fingers: 5, cores: 2 })).toBe('low');
  });
  it('says click to whoever has a mouse, and leaves other words alone', () => {
    const t = 'Pick the key, then tap the lock. Tap it again; he taps, tapped and is tapping on the tape.';
    expect(forHand(t, false)).toBe(t);
    expect(forHand(t, true)).toBe('Pick the key, then click the lock. Click it again; he clicks, clicked and is clicking on the tape.');
  });
});
