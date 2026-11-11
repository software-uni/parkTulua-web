import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { FirebaseError } from 'firebase/app'
import { useQueryClient } from '@tanstack/react-query'
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth'
import { auth } from '../../../core/firebase/firebaseClient'
import { asegurarRol, cargarAcceso, esAdministradorPlataforma, RegistroError } from '../api/accesoApi'
import {
  MENSAJE_CORREO_SIN_VERIFICAR,
  MENSAJE_ERROR_AL_VERIFICAR,
  MENSAJE_SIN_ACCESO,
} from '../api/authErrors'
import type { Access, AuthContextValue, AuthStatus } from '../types/auth.types'
import { AuthContext } from './authContext'

const claveActivo = (uid: string) => `parktulua:parqueadero-activo:${uid}`

function leerActivo(uid: string): string | null {
  try {
    return sessionStorage.getItem(claveActivo(uid))
  } catch {
    return null
  }
}

function guardarActivo(uid: string, parqueaderoId: string) {
  try {
    sessionStorage.setItem(claveActivo(uid), parqueaderoId)
  } catch {
    // Sin almacenamiento disponible: la elección dura solo mientras la página siga abierta.
  }
}

function olvidarActivo(uid: string) {
  try {
    sessionStorage.removeItem(claveActivo(uid))
  } catch {
    // Nada que limpiar.
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [status, setStatus] = useState<AuthStatus>('loading')
  const [user, setUser] = useState<User | null>(null)
  const [access, setAccess] = useState<Access | null>(null)
  const [activoId, setActivoId] = useState<string | null>(null)
  const [accessError, setAccessError] = useState<string | null>(null)
  const [esAdminPlataforma, setEsAdminPlataforma] = useState(false)

  // true mientras la persona inicia sesión desde el formulario. Así el login
  // sigue mostrando "Ingresando…" y no se confunde con restaurar una sesión.
  const interactivo = useRef(false)

  useEffect(() => {
    let cancelado = false

    const cancelarSuscripcion = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null)
        setAccess(null)
        setActivoId(null)
        setEsAdminPlataforma(false)
        setStatus('out')
        return
      }

      setStatus(interactivo.current ? 'checking' : 'loading')

      try {
        // Garantiza que el token tenga el claim `role: authenticated` antes de consultar Supabase.
        await asegurarRol(firebaseUser)
        if (cancelado) return

        const [acceso, esAdmin] = await Promise.all([
          cargarAcceso(firebaseUser.uid),
          esAdministradorPlataforma(),
        ])
        if (cancelado) return

        if (!acceso && !esAdmin) {
          // Tiene cuenta, pero no es personal de ningún parqueadero ni administrador de plataforma.
          setAccessError(MENSAJE_SIN_ACCESO)
          setUser(firebaseUser)
          setAccess(null)
          setActivoId(null)
          setEsAdminPlataforma(false)
          setStatus('out')
          return
        }

        setUser(firebaseUser)
        setAccess(acceso)
        setActivoId(leerActivo(firebaseUser.uid))
        setEsAdminPlataforma(esAdmin)
        setStatus('in')
      } catch (error) {
        if (cancelado) return
        console.error('No se pudo verificar el acceso', error)
        // 403 = correo sin verificar (regla de la edge function registrar-usuario)
        const sinVerificar = error instanceof RegistroError && error.status === 403
        setAccessError(sinVerificar ? MENSAJE_CORREO_SIN_VERIFICAR : MENSAJE_ERROR_AL_VERIFICAR)
        await firebaseSignOut(auth)
      } finally {
        interactivo.current = false
      }
    })

    return () => {
      cancelado = true
      cancelarSuscripcion()
    }
  }, [])

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    setAccessError(null)
    interactivo.current = true
    try {
      await signInWithEmailAndPassword(auth, email, password)
    } catch (error) {
      interactivo.current = false
      throw error
    }
  }, [])

  const signInWithGoogle = useCallback(async () => {
    setAccessError(null)
    interactivo.current = true
    try {
      const provider = new GoogleAuthProvider()
      provider.setCustomParameters({ prompt: 'select_account' })
      await signInWithPopup(auth, provider)
    } catch (error) {
      interactivo.current = false
      throw error
    }
  }, [])

  const resetPassword = useCallback(async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email)
    } catch (error) {
      // No se revela si el correo existe o no.
      if (error instanceof FirebaseError && error.code === 'auth/user-not-found') return
      throw error
    }
  }, [])

  const signOut = useCallback(async () => {
    try {
      if (user) olvidarActivo(user.uid)
      await firebaseSignOut(auth)
    } finally {
      queryClient.clear()
    }
  }, [queryClient, user])

  // El acceso con la asignación activa ya resuelta: la elegida en el selector o, si no
  // hay una válida (nunca eligió, o ya no tiene esa asignación), la primera.
  const accessConActiva = useMemo<Access | null>(() => {
    if (!access) return null
    const elegida = access.asignaciones.find((a) => a.parqueaderoId === activoId)
    return { asignaciones: access.asignaciones, activa: elegida ?? access.activa }
  }, [access, activoId])

  const cambiarParqueadero = useCallback(
    (parqueaderoId: string) => {
      if (!user || !access) return
      if (!access.asignaciones.some((a) => a.parqueaderoId === parqueaderoId)) return
      guardarActivo(user.uid, parqueaderoId)
      setActivoId(parqueaderoId)
    },
    [user, access],
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      access: accessConActiva,
      esAdminPlataforma,
      accessError,
      signInWithEmail,
      signInWithGoogle,
      resetPassword,
      signOut,
      cambiarParqueadero,
    }),
    [
      status,
      user,
      accessConActiva,
      esAdminPlataforma,
      accessError,
      signInWithEmail,
      signInWithGoogle,
      resetPassword,
      signOut,
      cambiarParqueadero,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}