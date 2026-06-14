const bcrypt = require('bcryptjs');

async function generateHash() {
  const hash = await bcrypt.hash('user123', 10);
  console.log('Hash Password:', hash);
}

generateHash();