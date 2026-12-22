const http = require("node:http");

const { handleRequest } = require("./router");

const PORT = Number(process.env.PORT) || 3000;

const server = http.createServer(async (req, res) => {
  try {
    await handleRequest(req, res);
  } catch (error) {
    console.error("Internal Server Error:", error);

    // console.log(res.headersSent);
    if (!res.headersSent) {
      res.writeHead(500, {
        "Content-Type": "application/json; charset=utf-8",
      });

      res.end(
        JSON.stringify({
          status: "error",
          message: "Internal Server Error",
        }),
      );
    } else {
      res.destroy();
    }
  }
});

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

function shutdown(signal) {
  console.log(`\n${signal} received. Shutting down server...`);

  server.close((error) => {
    if (error) {
      console.error("Error closing server:", error);
      process.exitCode = 1;
      return;
    }

    console.log("Server closed successfully.");
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
