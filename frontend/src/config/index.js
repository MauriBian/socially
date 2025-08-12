export default {
  apiUrl: import.meta.env.VITE_API_URL,
  appName: import.meta.env.VITE_APP_NAME,
  supabaseUrl: import.meta.env.VITE_APP_SUPABASE_URL,
  supabaseKey: import.meta.env.VITE_APP_SUPABASE_KEY,
  mercadolibre: {
    appId: import.meta.env.VITE_API_MERCADOLIBRE_APP_ID,
    redirectUri: import.meta.env.VITE_API_MERCADOLIBRE_REDIRECT_URI,
    countries: [
      {
        "default_currency_id": "ARS",
        "id": "MLA",
        "name": "Argentina",
        "auth_url": "https://auth.mercadolibre.com.ar"
      },
      {
        "default_currency_id": "BOB",
        "id": "MBO",
        "name": "Bolivia",
        "auth_url": "https://auth.mercadolibre.com.bo"
      },
      {
        "default_currency_id": "BRL",
        "id": "MLB",
        "name": "Brasil",
        "auth_url": "https://auth.mercadolivre.com.br"
      },
      {
        "default_currency_id": "CLP",
        "id": "MLC",
        "name": "Chile",
        "auth_url": "https://auth.mercadolibre.cl"
      },
      {
        "default_currency_id": "COP",
        "id": "MCO",
        "name": "Colombia",
        "auth_url": "https://auth.mercadolibre.com.co"
      },
      {
        "default_currency_id": "CRC",
        "id": "MCR",
        "name": "Costa Rica",
        "auth_url": "https://auth.mercadolibre.com.cr"
      },
      {
        "default_currency_id": "CUP",
        "id": "MCU",
        "name": "Cuba",
        "auth_url": "https://auth.mercadolibre.com.cu"
      },
      {
        "default_currency_id": "USD",
        "id": "MEC",
        "name": "Ecuador",
        "auth_url": "https://auth.mercadolibre.com.ec"
      },
      {
        "default_currency_id": "USD",
        "id": "MSV",
        "name": "El Salvador",
        "auth_url": "https://auth.mercadolibre.com.sv"
      },
      {
        "default_currency_id": "GTQ",
        "id": "MGT",
        "name": "Guatemala",
        "auth_url": "https://auth.mercadolibre.com.gt"
      },
      {
        "default_currency_id": "HNL",
        "id": "MHN",
        "name": "Honduras",
        "auth_url": "https://auth.mercadolibre.com.hn"
      },
      {
        "default_currency_id": "MXN",
        "id": "MLM",
        "name": "Mexico",
        "auth_url": "https://auth.mercadolibre.com.mx"
      },
      {
        "default_currency_id": "NIO",
        "id": "MNI",
        "name": "Nicaragua",
        "auth_url": "https://auth.mercadolibre.com.ni"
      },
      {
        "default_currency_id": "PAB",
        "id": "MPA",
        "name": "Panamá",
        "auth_url": "https://auth.mercadolibre.com.pa"
      },
      {
        "default_currency_id": "PYG",
        "id": "MPY",
        "name": "Paraguay",
        "auth_url": "https://auth.mercadolibre.com.py"
      },
      {
        "default_currency_id": "PEN",
        "id": "MPE",
        "name": "Perú",
        "auth_url": "https://auth.mercadolibre.com.pe"
      },
      {
        "default_currency_id": "DOP",
        "id": "MRD",
        "name": "República Dominicana",
        "auth_url": "https://auth.mercadolibre.com.do"
      },
      {
        "default_currency_id": "UYU",
        "id": "MLU",
        "name": "Uruguay",
        "auth_url": "https://auth.mercadolibre.com.uy"
      },
      {
        "default_currency_id": "VES",
        "id": "MLV",
        "name": "Venezuela",
        "auth_url": "https://auth.mercadolibre.com.ve"
      }
    ],
    domains: {
      'MLA': 'ar', // Argentina
      'MBO': 'bo', // Bolivia
      'MLB': 'br', // Brasil
      'MLC': 'cl', // Chile
      'MCO': 'co', // Colombia
      'MCR': 'cr', // Costa Rica
      'MCU': 'cu', // Cuba
      'MEC': 'ec', // Ecuador
      'MSV': 'sv', // El Salvador
      'MGT': 'gt', // Guatemala
      'MHN': 'hn', // Honduras
      'MLM': 'mx', // México
      'MNI': 'ni', // Nicaragua
      'MPA': 'pa', // Panamá
      'MPY': 'py', // Paraguay
      'MPE': 'pe', // Perú
      'MRD': 'do', // República Dominicana
      'MLU': 'uy', // Uruguay
      'MLV': 've'  // Venezuela
    }
  }
}