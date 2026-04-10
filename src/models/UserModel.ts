import { Schema, model } from 'mongoose';

const schema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, unique: true, required: true, trim: true },
    mobile: { type: String, unique: true, required: true },
    password: { type: String, required: true, minlength: 8 },

    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    googleId: {
      type: String,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  },
);

const UserModel = model('User', schema);

// const doc = new UserModel({
//   name: 'test',
//   email: 'test',
//   mobile: 'test',
//   password: 'test',
//   googleId: 'test',
//   role: 'test',
// });

// doc.name;
// doc.email;
// doc.mobile;
// doc.password;
// doc.role;
// doc.googleId;

export default UserModel;
