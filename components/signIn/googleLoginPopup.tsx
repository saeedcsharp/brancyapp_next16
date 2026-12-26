import { clearClientAuthState } from "brancy/helper/clientSignOut";
import { useSession } from "next-auth/react";
import { useEffect, useRef } from "react";

function buildGoogleAuthUrl() {
  const params = new URLSearchParams({
    client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "",
    redirect_uri: `${window.location.origin}/googleoauth`,
    response_type: "code",
    scope: "openid email profile",
    access_type: "offline",
    prompt: "consent",
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
}

interface GoogleLoginPopupProps {
  onSuccess?: () => void;
  onError?: (error: string) => void;
  onClose?: () => void;
}

export function useGoogleLoginPopup({ onSuccess, onError, onClose }: GoogleLoginPopupProps) {
  const popupRef = useRef<Window | null>(null);
  const { update } = useSession();

  const onSuccessRef = useRef<GoogleLoginPopupProps["onSuccess"]>(onSuccess);
  const onErrorRef = useRef<GoogleLoginPopupProps["onError"]>(onError);
  const onCloseRef = useRef<GoogleLoginPopupProps["onClose"]>(onClose);

  useEffect(() => {
    onSuccessRef.current = onSuccess;
  }, [onSuccess]);

  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    // گوش دادن به پیام از popup
    const handleMessage = async (event: MessageEvent) => {
      // بررسی origin برای امنیت
      if (event.origin !== window.location.origin) {
        return;
      }

      // بررسی نوع پیام
      if (event.data?.type === "GOOGLE_AUTH_SUCCESS") {
        // آپدیت کردن session
        await update();

        // بستن popup به صورت اجباری
        if (popupRef.current && !popupRef.current.closed) {
          popupRef.current.close();
        }

        // فراخوانی callback موفقیت
        onSuccessRef.current?.();

        // ریدایرکت در پنجره اصلی (نه داخل پاپ‌آپ)
        await clearClientAuthState();
        window.location.replace("/home");
      }
    };

    window.addEventListener("message", handleMessage);

    return () => {
      window.removeEventListener("message", handleMessage);
      // بستن popup اگر هنوز باز است
      if (popupRef.current && !popupRef.current.closed) {
        popupRef.current.close();
      }
    };
  }, [update]);

  const openGooglePopup = () => {
    // محاسبه موقعیت مرکزی popup
    const width = 500;
    const height = 600;
    const left = window.screen.width / 2 - width / 2;
    const top = window.screen.height / 2 - height / 2;

    // باز کردن popup
    const popup = window.open(
      buildGoogleAuthUrl(),
      "Google Login",
      `width=${width},height=${height},left=${left},top=${top},toolbar=no,location=no,status=no,menubar=no,scrollbars=yes,resizable=yes`
    );

    if (!popup) {
      onErrorRef.current?.(
        "Failed to open popup. Please check your browser settings."
      );
      return;
    }

    popupRef.current = popup;

    // بررسی اینکه popup بسته شده یا نه
    const checkPopupClosed = setInterval(() => {
      if (popup.closed) {
        clearInterval(checkPopupClosed);
        popupRef.current = null;
        onCloseRef.current?.();
      }
    }, 500);
  };

  return { openGooglePopup };
}

// کامپوننت دکمه برای استفاده راحت‌تر
interface GoogleLoginButtonProps extends GoogleLoginPopupProps {
  children?: React.ReactNode;
  className?: string;
  disabled?: boolean;
}

export default function GoogleLoginButton({
  onSuccess,
  onError,
  onClose,
  children,
  className,
  disabled,
}: GoogleLoginButtonProps) {
  const { openGooglePopup } = useGoogleLoginPopup({
    onSuccess,
    onError,
    onClose,
  });

  return (
    <button
      onClick={openGooglePopup}
      disabled={disabled}
      className={className}
      type="button">
      {children || "Login with Google"}
    </button>
  );
}
