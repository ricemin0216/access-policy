'use strict';

var PLACEHOLDER = /\$\{([^}]+)\}/g;
var SAFE_PATH = /^[A-Za-z_$][A-Za-z0-9_$]*(\.[A-Za-z_$][A-Za-z0-9_$]*)*$/;
var FORBIDDEN_KEYS = { '__proto__': true, 'prototype': true, 'constructor': true };

function resolvePath(data, path) {
  var parts = path.split('.');
  var value = data;

  for (var i = 0; i < parts.length; i++) {
    var key = parts[i];
    if (FORBIDDEN_KEYS[key] || value === null || typeof value !== 'object' ||
        !Object.prototype.hasOwnProperty.call(value, key)) {
      return undefined;
    }
    value = value[key];
  }

  return value;
}

function template(literal, data) {
  return literal.replace(PLACEHOLDER, function (match, expression) {
    var path = expression.trim();
    if (!SAFE_PATH.test(path)) {
      return 'undefined';
    }

    var value = resolvePath(data, path);
    if (value === undefined) {
      return 'undefined';
    }

    // Keep the substituted text valid inside the JSON string literal that
    // surrounds the ${...} placeholder; never evaluate arbitrary JS.
    return JSON.stringify(String(value)).slice(1, -1);
  });
}

function encodeStatements(statements, data) {
  if (!statements) {
    throw new SyntaxError('Must include statements to encode');
  }

  if (!data) {
    return statements;
  }

  var output = template(JSON.stringify(statements), data);
  output = JSON.parse(output);

  Object.defineProperty(output, 'encoded', {
    __proto__: null,
    value: true
  });

  return output;
}

module.exports = encodeStatements;
