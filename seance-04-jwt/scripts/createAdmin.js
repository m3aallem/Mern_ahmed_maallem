// Crée (ou promeut) un compte administrateur directement en base.
// Usage : npm run create-admin -- admin@polytechnique.tn MotDePasse123 "Nom Admin"
// L'inscription publique force toujours role='user' : c'est le seul moyen d'obtenir le premier admin.
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../src/models/userModel');

(async () => {
  const [email, password, name = 'Administrateur'] = process.argv.slice(2);
  if (!email || !password) {
    console.error('Usage : npm run create-admin -- <email> <motdepasse> [nom]');
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGODB_URI);
  const hash = await bcrypt.hash(password, await bcrypt.genSalt(10));
  const user = await User.findOneAndUpdate(
    { email: email.toLowerCase() },
    { name, email, password: hash, role: 'admin' },
    { upsert: true, new: true, runValidators: true }
  );
  console.log(`Administrateur pret : ${user.email} (${user._id})`);
  await mongoose.disconnect();
})().catch((err) => { console.error(err.message); process.exit(1); });
