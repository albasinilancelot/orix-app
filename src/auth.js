import supabase from './supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ========== SIGNUP EMAIL/PASSWORD ==========
export const signUpWithEmail = async (email, password, fullName, familyName) => {
  try {
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: email,
      password: password,
      options: {
        data: {
          full_name: fullName,
          family_name: familyName,
        },
      },
    });

    if (authError) throw authError;

    const userId = authData.user.id;

    const { data: familyData, error: familyError } = await supabase
      .from('families')
      .insert([{ 
        name: familyName, 
        created_by: userId 
      }])
      .select();

    if (familyError) throw familyError;

    const familyId = familyData[0].id;

    const { error: userError } = await supabase
      .from('users')
      .insert([{
        id: userId,
        family_id: familyId,
        email: email,
        name: fullName,
        role: 'parent',
        auth_method: 'email',
      }]);

    if (userError) throw userError;

    return { 
      success: true, 
      userId, 
      familyId,
      message: 'Compte créé! Vérifie ton email.' 
    };
  } catch (error) {
    return { 
      success: false, 
      error: error.message 
    };
  }
};

// ========== LOGIN EMAIL/PASSWORD ==========
export const signInWithEmail = async (email, password) => {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email,
      password: password,
    });

    if (error) throw error;

    const userId = data.user.id;

    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    if (userError) throw userError;

    return {
      success: true,
      user: data.user,
      familyId: userData.family_id,
    };
  } catch (error) {
    return { 
      success: false, 
      error: error.message 
    };
  }
};

// ========== LOGOUT ==========
export const signOut = async () => {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;

    await AsyncStorage.removeItem('user');
    await AsyncStorage.removeItem('familyId');

    return { success: true };
  } catch (error) {
    return { 
      success: false, 
      error: error.message 
    };
  }
};

// ========== GET CURRENT USER ==========
export const getCurrentUser = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) return null;

    const { data: userData } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .single();

    return {
      user: user,
      userProfile: userData,
    };
  } catch (error) {
    console.error('Get user error:', error);
    return null;
  }
};

// ========== PHONE/SMS SIGNUP ==========
export const signUpWithPhone = async (phoneNumber, fullName, familyName) => {
    try {
      const { data, error: otpError } = await supabase.auth.signInWithOtp({
        phone: phoneNumber,
      });
  
      if (otpError) throw otpError;
  
      await AsyncStorage.setItem('pendingPhone', phoneNumber);
      await AsyncStorage.setItem('pendingFullName', fullName);
      await AsyncStorage.setItem('pendingFamilyName', familyName);
  
      return {
        success: true,
        message: 'Code OTP envoyé par SMS',
        sessionId: data.session?.id,
      };
    } catch (error) {
      return { 
        success: false, 
        error: error.message 
      };
    }
  };
  
  // ========== VERIFY PHONE OTP ==========
  export const verifyPhoneOTP = async (phoneNumber, otp) => {
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        phone: phoneNumber,
        token: otp,
        type: 'sms',
      });
  
      if (error) throw error;
  
      const userId = data.user.id;
  
      const fullName = await AsyncStorage.getItem('pendingFullName');
      const familyName = await AsyncStorage.getItem('pendingFamilyName');
  
      const { data: familyData, error: familyError } = await supabase
        .from('families')
        .insert([{ 
          name: familyName, 
          created_by: userId 
        }])
        .select();
  
      if (familyError) throw familyError;
  
      const familyId = familyData[0].id;
  
      const { error: userError } = await supabase
        .from('users')
        .insert([{
          id: userId,
          family_id: familyId,
          phone_number: phoneNumber,
          name: fullName,
          role: 'parent',
          auth_method: 'phone',
        }]);
  
      if (userError) throw userError;
  
      await AsyncStorage.removeItem('pendingPhone');
      await AsyncStorage.removeItem('pendingFullName');
      await AsyncStorage.removeItem('pendingFamilyName');
  
      return {
        success: true,
        user: data.user,
        familyId: familyId,
      };
    } catch (error) {
      return { 
        success: false, 
        error: error.message 
      };
    }
  };
  
  // ========== GOOGLE SIGNIN ==========
  export const signInWithGoogle = async () => {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: 'https://YOUR_APP_URL.com/auth/callback',
        },
      });
  
      if (error) throw error;
  
      const userId = data.user.id;
      const email = data.user.email;
      const fullName = data.user.user_metadata?.full_name || email.split('@')[0];
  
      const { data: existingUser } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();
  
      if (!existingUser) {
        const { data: familyData, error: familyError } = await supabase
          .from('families')
          .insert([{ 
            name: `${fullName}'s Family`, 
            created_by: userId 
          }])
          .select();
  
        if (familyError) throw familyError;
  
        const familyId = familyData[0].id;
  
        const { error: userError } = await supabase
          .from('users')
          .insert([{
            id: userId,
            family_id: familyId,
            email: email,
            name: fullName,
            role: 'parent',
            auth_method: 'google',
          }]);
  
        if (userError) throw userError;
  
        return {
          success: true,
          user: data.user,
          familyId: familyId,
        };
      } else {
        return {
          success: true,
          user: data.user,
          familyId: existingUser.family_id,
        };
      }
    } catch (error) {
      return { 
        success: false, 
        error: error.message 
      };
    }
  };
  
  // ========== APPLE SIGNIN ==========
  export const signInWithApple = async () => {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'apple',
        options: {
          redirectTo: 'https://YOUR_APP_URL.com/auth/callback',
        },
      });
  
      if (error) throw error;
  
      const userId = data.user.id;
      const email = data.user.email;
      const fullName = data.user.user_metadata?.full_name || email.split('@')[0];
  
      const { data: existingUser } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();
  
      if (!existingUser) {
        const { data: familyData, error: familyError } = await supabase
          .from('families')
          .insert([{ 
            name: `${fullName}'s Family`, 
            created_by: userId 
          }])
          .select();
  
        if (familyError) throw familyError;
  
        const familyId = familyData[0].id;
  
        const { error: userError } = await supabase
          .from('users')
          .insert([{
            id: userId,
            family_id: familyId,
            email: email,
            name: fullName,
            role: 'parent',
            auth_method: 'apple',
          }]);
  
        if (userError) throw userError;
  
        return {
          success: true,
          user: data.user,
          familyId: familyId,
        };
      } else {
        return {
          success: true,
          user: data.user,
          familyId: existingUser.family_id,
        };
      }
    } catch (error) {
      return { 
        success: false, 
        error: error.message 
      };
    }
  };