

import User from "./user.model.js";

class UserRepository {
  
  async findById(userId) {
    return User.findById(userId);
  }


  async findByEmail(email) {
    return User.findOne({ email });
  }

  async findByEmailWithPassword(email) {
    return User.findOne({ email }).select("+passwordHash");
  }


  async existsByEmail(email) {
    
    return User.exists({ email });
  }


  async create(userData) {
    return User.create(userData);
  }
  async updateById(userId, updateData) {
    return User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      {
        new: true,
        runValidators: true
      }
    );
  }
}

export default new UserRepository();
