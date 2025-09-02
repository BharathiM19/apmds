import React from 'react';
import { Language } from '../types';
import { LANGUAGES } from '../constants';

interface LanguageSelectorProps {
  selectedLanguage: Language;
  onSelectLanguage: (language: Language) => void;
  disabled: boolean;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({ selectedLanguage, onSelectLanguage, disabled }) => {
  const handleSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const langCode = e.target.value;
    const lang = LANGUAGES.find(l => l.code === langCode);
    if (lang) {
      onSelectLanguage(lang);
    }
  };

  return (
    <div className="w-full sm:w-auto">
      <label htmlFor="language-select" className="sr-only">Select Language</label>
      <select
        id="language-select"
        value={selectedLanguage.code}
        onChange={handleSelect}
        disabled={disabled}
        className="w-full px-4 py-2.5 text-base text-white bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all disabled:opacity-50"
      >
        {LANGUAGES.map(lang => (
          <option key={lang.code} value={lang.code} className="bg-gray-700 text-white">
            {lang.name}
          </option>
        ))}
      </select>
    </div>
  );
};