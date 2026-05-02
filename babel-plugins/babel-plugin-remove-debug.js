'use strict';

/**
 * babel-plugin-remove-debug
 *
 * Removes debug code from production builds unless marked with "// @debug".
 *
 * Removes:
 *   - console.log / console.debug / console.info / console.trace (statements and expressions)
 *   - debugger statements
 *   - if (isDebug) / if (isDev) / if (window.__DEBUG__) blocks
 *
 * Preserves anything with a leading "// @debug" comment.
 */

const REMOVABLE_CONSOLE_METHODS = new Set(['log', 'debug', 'info', 'trace']);
const DEBUG_CONDITION_NAMES = new Set(['isDebug', 'isDev']);

module.exports = function removeDebugPlugin({ types: t }) {
  function hasDebugComment(node) {
    const comments = node.leadingComments;
    if (!comments || comments.length === 0) return false;
    const last = comments[comments.length - 1];
    return /^\s*@debug\s*$/.test(last.value);
  }

  function isDebugCondition(node) {
    if (t.isIdentifier(node) && DEBUG_CONDITION_NAMES.has(node.name)) return true;
    if (
      t.isMemberExpression(node) &&
      t.isIdentifier(node.object, { name: 'window' }) &&
      t.isIdentifier(node.property, { name: '__DEBUG__' })
    ) {
      return true;
    }
    return false;
  }

  function isRemovableConsoleCall(node) {
    return (
      t.isCallExpression(node) &&
      t.isMemberExpression(node.callee) &&
      t.isIdentifier(node.callee.object, { name: 'console' }) &&
      t.isIdentifier(node.callee.property) &&
      REMOVABLE_CONSOLE_METHODS.has(node.callee.property.name)
    );
  }

  return {
    visitor: {
      // Statement-level: console.log(...); — remove the whole statement
      ExpressionStatement(path) {
        if (!isRemovableConsoleCall(path.node.expression)) return;
        if (hasDebugComment(path.node)) return;
        path.remove();
      },

      // Expression-level: foo() || console.log(...) — replace call with void 0
      CallExpression(path) {
        if (!isRemovableConsoleCall(path.node)) return;
        // Already handled as ExpressionStatement above; skip to avoid double work
        if (path.parent.type === 'ExpressionStatement') return;
        // Check @debug on the nearest statement ancestor
        let stmtPath = path.findParent((p) => p.isStatement());
        if (stmtPath && hasDebugComment(stmtPath.node)) return;
        path.replaceWith(t.unaryExpression('void', t.numericLiteral(0)));
      },

      // Remove debugger statements
      DebuggerStatement(path) {
        if (hasDebugComment(path.node)) return;
        path.remove();
      },

      // Remove if (isDebug) / if (isDev) / if (window.__DEBUG__) blocks
      IfStatement(path) {
        if (!isDebugCondition(path.node.test)) return;
        if (hasDebugComment(path.node)) return;
        path.remove();
      },
    },
  };
};
