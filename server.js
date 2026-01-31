const express = require("express");
const app = express();
const http = require("http").createServer(app);
const io = require("socket.io")(http);

app.use(express.static(__dirname));

const users = {}; // socket.id -> name

io.on("connection", socket => {

  socket.on("join", name => {
    users[socket.id] = name;
    io.emit("users", Object.values(users));
  });

  socket.on("private", data => {
    for (let id in users) {
      if (users[id] === data.to) {
        io.to(id).emit("private", {
          from: users[socket.id],
          text: data.text,
          image: data.image || null
        });
      }
    }
  });

  socket.on("disconnect", () => {
    delete users[socket.id];
    io.emit("users", Object.values(users));
  });
});

const PORT = process.env.PORT || 3000;
http.listen(PORT, "0.0.0.0", () => {
  console.log("Servidor activo en puerto " + PORT);
});
