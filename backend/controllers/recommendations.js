const recommendationService = require('../service/recommendations');

exports.getEcommerceAITips = async (req, res) => {
  try {
    const tips = await recommendationService.generateEcommerceTips();
    res.json({
      success: true,
      data: tips
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener recomendaciones',
      error: error.message
    });
  }
}; 