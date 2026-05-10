const dbPromise = require('../db');

function toJson(doc) {
  return doc ? doc.toJSON() : null;
}

async function getDevice(id) {
  const { devices } = await dbPromise;
  const doc = await devices.findOne(id).exec();
  return toJson(doc);
}

async function getDevices() {
  const { devices } = await dbPromise;
  const docs = await devices.find().exec();
  return docs.map((doc) => doc.toJSON());
}

async function getDevicesByUser(userId) {
  const { devices } = await dbPromise;

  const docs = await devices.find({
    selector: { userId }
  }).exec();

  return docs.map((doc) => doc.toJSON());
}

async function createDevice({ userId, name, type, serialNumber, status }) {
  const { users, devices, persistDevices, createId } = await dbPromise;

  const user = await users.findOne(userId).exec();

  if (!user) {
    throw new Error('Utilisateur introuvable : un device doit appartenir à un utilisateur');
  }

  const inserted = await devices.insert({
    id: createId(),
    userId,
    name,
    type,
    serialNumber,
    status
  });

  await persistDevices();
  return inserted.toJSON();
}

async function updateDevice({ id, name, type, serialNumber, status }) {
  const { devices, persistDevices } = await dbPromise;

  const doc = await devices.findOne(id).exec();

  if (!doc) {
    return null;
  }

  const updatedDoc = await doc.incrementalPatch({
    name,
    type,
    serialNumber,
    status
  });

  await persistDevices();
  return updatedDoc.toJSON();
}

async function deleteDevice(id) {
  const { devices, persistDevices } = await dbPromise;

  const doc = await devices.findOne(id).exec();

  if (!doc) {
    return false;
  }

  await doc.remove();
  await persistDevices();

  return true;
}

async function deleteDevicesByUser(userId) {
  const { devices, persistDevices } = await dbPromise;

  const docs = await devices.find({
    selector: { userId }
  }).exec();

  for (const doc of docs) {
    await doc.remove();
  }

  await persistDevices();
  return true;
}

module.exports = {
  getDevice,
  getDevices,
  getDevicesByUser,
  createDevice,
  updateDevice,
  deleteDevice,
  deleteDevicesByUser
};