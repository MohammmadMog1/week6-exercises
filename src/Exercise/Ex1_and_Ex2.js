// Ex1-raw_http_server
// Ex2-request_body_post_echo

const http = require("node:http");

const PORT = Number(process.env.PORT) || 3000;

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
  });

  res.end(JSON.stringify(payload));
}

const server = http.createServer((req, res) => {
  // GET /health
  if (req.method === "GET" && req.url === "/health") {
    return sendJson(res, 200, {
      status: "OK",
      message: "Server is running",
    });
  }

  // GET /time
  if (req.method === "GET" && req.url === "/time") {
    return sendJson(res, 200, {
      currentTime: new Date().toISOString(),
    });
  }

  // POST /echo
  if (req.method === "POST" && req.url === "/echo") {
    const chunks = [];

    req
      .on("data", (chunk) => {
        chunks.push(chunk);
      })
      .on("end", () => {
        const body = Buffer.concat(chunks).toString("utf-8");

        try {
          if (!body.trim()) {
            return sendJson(res, 400, {
              error: "Request body cannot be empty",
            });
          }

          const data = JSON.parse(body);

          return sendJson(res, 200, data);
        } catch (error) {
          return sendJson(res, 400, {
            error: "Invalid JSON",
          });
        }
      })
      .on("error", () => {
        if (!res.writableEnded) {
          sendJson(res, 400, {
            error: "Error reading request body",
          });
        }
      });

    return;
  }

  // 405 Method Not Allowed
  if (req.url === "/echo") {
    return sendJson(res, 405, {
      error: "Method Not Allowed",
    });
  }

  // 404 Not Found
  return sendJson(res, 404, {
    error: "Route Not Found",
  });
});

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
