module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // Temporarily disabled due to worklets plugin error
      // 'react-native-reanimated/plugin'
    ],
  };
};
