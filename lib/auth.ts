import * as Linking from "expo-linking";
import * as SecureStore from "expo-secure-store";
import * as WebBrowser from "expo-web-browser";

import { fetchAPI } from "@/lib/fetch";
import { parseFullName } from "@/lib/utils";

export const tokenCache = {
  async getToken(key: string) {
    try {
      const item = await SecureStore.getItemAsync(key);
      if (item) {
        console.log(`${key} was used 🔐 \n`);
      } else {
        console.log("No values stored under key: " + key);
      }
      return item;
    } catch (error) {
      console.error("SecureStore get item error: ", error);
      await SecureStore.deleteItemAsync(key);
      return null;
    }
  },
  async saveToken(key: string, value: string) {
    try {
      return SecureStore.setItemAsync(key, value);
    } catch (err) {
      return;
    }
  },
};

const dismissOAuthBrowser = () => {
  try {
    WebBrowser.dismissAuthSession();
  } catch {
    try {
      WebBrowser.dismissBrowser();
    } catch {
      // The browser may already be closed on this platform.
    }
  }
};

type ClerkUserLike = {
  id: string;
  firstName?: string | null;
  lastName?: string | null;
  update: (params: { firstName: string; lastName: string }) => Promise<unknown>;
};

export const syncUserProfileIfNeeded = async (user?: ClerkUserLike | null) => {
  if (!user?.id || user.firstName) {
    return;
  }

  try {
    const response = await fetchAPI(`/(api)/user/${user.id}`);
    const name = response?.data?.name;

    if (!name) {
      return;
    }

    const { firstName, lastName } = parseFullName(name);
    await user.update({ firstName, lastName });
  } catch {
    // User may not exist in the database yet.
  }
};

export const googleOAuth = async (startOAuthFlow: any) => {
  try {
    dismissOAuthBrowser();

    const { createdSessionId, setActive, signUp } = await startOAuthFlow({
      redirectUrl: Linking.createURL("/(root)/(tabs)/home"),
    });

    if (createdSessionId) {
      if (setActive) {
        await setActive({ session: createdSessionId });

        if (signUp?.createdUserId) {
          const firstName = signUp.firstName ?? "";
          const lastName = signUp.lastName ?? "";
          const fullName =
            `${firstName} ${lastName}`.trim() ||
            signUp.emailAddress?.split("@")[0] ||
            "User";

          await fetchAPI("/(api)/user", {
            method: "POST",
            body: JSON.stringify({
              name: fullName,
              email: signUp.emailAddress,
              clerkId: signUp.createdUserId,
            }),
          });
        }

        return {
          success: true,
          code: "success",
          message: "You have successfully signed in with Google",
        };
      }
    }

    return {
      success: false,
      message: "An error occurred while signing in with Google",
    };
  } catch (err: any) {
    console.error(err);

    const message =
      err?.errors?.[0]?.longMessage ||
      err?.errors?.[0]?.message ||
      err?.message ||
      "An error occurred while signing in with Google";

    return {
      success: false,
      code: err.code,
      message,
    };
  } finally {
    dismissOAuthBrowser();
  }
};