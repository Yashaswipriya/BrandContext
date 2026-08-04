import { io } from "socket.io-client";

export function createSocket() {
    return io("https://brandcontext.onrender.com");
}