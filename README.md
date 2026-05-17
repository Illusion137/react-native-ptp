# react-native-ptp

Local peer-to-peer networking for React Native via Apple's [MultipeerConnectivity](https://developer.apple.com/documentation/multipeerconnectivity) framework. Devices discover each other over Bluetooth and peer-to-peer WiFi without any internet connection or server.

Built with [Nitro Modules](https://github.com/mrousavy/nitro) — requires the New Architecture.

> **Android:** All methods are silent no-ops. MultipeerConnectivity is iOS only.

---

## Requirements

- iOS 15+
- React Native 0.75+ (New Architecture)
- `react-native-nitro-modules` peer dependency

## Installation

```sh
yarn add react-native-ptp react-native-nitro-modules
cd ios && pod install
```

---

## API

### Setup

```ts
import { createPTP } from 'react-native-ptp'

const ptp = createPTP()
```

Each call to `createPTP()` returns a new session instance. Create one per active session and call `destroy()` when done.

### `initialize(displayName: string)`

Must be called before anything else. `displayName` is shown to nearby peers during discovery.

```ts
ptp.initialize('Alice')
```

### Advertising (host)

```ts
// discoveryInfo is broadcast to browsers before connecting (~400 bytes max)
ptp.startAdvertising('my-service-type', { username: 'alice', version: '1' })
ptp.stopAdvertising()
```

### Browsing (guest)

```ts
// serviceType must exactly match the host's
ptp.startBrowsing('my-service-type')
ptp.stopBrowsing()
```

### Connection

```ts
// Guest invites a discovered peer
ptp.invitePeer(peer.peerId, '', 30) // context string, timeout in seconds

// Host accepts or declines via onInvitationReceived
ptp.acceptInvitation(peerId)
ptp.declineInvitation(peerId)

ptp.disconnectPeer(peerId) // signals peer then disconnects session
ptp.disconnectAll()
```

> **Note:** MultipeerConnectivity has no per-peer disconnect API. `disconnectPeer` signals the remote peer with an internal message then drops the entire session. For two-device sessions this is equivalent.

### Messaging

```ts
ptp.sendMessage(peerId, 'hello')   // returns false if peer not connected
ptp.broadcastMessage('hello')      // sends to all connected peers
```

Messages are delivered reliably and in order.

### State

```ts
ptp.getPeerState(peerId)   // 'notConnected' | 'connecting' | 'connected'
ptp.getConnectedPeers()    // PeerInfo[]
```

### Cleanup

```ts
ptp.destroy() // tears down session, advertiser, and browser
```

---

## Events

Set callback properties before calling `initialize`.

```ts
ptp.onPeerFound              = (peer: PeerInfo) => {}
ptp.onPeerLost               = (peerId: string) => {}
ptp.onInvitationReceived     = (peer: PeerInfo) => {}
ptp.onConnectionStateChanged = (peerId: string, state: string) => {}
ptp.onMessageReceived        = (peerId: string, message: string) => {}
ptp.onError                  = (error: string) => {}
```

### `PeerInfo`

```ts
interface PeerInfo {
  peerId: string                      // stable UUID assigned at discovery time
  displayName: string                 // the displayName passed to initialize()
  discoveryInfo: Record<string, string>
}
```

---

## Synchronized playback example

For music sync, include a target timestamp in commands so both devices act at the same moment regardless of delivery delay.

```ts
const RTT_MS = 80 // measure with a ping/pong on session start

function sendPlay(position: number) {
  ptp.broadcastMessage(JSON.stringify({
    cmd: 'play',
    position,
    executeAt: Date.now() + RTT_MS,
  }))
}

ptp.onMessageReceived = (_peerId, message) => {
  const { cmd, position, executeAt } = JSON.parse(message)
  const delay = Math.max(0, executeAt - Date.now())
  setTimeout(() => {
    if (cmd === 'play')  player.play(position)
    if (cmd === 'pause') player.pause()
    if (cmd === 'seek')  player.seek(position)
  }, delay)
}
```

---

## Info.plist

Add these keys or the app will crash on first use:

```xml
<key>NSLocalNetworkUsageDescription</key>
<string>Used to connect with nearby listeners.</string>
<key>NSBonjourServices</key>
<array>
  <string>_my-service-type._tcp</string>
  <string>_my-service-type._udp</string>
</array>
```

Replace `my-service-type` with the string you pass to `startAdvertising`/`startBrowsing`.

---

## Service type rules

MultipeerConnectivity enforces a specific format:

- Max 15 characters
- Lowercase letters, numbers, and hyphens only
- Must start with a letter, cannot start or end with a hyphen

✅ `illusi-sync` &nbsp;&nbsp; ✅ `music1` &nbsp;&nbsp; ❌ `My_Service` &nbsp;&nbsp; ❌ `-sync`
