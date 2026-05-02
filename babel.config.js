const isProd = process.env.NODE_ENV === 'production';

module.exports = {
  presets: [
    ['@babel/preset-env', { targets: { node: 'current' } }],
    '@babel/preset-typescript',
    ['@babel/preset-react', { runtime: 'automatic' }],
  ],
  plugins: isProd
    ? [
        './babel-plugins/babel-plugin-memoize.js',
        './babel-plugins/babel-plugin-remove-debug.js',
      ]
    : [],
};
