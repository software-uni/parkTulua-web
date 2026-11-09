import type { User } from 'firebase/auth'

/** true si la cuenta entra con correo y contraseña. Las cuentas de Google no tienen contraseña propia. */
export function tieneContrasena(user: User | null): boolean {
  return user?.providerData.some((proveedor) => proveedor.providerId === 'password') ?? false
}
