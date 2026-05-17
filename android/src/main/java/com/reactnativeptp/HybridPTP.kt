package com.reactnativeptp

import com.margelo.nitro.reactnativeptp.HybridPTPSpec
import com.margelo.nitro.reactnativeptp.PeerInfo

// Android stub — MultipeerConnectivity is iOS only.
// All methods are no-ops; use Platform.OS checks in JS before calling.
class HybridPTP : HybridPTPSpec() {

    override var onPeerFound: ((peer: PeerInfo) -> Unit)? = null
    override var onPeerLost: ((peerId: String) -> Unit)? = null
    override var onInvitationReceived: ((peer: PeerInfo) -> Unit)? = null
    override var onConnectionStateChanged: ((peerId: String, state: String) -> Unit)? = null
    override var onMessageReceived: ((peerId: String, message: String) -> Unit)? = null
    override var onError: ((error: String) -> Unit)? = null

    override fun initialize(displayName: String) = Unit
    override fun startAdvertising(serviceType: String, discoveryInfo: Map<String, String>) = Unit
    override fun stopAdvertising() = Unit
    override fun startBrowsing(serviceType: String) = Unit
    override fun stopBrowsing() = Unit
    override fun invitePeer(peerId: String, context: String, timeout: Double) = Unit
    override fun acceptInvitation(peerId: String) = Unit
    override fun declineInvitation(peerId: String) = Unit
    override fun disconnectPeer(peerId: String) = Unit
    override fun disconnectAll() = Unit
    override fun sendMessage(peerId: String, message: String): Boolean = false
    override fun broadcastMessage(message: String) = Unit
    override fun getPeerState(peerId: String): String = "notConnected"
    override fun getConnectedPeers(): Array<PeerInfo> = emptyArray()
    override fun destroy() = Unit
}
