import { useState, useCallback } from 'react';

interface FilterInputProps {
  onFilterChange: (filter: string) => void;
}

export function FilterInput({ onFilterChange }: FilterInputProps) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
    setError('');
  }, []);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    onFilterChange(value);
  }, [value, onFilterChange]);

  const handleClear = useCallback(() => {
    setValue('');
    setError('');
    onFilterChange('');
  }, [onFilterChange]);

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 8, padding: '8px 0' }}>
      <input
        type="text"
        value={value}
        onChange={handleChange}
        placeholder='e.g. level = "error" AND timestamp > 1000'
        style={{ flex: 1, padding: '6px 10px', fontFamily: 'monospace', fontSize: 14 }}
      />
      <button type="submit">Apply</button>
      <button type="button" onClick={handleClear}>Clear</button>
      {error && <span style={{ color: 'red', alignSelf: 'center' }}>{error}</span>}
    </form>
  );
}
