const CHAR_STORAGE_KEY = 'escaperoute101_character_v1';

export function loadSavedCharacter(fallback) {
  try {
    const raw = localStorage.getItem(CHAR_STORAGE_KEY);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}

export function saveCharacter(character) {
  try {
    localStorage.setItem(CHAR_STORAGE_KEY, JSON.stringify(character));
  } catch (err) {
    console.warn('Could not save character to localStorage:', err);
  }
  return character;
}
