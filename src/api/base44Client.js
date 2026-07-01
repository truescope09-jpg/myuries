import { supabase } from './supabaseClient';

const normalizeSort = (sort) => {
  if (!sort) return null;
  const isDesc = sort.startsWith('-');
  let column = isDesc ? sort.substring(1) : sort;
  if (column === 'created_date') column = 'created_at';
  return { column, ascending: !isDesc };
};

const createEntityAdapter = (tableName) => ({
  list: async (sort) => {
    let query = supabase.from(tableName).select('*');
    const sortInfo = normalizeSort(sort);
    if (sortInfo) {
      query = query.order(sortInfo.column, { ascending: sortInfo.ascending });
    }
    const { data, error } = await query;
    if (error) throw error;
    return data;
  },
  filter: async (filters, sort) => {
    // Special case for Certificate and unique_code as mentioned in requirements
    if (tableName === 'certificates' && filters.unique_code) {
      const { data, error } = await supabase.rpc('verify_certificate', { code: filters.unique_code });
      if (error) throw error;
      // Ensure we return an array as expected by the SDK's filter method
      return Array.isArray(data) ? data : (data ? [data] : []);
    }

    let query = supabase.from(tableName).select('*');
    Object.entries(filters).forEach(([key, value]) => {
      query = query.eq(key, value);
    });
    const sortInfo = normalizeSort(sort);
    if (sortInfo) {
      query = query.order(sortInfo.column, { ascending: sortInfo.ascending });
    }
    const { data, error } = await query;
    if (error) throw error;
    return data;
  },
  get: async (id) => {
    const { data, error } = await supabase.from(tableName).select('*').eq('id', id).single();
    if (error) throw error;
    return data;
  },
  create: async (data) => {
    const { data: created, error } = await supabase.from(tableName).insert(data).select().single();
    if (error) throw error;
    return created;
  },
  update: async (id, data) => {
    const { data: updated, error } = await supabase.from(tableName).update(data).eq('id', id).select().single();
    if (error) throw error;
    return updated;
  },
  delete: async (id) => {
    const { error } = await supabase.from(tableName).delete().eq('id', id);
    if (error) throw error;
  }
});

export const base44 = {
  auth: {
    me: async () => {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError) return null;
      if (!user) return null;

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (profileError) {
        return { ...user, role: 'user' };
      }
      return { ...user, ...profile };
    },
    loginViaEmailPassword: async (email, password) => {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      return data;
    },
    register: async ({ email, password }) => {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) throw error;
      return data;
    },
    verifyOtp: async ({ email, otpCode }) => {
      const { data, error } = await supabase.auth.verifyOtp({ email, token: otpCode, type: 'signup' });
      if (error) throw error;
      return data;
    },
    resendOtp: async (email) => {
      const { error } = await supabase.auth.resend({ type: 'signup', email });
      if (error) throw error;
    },
    resetPasswordRequest: async (email) => {
      const { error } = await supabase.auth.resetPasswordForEmail(email);
      if (error) throw error;
    },
    resetPassword: async ({ resetToken, newPassword }) => {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
    },
    loginWithProvider: async (provider, redirectTo) => {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: window.location.origin + (redirectTo || '/home')
        }
      });
      if (error) throw error;
    },
    logout: async (redirectUrl) => {
      await supabase.auth.signOut();
      if (redirectUrl) window.location.href = redirectUrl;
    },
    redirectToLogin: (redirectUrl) => {
      window.location.href = `/login?redirect=${encodeURIComponent(redirectUrl)}`;
    },
    setToken: (token) => {
      // Supabase client manages token internally, but we can implement this if needed
    }
  },
  entities: {
    Course: createEntityAdapter('courses'),
    Enrollment: createEntityAdapter('enrollments'),
    Payment: createEntityAdapter('payments'),
    Submission: createEntityAdapter('submissions'),
    Task: createEntityAdapter('tasks'),
    Certificate: createEntityAdapter('certificates'),
    User: createEntityAdapter('profiles'),
  },
  integrations: {
    Core: {
      UploadFile: async ({ file }) => {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `${fileName}`;

        const { data, error } = await supabase.storage
          .from('uploads')
          .upload(filePath, file);

        if (error) throw error;

        const { data: { publicUrl } } = supabase.storage
          .from('uploads')
          .getPublicUrl(filePath);

        return {
          url: publicUrl,
          file_url: publicUrl,
          file_name: file.name
        };
      }
    }
  }
};
