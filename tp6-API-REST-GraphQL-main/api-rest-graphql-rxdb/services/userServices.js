const dbPromise = require('../db');
const deviceService = require('./deviceService');

function toJson(doc) {
  return doc ? doc.toJSON() : null;
}

async function findByEmail(usersCollection, email) {
  return usersCollection.findOne({
    selector: { email }
  }).exec();
}

async function ensureUniqueEmail(usersCollection, email, excludedId = null) {
  const existing = await findByEmail(usersCollection, email);

  if (existing && existing.primary !== excludedId) {
    throw new Error('Adresse e-mail déjà utilisée');
  }
}

async function getUser(id) {
  const { users } = await dbPromise;
  const doc = await users.findOne(id).exec();
  return toJson(doc);
}

async function getUsers() {
  const { users } = await dbPromise;
  const docs = await users.find().exec();
  return docs.map((doc) => doc.toJSON());
}

async function createUser({ name, email, password }) {
  const { users, persistUsers, createId } = await dbPromise;

  await ensureUniqueEmail(users, email);

  const inserted = await users.insert({
    id: createId(),
    name,
    email,
    password
  });

  await persistUsers();
  return inserted.toJSON();
}

async function updateUser({ id, name, email, password }) {
  const { users, persistUsers } = await dbPromise;

  const doc = await users.findOne(id).exec();

  if (!doc) {
    return null;
  }

  await ensureUniqueEmail(users, email, id);

  const updatedDoc = await doc.incrementalPatch({
    name,
    email,
    password
  });

  await persistUsers();
  return updatedDoc.toJSON();
}

async function deleteUser(id) {
  const { users, persistUsers } = await dbPromise;

  const doc = await users.findOne(id).exec();

  if (!doc) {
    return false;
  }

  await deviceService.deleteDevicesByUser(id);
  await doc.remove();
  await persistUsers();

  return true;
}

module.exports = {
  getUser,
  getUsers,
  createUser,
  updateUser,
  deleteUser
};