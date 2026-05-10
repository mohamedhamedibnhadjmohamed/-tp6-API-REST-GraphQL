const userService = require('../services/userService');
const deviceService = require('../services/deviceService');

module.exports = {
  user: async ({ id }) => {
    return userService.getUser(id);
  },

  users: async () => {
    const users = await userService.getUsers();

    return Promise.all(
      users.map(async (user) => ({
        ...user,
        devices: await deviceService.getDevicesByUser(user.id)
      }))
    );
  },

  device: async ({ id }) => {
    return deviceService.getDevice(id);
  },

  devices: async () => {
    return deviceService.getDevices();
  },

  devicesByUser: async ({ userId }) => {
    return deviceService.getDevicesByUser(userId);
  },

  addUser: async ({ name, email, password }) => {
    return userService.createUser({ name, email, password });
  },

  updateUser: async ({ id, name, email, password }) => {
    return userService.updateUser({ id, name, email, password });
  },

  deleteUser: async ({ id }) => {
    return userService.deleteUser(id);
  },

  addDevice: async ({ userId, name, type, serialNumber, status }) => {
    return deviceService.createDevice({
      userId,
      name,
      type,
      serialNumber,
      status
    });
  },

  updateDevice: async ({ id, name, type, serialNumber, status }) => {
    return deviceService.updateDevice({
      id,
      name,
      type,
      serialNumber,
      status
    });
  },

  deleteDevice: async ({ id }) => {
    return deviceService.deleteDevice(id);
  }
};