const subscriptionService = require('../service/subscription');

// Subscribe a user to a plan
exports.subscribeUser = async (req, res) => {
  const { email, planId, paymentMethod, country, currency } = req.body;

  try {
    const subscription = await subscriptionService.subscribeUser(email , planId, paymentMethod, country, currency);
    res.status(200).json(subscription);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get all available plans
exports.getPlans = async (req, res) => {
  try {
    const plans = await Plan.find();
    res.status(200).json(plans);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};