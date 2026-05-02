'use strict';

/**
 * babel-plugin-memoize
 *
 * Memoizes top-level functions preceded by a "// @memoized" leading comment.
 * A @memoized comment inside a function body is ignored (does not memoize nested functions).
 *
 * Supports: FunctionDeclaration, ArrowFunctionExpression, FunctionExpression
 * assigned to a variable.
 *
 * Generated identifiers:
 *   _cache_<name>    — Map used as the cache
 *   _original_<name> — the original unwrapped function
 */

module.exports = function memoizePlugin({ types: t }) {
  function hasMemoizedComment(node) {
    const comments = node.leadingComments;
    if (!comments || comments.length === 0) return false;
    const last = comments[comments.length - 1];
    return /^\s*@memoized\s*$/.test(last.value);
  }

  function isTopLevel(path) {
    return path.parent.type === 'Program';
  }

  function buildCacheKey(params) {
    return t.callExpression(
      t.memberExpression(t.identifier('JSON'), t.identifier('stringify')),
      [t.arrayExpression(params.map((p) => t.identifier(p.name)))]
    );
  }

  function buildWrapperBody(params, originalId, cacheId) {
    const keyDecl = t.variableDeclaration('const', [
      t.variableDeclarator(t.identifier('_key'), buildCacheKey(params)),
    ]);

    const cacheCheck = t.ifStatement(
      t.callExpression(t.memberExpression(cacheId, t.identifier('has')), [
        t.identifier('_key'),
      ]),
      t.returnStatement(
        t.callExpression(t.memberExpression(cacheId, t.identifier('get')), [
          t.identifier('_key'),
        ])
      )
    );

    const resultDecl = t.variableDeclaration('const', [
      t.variableDeclarator(
        t.identifier('_result'),
        t.callExpression(originalId, params.map((p) => t.identifier(p.name)))
      ),
    ]);

    const cacheSet = t.expressionStatement(
      t.callExpression(t.memberExpression(cacheId, t.identifier('set')), [
        t.identifier('_key'),
        t.identifier('_result'),
      ])
    );

    return t.blockStatement([
      keyDecl,
      cacheCheck,
      resultDecl,
      cacheSet,
      t.returnStatement(t.identifier('_result')),
    ]);
  }

  function transformFunctionDeclaration(path, name, params, originalBody) {
    const cacheId = t.identifier(`_cache_${name}`);
    const originalId = t.identifier(`_original_${name}`);

    path.replaceWithMultiple([
      t.variableDeclaration('const', [
        t.variableDeclarator(cacheId, t.newExpression(t.identifier('Map'), [])),
      ]),
      t.functionDeclaration(originalId, params, originalBody),
      t.functionDeclaration(
        t.identifier(name),
        params,
        buildWrapperBody(params, originalId, cacheId)
      ),
    ]);
  }

  function transformVariableDeclaration(path, name, params, initNode) {
    const cacheId = t.identifier(`_cache_${name}`);
    const originalId = t.identifier(`_original_${name}`);

    path.replaceWithMultiple([
      t.variableDeclaration('const', [
        t.variableDeclarator(cacheId, t.newExpression(t.identifier('Map'), [])),
      ]),
      t.variableDeclaration('const', [
        t.variableDeclarator(originalId, t.cloneNode(initNode, true)),
      ]),
      t.variableDeclaration('const', [
        t.variableDeclarator(
          t.identifier(name),
          t.functionExpression(null, params, buildWrapperBody(params, originalId, cacheId))
        ),
      ]),
    ]);
  }

  return {
    visitor: {
      FunctionDeclaration(path) {
        if (!isTopLevel(path)) return;
        if (!hasMemoizedComment(path.node)) return;
        const name = path.node.id && path.node.id.name;
        if (!name) return;
        transformFunctionDeclaration(path, name, path.node.params, path.node.body);
      },

      VariableDeclaration(path) {
        if (!isTopLevel(path)) return;
        if (!hasMemoizedComment(path.node)) return;

        const decl = path.node.declarations[0];
        if (!decl || decl.id.type !== 'Identifier') return;

        const name = decl.id.name;
        const init = decl.init;
        if (
          !init ||
          (init.type !== 'ArrowFunctionExpression' && init.type !== 'FunctionExpression')
        ) {
          return;
        }

        transformVariableDeclaration(path, name, init.params, init);
      },
    },
  };
};
