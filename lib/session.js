import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { cookies, headers } from "next/headers";

const sessionFilePath = path.join(process.cwd(), "data", "sessions.json");

async function createSession(userId) {
  const cookieStore = await cookies(); // Next15以降はawaitは必要

  const ONE_DAY_SECONDS = 60 * 60 * 24;
  const SESSION_MAX_AGE_SECONDS = ONE_DAY_SECONDS * 7;

  const expiresAt = new Date(
    Date.now() + ONE_DAY_SECONDS * 7 * 1000
  ).toISOString();
  //   const isExpired = new Date(expiresAt) <= new Date();

  const sessions = await getAllSessions();
  const newSession = {
    token: crypto.randomUUID(),
    userId,
    expiresAt,
  };

  // * 書き *
  const updatedSessions = { ...sessions, newSession };
  await writeFile(sessionFilePath, JSON.stringify(updatedSessions, null, 2));

  // ＊　cookie設定＊
  cookieStore.set("session", token, {
    httpOnly: true, // BrowserのJSから読めない
    secure: await isHttps(),
    sameSite: "lax",
    path: "/", // サイト全体送れるように
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}
