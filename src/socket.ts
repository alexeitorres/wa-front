import { io } from 'socket.io-client';

const socket = io('http://5.78.65.66:3001', {
    autoConnect: true
})

export default socket