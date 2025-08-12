const schedule = require('node-schedule');
const AccountModel = require('../models/account');
const PlanModel = require('../models/plan');

const restartPlanLimits = async () => {
  schedule.scheduleJob('0 0 1 * *', async () => {
    const plan = await PlanModel.findOne({
      name: 'Free'
    });
  
    const accounts = await AccountModel.find({
      plan: {
        $ne: plan._id
      }
    });
  
    accounts.forEach(async (account) => {
      const userPlan = await PlanModel.findById(account.plan);
      account.limits.marketPlacePublications = userPlan.limits.marketPlacePublications;
      account.limits.marketPlaceResponses = userPlan.limits.marketPlaceResponses;
      account.limits.socialPublications = userPlan.limits.socialPublications;
      console.log('Updating limits for account', account.email);
      await account.save();
    });
  
  });
};

restartPlanLimits();