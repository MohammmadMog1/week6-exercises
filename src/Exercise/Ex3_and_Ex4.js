// Ex3-basic_router
// Ex4-input_validation

const http = require("node:http");

const PORT = Number(process.env.PORT) || 3000;

let items = [
  { id: 1, name: "Keyboard", price: 50 },
  { id: 2, name: "Mouse", price: 20 },
  { id: 3, name: "Monitor", price: 200 },
];

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
  });

  res.end(JSON.stringify(payload));
}

const server = http.createServer((req, res) => {
  const { method, url } = req;

  // GET /items
  if (method === "GET" && url === "/items") {
    return sendJson(res, 200, {
      status: "success",
      results: items.length,
      data: items,
    });
  }

  // GET /items/:id
  if (method === "GET" && url.startsWith("/items/")) {
    const id = Number(url.split("/")[2]);

    if (!Number.isInteger(id) || id <= 0) {
      return sendJson(res, 400, {
        status: "fail",
        message: "Invalid item ID",
      });
    }

    const item = items.find((item) => item.id === id);

    if (!item) {
      return sendJson(res, 404, {
        status: "fail",
        message: "Item not found",
      });
    }

    return sendJson(res, 200, {
      status: "success",
      data: item,
    });
  }

  // POST /items
  if (method === "POST" && url === "/items") {
    const chunks = [];

    req.on("data", (chunk) => {
      chunks.push(chunk);
    });

    req.on("end", () => {
      try {
        const body = Buffer.concat(chunks).toString("utf-8");
        const data = JSON.parse(body);

        // Validation
        const errors = {};

        // Validate name
        if (
          typeof data.name !== "string" ||
          data.name.trim() === ""
        ) {
          errors.name = "Name is required and must be a non-empty string";
        }

        // Validate price
        if (
          typeof data.price !== "number" ||
          !Number.isFinite(data.price) ||
          data.price <= 0
        ) {
          errors.price = "Price must be a number greater than 0";
        }

        // Check validation errors
        if (Object.keys(errors).length > 0) {
          return sendJson(res, 400, {
            status: "fail",
            errors,
          });
        }

        // Create new item
        const newItem = {
          id: items.length + 1,
          name: data.name.trim(),
          price: data.price,
        };

        // Add item to array
        items.push(newItem);

        return sendJson(res, 201, {
          status: "success",
          data: newItem,
        });

      } catch (error) {
        return sendJson(res, 400, {
          status: "fail",
          message: "Invalid JSON",
        });
      }
    });

    req.on("error", () => {
      if (!res.writableEnded) {
        sendJson(res, 400, {
          status: "fail",
          message: "Error reading request body",
        });
      }
    });

    return;
  }

  // 405 Method Not Allowed
  if (
    url === "/items" ||
    url.startsWith("/items/")
  ) {
    return sendJson(res, 405, {
      status: "fail",
      message: "Method Not Allowed",
    });
  }

  // 404 Route Not Found
  return sendJson(res, 404, {
    status: "fail",
    message: "Route Not Found",
  });
});

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
