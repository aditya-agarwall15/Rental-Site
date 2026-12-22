const express = require("express");
const app = express();
const path = require("path");
const bodyparser = require("body-parser");
const cors = require("cors");
const mongodb = require("./models/data");
const authRouter = require('./routes/authRouter');
const paymentRouter = require('./routes/paymentRouter'); // Import paymentRouter
const cookieParser = require('cookie-parser');
const List = require('./models/list');
const User = require('./models/user');
const session = require('express-session');
const flash = require('connect-flash'); // Import connect-flash
const authController = require('./controller/authController'); // Ensure this is imported

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "views/css"))); // Serve static files from the views directory

app.use(flash()); // Use connect-flash middleware
app.use(express.urlencoded({ extended: true })); // Middleware for parsing form data
app.use(bodyparser.json());
app.use(cors());
app.use(cookieParser());
app.use(session({
  secret: process.env.jwt_SECRET, 
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false } // Set `true` in production (HTTPS)
}));

app.use("/", require("./routes/authRouter")); 
app.use(authRouter);
app.use(paymentRouter); // Use paymentRouter

const adminMiddleware = async (req, res, next) => {
  try {
      const userEmail = req.session.userEmail;

      if (!userEmail) {
          return res.status(401).send('Unauthorized: No email found in session');
      }

      const user = await User.findOne({ email: userEmail });

      if (!user) {
          res.status(403).send('Forbidden: User not found');
      }

      if (!user.isAdmin) {
          return res.status(403).send('Forbidden: You do not have access to this page');
      }
      req.user = user;  // Store user data in request
      next(); 
  } catch (err) {
      console.error('Error in admin authorization middleware:', err);
      res.status(500).send('Internal Server Error');
  }
};

app.get("/admin", adminMiddleware, (req, res) => {
  res.render('html/admin', { isAdmin: req.user.isAdmin });
});

app.post("/home12", async(req, res) => {
  const { name, price, description, seller,image } = req.body;
  const newList = new List({ name, price, description, seller ,image});
  await newList.save();
  console.log(newList);
  res.redirect('/list');
});

app.get("/", (req, res) => {
  const isLoggedIn = req.session && req.session.userEmail ? true : false;
  res.render('html/home12', { isLoggedIn });
});

app.get("/about", (req, res) => {
  const isLoggedIn = req.session && req.session.userEmail ? true : false;
  res.render('html/about', { isLoggedIn });
});

app.get("/services", (req, res) => {
  const isLoggedIn = req.session && req.session.userEmail ? true : false;
  res.render('html/services', { isLoggedIn });
});

app.get("/contact", (req, res) => {
  const isLoggedIn = req.session && req.session.userEmail ? true : false;
  res.render('html/contact', { isLoggedIn });
});

app.get("/gallery", (req, res) => {
  const isLoggedIn = req.session && req.session.userEmail ? true : false;
  res.render('html/gallery', { isLoggedIn });
});

app.get("/home12", (req, res) => {
  const isLoggedIn = req.session && req.session.userEmail ? true : false;
  const errorMessage = req.flash('errorMessage') || ''; // Get error message from flash
  res.render('html/home12', { isLoggedIn, errorMessage }); // Pass errorMessage to the template
});

app.get("/sell", (req, res) => {
  const isLoggedIn = req.session && req.session.userEmail ? true : false;
  res.render('html/sell', { isLoggedIn });
});

app.post("/submit-sell", async (req, res) => {
  const { name, price, description, seller, image, contact, email } = req.body;
  const newList = new List({ name, price, description, seller, image, contact, email, status: 'pending' });
  await newList.save();
  console.log(newList);
  res.redirect('/list'); // Redirect to the list page after submission
});

// List route
app.get("/list", async (req, res) => {
  const isAdmin = req.session.isAdmin || false; // Check if user is admin
  const datas = isAdmin ? await List.find() : await List.find({ status: 'approved' }); // Show all items for admin, only approved for users

  const isLoggedIn = req.session && req.session.userEmail ? true : false;
  const flashMessage = req.flash('flashMessage') || ''; // Assuming you are using connect-flash for flash message
  res.render('html/List', { datas, isAdmin, isLoggedIn, flashMessage }); // Pass isAdmin and flashMessage to the template
});

app.post("/list/:id/approve", async (req, res) => {
  const id = req.params.id;
  await List.findByIdAndUpdate(id, { status: 'approved' });
  res.redirect('/list');
});

app.post("/list/:id/reject", async (req, res) => {
  const id = req.params.id;
  await List.findByIdAndDelete(id);
  res.redirect('/list');
});

app.get("/services", (req, res) => {
  const isLoggedIn = req.session && req.session.userEmail ? true : false;
  res.render('html/services', { isLoggedIn });
});

app.get("/login", (req, res) => {
  res.render('html/login');
});

app.get("/forgot-password", (req, res) => {
  res.render('html/forgot-password'); // Render the forgot password page
});

// Ensure reCAPTCHA middleware is not applied to the login and logout routes
app.post('/login', authController.login);
app.post('/reset-password', ); // Handle password reset requests
app.get('/reset/:token', (req, res) => {
    res.render('html/reset-password', { token: req.params.token }); // Render the reset password form
});

app.post('/logout', authController.logout);

app.listen(5003, () => {
  console.log("server is listening to port 5003");
});
