/* global jest */
// AsyncStorage is a native module, and there is no native side under Jest: left
// alone it resolves to null and every suite that touches persistence dies on
// import rather than on an assertion. The package ships this mock for exactly
// this reason - it keeps the store in memory with the real async signatures.
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
