import { test } from 'tape'
import { getServerVersion, getServerMajorVersion } from '../../../utility/server-version.js'

function fakeDb (server, versions) {
  const db = {
    calls: 0,
    connection: { server },
    server: {
      version () {
        const version = versions[db.calls++]
        return version instanceof Error ? Promise.reject(version) : Promise.resolve(version)
      }
    }
  }
  return db
}

test('asks each server once', async function (t) {
  const first = fakeDb('https://first.test/exist/xmlrpc', ['6.4.1'])
  const again = fakeDb('https://first.test/exist/xmlrpc', ['4.10.0'])
  const second = fakeDb('https://second.test/exist/xmlrpc', ['4.10.0'])

  t.equal(await getServerVersion(first), '6.4.1')
  t.equal(await getServerVersion(first), '6.4.1')
  t.equal(first.calls, 1, 'one request for repeated calls')
  t.equal(await getServerVersion(again), '6.4.1', 'cached by server URL, not by client')
  t.equal(again.calls, 0)
  t.equal(await getServerVersion(second), '4.10.0', 'other servers are asked themselves')
})

test('does not cache a failed request', async function (t) {
  const db = fakeDb('https://flaky.test/exist/xmlrpc', [Error('ECONNRESET'), '5.4.1'])
  await getServerVersion(db).then(
    () => t.fail('should reject'),
    error => t.equal(error.message, 'ECONNRESET'))
  t.equal(await getServerVersion(db), '5.4.1')
  t.equal(db.calls, 2)
})

test('major version', async function (t) {
  t.equal(await getServerMajorVersion(fakeDb('https://release.test', ['6.4.1'])), 6)
  t.equal(await getServerMajorVersion(fakeDb('https://beta.test', ['7.0.0-beta5'])), 7)
  t.equal(await getServerMajorVersion(fakeDb('https://snapshot.test', ['7.0.0-SNAPSHOT'])), 7)
  await getServerMajorVersion(fakeDb('https://odd.test', ['unknown'])).then(
    () => t.fail('should reject'),
    error => t.equal(error.message, 'Could not read the server version "unknown"'))
})
