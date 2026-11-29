module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    // Strip console.* (except error/warn) from production bundles.
    env: {
      production: {
        plugins: [['transform-remove-console', {exclude: ['error', 'warn']}]],
      },
    },
  };
};
