#!/bin/sh
# Runs every test with the JavaScript engine built into macOS.
cd "$(dirname "$0")/.." || exit 1
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
"$JSC" js/engine.js js/party.js tests/rules.js || exit 1
[ -f js/ai.js ] && { "$JSC" js/engine.js js/ai.js tests/simulate.js || exit 1; }
exit 0
