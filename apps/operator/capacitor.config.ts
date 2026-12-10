import type { CapacitorConfig } from '@capacitor/cli'

// Local development identifier only; no Apple registration or signing implied.
// M03-B defines the HTTPS API and native session contract.
const config: CapacitorConfig = {
  appId: 'com.tellboss.operator.dev',
  appName: 'TellBoss Operator',
  webDir: 'dist-ios',
  // Session transport must be approved on Mac before enabling native networking.
  plugins: { CapacitorHttp: { disabled: true }, CapacitorCookies: { disabled: true } },
}

export default config
