module.exports = {
  preset: 'jest-expo',
  // On an empty cache the screen tests spend far longer than 5 s compiling.
  testTimeout: 120000,
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  moduleNameMapper: {
    '\\.(mp3|wav|m4a|ogg)$': '<rootDir>/test/audioFileStub.js',
  },
};
