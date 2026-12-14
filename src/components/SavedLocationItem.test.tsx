import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { makeSavedLocation } from '../test-utils/factories';
import type { SavedLocation } from '../types';
import { SavedLocationItem } from './SavedLocationItem';

const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockImplementation(() => new Promise(() => {}));
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function renderItem(item: SavedLocation) {
  const dispatch = vi.fn();

  render(
    <ul>
      <SavedLocationItem item={item} dispatch={dispatch} />
    </ul>,
  );

  return dispatch;
}

describe('SavedLocationItem', () => {
  it('renders the weather card and both actions', async () => {
    const user = userEvent.setup();
    const dispatch = renderItem(makeSavedLocation());

    expect(screen.getByRole('heading', { name: 'Berlin' })).toBeInTheDocument();
    expect(screen.getByText(/21\s°C/u)).toBeInTheDocument();
    expect(screen.getByText(/overcast/iu)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /refetch berlin/iu }));
    expect(dispatch).toHaveBeenCalledWith({ type: 'refetchStarted', id: 'berlin' });
  });

  it('shows a placeholder when there is no cached weather', () => {
    renderItem(makeSavedLocation({ status: 'idle', weather: undefined }));

    expect(screen.getByText(/no data yet/iu)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /refetch berlin/iu })).toBeEnabled();
  });

  it('disables refetch while loading without a cache', () => {
    renderItem(makeSavedLocation({ status: 'loading', weather: undefined }));

    expect(screen.getByText(/loading/iu)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /refetch berlin/iu })).toBeDisabled();
  });

  it('renders the weather card and both actions', async () => {
    const user = userEvent.setup();
    const dispatch = renderItem(makeSavedLocation());

    expect(screen.getByRole('heading', { name: 'Berlin' })).toBeInTheDocument();
    expect(screen.getByText(/21\s°C/u)).toBeInTheDocument();
    expect(screen.getByText(/overcast/iu)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /refetch berlin/iu }));
    expect(dispatch).toHaveBeenCalledWith({ type: 'refetchStarted', id: 'berlin' });

    await user.click(screen.getByRole('button', { name: /remove berlin/iu }));
    expect(dispatch).toHaveBeenCalledWith({ type: 'removed', id: 'berlin' });
  });
});

describe('SavedLocationItem states', () => {
  it('keeps the card visible while updating', () => {
    renderItem(makeSavedLocation({ status: 'loading' }));

    expect(screen.getByRole('heading', { name: 'Berlin' })).toBeInTheDocument();
    expect(screen.getByText(/updating/iu)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /refetch berlin/iu })).toBeDisabled();
  });

  it('keeps the card and shows the error next to it', () => {
    renderItem(makeSavedLocation({ status: 'error', error: 'boom' }));

    expect(screen.getByRole('heading', { name: 'Berlin' })).toBeInTheDocument();
    expect(screen.getByText('boom')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /refetch berlin/iu })).toBeEnabled();
  });

  it('shows the error instead of the placeholder without a cache', () => {
    renderItem(makeSavedLocation({ status: 'error', error: 'boom', weather: undefined }));

    expect(screen.getByText('boom')).toBeInTheDocument();
    expect(screen.queryByText(/no data yet/iu)).not.toBeInTheDocument();
  });
});
