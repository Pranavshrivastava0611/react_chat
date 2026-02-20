const express = require("express");
const http = require("http");
const app = express();
const cors = require("cors")
const {Server} = require("socket.io");



app.use(cors({
    origin: "http://localhost:3000",
    methods: ["GET","POST"]
}
));

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "http://localhost:3000",
        methods: ["GET", "POST"]
    }
});


io.on("connection",(socket)=>{
    console.log(`User connected : ${socket.id}`)

    socket.on("join_room",(data)=>{
        socket.join(data);
        console.log("User with user id : ",socket.id , " , joined room",data )
    })
    socket.on("sent_message",(message,callback)=>{
        console.log(message.name);
        console.log(message.room)
        if (message.room) {
            socket.to(message.room).emit("server_message", {
                message: message.message,
                name: message.name,
                room: message.room,
                Date : message.Date,
            });
            console.log(`Emitted 'server_message' to room ${message.room}`);
        } 
        if(callback){
            console.log("message received")
        } 
    })

    socket.on("call-user",(data)=>{
        const {room,from,offer} = data;
        io.to(room).emit("incoming_call",{
            from : from,
            offer,
        })
    })

    socket.on("call-accepted",(data)=>{
        const {room,from,ans} = data;
        io.to(room).emit("call-accepted",{
            from : socket.id,
            ans,
        })
    })

    socket.on('peer:nego:needed',({room,from,offer})=>{
        console.log('peer:nego:needed',offer)
        io.to(room).emit('call:accepted', {
            from : socket.id,
            offer,
        })
    })
    socket.on('peer:nego:done',({room,to,ans})=>{
        console.log('peer:nego:done',ans)
        io.to(room).emit('peer:nego:final', {
            from : socket.id,
            ans,
        })
    })

    socket.on("VideoCall",({room,name,option})=>{
        console.log("recived");
        io.to(room).emit('VideoDone', {
            name : socket.id,
            from : socket.id,
            option,
        })
    })

    
    
    socket.on("disconnect",()=>{
        console.log("USER DISCONNECT");
    })
})

const port = 3003;
try{
    server.listen(port,()=>{
        console.log(`Server Started at port ${port}`);
    })
}catch(error){
    console.log(`Server Failed because of this reason : ${error}`);
}


