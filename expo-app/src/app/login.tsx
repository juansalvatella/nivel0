import * as AppleAuthentication from "expo-apple-authentication";
import * as Google from "expo-auth-session/providers/google";
import * as WebBrowser from "expo-web-browser";
import React, { useEffect, useState } from "react";
import { Platform, Text, View } from "react-native";
import { authConfig, loginApple, loginGoogle } from "@/lib/api";
import { googleIosClientId } from "@/lib/config";
import { useStore } from "@/lib/store";
import { theme } from "@/lib/theme";
import { Button, ErrorBanner } from "@/components/ui";

WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen() {
  const { setSession } = useStore();
  const [error, setError] = useState("");
  const [googleOn, setGoogleOn] = useState(false);
  const clientId = googleIosClientId();
  const [, response, promptAsync] = Google.useIdTokenAuthRequest({
    clientId: clientId || "missing.apps.googleusercontent.com",
    iosClientId: clientId || undefined,
  });

  useEffect(() => {
    authConfig()
      .then((config) => setGoogleOn(Boolean(config.google && clientId)))
      .catch(() => setGoogleOn(false));
  }, [clientId]);

  useEffect(() => {
    const idToken = response?.type === "success" ? response.params.id_token : "";
    if (!idToken) return;
    loginGoogle(idToken)
      .then(setSession)
      .catch((err: Error) => setError(err.message));
  }, [response, setSession]);

  async function apple() {
    try {
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });
      if (!credential.identityToken) throw new Error("Apple no devolvió el acceso.");
      await setSession(
        await loginApple({
          identityToken: credential.identityToken,
          email: credential.email,
          fullName: credential.fullName,
        }),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo entrar.");
    }
  }

  return (
    <View style={{ flex: 1, justifyContent: "center", padding: 24, gap: 16, backgroundColor: theme.bg }}>
      <Text style={{ color: theme.gold2, fontSize: 34, fontWeight: "800" }}>Nivel 0</Text>
      <Text style={{ color: theme.muted, fontSize: 16 }}>Entra para ver y registrar el progreso.</Text>
      <ErrorBanner message={error} />
      {Platform.OS === "ios" ? (
        <AppleAuthentication.AppleAuthenticationButton
          buttonType={AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN}
          buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.WHITE}
          cornerRadius={12}
          style={{ width: "100%", height: 48 }}
          onPress={apple}
        />
      ) : (
        <Button label="Entrar con Apple" onPress={apple} />
      )}
      {googleOn ? <Button label="Entrar con Google" tone="plain" onPress={() => promptAsync()} /> : null}
    </View>
  );
}
