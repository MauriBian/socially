const accountService = require('../service/account');
const config = require('../config');
const supabase = require('../client/supabase');

// Create new account
exports.createAccount = async (req, res) => {
  try {
    const account = await accountService.createAccount(req.body);
    res.status(201).json(account);
  } catch (error) {
    console.log(error)
    res.status(400).json({ message: error.message });
  }
};

// Login
exports.login = async (req, res) => {
  try {
    const account = await accountService.login(req.body);
    res.status(200).json(account);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.googleCallback = async (req, res) => {
  try {
  const code = req.query.access_token
  const { data, error } = await supabase.auth.getUser(code)
  
  let account = await accountService.getAccountDBByEmail(data?.user.email)

  if (!account) {
    account = await accountService.createSimpleAccount(data?.user.email)
  }

  res.status(200).json({
    user: {
      ...data.user,
      account
    }
  })

  } catch (error) {
    console.log(error)
    res.redirect(303, `${config.clientUrl}/login`)
  }
};

// Login with Facebook
exports.loginFacebook = async (req, res) => {
  try {
    const account = await accountService.loginFacebook(req.body);
    res.status(200).json(account);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Forgot password
exports.forgotPassword = async (req, res) => {
  try {
    const account = await accountService.forgotPassword(req.body);
    res.status(200).json(account);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Reset password
exports.resetPassword = async (req, res) => {
  try {
    const account = await accountService.resetPassword(req.body);
    res.status(200).json(account);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get all accounts
exports.getAllAccounts = async (req, res) => {
  try {
    const accounts = await accountService.getAllAccounts();
    res.status(200).json(accounts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get account by email
exports.getAccountByEmail = async (req, res) => {
  try {
    const account = await accountService.getAccountByEmail(req.params.email);
    if (!account) return res.status(404).json({ message: 'Account not found' });
    res.status(200).json(account);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete account by id
exports.deleteAccountById = async (req, res) => {
  try {
    const account = await accountService.deleteAccountById(req.params.id);
    if (!account) return res.status(404).json({ message: 'Account not found' });
    res.status(200).json({ message: 'Account deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.shouldRefreshToken = async (req, res) => {
  try {
    const account = await accountService.shouldRefreshToken(req.body);
    res.status(200).json(account);
  } catch (error) {
    console.log(error)
    res.status(400).json({ message: error.message });
  }
};

exports.getUser = async (req, res) => {
  try {
    const email = req.query.email;
    const account = await accountService.getUser(email);
    res.status(200).json(account);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};


