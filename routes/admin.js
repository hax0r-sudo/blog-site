const express = require("express");
const db = require("../db/database");
const requireAdmin = require("../middleware/auth");

const router = express.Router();

router.get("/admin", requireAdmin, (req, res) => {
  db.all("SELECT * FROM posts ORDER BY created_at DESC", (err, posts) => {
    if (err) {
      return res.send("Error loading admin posts");
    }
    
    let html = `
<!DOCTYPE html>
<html>
<head>
  <title>Admin Dashboard</title>
  <link rel="stylesheet" href="/style.css" />
</head>
<body>

  <div class="container">
    <h1>Admin Dashboard</h1>

    <form method="POST" action="/admin/add-post">
      <input 
        name="title" 
        placeholder="Title" 
        style="width:100%; font-size:18px;" 
      /><br><br>

      <textarea 
        name="content" 
        rows="6" 
        style="width:100%; font-size:16px;"
      ></textarea><br><br>

      <label>
        <input type="checkbox" name="is_published" />
        Publish now
      </label><br><br>

      <button>Add Post</button>
    </form>

    <hr>

    <h2>All Posts</h2>
    <ul>
    `;

    posts.forEach(p => {
      html += `
        <li>
          <strong>${p.title}</strong>
          <small>(${p.is_published ? "Published" : "Draft"})</small>
          <br>
          <a href="/admin/edit/${p.id}">Edit</a> |
          <a href="/admin/delete/${p.id}" onclick="return confirm('Delete this post?')">
            Delete
          </a>
        </li>
        <br>
      `;
    });

    html += `
    </ul>

    <br>
    <a href="/logout">Logout</a>
  </div>

</body>
</html>
    `;

    res.send(html);
  });
});


router.post("/admin/add-post", requireAdmin, (req, res) => {
  const { title, content, is_published } = req.body;

  if (!title || !content) return res.send("Missing fields");

  db.run(
    "INSERT INTO posts (title, content, is_published) VALUES (?, ?, ?)",
    [title, content, is_published ? 1 : 0],
    () => res.redirect("/admin")
  );
});

router.get("/admin/delete/:id", requireAdmin, (req, res) => {
  db.run("DELETE FROM posts WHERE id = ?", [req.params.id], () =>
    res.redirect("/admin")
  );
});

router.get("/admin/edit/:id", requireAdmin, (req, res) => {
  const postId = req.params.id;

  db.get("SELECT * FROM posts WHERE id = ?", [postId], (err, post) => {
    if (err || !post) {
      return res.send("Post not found");
    }

    res.send(`
<!DOCTYPE html>
<html>
<head>
  <title>Edit Post</title>
  <link rel="stylesheet" href="/style.css" />
</head>
<body>

  <div class="container">
    <h1>Edit Post</h1>

    <form method="POST" action="/admin/edit/${post.id}">
      <input 
        name="title" 
        value="${post.title}" 
        style="width:100%; font-size:18px;"
      /><br><br>

      <textarea 
        name="content" 
        rows="12" 
        style="width:100%; font-size:16px;"
      >${post.content}</textarea><br><br>

      <label>
        <input 
          type="checkbox" 
          name="is_published" 
          ${post.is_published ? "checked" : ""}
        />
        Publish
      </label><br><br>

      <button>Update Post</button>
    </form>

    <br>
    <a href="/admin">← Back to Admin</a>
  </div>

</body>
</html>
    `);
  });
});

router.post("/admin/edit/:id", requireAdmin, (req, res) => {
  const postId = req.params.id;
  const { title, content, is_published } = req.body;

  if (!title || !content) {
    return res.send("Title and content are required");
  }

  const publishedValue = is_published ? 1 : 0;

  db.run(
    `
    UPDATE posts
    SET title = ?, content = ?, is_published = ?
    WHERE id = ?
    `,
    [title, content, publishedValue, postId],
    () => {
      res.redirect("/admin");
    }
  );
});


module.exports = router;
