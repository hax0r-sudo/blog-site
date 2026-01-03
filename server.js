require("dotenv").config();

const express = require("express");
const session = require("express-session");
const bcrypt = require("bcrypt");

const publicRoutes = require("./routes/public");
const adminRoutes = require("./routes/admin");

const app = express();
const PORT = process.env.PORT || 3000;

/* =====================
   MIDDLEWARE
===================== */

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static("public"));

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
  })
);

/* =====================
   ADMIN CREDENTIALS
   (FROM .env)
===================== */

const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD_HASH = bcrypt.hashSync(
  process.env.ADMIN_PASSWORD,
  10
);

/* =====================
   LOGIN ROUTES
===================== */

app.get("/login", (req, res) => {
  res.send(`
<!DOCTYPE html>
<html>
<head>
  <title>Admin Login</title>
  <link rel="stylesheet" href="/style.css" />
</head>
<body>
  <div class="login-wrapper">
    <div class="login-card">
      <h1>Admin Login</h1>

      <form method="POST" action="/login">
        <input name="email" type="email" placeholder="Email" required />
        <input name="password" type="password" placeholder="Password" required />
        <button type="submit">Login</button>
      </form>

      <div class="hint">Private access only</div>
    </div>
  </div>
</body>
</html>
  `);
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (
    email === ADMIN_EMAIL &&
    await bcrypt.compare(password, ADMIN_PASSWORD_HASH)
  ) {
    req.session.isAdmin = true;
    return res.redirect("/admin");
  }

  res.status(401).send("Invalid credentials");
});

app.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/");
  });
});

/* =====================
   ROUTES
===================== */

app.use("/", publicRoutes);
app.use("/", adminRoutes);

/* =====================
   SERVER
===================== */

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
