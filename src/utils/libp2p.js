import { noise } from "@chainsafe/libp2p-noise";
import { gossipsub } from "@chainsafe/libp2p-gossipsub";
import { yamux } from "@chainsafe/libp2p-yamux";
import { bootstrap } from "@libp2p/bootstrap";
import { mplex } from "@libp2p/mplex";
import { webRTC } from "@libp2p/webrtc";
import { webSockets } from "@libp2p/websockets";
import * as filters from "@libp2p/websockets/filters";
import { createLibp2p } from "libp2p";
import { circuitRelayTransport } from "libp2p/circuit-relay";
import { identifyService } from "libp2p/identify";

export const createNode = async (config) => {
  const node = await createLibp2p({
    addresses: {
      listen: ["/webrtc"],
    },

    transports: [
      webSockets({
        filter: filters.wss,
      }),
      webRTC(),
      circuitRelayTransport({
        discoverRelays: 1,
      }),
    ],

    streamMuxers: [yamux(), mplex()],
    connectionEncryption: [noise()],
    services: {
      pubsub: gossipsub({
        allowPublishToZeroPeers: true,
        fallbackToFloodsub: true,
      }),
      identify: identifyService(),
    },
    peerDiscovery: [
      bootstrap({
        list: config.bootstrappers,
      }),
    ],
  });

  return node;
};
