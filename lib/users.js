import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import bcrypt from "bcryptjs";

const userFilePath = path.join(process.cwd(), "data", "users.json");

/********* 外に出さない関数達 *********/

//メールを揃える関数
function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

//ハッシュを除いたユーザー情報を返す関数
function getUserWithoutPasswordHash(user) {
  const { passwordHash, ...userWithoutPasswordHash } = user;
  //...userWithoutPasswordHashは、userオブジェクトからpasswordHashを除いた新しいオブジェクトを作成するための構文です。
  return userWithoutPasswordHash;
}

//全ユーザーを読む関数
async function getAllUsers() {
  try {
    const data = await readFile(userFilePath, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading users.json:", error);
    return [];
  }
}

//emailでユーザーを検索する関数
async function findByEmail(email) {
  const users = await getAllUsers();
  const normalizedEmail = normalizeEmail(email);
  return users.find((user) => user.email === normalizedEmail);
}

/********* 外に出す関数達 *********/

async function createUser({ email, password }) {
  const users = await getAllUsers();
  const normalizedEmail = normalizeEmail(email);
  if (users.some((user) => user.email === normalizedEmail)) {
    return null;
  }
  const newUser = {
    id: crypto.randomUUID(),
    email: normalizedEmail,
    passwordHash: await bcrypt.hash(password, 10),
    createdAt: new Date().toISOString(),
  };
  const updatedUsers = [...users, newUser];
  await writeFile(userFilePath, JSON.stringify(updatedUsers, null, 2));
  return getUserWithoutPasswordHash(newUser);
}

async function verifyLogin({ email, password }) {
  const user = await findByEmail(email);
  if (!user) {
    return null;
  }
  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    return null;
  }
  return getUserWithoutPasswordHash(user);
}

async function findById(id) {
  const users = await getAllUsers();
  const user = users.find((user) => user.id === id);
  if (!user) {
    return null;
  }
  return getUserWithoutPasswordHash(user);
}

export { createUser, verifyLogin, findById };
