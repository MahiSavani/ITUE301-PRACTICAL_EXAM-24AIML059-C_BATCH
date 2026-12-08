const mongoose = require('mongoose');
<<<<<<< HEAD
const bcrypt = require('bcryptjs');
=======
>>>>>>> d1254c4 (Setup backend and MongoDB Atlas connection)

const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
<<<<<<< HEAD
=======
      minlength: 2,
      maxlength: 100,
>>>>>>> d1254c4 (Setup backend and MongoDB Atlas connection)
    },
    email: {
      type: String,
      required: true,
<<<<<<< HEAD
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false,
    },
    phone: {
      type: String,
      trim: true,
    },
    role: {
      type: String,
      enum: ['customer', 'agent', 'admin'],
      default: 'customer',
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, result) => {
        delete result.password;
        return result;
      },
    },
  }
);

customerSchema.pre('save', async function () {
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 10);
  }
});

=======
      trim: true,
      lowercase: true,
      unique: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      minlength: 7,
      maxlength: 20,
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

>>>>>>> d1254c4 (Setup backend and MongoDB Atlas connection)
module.exports = mongoose.model('Customer', customerSchema);
