import { readFileSync } from 'node:fs'
import { test } from 'tape'
import { isSupported } from '../../../utility/node-version.js'

// test against the actual supported range (single source of truth)
const { engines } = JSON.parse(
  readFileSync(new URL('../../../package.json', import.meta.url)))

test('isSupported with the engines.node range from package.json', function (t) {
  t.test('rejects Node.js versions below 22.19.0', function (st) {
    st.notOk(isSupported('18.19.0', engines.node), '18.19.0 is not supported')
    st.notOk(isSupported('20.19.0', engines.node), '20.19.0 is not supported')
    st.notOk(isSupported('22.18.0', engines.node), '22.18.0 is not supported')
    st.end()
  })

  t.test('accepts 22.19.0 and later', function (st) {
    st.ok(isSupported('22.19.0', engines.node), '22.19.0 is supported')
    st.ok(isSupported('24.0.0', engines.node), '24.0.0 is supported')
    st.ok(isSupported('26.0.0', engines.node), '26.0.0 is supported')
    st.end()
  })
})
