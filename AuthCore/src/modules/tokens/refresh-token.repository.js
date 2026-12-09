


import RefreshToken from "./refresh-token.model.js";

class RefreshTokenRepository {
  
  async create(tokenData) {
    return RefreshToken.create(tokenData);
  }


  async findByHash(tokenHash) {
  return RefreshToken.findOne({ tokenHash })
    .select("+tokenHash +replacedByTokenHash");
}
 
  async revokeById(tokenId) {
    return RefreshToken.findByIdAndUpdate(
      tokenId,
      {
        $set: {
          revokedAt: new Date()
        }
      },
      {
        returnDocument: "after",
        runValidators: true
      }
    );
  }

  async revokeFamily(familyId) {
    return RefreshToken.updateMany(
      {
        familyId,
        revokedAt: null
      },
      {
        $set: {
          revokedAt: new Date()
        }
      }
    );
  }

  
async markAsReplaced(tokenId, replacementTokenHash) {
  return RefreshToken.findOneAndUpdate(
    {
      _id: tokenId,
      revokedAt: null,
      expiresAt: { $gt: new Date() }
    },
    {
      $set: {
        revokedAt: new Date(),
        replacedByTokenHash: replacementTokenHash
      }
    },
    {
      returnDocument: "after",
      runValidators: true,
      projection: "+replacedByTokenHash"
    }
  );
}

  async revokeAllForUser(userId) {
    return RefreshToken.updateMany(
      {
        userId,
        revokedAt: null
      },
      {
        $set: {
          revokedAt: new Date()
        }
      }
    );
  }
}

export default new RefreshTokenRepository();
