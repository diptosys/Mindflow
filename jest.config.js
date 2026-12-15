module.exports = {
  preset: 'jest-expo',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  moduleNameMapper: {
    '\\.(mp3|wav|m4a|ogg)$': '<rootDir>/test/audioFileStub.js',
  },
};
