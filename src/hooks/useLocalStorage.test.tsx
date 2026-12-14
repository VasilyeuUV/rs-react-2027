import { act, renderHook } from '@testing-library/react';
import { useLocalStorage } from './useLocalStorage';

const KEY = 'test:key';

function parse(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item) => typeof item === 'string') : [];
}

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useLocalStorage', () => {
  it('falls back to the initial value without a key', () => {
    const { result } = renderHook(() => useLocalStorage<string[]>(KEY, ['a'], parse));

    expect(result.current[0]).toEqual(['a']);
  });

  it('reads the stored value', () => {
    window.localStorage.setItem(KEY, JSON.stringify(['b']));

    const { result } = renderHook(() => useLocalStorage<string[]>(KEY, [], parse));

    expect(result.current[0]).toEqual(['b']);
  });

  it('writes the value back to storage', () => {
    const { result } = renderHook(() => useLocalStorage<string[]>(KEY, [], parse));

    act(() => {
      result.current[1]((current) => [...current, 'c']);
    });

    expect(JSON.parse(window.localStorage.getItem(KEY) ?? 'null')).toEqual(['c']);
  });
});

describe('useLocalStorage damaged data', () => {
  it('uses the initial value for a syntactically broken json', () => {
    window.localStorage.setItem(KEY, '{oops');

    const { result } = renderHook(() => useLocalStorage<string[]>(KEY, ['fallback'], parse));

    expect(result.current[0]).toEqual(['fallback']);
  });

  it('uses the parsed value for a valid json of the wrong shape', () => {
    window.localStorage.setItem(KEY, '{"a":1}');

    const { result } = renderHook(() => useLocalStorage<string[]>(KEY, [], parse));

    expect(result.current[0]).toEqual([]);
    expect(JSON.parse(window.localStorage.getItem(KEY) ?? 'null')).toEqual([]);
  });

  it('keeps working when storage refuses to write', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });

    const { result } = renderHook(() => useLocalStorage<string[]>(KEY, [], parse));

    act(() => {
      result.current[1](['d']);
    });

    expect(result.current[0]).toEqual(['d']);
  });
});
