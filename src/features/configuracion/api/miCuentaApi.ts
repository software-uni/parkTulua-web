import { supabase } from '../../../core/supabase/supabaseClient';

export async function obtenerNombre(firebaseUid: string): Promise<string> {
  const { data, error } = await supabase
    .from('usuario')
    .select('nombre_completo')
    .eq('firebase_uid', firebaseUid)
    .single();
  if (error) throw error;
  return data.nombre_completo ?? '';
}

export async function guardarNombre(firebaseUid: string, nombre: string): Promise<void> {
  const { data, error } = await supabase
    .from('usuario')
    .update({ nombre_completo: nombre })
    .eq('firebase_uid', firebaseUid)
    .select('firebase_uid');
  if (error) throw error;
  if (!data || data.length === 0) throw new Error('No se actualizó ninguna fila');
}