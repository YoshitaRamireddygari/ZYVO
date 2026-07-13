import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

import * as encoding from 'text-encoding';
if (typeof global.TextEncoder === 'undefined') {
  global.TextEncoder = encoding.TextEncoder;
}
if (typeof global.TextDecoder === 'undefined') {
  global.TextDecoder = encoding.TextDecoder;
}

const SOCKET_URL = 'http://localhost:8080/ws';

class WebSocketService {
  constructor() {
    this.stompClient = null;
    this.connected = false;
  }

  connect(onConnected) {
    const socket = new SockJS(SOCKET_URL);
    this.stompClient = new Client({
      webSocketFactory: () => socket,
      debug: function (str) {
        // console.log(str);
      },
      onConnect: () => {
        this.connected = true;
        if (onConnected) onConnected();
      },
      onStompError: (frame) => {
        console.error('Broker reported error: ' + frame.headers['message']);
        console.error('Additional details: ' + frame.body);
      },
    });

    this.stompClient.activate();
  }

  disconnect() {
    if (this.stompClient !== null) {
      this.stompClient.deactivate();
    }
    this.connected = false;
  }

  broadcastLocation(riderId, latitude, longitude) {
    if (this.stompClient && this.connected) {
      const payload = {
        riderId,
        latitude,
        longitude,
        timestamp: new Date().toISOString()
      };
      
      this.stompClient.publish({
        destination: `/topic/location/${riderId}`,
        body: JSON.stringify(payload)
      });
    }
  }
}

export default new WebSocketService();
