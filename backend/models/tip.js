const mongoose = require('mongoose');

const tipSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  stat: {
    type: String,
    required: true
  },
  icon: {
    type: String,
    required: true
  },
  bgColor: {
    type: String,
    required: true
  },
  order: {
    type: Number,
    default: 0
  }
});

// Agregar los tips por defecto al iniciar la base de datos
tipSchema.statics.initializeDefaultTips = async function() {
  const count = await this.countDocuments();
  if (count === 0) {
    const defaultTips = [
      {
        title: "Respuestas Instantáneas",
        description: "Mejora tu reputación en MercadoLibre respondiendo preguntas las 24 horas con IA",
        stat: "78% más probabilidades de venta con respuestas en menos de 1 hora",
        icon: "fa-bolt",
        bgColor: "#E3F2FD",
        order: 1
      },
      {
        title: "Mejor Reputación ML",
        description: "Mantén tu nivel MercadoLíder con respuestas rápidas y precisas automatizadas",
        stat: "92% de compradores valoran vendedores con respuestas rápidas",
        icon: "fa-star",
        bgColor: "#F3E5F5",
        order: 2
      },
      {
        title: "Ventas Automatizadas",
        description: "Convierte consultas en ventas con respuestas personalizadas por IA en MercadoLibre",
        stat: "45% más conversiones con atención automatizada",
        icon: "fa-shopping-cart",
        bgColor: "#E8F5E9",
        order: 3
      }
    ];

    await this.insertMany(defaultTips);
  }
};

const Tip = mongoose.model('Tip', tipSchema);

module.exports = Tip; 