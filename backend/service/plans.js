const Plan = require('../models/plan');
const Account = require('../models/account');
const axios = require('axios');
const config = require('../config');

exports.getAllPlans = async () => {
  try {
    const plans = await Plan.find();
    return plans;
  } catch (error) {
    throw new Error(error.message);
  }
};

exports.subscribe = async (plan) => {
  try {
    const { invoiceId, mid, subscriptionId } = plan;
    const plans = await Plan.find({
      subscriptionUrl: {
        $ne: null
      }
    });

    let userPlan = null
    let selectedPlan = null

    for (const plan of plans) {
      const { data } = await axios.get(`https://api.dlocalgo.com/v1/subscription/plan/${plan.dlocalPlanId}/subscription/${subscriptionId}`,
        {
          headers: {
            Authorization: `Bearer ${config.dlocalgoApiKey}:${config.dlocalgoApiSecret} `,
          }
        }
      )
      if (data.id) {
        userPlan = data
        selectedPlan = plan
        break
      }
    }

    const user = await Account.findOne({ email: userPlan.client_email });

    user.plan = selectedPlan._id

    user.subscription = {
      state: 'active',
      planId: selectedPlan.dlocalPlanId,
      subscriptionId: subscriptionId,
      date: new Date(),
    }

    user.limits = selectedPlan.limits

    await user.save();

    return user;
  } catch (error) {
    console.log(error)
    throw new Error(error.message);
  }
};

exports.getPlan = async (planId) => {
  try {
    const plan = await Plan.findOne({
      dlocalPlanId: planId
    });
    return plan;
  } catch (error) {
    throw new Error(error.message);
  }
};