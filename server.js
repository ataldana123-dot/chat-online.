const express = require("express");
const app = express();
const http = require("http").createServer(app);
const io = require("socket.io")(http);

app.use(express.static(__dirname));

const users = {};        // socket.id -> username
const invites = {};     // code -> username

io.on("connection", (socket) => {

    socket.on("join", (name) => {
        users[socket.id] = name;

        io.emit("online-users", Object.values(users));

        socket.broadcast.emit("message", {
            user: "Sistema",
            text: `${name} se conectó`
        });
    });

    socket.on("private-message", ({ to, message }) => {
        for (let id in users) {
            if (users[id] === to) {
                io.to(id).emit("private-message", {
                    from: users[socket.id],
                    message
                });
            }
        }
    });

    socket.on("create-invite", () => {
        const code = Math.random().toString(36).substring(2, 8);
        invites[code] = users[socket.id];
        socket.emit("invite-created", code);
    });

    socket.on("use-invite", (code) => {
        if (invites[code]) {
            socket.emit("invite-success", invites[code]);
        } else {
            socket.emit("invite-fail");
        }
    });

    socket.on("message", (msg) => {
        io.emit("message", {
          user: users[socket.id],
          text: msg
        });
      });
      
    socket.on("disconnect", () => {
        delete users[socket.id];
        io.emit("online-users", Object.values(users));
    });
});

http.listen(3000, "0.0.0.0", () => {
    console.log("Servidor activo en puerto 3000");
});
