const express = require('express');
const accountController = require('../controllers/account');

const router = express.Router();

router.post('/', accountController.createAccount);
router.post('/login', accountController.login);
router.post('/login/facebook', accountController.loginFacebook);
router.get('/', accountController.getAllAccounts);
router.delete('/:id', accountController.deleteAccountById);
router.post('/forgot-password', accountController.forgotPassword);
router.post('/reset-password', accountController.resetPassword);
router.post('/refresh-token', accountController.shouldRefreshToken);
router.get('/google-callback', accountController.googleCallback);
router.get('/me', accountController.getUser);

module.exports = router;
