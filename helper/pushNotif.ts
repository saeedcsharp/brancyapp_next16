import { HubConnection, HubConnectionBuilder, HubConnectionState } from "@microsoft/signalr";
import { Session } from "next-auth";
import { LoginStatus, packageStatus } from "brancy/helper/loadingStatus";
import { getClientSocketBaseUrl } from "brancy/helper/apiBaseUrl";
import { PushNotif } from "brancy/models/interfaces";
var hubConnection: HubConnection | null = null;
let sessionVar: Session | null = null;
let activeSessionKey: string | null = null;
let retryTimer: ReturnType<typeof setTimeout> | null = null;
var objsVar: OnInstance[] = [];
var navbarNotifs: PushNotif[] = [];
let retryCount = 0;
let isRetrying = false;
const maxRetries = 5;

function getSessionKey(session: Session): string {
  const currentIndex = session.user.currentIndex;
  const instagramerId = currentIndex >= 0 ? (session.user.instagramerIds?.[currentIndex] ?? -1) : -1;
  return `${session.user.id}:${currentIndex}:${instagramerId}:${session.user.socketAccessToken ?? ""}`;
}

export function stopSignalR() {
  if (retryTimer) {
    clearTimeout(retryTimer);
    retryTimer = null;
  }
  const previousConnection = hubConnection;
  hubConnection = null;
  sessionVar = null;
  activeSessionKey = null;
  objsVar = [];
  navbarNotifs = [];
  retryCount = 0;
  isRetrying = false;

  if (previousConnection) {
    void previousConnection.stop().catch(() => {});
    notifyConnectionStatus("disconnected");
  }
}

// Connection status state
let connectionStatusCallbacks: ((status: ConnectionStatus) => void)[] = [];

export type ConnectionStatus = "connected" | "disconnected" | "connecting" | null;

export function subscribeToConnectionStatus(callback: (status: ConnectionStatus) => void) {
  connectionStatusCallbacks.push(callback);
  return () => {
    connectionStatusCallbacks = connectionStatusCallbacks.filter((cb) => cb !== callback);
  };
}

function notifyConnectionStatus(status: ConnectionStatus) {
  connectionStatusCallbacks.forEach((callback) => callback(status));
}

export default function startSignalR(session: Session | null) {
  if (session == null) {
    stopSignalR();
    return;
  }
  if (session.user.currentIndex !== -1 && !LoginStatus(session) && !packageStatus(session)) {
    return;
  }

  const nextSessionKey = getSessionKey(session);
  if (
    activeSessionKey === nextSessionKey &&
    (hubConnection?.state === HubConnectionState.Connected || hubConnection?.state === HubConnectionState.Connecting)
  ) {
    return;
  }

  if (hubConnection && activeSessionKey !== nextSessionKey) {
    stopSignalR();
  }

  sessionVar = session;
  activeSessionKey = nextSessionKey;
  let instagramerId = session?.user.instagramerIds[session?.user.currentIndex];
  let userSession = { accessToken: session?.user.socketAccessToken };
  let instagramerSession = {
    accessToken: session?.user.socketAccessToken,
    instagramerId: instagramerId,
  };
  let str = JSON.stringify(session.user.currentIndex === -1 ? userSession : instagramerSession);
  const connection = new HubConnectionBuilder()
    .withUrl(getClientSocketBaseUrl() + "/Hubs/PushClient?access_token=" + str)
    .withAutomaticReconnect({
      nextRetryDelayInMilliseconds: (retryContext) => {
        return 5000;
      },
    })
    .build();
  hubConnection = connection;

  // Add event listeners for automatic reconnection
  connection.onclose((error) => {
    console.log("SignalR connection closed", error);
    if (connection !== hubConnection || !sessionVar) return;
    if (retryCount < maxRetries && !isRetrying) {
      isRetrying = true;
      retryCount++;
      retryTimer = setTimeout(() => {
        retryTimer = null;
        if (connection !== hubConnection || !sessionVar) return;
        console.log(`Attempting to reconnect SignalR... (Attempt ${retryCount}/${maxRetries})`);
        isRetrying = false;
        startSignalR(sessionVar);
      }, 5000);

      if (retryCount >= maxRetries) {
        notifyConnectionStatus("disconnected");
      }
    }
  });

  connection.onreconnecting((error) => {
    if (connection !== hubConnection) return;
    console.log("SignalR reconnecting", error);
    notifyConnectionStatus("connecting");
  });

  connection.onreconnected((connectionId) => {
    if (connection !== hubConnection) return;
    console.log("SignalR reconnected", connectionId);
    retryCount = 0;
    isRetrying = false;
    notifyConnectionStatus("connected");
  });

  connection
    .start()
    .then(() => {
      if (connection !== hubConnection) return;
      console.log("SignalR Connected.");
      retryCount = 0;
      isRetrying = false;
      notifyConnectionStatus("connected");
    })
    .catch((error) => {
      if (connection !== hubConnection || !sessionVar) return;
      console.log(error);
      retryCount++;
      if (retryCount >= maxRetries) {
        notifyConnectionStatus("disconnected");
      }
      if (!isRetrying) {
        isRetrying = true;
        retryTimer = setTimeout(() => {
          retryTimer = null;
          if (connection !== hubConnection || !sessionVar) return;
          console.log(`Attempting to reconnect SignalR... (Attempt ${retryCount}/${maxRetries})`);
          isRetrying = false;
          startSignalR(sessionVar);
        }, 5000);
      }
    });
}
export function getHubConnection() {
  if (hubConnection?.state === HubConnectionState.Disconnected && !isRetrying) {
    startSignalR(sessionVar);
  } else if (hubConnection?.state === HubConnectionState.Connected) {
    return hubConnection;
  }
}
export function addSignalRMethod(objs: OnInstance[]) {
  objsVar = objsVar.concat(objs);
  if (hubConnection?.state === HubConnectionState.Disconnected) {
    startSignalR(sessionVar);
  } else {
    startSignalRMethod(objs);
  }
}
export function removeSignalRMethod(objs: OnInstance[]) {
  objsVar = objsVar.filter(
    (item1) => !objs.some((item2) => item2.callBack === item1.callBack && item2.functionName === item1.functionName),
  );
  stopSignalRMethod(objs);
}
function startSignalRMethod(objs: OnInstance[]) {
  for (let obj of objs) {
    hubConnection?.on(obj.functionName, obj.callBack);
  }
}
function stopSignalRMethod(objs: OnInstance[]) {
  for (let obj of objs) {
    hubConnection?.on(obj.functionName, obj.callBack);
  }
}
export interface OnInstance {
  callBack: (...args: any[]) => any;
  functionName: string;
}
export function addNavbarNotif(notif: PushNotif) {
  navbarNotifs.unshift(notif);
}
export function getNavbarNotif() {
  return navbarNotifs;
}
