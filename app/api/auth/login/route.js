import { verifyLogin } from "@/lib/users";
import { createSession } from "@/lib/session";

export async function POST(request) {
  const { email, password } = await request.json();

  if (typeof email !== "string" || typeof password !== "string") {
    return Response.json(
      { error: "メールアドレスとパスワードを入力してください" },
      { status: 400 },
    );
  }

  const user = await verifyLogin({ email, password });
  if (!user) {
    return Response.json(
      { error: "メールアドレスまたはパスワードが正しくありません" },
      { status: 401 },
    );
  }

  await createSession(user.id);
  return Response.json(user);
}
