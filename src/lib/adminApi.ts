import { supabase } from '@/lib/supabase';

export async function adminRpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  // Callers pass the admin credential as `password`; the database functions name it `p_password`.
  const { password, ...rest } = args;
  const payload = password === undefined ? args : { ...rest, p_password: password };

  const { data, error } = await supabase.rpc(fn, payload);
  if (error) {
    // Database errors can leak schema details; map to a safe message.
    console.error(`admin rpc ${fn} failed`, error);
    if (error.message.includes('Not authorized')) {
      throw new Error('Incorrect password, or your admin session has expired.');
    }
    if (error.message.startsWith('Invalid')) {
      throw new Error(error.message);
    }
    throw new Error('Something went wrong. Please try again.');
  }
  return data as T;
}
