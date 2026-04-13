import { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { useNavigate } from 'react-router-dom';
import {
  signUpWithEmail,
  signInWithEmail,
  signUpWithPhone,
  verifyPhoneOTP,
  signInWithGoogle,
  signInWithApple,
} from '../services/auth';
import useAuthStore from '../store/useAuthStore';

export default function AuthPage() {
  const navigate = useNavigate();
  const { setUser, setFamilyId, setAuthMethod } = useAuthStore();

  const [authMode, setAuthMode] = useState('method');
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [familyName, setFamilyName] = useState('');

  const [phoneNumber, setPhoneNumber] = useState('+33');
  const [otp, setOtp] = useState('');
  const [sessionId, setSessionId] = useState(null);

  const handleEmailAuth = async () => {
    if (!email || !password) {
      setError('Email et mot de passe requis');
      return;
    }

    if (!isLogin && (!fullName || !familyName)) {
      setError('Tous les champs sont requis');
      return;
    }

    setLoading(true);
    setError('');

    let result;
    if (isLogin) {
      result = await signInWithEmail(email, password);
    } else {
      result = await signUpWithEmail(email, password, fullName, familyName);
    }

    if (result.success) {
      setUser(result.user);
      setFamilyId(result.familyId);
      setAuthMethod('email');
      navigate('/dashboard');
    } else {
      setError(result.error);
    }

    setLoading(false);
  };

  const handlePhoneRequest = async () => {
    if (!phoneNumber || !fullName || !familyName) {
      setError('Téléphone et nom requis');
      return;
    }

    setLoading(true);
    setError('');

    const result = await signUpWithPhone(phoneNumber, fullName, familyName);

    if (result.success) {
      setSessionId(result.sessionId);
      setAuthMode('phone-otp');
      setError('');
    } else {
      setError(result.error);
    }

    setLoading(false);
  };

  const handlePhoneVerify = async () => {
    if (!otp) {
      setError('Code OTP requis');
      return;
    }

    setLoading(true);
    setError('');

    const result = await verifyPhoneOTP(phoneNumber, otp);

    if (result.success) {
      setUser(result.user);
      setFamilyId(result.familyId);
      setAuthMethod('phone');
      navigate('/dashboard');
    } else {
      setError(result.error);
    }

    setLoading(false);
  };

  const handleGoogle = async () => {
    setLoading(true);
    setError('');

    const result = await signInWithGoogle();

    if (result.success) {
      setUser(result.user);
      setFamilyId(result.familyId);
      setAuthMethod('google');
      navigate('/dashboard');
    } else {
      setError(result.error);
    }

    setLoading(false);
  };

  const handleApple = async () => {
    setLoading(true);
    setError('');

    const result = await signInWithApple();

    if (result.success) {
      setUser(result.user);
      setFamilyId(result.familyId);
      setAuthMethod('apple');
      navigate('/dashboard');
    } else {
      setError(result.error);
    }

    setLoading(false);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.logoContainer}>
        <Text style={styles.logo}>🏠 ORIX</Text>
        <Text style={styles.tagline}>Family Coordination, Simplified</Text>
      </View>

      {error && <Text style={styles.error}>{error}</Text>}

      {authMode === 'method' && (
        <View style={styles.methodsContainer}>
          <Text style={styles.title}>Se Connecter ou Créer un Compte</Text>

          <TouchableOpacity
            style={styles.methodButton}
            onPress={() => {
              setAuthMode('email');
              setIsLogin(true);
            }}
          >
            <Text style={styles.methodButtonIcon}>📧</Text>
            <View style={styles.methodButtonTextContainer}>
              <Text style={styles.methodButtonText}>Email</Text>
              <Text style={styles.methodButtonSubtext}>Avec email/password</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.methodButton}
            onPress={() => {
              setAuthMode('phone');
              setIsLogin(false);
            }}
          >
            <Text style={styles.methodButtonIcon}>📱</Text>
            <View style={styles.methodButtonTextContainer}>
              <Text style={styles.methodButtonText}>Téléphone</Text>
              <Text style={styles.methodButtonSubtext}>Via SMS (OTP)</Text>
            </View>
          </TouchableOpacity>

          <View style={styles.divider} />

          <Text style={styles.socialTitle}>Ou connectez-vous avec:</Text>

          <TouchableOpacity
            style={styles.socialButton}
            onPress={handleGoogle}
            disabled={loading}
          >
            <Text style={styles.socialIcon}>🔍</Text>
            <Text style={styles.socialButtonText}>Google</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.socialButton}
            onPress={handleApple}
            disabled={loading}
          >
            <Text style={styles.socialIcon}>🍎</Text>
            <Text style={styles.socialButtonText}>Apple</Text>
          </TouchableOpacity>
        </View>
      )}

      {authMode === 'email' && (
        <View style={styles.formContainer}>
          <TouchableOpacity
            onPress={() => setAuthMode('method')}
            style={styles.backButton}
          >
            <Text style={styles.backButtonText}>← Retour</Text>
          </TouchableOpacity>

          <Text style={styles.title}>
            {isLogin ? 'Se Connecter' : 'Créer un Compte'}
          </Text>

          {!isLogin && (
            <>
              <TextInput
                style={styles.input}
                placeholder="Ton nom"
                value={fullName}
                onChangeText={setFullName}
                editable={!loading}
              />
              <TextInput
                style={styles.input}
                placeholder="Nom de la famille"
                value={familyName}
                onChangeText={setFamilyName}
                editable={!loading}
              />
            </>
          )}

          <TextInput
            style={styles.input}
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            inputMode="email"
            editable={!loading}
          />

          <TextInput
            style={styles.input}
            placeholder="Mot de passe"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={true}
            editable={!loading}
          />

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleEmailAuth}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.buttonText}>
                {isLogin ? 'Se Connecter' : 'Créer le Compte'}
              </Text>
            )}
          </TouchableOpacity>

          {isLogin && (
            <TouchableOpacity
              onPress={() => setIsLogin(false)}
            >
              <Text style={styles.link}>Pas de compte? Créer un</Text>
            </TouchableOpacity>
          )}

          {!isLogin && (
            <TouchableOpacity
              onPress={() => setIsLogin(true)}
            >
              <Text style={styles.link}>Déjà un compte? Se connecter</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {authMode === 'phone' && !sessionId && (
        <View style={styles.formContainer}>
          <TouchableOpacity
            onPress={() => setAuthMode('method')}
            style={styles.backButton}
          >
            <Text style={styles.backButtonText}>← Retour</Text>
          </TouchableOpacity>

          <Text style={styles.title}>Créer un Compte avec Téléphone</Text>

          <TextInput
            style={styles.input}
            placeholder="Ton nom"
            value={fullName}
            onChangeText={setFullName}
            editable={!loading}
          />

          <TextInput
            style={styles.input}
            placeholder="Nom de la famille"
            value={familyName}
            onChangeText={setFamilyName}
            editable={!loading}
          />

          <TextInput
            style={styles.input}
            placeholder="+33 6 12 34 56 78"
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            inputMode="tel"
            editable={!loading}
          />

          <Text style={styles.hint}>
            Nous vous enverrons un code OTP par SMS
          </Text>

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handlePhoneRequest}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.buttonText}>Recevoir OTP par SMS</Text>
            )}
          </TouchableOpacity>
        </View>
      )}

      {authMode === 'phone-otp' && sessionId && (
        <View style={styles.formContainer}>
          <TouchableOpacity
            onPress={() => {
              setAuthMode('method');
              setSessionId(null);
            }}
            style={styles.backButton}
          >
            <Text style={styles.backButtonText}>← Retour</Text>
          </TouchableOpacity>

          <Text style={styles.title}>Entrez le Code OTP</Text>

          <Text style={styles.hint}>
            Nous avons envoyé un code à {phoneNumber}
          </Text>

          <TextInput
            style={styles.input}
            placeholder="000000"
            value={otp}
            onChangeText={setOtp}
            inputMode="numeric"
            maxLength={6}
            editable={!loading}
          />

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handlePhoneVerify}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.buttonText}>Vérifier le Code</Text>
            )}
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  logoContainer: {
    alignItems: 'center',
    marginVertical: 40,
  },
  logo: {
    fontSize: 48,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  tagline: {
    fontSize: 14,
    color: '#666',
  },
  error: {
    backgroundColor: '#e74c3c',
    color: 'white',
    padding: 12,
    borderRadius: 4,
    marginBottom: 20,
    textAlign: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
    textAlign: 'center',
  },
  methodsContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
  },
  methodButton: {
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    flexDirection: 'row',
    alignItems: 'center',
  },
  methodButtonIcon: {
    fontSize: 32,
    marginRight: 15,
  },
  methodButtonTextContainer: {
    flex: 1,
  },
  methodButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  methodButtonSubtext: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: '#e0e0e0',
    marginVertical: 20,
  },
  socialTitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    textAlign: 'center',
  },
  socialButton: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  socialIcon: {
    fontSize: 20,
    marginRight: 10,
  },
  socialButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  formContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
  },
  backButton: {
    marginBottom: 20,
  },
  backButtonText: {
    color: '#1D9E75',
    fontSize: 14,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 14,
    backgroundColor: '#f9f9f9',
  },
  hint: {
    fontSize: 12,
    color: '#999',
    marginBottom: 15,
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#1D9E75',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginVertical: 20,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  link: {
    color: '#1D9E75',
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
  },
});
