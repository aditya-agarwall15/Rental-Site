const User = require('../models/user');
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
require('dotenv').config();

exports.signup = async (req, res) => {
    try {
        const { name, email, phone, password } = req.body;
        if (!name || !email || !phone || !password) {
            return res.status(400).json({ message: "All fields are required", success: false });
        }

        console.log(name, email, password, phone);
        const user = await User.findOne({ email });
        if (user) {
            return res.status(409).json({ message: "User already exists, try login", success: false });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({ name, email, phone, password: hashedPassword });
        await newUser.save();

        res.redirect('/home12');
    } catch (err) {
        console.error("Error in signup:", err);
        res.status(500).json({ message: "Internal server error", success: false });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.redirect('/login');
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.redirect('/login');
        }

        const isPassword = await bcrypt.compare(password, user.password);
        if (!isPassword) {
        
            return res.redirect('/login');
        }

        req.session.userEmail = user.email;
        req.session.userId = user._id;
        req.session.userName = user.name; 
        req.session.isAdmin = user.isAdmin; 
        
        console.log('User logged in:', {
          email: user.email,
          isAdmin: user.isAdmin,
          sessionIsAdmin: req.session.isAdmin,
          _id: user._id,
          name: user.name,
          phone: user.phone
        });

        if (user.isAdmin) {
            return res.redirect("/home12");
        } else {
            return res.redirect(`/home12`);
        }

    } catch (err) {
        console.error("Error in login:", err);
        return res.status(500).json({ message: "Internal server error", success: false });
    }
};

exports.resetPassword = async (req, res) => {
    const { email } = req.body;

    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).send('User not found');
        }

        
        const token = crypto.randomBytes(32).toString('hex');
        console.log('Generated token:', token);
        user.resetPasswordToken = token;
        user.resetPasswordExpires = Date.now() + 3600000;
        await user.save();
        console.log('Saved token to user:', user.resetPasswordToken); 
        const transporter = nodemailer.createTransport({
            service: 'Gmail',
            auth: {
                user: process.env.EMAIL,
                pass: process.env.EMAIL_PASSWORD
            }
        });

        const mailOptions = {
            to: email,
            from: process.env.EMAIL,
            subject: 'Password Reset',
            text: `You are receiving this because you (or someone else) have requested the reset of the password for your account.\n\n` +
                  `Please click on the following link, or paste this into your browser to complete the process:\n\n` +
                  `http://${req.headers.host}/reset/${token}\n\n` +
                  `If you did not request this, please ignore this email and your password will remain unchanged.`
        };

        await transporter.sendMail(mailOptions);
        res.status(200).send('An email has been sent to ' + email );
    } catch (error) {
        console.error(error);
        res.status(500).send('Error sending email');
    }
};

exports.updatePassword = async (req, res) => {
    const { token } = req.params;
    const { password } = req.body;

    try {
        console.log('Received token:', token);
        const user = await User.findOne({
            resetPasswordToken: token,
            resetPasswordExpires: { $gt: Date.now() }
        });
        console.log('User found for token:', user); 

        if (!user) {
            return res.status(400).send('Password reset token is invalid or has expired.');
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        user.password = hashedPassword;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;

        await user.save();

        res.redirect('/login');
    } catch (error) {
        console.error(error);
        res.status(500).send('Error updating password');
    }
};

exports.logout = (req, res) => {
    req.session.destroy(() => {
        res.clearCookie('connect.sid');
        res.redirect('/home12');
    });
};
