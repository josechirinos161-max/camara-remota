const path = require("path");
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, "public")));

const rooms = new Map();

function cleanCode(code) {
  return String(code || "").replace(/[^A-Z0-9]/gi, "").toUpperCase().slice(0, 8);
}

io.on("connection", (socket) => {
  socket.on("join", ({ code, role }) => {
    code = cleanCode(code);
    if (!/^[A-Z0-9]{4,8}$/.test(code) || !["camera", "viewer"].includes(role)) {
      socket.emit("error-message", "Código o tipo de dispositivo inválido.");
      return;
    }

    socket.join(code);
    socket.data.room = code;
    socket.data.role = role;

    const room = rooms.get(code) || { camera: null, viewers: new Set() };

    if (role === "camera") {
      if (room.camera && room.camera !== socket.id) {
        socket.emit("error-message", "Ya existe una cámara transmitiendo con este código.");
        socket.leave(code);
        return;
      }
      room.camera = socket.id;
      rooms.set(code, room);
      socket.emit("joined", { role: "camera", code });
      socket.to(code).emit("camera-online");
    } else {
      room.viewers.add(socket.id);
      rooms.set(code, room);
      socket.emit("joined", { role: "viewer", code });
      if (room.camera) socket.emit("camera-online");
    }
  });

  socket.on("signal", ({ target, data }) => {
    if (target) io.to(target).emit("signal", { from: socket.id, data });
  });

  socket.on("request-camera", () => {
    const code = socket.data.room;
    const room = rooms.get(code);
    if (room?.camera) io.to(room.camera).emit("viewer-request", { viewerId: socket.id });
  });

  socket.on("disconnect", () => {
    const code = socket.data.room;
    if (!code) return;
    const room = rooms.get(code);
    if (!room) return;

    if (socket.data.role === "camera" && room.camera === socket.id) {
      room.camera = null;
      socket.to(code).emit("camera-offline");
    } else {
      room.viewers.delete(socket.id);
    }

    if (!room.camera && room.viewers.size === 0) rooms.delete(code);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Camera server listening on port ${PORT}`));
