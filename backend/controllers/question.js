const questionService = require('../service/questions');

exports.getLatestQuestions = async (req, res) => {
  try {
    const questions = await questionService.getLatestQuestions(req.user);
    
    res.json({
      success: true,
      data: questions
    });

  } catch (error) {
    console.error('Error in getLatestQuestions controller:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener las preguntas recientes'
    });
  }
}; 