import { createUser } from "@/lib/users";
import { createSession } from "@/lib/session";
import { validateRegister } from "@/lib/validation";

export async function POST(request) {
  const body = await request.json();

  const fieldErrors = validateRegister(body);
  if (fieldErrors) {
    return Response.json(
      { error: Object.values(fieldErrors)[0], fieldErrors },
      { status: 400 },
    );
  }

  const user = await createUser({ email: body.email, password: body.password });
  if (!user) {
    const message = "このメールアドレスは既に登録されています";
    return Response.json(
      { error: message, fieldErrors: { email: message } },
      { status: 409 },
    );
  }

  await createSession(user.id); // 登録したらそのままログイン状態にする
  return Response.json(user, { status: 201 });
}
