const { readNotes, writeNotes } = require("./storage");
const { readRequestBody } = require("./utils");

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
  });

  res.end(JSON.stringify(payload));
}

async function handleRequest(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);

  const method = req.method;
  const pathname = url.pathname;

  //GET all notes
  if (method === "GET" && pathname === "/notes") {
    const notes = await readNotes();

    // Extract query parameters
    const tag = url.searchParams.get("tag");
    const search = url.searchParams.get("search");

    let filteredNotes = notes;

    // Filter by tag
    if (tag) {
      filteredNotes = filteredNotes.filter((note) => note.tags.includes(tag));
    }

    // Search in title and content
    if (search) {
      const searchTerm = search.toLowerCase();

      filteredNotes = filteredNotes.filter(
        (note) =>
          note.title.toLowerCase().includes(searchTerm) ||
          note.content.toLowerCase().includes(searchTerm),
      );
    }

    // Sorting
    const sort = url.searchParams.get("sort") || "createdAt";

    const descending = sort.startsWith("-");

    const sortField = descending ? sort.slice(1) : sort;

    const allowedSortFields = ["createdAt", "title"];

    if (!allowedSortFields.includes(sortField)) {
      return sendJson(res, 400, {
        message: "Invalid sort field",
      });
    }

    filteredNotes.sort((a, b) => {
      let result;

      if (sortField === "title") {
        result = a.title.localeCompare(b.title);
      } else {
        result = new Date(a.createdAt) - new Date(b.createdAt);
      }

      return descending ? -result : result;
    });

    // Pagination
    const page = Number(url.searchParams.get("page") || 1);
    const limit = Number(url.searchParams.get("limit") || 10);

    if (
      !Number.isInteger(page) ||
      page <= 0 ||
      !Number.isInteger(limit) ||
      limit <= 0 ||
      limit > 100
    ) {
      return sendJson(res, 400, {
        message: "Invalid pagination parameters",
      });
    }

    const totalItems = filteredNotes.length;

    const totalPages = Math.ceil(totalItems / limit);

    const startIndex = (page - 1) * limit;

    const paginatedNotes = filteredNotes.slice(startIndex, startIndex + limit);

    return sendJson(res, 200, {
      data: paginatedNotes,
      pagination: {
        page,
        limit,
        totalItems,
        totalPages,
      },
    });
  }

  //GET a note
  if (method === "GET" && pathname.startsWith("/notes/")) {
    const id = Number(pathname.split("/")[2]);

    if (!Number.isInteger(id) || id <= 0) {
      return sendJson(res, 400, {
        message: "Invalid note ID",
      });
    }

    const notes = await readNotes();

    const note = notes.find((note) => note.id === id);

    if (!note) {
      return sendJson(res, 404, {
        message: "Note not found",
      });
    }

    return sendJson(res, 200, {
      data: note,
    });
  }

  //POST /notes
  if (method === "POST" && pathname === "/notes") {
    let body;

    try {
      body = await readRequestBody(req);
    } catch (error) {
      if (error instanceof SyntaxError) {
        return sendJson(res, 400, {
          message: "Invalid JSON",
        });
      }

      throw error;
    }

    // Validate body
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return sendJson(res, 400, {
        message: "Request body must be an object",
      });
    }

    // Validate allowed fields
    const allowedFields = ["title", "content", "tags"];

    const hasUnknownFields = Object.keys(body).some(
      (key) => !allowedFields.includes(key),
    );

    if (hasUnknownFields) {
      return sendJson(res, 400, {
        message: "Unknown fields are not allowed",
      });
    }

    const { title, content, tags = [] } = body;

    if (typeof title !== "string" || !title.trim()) {
      return sendJson(res, 400, {
        message: "Title is required",
      });
    }

    if (typeof content !== "string" || !content.trim()) {
      return sendJson(res, 400, {
        message: "Content is required",
      });
    }

    if (!Array.isArray(tags) || !tags.every((tag) => typeof tag === "string")) {
      return sendJson(res, 400, {
        message: "Tags must be an array of strings",
      });
    }

    // Create note
    const notes = await readNotes();

    const newId =
      notes.length === 0 ? 1 : Math.max(...notes.map((note) => note.id)) + 1;

    const now = new Date().toISOString();

    const newNote = {
      id: newId,
      title: title.trim(),
      content: content.trim(),
      tags,
      createdAt: now,
      updatedAt: now,
    };

    notes.push(newNote);

    await writeNotes(notes);

    return sendJson(res, 201, {
      data: newNote,
    });
  }

  // PATCH /notes/:id

  if (method === "PATCH" && /^\/notes\/[^/]+$/.test(pathname)) {
    // 1. Extract and validate ID
    const id = Number(pathname.split("/")[2]);

    if (!Number.isInteger(id) || id <= 0) {
      return sendJson(res, 400, {
        message: "Invalid note ID",
      });
    }

    // 2. Read request body
    let body;

    try {
      body = await readRequestBody(req);
    } catch (error) {
      if (error instanceof SyntaxError) {
        return sendJson(res, 400, {
          message: "Invalid JSON",
        });
      }

      throw error;
    }

    // 3. Validate body
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return sendJson(res, 400, {
        message: "Request body must be an object",
      });
    }

    const allowedFields = ["title", "content", "tags"];

    const hasUnknownFields = Object.keys(body).some(
      (key) => !allowedFields.includes(key),
    );

    if (hasUnknownFields) {
      return sendJson(res, 400, {
        message: "Unknown fields are not allowed",
      });
    }

    if (Object.keys(body).length === 0) {
      return sendJson(res, 400, {
        message: "Request body cannot be empty",
      });
    }

    // 4. Validate provided fields
    if (
      "title" in body &&
      (typeof body.title !== "string" || !body.title.trim())
    ) {
      return sendJson(res, 400, {
        message: "Title must be a non-empty string",
      });
    }

    if (
      "content" in body &&
      (typeof body.content !== "string" || !body.content.trim())
    ) {
      return sendJson(res, 400, {
        message: "Content must be a non-empty string",
      });
    }

    if (
      "tags" in body &&
      (!Array.isArray(body.tags) ||
        !body.tags.every((tag) => typeof tag === "string"))
    ) {
      return sendJson(res, 400, {
        message: "Tags must be an array of strings",
      });
    }

    // 5. Find note
    const notes = await readNotes();

    const note = notes.find((note) => note.id === id);

    if (!note) {
      return sendJson(res, 404, {
        message: "Note not found",
      });
    }

    // 6. Update provided fields only
    if ("title" in body) {
      note.title = body.title.trim();
    }

    if ("content" in body) {
      note.content = body.content.trim();
    }

    if ("tags" in body) {
      note.tags = body.tags;
    }

    // 7. Update timestamp
    note.updatedAt = new Date().toISOString();

    // 8. Save changes
    await writeNotes(notes);

    // 9. Send response
    return sendJson(res, 200, {
      data: note,
    });
  }

  // DELETE /notes/:id
  if (method === "DELETE" && /^\/notes\/[^/]+$/.test(pathname)) {
    // 1. Extract ID
    const id = Number(pathname.split("/")[2]);

    if (!Number.isInteger(id) || id <= 0) {
      return sendJson(res, 400, {
        message: "Invalid note ID",
      });
    }

    // 2. Read notes
    const notes = await readNotes();

    // 3. Find note index
    const noteIndex = notes.findIndex((note) => note.id === id);

    if (noteIndex === -1) {
      return sendJson(res, 404, {
        message: "Note not found",
      });
    }

    // 4. Remove note
    notes.splice(noteIndex, 1);

    // 5. Save changes
    await writeNotes(notes);

    // 6. Send response
    res.writeHead(204);
    return res.end();
  }

  return sendJson(res, 404, {
    message: "Route not found",
  });

  ///
}

module.exports = { handleRequest };
