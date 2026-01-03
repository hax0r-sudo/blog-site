const express = require("express");
const db = require("../db/database");
const { marked } = require("marked");

const router = express.Router();

router.get("/", (req, res) => {
  db.all(
    "SELECT * FROM posts WHERE is_published = 1 ORDER BY created_at DESC",
    (err, posts) => {
      if (err) return res.send("Error loading blogs");

      let html = `
<!DOCTYPE html>
<html>
<head>
  <title>My Blog</title>
  <link rel="stylesheet" href="/style.css" />
</head>
<body>
  <div class="container">
    <h1>My Blog</h1>
    <ul class="post-list">
`;

posts.forEach(post => {
  html += `
    <li>
      <h2>
        <a href="/post/${post.id}">${post.title}</a>
      </h2>
      <small>${post.created_at}</small>
    </li>
  `;
});

html += `
    </ul>
  </div>
</body>
</html>
`;

      res.send(html);
    }
  );
});

router.get("/post/:id", (req, res) => {
  db.get(
    "SELECT * FROM posts WHERE id = ? AND is_published = 1",
    [req.params.id],
    (err, post) => {
      if (err || !post) return res.send("Post not found");

      const htmlContent = marked.parse(post.content);

      res.send(`
<!DOCTYPE html>
<html>
<head>
  <title>${post.title}</title>
  <link rel="stylesheet" href="/style.css" />
</head>
<body>

  <div class="container">
    <a href="/">← Back</a>

    <article class="post">
      <h1>${post.title}</h1>
      <div class="meta">${post.created_at}</div>

      <div class="post-content">
        ${htmlContent}
      </div>
    </article>
  </div>

</body>
</html>
      `);
    }
  );
});


router.get("/posts", (req, res) => {
  db.all("SELECT * FROM posts ORDER BY created_at DESC", (err, rows) => {
    if (err) return res.status(500).send("Error fetching posts");
    res.json(rows);
  });
});

module.exports = router;
