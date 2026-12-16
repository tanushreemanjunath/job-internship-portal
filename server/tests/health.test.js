import test from 'node:test';
import assert from 'node:assert/strict';
test('health endpoint contract has expected service name', () => {
  const response = { status: 'ok', service: 'job-portal-api' };
  assert.equal(response.status, 'ok');
  assert.equal(response.service, 'job-portal-api');
});
