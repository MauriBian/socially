const Account = require('../models/account');
const Plan = require('../models/plan');
const bcrypt = require('bcryptjs');
// Create a new account
const supabase = require('../client/supabase');
const config = require('../config');

// Create a new account using Supabase
exports.createAccount = async (accountData) => {
  const { email, password, phone } = accountData;
  const planFree = await Plan.findOne({ name: 'Free' });

  const { data, error } = await supabase.auth.signUp({
    email,
    password
  });

  const hashPassword = await bcrypt.hash(password, 10);

  const account = new Account({
    email,
    password: hashPassword,
    phone,
    plan: planFree._id,
    limits: planFree.limits,
  });

  await account.save();

  if (error) throw new Error(error.message);

  return {
    ...account.toJSON(),
    ...data,
  };
};

exports.createSimpleAccount = async (email) => {
  const planFree = await Plan.findOne({ name: 'Free' });

  const hashPassword = await bcrypt.hash('randompassword', 10);

  const account = await Account.create({
    email,
    password: hashPassword,
    phone: '',
    plan: planFree._id,
    limits: planFree.limits,
  });

  return account;
};

exports.getUser = async (email) => {
  console.log(email)
  const account = await Account.findOne({ email });
  return account;
};

// Get account by email
exports.getAccountByEmail = async (email) => {
  const { data, error } = await supabase.auth.api.getUserByEmail(email);
  if (error) throw new Error(error.message);
  return data;
};

exports.getAccountDBByEmail = async (email) => {
  const account = await Account.findOne({ email });
  return account;
};

// Login
exports.login = async (accountData) => {
  const { email, password } = accountData;

  const user = await Account.findOne({ email });

  if (!user) throw new Error('No se encontró el usuario');

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) throw new Error(error.message);
  return {
    account: user,
    ...data,
  };
};

// Login with Facebook
exports.loginFacebook = async (accountData) => {
  const { email, password } = accountData;

  const user = await Account.findOne({ email });

  if (!user) throw new Error('No se encontró el usuario');

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'facebook',
    options: {
      redirectTo: `${config.url}/login`,
    },
  })

  if (error) throw new Error(error.message);
  return {
    ...user.toJSON(),
    ...data,
  };
};

exports.forgotPassword = async (accountData) => {
  const { email } = accountData;

  const user = await Account.findOne({ email });

  if (!user) throw new Error('No se encontró el usuario');

  const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${config.clientUrl}/reset-password`,
  });

  if (error) throw new Error(error.message);

  return {
    ...user.toJSON(),
    ...data,
  };
};

// Reset password
exports.resetPassword = async (accountData) => {
  const { token, refreshToken, password } = accountData;

  const { error: sessionError } = await supabase.auth.setSession({
    access_token: token,
    refresh_token: refreshToken
  });

  const { data, error } = await supabase.auth.updateUser({
    password
  });

  if (sessionError || error) throw new Error(error.message);

  const user = await Account.findOne({ email: data?.user?.email });

  return {
    ...user.toJSON(),
    ...data,
  };
};

exports.shouldRefreshToken = async (accountData) => {
  const { token, refreshToken } = accountData;

  // Intenta establecer la sesión con el token actual
  let { data, error } = await supabase.auth.setSession({
    access_token: token,
    refresh_token: refreshToken
  });

  // Si hay un error y es posible que el token haya expirado, intenta refrescarlo
  if (error) {
    // Intenta refrescar el token con el refresh token
    const response = await supabase.auth.refreshSession({ refresh_token: refreshToken });

    if (response.error) {
      throw new Error("Error al refrescar el token: " + error.message);
    }

    const account = await Account.findOne({ email: response?.data.user.email });

    // Retorna el nuevo token y refresh token obtenidos
    return {
      ...response.data,
      user: {
        ...response.data.user,
        account
      }
    };
  }


  if (data.user) {
    const account = await Account.findOne({ email: data.user?.email });
    return {
      ...data,
      user: {
        ...data.user,
        account
      }
    };
  }


  // Retorna los datos si no hubo errores al establecer la sesión inicialmente
  return {
    ...data
  };
};

// Get all accounts
exports.getAllAccounts = async () => {
  return await Account.find();
};

// Delete account by id
exports.deleteAccountById = async (id) => {
  return await Account.findByIdAndDelete(id);
};
