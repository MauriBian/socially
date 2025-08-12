const planService = require('../service/plans');

exports.getAllPlans = async (req, res) => {
  try {
    const plans = await planService.getAllPlans();
    res.status(200).json(plans);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

exports.getPlan = async (req, res) => {
  try {
    const plan = await planService.getPlan(req.params.planId);
    res.status(200).json(plan);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

exports.subscribe = async (req, res) => {
  try {
    const plan = await planService.subscribe(req.body);
    res.status(200).json(plan);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

