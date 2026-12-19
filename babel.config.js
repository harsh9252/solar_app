const fs = require('fs');
const path = require('path');

function loadDotEnv() {
  const envPath = path.resolve(__dirname, '.env');
  const vars = {};
  if (!fs.existsSync(envPath)) return vars;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let val = trimmed.slice(eqIndex + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    vars[key] = val;
  }
  return vars;
}

function inlineExpoPublicEnvPlugin({ types: t }) {
  const envVars = loadDotEnv();
  return {
    visitor: {
      MemberExpression(memberPath) {
        const node = memberPath.node;
        if (
          !node.computed &&
          t.isMemberExpression(node.object) &&
          t.isIdentifier(node.object.object, { name: 'process' }) &&
          t.isIdentifier(node.object.property, { name: 'env' }) &&
          t.isIdentifier(node.property) &&
          node.property.name.startsWith('EXPO_PUBLIC_')
        ) {
          const val = process.env[node.property.name] ?? envVars[node.property.name];
          if (typeof val === 'string') {
            memberPath.replaceWith(t.stringLiteral(val));
          }
        }
      },
    },
  };
}

module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: process.env.JEST_WORKER_ID ? [] : [inlineExpoPublicEnvPlugin],
};
