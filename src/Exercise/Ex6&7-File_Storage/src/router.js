const { readItems, addItem } = require("./storage");

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
  });
  res.end(JSON.stringify(payload));
}

async function handleRequest(req, res) {
  // GET items
  if (req.method === "GET" && req.url === "/items") {
    const items = await readItems();

    return sendJson(res, 200, {
      status: "success",
      results: items.length,
      data: items,
    });
  }

  // POST create items
  if (req.method === "POST" && req.url === "/items") {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;
    });

    req.on("end", async () => {
      try {
        const data = JSON.parse(body);

        const errors = {};

        if (typeof data.name !== "string" || data.name.trim() === "") {
          errors.name = "Name is required";
        }

        if (
          typeof data.price !== "number" ||
          !Number.isFinite(data.price) ||
          data.price <= 0
        ) {
          errors.price = "Price must be greater than 0";
        }

        if (Object.keys(errors).length > 0) {
          return sendJson(res, 400, {
            status: "fail",
            errors,
          });
        }

        const items = await readItems();

        const newItem = {
          id:
            items.length > 0
              ? Math.max(...items.map((item) => item.id)) + 1
              : 1,
          name: data.name.trim(),
          price: data.price,
        };

        await addItem(newItem);

        return sendJson(res, 201, {
          status: "success",
          data: newItem,
        });
      } catch (error) {
        if (!res.headersSent) {
          return sendJson(res, 400, {
            status: "fail",
            message: "Invalid JSON",
          });
        }
      }
    });

    return;
  }

  /////
}


module.exports = {
  handleRequest,
};