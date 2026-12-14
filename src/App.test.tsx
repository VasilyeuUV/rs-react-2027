import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';
import { SAVED_LOCATIONS_KEY } from './state/savedLocations';
import { makeSavedLocation } from './test-utils/factories';

const fetchMock = vi.fn();

beforeEach(() => {
  window.localStorage.clear();
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const geoOk = { results: [{ name: 'Berlin', latitude: 52.52, longitude: 13.41 }] };
const forecastOk = { current: { temperature_2m: 21.3, weather_code: 3 } };

function mockSuccess() {
  fetchMock
    .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(geoOk) })
    .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(forecastOk) });
}

describe('App', () => {
  it('shows the hint before the first search', () => {
    render(<App />);

    expect(screen.getByText(/enter a city/iu)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('replaces the hint with the weather card after search', async () => {
    const user = userEvent.setup();
    mockSuccess();
    render(<App />);

    await user.type(screen.getByRole('searchbox', { name: /city/iu }), 'Berlin');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(await screen.findByRole('heading', { name: 'Berlin' })).toBeInTheDocument();
    expect(screen.queryByText(/enter a city/iu)).not.toBeInTheDocument();
  });

  it('sends the selected units to the card', async () => {
    const user = userEvent.setup();
    mockSuccess();
    render(<App />);

    await user.selectOptions(screen.getByRole('combobox', { name: /units/iu }), 'imperial');
    await user.type(screen.getByRole('searchbox', { name: /city/iu }), 'Berlin');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(await screen.findByText(/21\s°F/u)).toBeInTheDocument();
  });
});

describe('App states', () => {
  it('shows the error message when the city is not found', async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValueOnce({ ok: true, json: () => Promise.resolve({}) });
    render(<App />);

    await user.type(screen.getByRole('searchbox', { name: /city/iu }), 'Nowhere');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(await screen.findByRole('alert')).toHaveTextContent('City not found');
  });

  it('shows the loading message while the request is pending', async () => {
    const user = userEvent.setup();
    fetchMock.mockImplementation(() => new Promise(() => {}));
    render(<App />);

    await user.type(screen.getByRole('searchbox', { name: /city/iu }), 'Berlin');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(await screen.findByText(/loading/iu)).toBeInTheDocument();
  });
});

describe('App saved locations', () => {
  it('saves the current weather and disables the save button', async () => {
    const user = userEvent.setup();
    mockSuccess();
    render(<App />);

    await user.type(screen.getByRole('searchbox', { name: /city/iu }), 'Berlin');
    await user.click(screen.getByRole('button', { name: /search/iu }));
    await user.click(await screen.findByRole('button', { name: /^save$/iu }));

    expect(screen.getByRole('button', { name: /saved/iu })).toBeDisabled();

    const list = within(screen.getByRole('region', { name: /saved locations/iu }));
    expect(list.getByText('Berlin')).toBeInTheDocument();
  });

  it('removes a saved location', async () => {
    const user = userEvent.setup();
    mockSuccess();
    render(<App />);

    await user.type(screen.getByRole('searchbox', { name: /city/iu }), 'Berlin');
    await user.click(screen.getByRole('button', { name: /search/iu }));
    await user.click(await screen.findByRole('button', { name: /^save$/iu }));
    await user.click(screen.getByRole('button', { name: /remove berlin/iu }));

    expect(screen.getByText(/no saved locations yet/iu)).toBeInTheDocument();
  });

  it('keeps the units of the request when saving', async () => {
    const user = userEvent.setup();
    mockSuccess();
    render(<App />);

    await user.selectOptions(screen.getByRole('combobox', { name: /units/iu }), 'imperial');
    await user.type(screen.getByRole('searchbox', { name: /city/iu }), 'Berlin');
    await user.click(screen.getByRole('button', { name: /search/iu }));
    await user.click(await screen.findByRole('button', { name: /^save$/iu }));

    const list = within(screen.getByRole('region', { name: /saved locations/iu }));
    expect(list.getByText(/21\s°F/u)).toBeInTheDocument();
  });
});

describe('App hydration', () => {
  it('marks the saved location as already stored', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(SAVED_LOCATIONS_KEY, JSON.stringify([makeSavedLocation()]));
    mockSuccess();
    render(<App />);

    await user.type(screen.getByRole('searchbox', { name: /city/iu }), 'Berlin');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(await screen.findByRole('button', { name: /saved/iu })).toBeDisabled();
  });
});

describe('App boundaries', () => {
  it('keeps the search working when the saved list crashes', async () => {
    const user = userEvent.setup();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<App />);

    await user.click(screen.getByRole('button', { name: /break the list/iu }));

    expect(screen.getByText(/something went wrong/iu)).toBeInTheDocument();
    expect(screen.getByRole('searchbox', { name: /city/iu })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /search/iu })).toBeInTheDocument();
  });
});
