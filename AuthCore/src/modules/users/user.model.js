


import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254
    },

    passwordHash: {
      type: String,
      required: true,
      select: false
    },

    displayName: {
      type: String,
      trim: true,
      minlength: 2,
      maxlength: 80
    },

    roles: {
      type: [String],
      default: ["user"]
    },

    status: {
      type: String,
      enum: ["pending_verification", "active", "suspended"],
      default: "pending_verification"
    },

    emailVerifiedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true,
    versionKey: false,
    strict: true
  }
);

userSchema.index(
  { email: 1 },
  { unique: true, name: "unique_user_email" }
);

userSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret.passwordHash;
    return ret;
  }
});

const User = mongoose.model("User", userSchema);

export default User;
