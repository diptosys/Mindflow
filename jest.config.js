module.exports = {
  preset: 'jest-expo',
  setupFiles: ['<rootDir>/jest.setup.js'],
  moduleNameMapper: {
    '\\.(mp3|wav|m4a|ogg)$': '<rootDir>/test/audioFileStub.js',
  },
};
