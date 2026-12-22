const express = require('express');
const router = express.Router();
const authController = require('../controller/authController');
const Review = require('../models/review'); // Import the Review model
const mongoose = require('mongoose'); // Import mongoose
const List = require('../models/list'); // Import the List model

const { isLoggedIn } = require('../middleware/authValidation'); // Import the authentication middleware

router.post("/login", authController.login);
router.post("/signup", authController.signup);
router.post('/logout', authController.logout);

// Route to handle password reset request (send reset email)
router.post('/reset-password', authController.resetPassword);

// Route to render reset password form with token
router.get('/reset/:token', (req, res) => {
    const { token } = req.params;
    res.render('html/reset-password', { token });
});

// Route to handle new password submission
router.post('/reset/:token', authController.updatePassword);

// Route to submit a review
router.post('/review', isLoggedIn, async (req, res) => {
    try {
        const { itemId, reviewText } = req.body;
        const userId = req.session.userId; // Assuming user ID is stored in session
        const userName = req.session.userName; // Assuming user name is stored in session
        console.log("Incoming review data:", { itemId, userId, userName, reviewText });
        const newReview = new Review({ itemId, userId, userName, reviewText });

        await newReview.save();

        console.log("Review saved successfully for itemId:", itemId);
        req.flash('flashMessage', 'Review submitted successfully!');

        res.redirect(`/show/${itemId}`); // Redirect back to the item page
    } catch (err) {
        console.error("Error submitting review:", err);
        req.flash('flashMessage', 'Error submitting review. Please try again.');
        res.redirect(`/show/${req.body.itemId}`);
    }
});

// Route to show item details along with reviews
router.get('/show/:id', async (req, res) => {
    try {
        const itemId = req.params.id;

        // Validate itemId
        if (!mongoose.Types.ObjectId.isValid(itemId)) {
            return res.status(400).send('Invalid item ID');
        }

        const item = await List.findById(itemId); 
        const reviews = await Review.find({ itemId }).populate('userId', 'userName'); // Fetch reviews for the item with userName

        res.render('html/show', { data: item, reviews, isLoggedIn: req.session.userEmail });
    } catch (err) {
        console.error("Error fetching item details:", err);
        res.status(500).send('Internal Server Error');
    }
});

// Route to delete a review
router.get("/review/:id/delete", isLoggedIn, async (req, res) => {
    const reviewId = req.params.id;
    const userId = req.session.userId; // Assuming user ID is stored in session
    const review = await Review.findById(reviewId);

    // Check if the user is the author of the review or an admin
    if (review.userId.toString() === userId || req.session.isAdmin) {
        await Review.findByIdAndDelete(reviewId); // Delete the review
        req.flash('flashMessage', 'Review deleted successfully!');
    } else {
        return res.status(403).send('Forbidden: You do not have permission to delete this review.');
    }

    res.redirect(`/show/${review.itemId}`); // Redirect back to the item page
});

module.exports = router;
