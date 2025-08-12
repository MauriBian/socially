const axios = require('axios');
const config = require('../config');

const jinaClient = async (url) => {
  const response = await axios.get('https://r.jina.ai/' + url , {
    headers: {
      Authorization: 'Bearer ' + config.jinaKey,
    },
  })
  return response.data
} 

module.exports = jinaClient;