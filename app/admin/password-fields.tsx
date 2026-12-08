import { passwordMaxLength, passwordMinLength } from '../../lib/admin-account';

export function CurrentPasswordField() {
  return <label>Текущий пароль<input type="password" name="currentPassword" autoComplete="current-password"
    required maxLength={passwordMaxLength} /></label>;
}

export function NewPasswordFields() {
  return <>
    <label>Новый пароль <small>От {passwordMinLength} до {passwordMaxLength} символов.</small>
      <input type="password" name="password" autoComplete="new-password"
        required minLength={passwordMinLength} maxLength={passwordMaxLength} />
    </label>
    <label>Повторите новый пароль<input type="password" name="confirmPassword" autoComplete="new-password"
      required minLength={passwordMinLength} maxLength={passwordMaxLength} /></label>
  </>;
}
