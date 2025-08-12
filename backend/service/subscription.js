const Plan = require('../models/plan');
const accountService = require('./account');
// Handle subscription creation using DLocal Go
exports.subscribeUser = async (email, planId, paymentMethod, country, currency) => {
  const account = await accountService.getAccountByEmail(email);
  const plan = await Plan.findById(planId);

  if (!account || !plan) {
    throw new Error('account or Plan not found');
  }

};
