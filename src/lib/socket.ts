import { io, Socket } from "socket.io-client";

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:8040";

let liveSocket: Socket | null = null;
let chatSocket: Socket | null = null;
let browserStreamSocket: Socket | null = null;

const getToken = () => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("token");
  }
  return null;
};

export const getLiveSocket = (): Socket => {
  if (!liveSocket) {
    liveSocket = io(`${SOCKET_URL}/live`, {
      auth: { token: getToken() },
      transports: ["websocket"],
      autoConnect: false,
    });
  }
  return liveSocket;
};

export const getChatSocket = (): Socket => {
  if (!chatSocket) {
    chatSocket = io(`${SOCKET_URL}/chat`, {
      auth: { token: getToken() },
      transports: ["websocket"],
      autoConnect: false,
    });
  }
  return chatSocket;
};

export const getBrowserStreamSocket = (): Socket => {
  if (!browserStreamSocket) {
    browserStreamSocket = io(`${SOCKET_URL}/browser-stream`, {
      auth: { token: getToken() },
      transports: ["websocket"],
      autoConnect: false,
    });
  }
  return browserStreamSocket;
};

export const disconnectAll = () => {
  liveSocket?.disconnect();
  chatSocket?.disconnect();
  browserStreamSocket?.disconnect();
  liveSocket = null;
  chatSocket = null;
  browserStreamSocket = null;
};
