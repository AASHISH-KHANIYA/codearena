import dotenv from 'dotenv';
dotenv.config();

function required(key) {
  const v = process.env[key];
  if (!v) {
    console.error(`✗ Missing required env: ${key}`);
    process.exit(1);
  }
  return v;
}

export const env = {
  PORT:               parseInt(process.env.PORT || '4000', 10),
  NODE_ENV:           process.env.NODE_ENV || 'development',
  CORS_ORIGIN:        process.env.CORS_ORIGIN || 'http://localhost:5173',

  MONGO_URI:          required('MONGO_URI'),
  JWT_SECRET:         required('JWT_SECRET'),
  JWT_EXPIRES_IN:     process.env.JWT_EXPIRES_IN || '7d',

  DUEL_DURATION_SEC:  parseInt(process.env.DUEL_DURATION_SEC || '480', 10),
  ELO_K_FACTOR:       parseInt(process.env.ELO_K_FACTOR || '32', 10),
};
