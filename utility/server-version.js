import { coerce } from 'semver'

/**
 * Version requests by server URL, so that every server is asked
 * at most once per process, however many commands need to know
 * @type {Map<String, Promise<String>>}
 */
const versionRequests = new Map()

/**
 * Get the version of the eXist-db instance the client is connected to
 * @param {NodeExist.BoundModules} db bound NodeExist modules
 * @returns {Promise<String>} the version string the server reports, e.g. "6.4.1"
 */
export function getServerVersion (db) {
  const { server } = db.connection
  if (!versionRequests.has(server)) {
    const request = db.server.version()
    // a failed request must not be cached, a later call may succeed
    request.catch(() => versionRequests.delete(server))
    versionRequests.set(server, request)
  }
  return versionRequests.get(server)
}

/**
 * Get the major version of the eXist-db instance the client is connected to
 * @param {NodeExist.BoundModules} db bound NodeExist modules
 * @returns {Promise<Number>} the major version, e.g. 6
 */
export async function getServerMajorVersion (db) {
  const version = await getServerVersion(db)
  const parsed = coerce(version)
  if (!parsed) {
    throw Error(`Could not read the server version "${version}"`)
  }
  return parsed.major
}
