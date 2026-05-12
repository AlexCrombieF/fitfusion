import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

export default function RootLayout() {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: { queries: { staleTime: 60_000, retry: 1 } },
  }));

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <StatusBar style="light" backgroundColor="#080810" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "#080810" } }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="(auth)/login" options={{ presentation: "modal" }} />
          <Stack.Screen name="(auth)/register" options={{ presentation: "modal" }} />
          <Stack.Screen name="try-on/[id]" options={{ presentation: "fullScreenModal" }} />
        </Stack>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
