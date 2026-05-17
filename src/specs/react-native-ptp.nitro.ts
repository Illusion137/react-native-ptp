import type { HybridObject } from 'react-native-nitro-modules'

export interface PeerInfo {
  peerId: string
  displayName: string
  discoveryInfo: Record<string, string>
}

export interface PTP extends HybridObject<{ ios: 'swift'; android: 'kotlin' }> {
  // Event callbacks — set these before calling initialize()
  onPeerFound?: (peer: PeerInfo) => void
  onPeerLost?: (peerId: string) => void
  onInvitationReceived?: (peer: PeerInfo) => void
  onConnectionStateChanged?: (peerId: string, state: string) => void
  onMessageReceived?: (peerId: string, message: string) => void
  onError?: (error: string) => void

  // Must call before any other method. displayName is shown to nearby peers.
  initialize(displayName: string): void

  // --- Advertising (host side) ---
  // discoveryInfo is broadcast to browsers before any connection (max ~400 bytes total)
  startAdvertising(serviceType: string, discoveryInfo: Record<string, string>): void
  stopAdvertising(): void

  // --- Browsing (client side) ---
  // serviceType must exactly match the host's serviceType
  startBrowsing(serviceType: string): void
  stopBrowsing(): void

  // --- Connection ---
  // Send an invite to a discovered peer. context is passed to the host's onInvitationReceived.
  invitePeer(peerId: string, context: string, timeout: number): void
  acceptInvitation(peerId: string): void
  declineInvitation(peerId: string): void
  // Note: MPC has no per-peer disconnect; this signals the peer then disconnects the session.
  disconnectPeer(peerId: string): void
  disconnectAll(): void

  // --- Messaging ---
  // Returns false if peer is not connected or send fails.
  sendMessage(peerId: string, message: string): boolean
  broadcastMessage(message: string): void

  // --- State ---
  // Returns 'notConnected' | 'connecting' | 'connected'
  getPeerState(peerId: string): string
  getConnectedPeers(): PeerInfo[]

  // Tears down session, advertisers, and browsers.
  destroy(): void
}
