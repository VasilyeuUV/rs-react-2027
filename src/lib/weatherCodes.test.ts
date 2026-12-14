import { describeWeather } from './weatherCodes';

describe('describeWeather', () => {
  it('returns a description for a known code', () => {
    expect(describeWeather(0)).toBe('Clear sky');
    expect(describeWeather(3)).toBe('Overcast');
  });

  it('falls back for an unknown code', () => {
    expect(describeWeather(1234)).toBe('Unknown weather');
  });
});
