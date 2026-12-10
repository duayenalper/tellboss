import assert from 'node:assert/strict'
import { test } from 'node:test'
import { resolveIosApiOrigin } from './ios-api-origin.ts'

test('HTTPS origin is explicit and normalized', () => {
  assert.equal(resolveIosApiOrigin('https://api.staging.example.test'), 'https://api.staging.example.test')
  assert.equal(resolveIosApiOrigin('https://api.staging.example.test:8443/'), 'https://api.staging.example.test:8443')
})
for (const value of [undefined, '', ' http://example.test ', 'http://example.test', '/v1', 'https://api.example.test/v1',
  'https://api.example.test?debug=1', 'https://api.example.test#route', 'https://user:password@api.example.test', 'capacitor://localhost']) {
  test('invalid configuration fails closed: ' + (value === undefined ? 'missing' : value), () => {
    assert.throws(() => resolveIosApiOrigin(value))
  })
}
