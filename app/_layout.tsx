import { BundleInspector } from '../.rorkai/inspector';
import { RorkErrorBoundary } from '../.rorkai/rork-error-boundary';
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState } from "react";
import { LoadingScreen } from "@/components/LoadingScreen";
import { useUserStore } from "@/store/userStore";
import { useAdStore } from "@/store/adStore";
import { NicknameModal } from "@/components/NicknameModal";
import { YandexInterstitial } from "@/components/YandexInterstitial";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { trpc, trpcClient } from "@/lib/trpc";
import { useAppState } from "@/hooks/useAppState";

export const unstable_settings = {
  initialRouteName: "(tabs)",
};

// Create a client for React Query
const queryClient = new QueryClient();

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    ...FontAwesome.font,
  });
  const [appLoading, setAppLoading] = useState(true);
  const [nicknameModalVisible, setNicknameModalVisible] = useState(false);
  const [interstitialVisible, setInterstitialVisible] = useState(false);
  const { nickname } = useUserStore();
  const { 
    shouldShowInterstitial, 
    recordInterstitialShown, 
    incrementLaunchCount 
  } = useAdStore();

  // Handle app state changes
  useAppState({
    onForeground: () => {
      // Show interstitial when returning from background
      if (shouldShowInterstitial()) {
        setTimeout(() => {
          setInterstitialVisible(true);
        }, 1000); // Small delay to ensure app is fully loaded
      }
      incrementLaunchCount();
    }
  });

  useEffect(() => {
    if (error) {
      console.error(error);
      throw error;
    }
  }, [error]);

  useEffect(() => {
    if (loaded) {
      // Simulate additional loading time for the custom loading screen
      setTimeout(() => {
        SplashScreen.hideAsync();
        setAppLoading(false);
        
        // Check if nickname is set
        if (!nickname) {
          setNicknameModalVisible(true);
        } else {
          // Show interstitial on app launch if conditions are met
          if (shouldShowInterstitial()) {
            setTimeout(() => {
              setInterstitialVisible(true);
            }, 2000); // Show after 2 seconds
          }
        }
        
        incrementLaunchCount();
      }, 2000);
    }
  }, [loaded, nickname]);

  const handleInterstitialClose = () => {
    setInterstitialVisible(false);
    recordInterstitialShown();
  };

  const handleInterstitialError = (error: string) => {
    console.error('Interstitial Ad Error:', error);
    setInterstitialVisible(false);
  };

  if (!loaded) {
    return null;
  }

  return (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        <LoadingScreen visible={appLoading} />
        <NicknameModal 
          visible={nicknameModalVisible} 
          onClose={() => setNicknameModalVisible(false)} 
        />
        <YandexInterstitial
          blockId="R-M-16776872-3"
          visible={interstitialVisible}
          onClose={handleInterstitialClose}
          onError={handleInterstitialError}
        />
        <BundleInspector><RorkErrorBoundary><RootLayoutNav /></RorkErrorBoundary></BundleInspector>
      </QueryClientProvider>
    </trpc.Provider>
  );
}

function RootLayoutNav() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}