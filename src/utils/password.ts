import argon2 from "argon2";

export const hashPassword = async (password: string) => {
  return await argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 19456, // ~19 MB
    timeCost: 2, // iterations
    parallelism: 1,
  });
};

export const verifyPassword = async (password: string, hash: string) => {
  return await argon2.verify(hash, password);
};
