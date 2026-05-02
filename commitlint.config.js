/**
 * Commitlint configuration with Russian (Cyrillic) language support.
 *
 * Uses a custom plugin to check that the subject starts with a lowercase letter,
 * including Unicode/Cyrillic characters — the built-in subject-case rule does not
 * handle non-Latin scripts reliably.
 */

const startsLowercase = {
  rules: {
    'subject-starts-lowercase': (parsed) => {
      const { subject } = parsed;
      if (!subject || subject.trim() === '') return [true];
      const first = subject.trimStart()[0];
      // Accept if the first character is lowercase (handles any Unicode script)
      if (first === first.toLowerCase() && first !== first.toUpperCase()) {
        return [true];
      }
      return [false, 'subject must start with a lowercase letter'];
    },
  },
};

module.exports = {
  extends: ['@commitlint/config-conventional'],
  plugins: [startsLowercase],
  rules: {
    'type-enum': [
      2,
      'always',
      [
        'feat',
        'fix',
        'docs',
        'style',
        'refactor',
        'perf',
        'test',
        'build',
        'ci',
        'chore',
        'revert',
      ],
    ],
    'scope-case': [2, 'always', 'lower-case'],
    // Disable the built-in subject-case — our custom rule handles Unicode/Cyrillic
    'subject-case': [0],
    'subject-starts-lowercase': [2, 'always'],
    'subject-full-stop': [2, 'never', '.'],
    'subject-empty': [2, 'never'],
    'subject-max-length': [2, 'always', 100],
    'header-max-length': [2, 'always', 100],
    'body-leading-blank': [2, 'always'],
    'footer-leading-blank': [2, 'always'],
  },
  parserPreset: {
    parserOpts: {
      headerPattern: /^(\w*)(?:\((\w+)\))?!?: (.+)$/u,
      breakingHeaderPattern: /^(\w*)(?:\((\w+)\))?!: (.+)$/u,
    },
  },
};
