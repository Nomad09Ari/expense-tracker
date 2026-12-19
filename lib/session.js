import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { cookies, headers } from "next/headers";
import { findById } from "@/lib/users";

const sessionFilePath = path.join(process.cwd(), "data", "sessions.json");
const COOKIE_NAME = "session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7日（秒）

/********* 外に出さない関数達 *********/

// 全セッションを読む関数
async function getAllSessions() {
  try {
    const data = await readFile(sessionFilePath, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading sessions.json:", error);
    return [];
  }
}

// 全セッションを保存する関数
async function saveSessions(sessions) {
  await writeFile(sessionFilePath, JSON.stringify(sessions, null, 2));
}

// 今のリクエストがHTTPSか（Cookieのsecure判定用）
async function isHttps() {
  const h = await headers();
  return (
    (h.get("x-forwarded-proto") ?? "http").split(",")[0].trim() === "https"
  );
}

/********* 外に出す関数達 *********/

// ログイン成功時：札を作って台帳に書き、Cookieに入れる
async function createSession(userId) {
  const token = crypto.randomUUID();
  const expiresAt = new Date(
    Date.now() + SESSION_MAX_AGE_SECONDS * 1000
  ).toISOString();

  const sessions = await getAllSessions();
  await saveSessions([...sessions, { token, userId, expiresAt }]);

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: await isHttps(),
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

// 毎リクエスト：Cookieの札から「誰か」を調べる。わからなければnull
async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const sessions = await getAllSessions();
  const session = sessions.find((s) => s.token === token);
  if (!session) return null;

  if (new Date(session.expiresAt) <= new Date()) return null;

  return findById(session.userId);
}

// ログアウト時：台帳から消し、Cookieも消す
async function destroySession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (token) {
    const sessions = await getAllSessions();
    await saveSessions(sessions.filter((s) => s.token !== token));
  }

  cookieStore.delete(COOKIE_NAME);
}

export { createSession, getCurrentUser, destroySession };
