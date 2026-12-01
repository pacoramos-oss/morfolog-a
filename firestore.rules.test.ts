import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
const blueprintPath = path.resolve(process.cwd(), 'firebase-blueprint.json');
const rulesContent = fs.readFileSync(rulesPath, 'utf8');
const blueprint = JSON.parse(fs.readFileSync(blueprintPath, 'utf8'));

test('firestore.rules enforces Eight Pillars and covers all blueprint collections', () => {
  // 1. Default deny catch-all at top
  assert.match(rulesContent, /match \/\{document=\*\*\} \{\s*allow read, write: if false;\s*\}/);

  // 2. Blueprint collections have dedicated match blocks
  assert.ok(blueprint.firestore['/users/{userId}']);
  assert.ok(blueprint.firestore['/users/{userId}/sessions/{sessionId}']);
  assert.match(rulesContent, /match \/users\/\{userId\}/);
  assert.match(rulesContent, /match \/sessions\/\{sessionId\}/);

  // 3. No blanket signed-in reads or client delegation
  assert.doesNotMatch(rulesContent, /allow (read|get|list): if isSignedIn\(\);/);
  assert.match(rulesContent, /allow list: if false;/);
  assert.match(rulesContent, /existing\(\)\.uid == request\.auth\.uid/);

  // 4. Email verification & path variable hardening
  assert.match(rulesContent, /request\.auth\.token\.email_verified == true/);
  assert.match(rulesContent, /isValidId\(userId\)/);
  assert.match(rulesContent, /isValidId\(sessionId\)/);

  // 5. Validation helpers wrap every create and update
  assert.match(rulesContent, /isValidUserAccount\(incoming\(\)\)/);
  assert.match(rulesContent, /isValidStudySession\(incoming\(\), sessionId\)/);

  // 6. Terminal state locking & temporal integrity
  assert.match(rulesContent, /existing\(\)\.status != 'completed'/);
  assert.match(rulesContent, /incoming\(\)\.updatedAt == request\.time/);
  assert.match(rulesContent, /incoming\(\)\.startedAt == request\.time/);
});

test('blueprint regex and length constraints match rules verbatim', () => {
  const uidPattern = blueprint.entities.UserAccount.properties.uid.pattern;
  assert.equal(uidPattern, '^[a-zA-Z0-9_\\-]+$');
  assert.ok(rulesContent.includes('^[a-zA-Z0-9_\\\\-]+$'));
  assert.equal(blueprint.entities.UserAccount.properties.displayName.maxLength, 100);
  assert.equal(blueprint.entities.UserAccount.properties.email.maxLength, 200);
  assert.equal(blueprint.entities.StudySession.properties.lastActivitySummary.maxLength, 160);
});
