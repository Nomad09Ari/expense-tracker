"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { register } from "@/lib/api";
import { validateRegister, PASSWORD_MIN_LENGTH } from "@/lib/validation";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    email: "",
    password: "",
    passwordConfirm: "",
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  function handleChange(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: undefined, form: undefined });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const clientErrors = validateRegister(form);
    if (clientErrors) {
      setErrors(clientErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      await register(form);
      setSuccessMessage("登録が完了しました");
      setTimeout(() => router.replace("/"), 900);
    } catch (e) {
      setErrors(e.fieldErrors ?? { form: e.message });
      setIsSubmitting(false);
    }
  }

  function inputClass(name) {
    return `rounded border px-3 py-2 ${
      errors[name] ? "border-red-500" : "border-gray-300"
    }`;
  }

  return (
    <main className="mx-auto w-full max-w-sm p-8">
      <h1 className="text-2xl font-bold">新規登録</h1>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-6 flex flex-col gap-4"
      >
        <label className="flex flex-col gap-1">
          <span>メールアドレス</span>
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            aria-invalid={Boolean(errors.email)}
            className={inputClass("email")}
          />
          {errors.email && (
            <p role="alert" className="text-sm text-red-600">
              {errors.email}
            </p>
          )}
        </label>

        <label className="flex flex-col gap-1">
          <span>パスワード</span>
          <input
            name="password"
            type={showPassword ? "text" : "password"}
            value={form.password}
            onChange={handleChange}
            aria-invalid={Boolean(errors.password)}
            className={inputClass("password")}
          />
          <span className="text-sm text-gray-500">
            {PASSWORD_MIN_LENGTH}文字以上で入力してください
          </span>
          {errors.password && (
            <p role="alert" className="text-sm text-red-600">
              {errors.password}
            </p>
          )}
        </label>

        <label className="flex flex-col gap-1">
          <span>パスワード（確認）</span>
          <input
            name="passwordConfirm"
            type={showPassword ? "text" : "password"}
            value={form.passwordConfirm}
            onChange={handleChange}
            aria-invalid={Boolean(errors.passwordConfirm)}
            className={inputClass("passwordConfirm")}
          />
          {errors.passwordConfirm && (
            <p role="alert" className="text-sm text-red-600">
              {errors.passwordConfirm}
            </p>
          )}
        </label>

        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="self-start text-sm text-gray-600 underline"
        >
          {showPassword ? "パスワードを隠す" : "パスワードを表示"}
        </button>

        {errors.form && (
          <p role="alert" className="text-sm text-red-600">
            {errors.form}
          </p>
        )}
        {successMessage && (
          <p role="status" className="text-sm text-gray-900">
            {successMessage}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded bg-gray-900 px-4 py-2 font-medium text-white hover:bg-gray-700 disabled:opacity-50"
        >
          {isSubmitting ? "登録中..." : "登録する"}
        </button>
      </form>

      <p className="mt-6 text-sm text-gray-600">
        登録済みの方は{" "}
        <Link href="/login" className="underline">
          ログイン
        </Link>
      </p>
    </main>
  );
}
