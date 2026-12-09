import { render, screen } from '@testing-library/react';
import App from './App';

test('renders the city search and empty forecast', () => {
  render(<App />);
  expect(screen.getByRole('combobox', { name: /search for a city/i })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /find your local forecast/i })).toBeInTheDocument();
});
