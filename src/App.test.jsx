import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App.jsx';
import * as api from './api/mockApi.js';

vi.mock('./api/mockApi.js', () => ({
  fetchTasks: vi.fn(),
  createTask: vi.fn(),
  updateTaskStatus: vi.fn(),
  deleteTask: vi.fn(),
}));

const sample = [
  { id: '1', title: 'Compress hero images', category: 'Images', priority: 'High', status: 'Open', currentMs: 3200, targetMs: 1600, createdAt: 1 },
  { id: '2', title: 'Defer ad scripts', category: 'Scripts', priority: 'Medium', status: 'In progress', currentMs: 2800, targetMs: 2000, createdAt: 2 },
];

beforeEach(() => {
  vi.clearAllMocks();
  api.fetchTasks.mockResolvedValue(sample);
});

afterEach(() => vi.restoreAllMocks());

describe('Happy path', () => {
  it('renders the interface and the task list', async () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: /performance optimization/i })).toBeInTheDocument();
    expect(await screen.findByText('Compress hero images')).toBeInTheDocument();
    expect(screen.getByText('Defer ad scripts')).toBeInTheDocument();
  });

  it('shows consistent summary figures', async () => {
    render(<App />);
    await screen.findByText('Compress hero images');
    const summary = screen.getByLabelText('Summary');
    expect(within(summary).getByText('Open tasks').nextSibling).toHaveTextContent('1');
    expect(within(summary).getByText('In progress').nextSibling).toHaveTextContent('1');
  });

  it('creates a task, sanitises XSS input and logs analytics', async () => {
    const user = userEvent.setup();
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    api.createTask.mockImplementation(async (data) => ({ ...data, id: '9', status: 'Open', createdAt: 9 }));
    render(<App />);
    await screen.findByText('Compress hero images');

    await user.type(screen.getByLabelText(/task title/i), '<img src=x onerror=alert(1)>Fix gallery images');
    await user.selectOptions(screen.getByLabelText(/category/i), 'Images');
    await user.type(screen.getByLabelText(/current load time/i), '3000');
    await user.type(screen.getByLabelText(/target load time/i), '1500');
    await user.click(screen.getByRole('button', { name: /add task/i }));

    await waitFor(() =>
      expect(api.createTask).toHaveBeenCalledWith(
        expect.objectContaining({ title: 'Fix gallery images', currentMs: 3000, targetMs: 1500 }),
      ),
    );
    expect(await screen.findByText('Fix gallery images')).toBeInTheDocument();
    expect(log).toHaveBeenCalledWith(expect.stringContaining('[Analytics] User interacted with Performance Optimization'));
  });
});

describe('Unhappy path', () => {
  it('shows a loading indicator while data is fetched', async () => {
    let resolve;
    api.fetchTasks.mockReturnValue(new Promise((r) => { resolve = r; }));
    render(<App />);
    expect(screen.getByText(/loading performance data/i)).toBeInTheDocument();
    await act(async () => resolve(sample));
    expect(screen.queryByText(/loading performance data/i)).not.toBeInTheDocument();
  });

  it('shows a retry option when the connection fails', async () => {
    const user = userEvent.setup();
    api.fetchTasks.mockRejectedValueOnce(new Error('You are offline.'));
    render(<App />);
    expect(await screen.findByRole('alert')).toHaveTextContent('You are offline.');
    await user.click(screen.getByRole('button', { name: /try again/i }));
    expect(await screen.findByText('Compress hero images')).toBeInTheDocument();
  });

  it('shows "No data found" for an empty list', async () => {
    api.fetchTasks.mockResolvedValue([]);
    render(<App />);
    expect(await screen.findByText('No data found')).toBeInTheDocument();
  });

  it('shows "No data found" for an empty search result', async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByText('Compress hero images');
    await user.type(screen.getByLabelText(/search tasks/i), 'zzzz');
    expect(screen.getByText('No data found')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /clear search and filter/i }));
    expect(screen.getByText('Compress hero images')).toBeInTheDocument();
  });

  it('blocks an empty submission and marks invalid fields', async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByText('Compress hero images');
    await user.click(screen.getByRole('button', { name: /add task/i }));
    expect(api.createTask).not.toHaveBeenCalled();
    expect(screen.getByLabelText(/task title/i)).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText(/category/i)).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText(/current load time/i)).toHaveAttribute('aria-invalid', 'true');
  });

  it('rejects a target that is slower than the current load time', async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByText('Compress hero images');
    await user.type(screen.getByLabelText(/task title/i), 'Valid title');
    await user.selectOptions(screen.getByLabelText(/category/i), 'Fonts');
    await user.type(screen.getByLabelText(/current load time/i), '1000');
    await user.type(screen.getByLabelText(/target load time/i), '2000');
    await user.click(screen.getByRole('button', { name: /add task/i }));
    expect(api.createTask).not.toHaveBeenCalled();
    expect(screen.getByText(/target must be faster/i)).toBeInTheDocument();
  });

  it('warns the user when offline', async () => {
    vi.spyOn(window.navigator, 'onLine', 'get').mockReturnValue(false);
    render(<App />);
    expect(screen.getByText(/you are offline/i)).toBeInTheDocument();
    await screen.findByText('Compress hero images');
  });
});

describe('Accessibility', () => {
  it('gives every button and form control an accessible name', async () => {
    render(<App />);
    await screen.findByText('Compress hero images');
    screen.getAllByRole('button').forEach((el) => expect(el).toHaveAccessibleName());
    screen.getAllByRole('combobox').forEach((el) => expect(el).toHaveAccessibleName());
    screen.getAllByRole('textbox').forEach((el) => expect(el).toHaveAccessibleName());
    screen.getAllByRole('spinbutton').forEach((el) => expect(el).toHaveAccessibleName());
  });
});
