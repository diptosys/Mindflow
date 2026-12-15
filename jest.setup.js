jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('expo-audio', () => require('./test/mockExpoAudio'));

// Every test starts with no saved data, so tests don't depend on the order they run in.
beforeEach(() => {
  const storage = require('@react-native-async-storage/async-storage');
  return (storage.default ?? storage).clear();
});
