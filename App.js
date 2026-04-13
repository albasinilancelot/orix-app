import { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, ActivityIndicator, Text } from 'react-native';
import useAuthStore from './src/store/useAuthStore';
import AuthPage from './src/pages/AuthPage';
import DashboardPage from './src/pages/DashboardPage';

const Stack = createNativeStackNavigator();

export default function App() {
  const { user, isAuthenticated, hydrateAuth } = useAuthStore();
  const [isReady, setIsReady] = useAuthStore((state) => [state.user]);

  useEffect(() => {
    const prepare = async () => {
      try {
        await hydrateAuth();
      } catch (e) {
        console.warn(e);
      } finally {
        setIsReady(true);
      }
    };

    prepare();
  }, []);

  if (!isReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#1D9E75" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
      >
        {!isAuthenticated ? (
          <Stack.Screen
            name="Auth"
            component={AuthPage}
            options={{
              animationEnabled: false,
            }}
          />
        ) : (
          <Stack.Screen
            name="Dashboard"
            component={DashboardPage}
            options={{
              animationEnabled: false,
            }}
          />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
