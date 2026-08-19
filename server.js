const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");
const NodeMediaServer = require("node-media-server");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, "public")));

app.get("/api/status", (req, res) => {
    res.json({
        name: "KIV",
        status: "online",
        streaming: true
    });
});

/* =========================
   SOCKET.IO CHAT
========================= */

io.on("connection", (socket) => {

    console.log("Usuario conectado:", socket.id);

    socket.on("join-stream", (streamId) => {
        socket.join(streamId);
        console.log(`${socket.id} entró a ${streamId}`);
    });

    socket.on("chat-message", (data) => {

        if (!data || !data.message) {
            return;
        }

        const message = {
            username: data.username || "Usuario",
            message: String(data.message).slice(0, 500),
            time: new Date().toISOString()
        };

        if (data.streamId) {
            io.to(data.streamId).emit("chat-message", message);
        }
    });

    socket.on("disconnect", () => {
        console.log("Usuario desconectado:", socket.id);
    });
});

/* =========================
   HTTP SERVER
========================= */

server.listen(PORT, () => {
    console.log("");
    console.log("================================");
    console.log("          KIV ONLINE");
    console.log("================================");
    console.log(`Web: http://localhost:${PORT}`);
    console.log("================================");
});

/* =========================
   NODE MEDIA SERVER
========================= */

const mediaConfig = {
    rtmp: {
        port: 1935,
        chunk_size: 60000,
        gop_cache: true,
        ping: 30,
        ping_timeout: 60
    },

    http: {
        port: 8000,
        mediaroot: "./media",
        allow_origin: "*"
    },

    trans: {
        ffmpeg: "./ffmpeg",
        tasks: []
    }
};

const nms = new NodeMediaServer(mediaConfig);

nms.run();

nms.on("prePublish", (id, StreamPath, args) => {
    console.log("Nuevo stream:", StreamPath);
});

nms.on("donePublish", (id, StreamPath, args) => {
    console.log("Stream terminado:", StreamPath);
});