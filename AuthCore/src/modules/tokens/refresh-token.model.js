


import mongoose from "mongoose";

const refreshTokenSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    tokenHash: {
      type: String,
      required: true,
      unique: true,
      select: false
    },


    familyId: {
      type: String,
      required: true,
      index: true
    },

    expiresAt: {
      type: Date,
      required: true
    },

    revokedAt: {
      type: Date,
      default: null
    },

   
    replacedByTokenHash: {
      type: String,
      default: null,
      select: false
    },

    userAgent: {
      type: String,
      maxlength: 500
    },

    ipAddress: {
      type: String,
      maxlength: 45
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);


refreshTokenSchema.index(
  { tokenHash: 1 },
  { unique: true, name: "unique_refresh_token_hash" }
);

refreshTokenSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0, name: "refresh_token_ttl" }
);

refreshTokenSchema.index(
  { familyId: 1, revokedAt: 1 },
  { name: "refresh_token_family" }
);

const RefreshToken = mongoose.model(
  "RefreshToken",
  refreshTokenSchema
);

export default RefreshToken;
