
const http = require("node:http");

const PORT = Number(process.env.PORT) || 3000;

let items = [
  { id: 1, name: "Keyboard", price: 50 },
  { id: 2, name: "Mouse", price: 20 },
  { id: 3, name: "Monitor", price: 200 },
  { id: 4, name: "Headphones", price: 80 },
  { id: 5, name: "Laptop", price: 1200 },
];

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
  });

  res.end(JSON.stringify(payload));
}

const server = http.createServer((req, res) => {
  const { method, url: requestUrl } = req;

  // Parse URL
  const url = new URL(
    requestUrl,
    `http://${req.headers.host || "localhost"}`
  );

  const pathname = url.pathname;

  // GET /items
  if (method === "GET" && pathname === "/items") {
    // 1. Extract Query Parameters
    const pageParam = url.searchParams.get("page");
    const limitParam = url.searchParams.get("limit");
    const sort = url.searchParams.get("sort") || "id";

    const page = pageParam === null ? 1 : Number(pageParam);
    const limit = limitParam === null ? 10 : Number(limitParam);

    // 2. Validate Query Parameters
    const errors = {};

    if (!Number.isInteger(page) || page <= 0) {
      errors.page = "Page must be a positive integer";
    }

    if (!Number.isInteger(limit) || limit <= 0 || limit > 100) {
      errors.limit = "Limit must be between 1 and 100";
    }

    const allowedSortFields = ["id", "name", "price"];

    const sortField = sort.startsWith("-")
      ? sort.slice(1)
      : sort;

    if (!allowedSortFields.includes(sortField)) {
      errors.sort = "Sort must be id, name, price, -id, -name or -price";
    }

    if (Object.keys(errors).length > 0) {
      return sendJson(res, 400, {
        status: "fail",
        errors,
      });
    }

    // 3. Sorting
    const sortDescending = sort.startsWith("-");

    const sortedItems = [...items].sort((a, b) => {
      let comparison;

      if (sortField === "name") {
        comparison = a.name.localeCompare(b.name);
      } else {
        comparison = a[sortField] - b[sortField];
      }

      return sortDescending ? -comparison : comparison;
    });

    // 4. Pagination
    const totalItems = sortedItems.length;
    const totalPages = Math.ceil(totalItems / limit);

    const startIndex = (page - 1) * limit;

    const results = sortedItems.slice(
      startIndex,
      startIndex + limit
    );

    // 5. Send Response
    return sendJson(res, 200, {
      status: "success",
      results: results.length,
      totalItems,
      currentPage: page,
      totalPages,
      data: results,
    });
  }

  // GET /items/:id
  if (method === "GET" && pathname.startsWith("/items/")) {
    const id = Number(pathname.split("/")[2]);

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
  if (method === "POST" && pathname === "/items") {
    const chunks = [];

    req.on("data", (chunk) => {
      chunks.push(chunk);
    });

    req.on("end", () => {
      try {
        const body = Buffer.concat(chunks).toString("utf-8");
        const data = JSON.parse(body);

        const errors = {};

        // Validate name
        if (
          typeof data.name !== "string" ||
          data.name.trim() === ""
        ) {
          errors.name = "Name is required";
        }

        // Validate price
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

        const newItem = {
          id: items.length + 1,
          name: data.name.trim(),
          price: data.price,
        };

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
    pathname === "/items" ||
    pathname.startsWith("/items/")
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
