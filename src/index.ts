import { NitroModules } from 'react-native-nitro-modules'
import type { PTP } from './specs/react-native-ptp.nitro'

export type { PTP, PeerInfo } from './specs/react-native-ptp.nitro'
export type PeerState = 'notConnected' | 'connecting' | 'connected'

export function createPTP(): PTP {
  return NitroModules.createHybridObject<PTP>('ReactNativePtp')
}
