'use strict';

/**
 * ESLint rule: no-native-fetch
 *
 * Prohibits:
 *  1. Direct use of native `fetch()` in frontend/ — use fetchJSON or fetchResponse instead
 *  2. Using fetchJSON/fetchResponse without importing them from @introductory-assignment/common
 *  3. Locally defining a function named fetchJSON or fetchResponse (shadowing the wrapper)
 */

const COMMON_PKG = '@introductory-assignment/common';
const WRAPPER_NAMES = new Set(['fetchJSON', 'fetchResponse']);

module.exports = {
  meta: {
    type: 'problem',
    docs: {
      description: `Prohibit native fetch; use fetchJSON or fetchResponse from ${COMMON_PKG}`,
      recommended: true,
    },
    messages: {
      noNativeFetch:
        'Do not use native fetch(). Use fetchJSON or fetchResponse from @introductory-assignment/common instead.',
      missingImport:
        "'{{name}}' must be imported from '@introductory-assignment/common' before use.",
      localDefinition:
        "Do not define '{{name}}' locally. Import it from '@introductory-assignment/common'.",
    },
    schema: [],
  },

  create(context) {
    // Only enforce inside frontend/ directory
    const filename = context.getFilename();
    if (!filename.includes('/frontend/')) {
      return {};
    }

    // Track which wrapper names are properly imported from the common package
    const importedFromCommon = new Set();

    // Track wrapper names defined locally (function declarations or variable declarators)
    const locallyDefined = new Set();

    return {
      // Collect imports
      ImportDeclaration(node) {
        if (node.source.value === COMMON_PKG) {
          for (const specifier of node.specifiers) {
            if (
              specifier.type === 'ImportSpecifier' &&
              WRAPPER_NAMES.has(specifier.imported.name)
            ) {
              importedFromCommon.add(specifier.local.name);
            }
          }
        }
      },

      // Detect local (re)definitions of fetchJSON / fetchResponse
      FunctionDeclaration(node) {
        if (node.id && WRAPPER_NAMES.has(node.id.name)) {
          locallyDefined.add(node.id.name);
          context.report({
            node,
            messageId: 'localDefinition',
            data: { name: node.id.name },
          });
        }
      },

      VariableDeclarator(node) {
        if (
          node.id.type === 'Identifier' &&
          WRAPPER_NAMES.has(node.id.name) &&
          node.init &&
          (node.init.type === 'ArrowFunctionExpression' ||
            node.init.type === 'FunctionExpression')
        ) {
          locallyDefined.add(node.id.name);
          context.report({
            node,
            messageId: 'localDefinition',
            data: { name: node.id.name },
          });
        }
      },

      // Detect call expressions
      CallExpression(node) {
        if (node.callee.type !== 'Identifier') return;

        const name = node.callee.name;

        // Always forbid native fetch()
        if (name === 'fetch') {
          context.report({ node, messageId: 'noNativeFetch' });
          return;
        }

        // fetchJSON / fetchResponse must be imported from common (not locally defined)
        if (WRAPPER_NAMES.has(name)) {
          if (!importedFromCommon.has(name)) {
            context.report({
              node,
              messageId: 'missingImport',
              data: { name },
            });
          }
        }
      },
    };
  },
};
