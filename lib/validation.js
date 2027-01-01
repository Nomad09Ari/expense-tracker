import { CATEGORIES } from "@/lib/categories";

export function validateExpense(expense) {
  const errors = {};
  // 空の{}を作成し、エラーがあればその中に追加していく
  const categoryCheck = CATEGORIES.some((c) => c.value === expense.category);
  // some()は真偽値(true/false)を返すメソッドです
  // 「条件に合う要素が1つでもあるか」だけを教えてくれます

  if (!expense.amount || isNaN(expense.amount) || expense.amount <= 0) {
    errors.amount = "金額は正の数である必要があります";
  }
  if (!categoryCheck || expense.category.trim() === "") {
    errors.category = "カテゴリは必須です";
  }
  return errors.amount || errors.category || null;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PASSWORD_MIN_LENGTH = 8;

export function validateRegister({ email, password, passwordConfirm }) {
  const errors = {};
  if (typeof email !== "string" || !EMAIL_PATTERN.test(email.trim())) {
    errors.email = "メールアドレスの形式が正しくありません";
  }
  if (typeof password !== "string" || password.length < PASSWORD_MIN_LENGTH) {
    errors.password = `パスワードは${PASSWORD_MIN_LENGTH}文字以上にしてください`;
  }
  if (password !== passwordConfirm) {
    errors.passwordConfirm = "パスワードが一致しません";
  }
  return Object.keys(errors).length > 0 ? errors : null;
}
