import ProgressBar from "brancy/components/design/progressBar/progressBar";
import Tooltip from "brancy/components/design/tooltip/tooltip";
import { NotifType, notify, ResponseType } from "brancy/components/notifications/notificationBox";
import Loading from "brancy/components/notOk/loading";
import PriceFormater, { PriceFormaterClassName } from "brancy/components/priceFormater";
import { MethodType } from "brancy/helper/api";
import { getClientMediaBaseUrl, redirectHostUrl } from "brancy/helper/apiBaseUrl";
import { clientFetchApi } from "brancy/helper/clientFetchApi";
import { performClientSignOut } from "brancy/helper/clientSignOut";
import { RoleAccess } from "brancy/helper/loadingStatus";
import { convertMillisecondsToDays, convertToMilliseconds } from "brancy/helper/manageTimer";
import { LanguageKey } from "brancy/i18n";
import { PsgFeatureType } from "brancy/models/enums";
import {
  IBasePackagePrice,
  IPsgFeatureInfo,
  IReserveFeaturePrices,
  PlanTier,
  UserPackageInfo,
} from "brancy/models/interfaces";
import { generateMockFeaturesList, generateMockUserPackageInfo, getMockCurrentUserPlan } from "brancy/models/mockData";
import { useSession } from "next-auth/react";
import Head from "next/head";
import { useRouter } from "next/router";
import {
  KeyboardEvent,
  memo,
  useCallback,
  useDeferredValue,
  useEffect,
  useId,
  useMemo,
  useReducer,
  useRef,
  useState,
  useTransition,
} from "react";
import { useTranslation } from "react-i18next";
import styles from "./upgrade.module.css";
import SwitchAccount from "brancy/components/switchAccount/switchAccount";
import InvalidIpModalContent from "brancy/components/switchAccount/invalidIpModalContent";
import Modal from "brancy/components/design/modal";
const basePictureUrl = getClientMediaBaseUrl();
const host = typeof window !== "undefined" ? window.location.host : "";
type UpgradeState = {
  packageExtensions: IBasePackagePrice[];
  tokenPackages: IReserveFeaturePrices[];
  domainPackages: IReserveFeaturePrices[];
  winnerPickerPackages: IReserveFeaturePrices[];
  userPackageInfo: UserPackageInfo | null;
  currentUserPlan: PlanTier | null;
  loading: boolean;
  activeTab: "packages" | "tokens" | "ai" | "domain" | "winnerpicker";
  expandedSections: {
    packages: boolean;
    tokens: boolean;
    domain: boolean;
    winnerpicker: boolean;
  };
  yourPlanExpanded: boolean;
};
type UpgradeAction =
  | { type: "SET_PACKAGE_EXTENSIONS"; payload: IBasePackagePrice[] }
  | { type: "SET_TOKEN_PACKAGES"; payload: IReserveFeaturePrices[] }
  | { type: "SET_DOMAIN_PACKAGES"; payload: IReserveFeaturePrices[] }
  | { type: "SET_WINNER_PICKER_PACKAGES"; payload: IReserveFeaturePrices[] }
  | { type: "SET_USER_PACKAGE_INFO"; payload: UserPackageInfo | null }
  | { type: "SET_CURRENT_USER_PLAN"; payload: PlanTier }
  | { type: "SET_LOADING"; payload: boolean }
  | {
      type: "SET_ACTIVE_TAB";
      payload: "packages" | "tokens" | "ai" | "domain" | "winnerpicker";
    }
  | {
      type: "TOGGLE_SECTION";
      payload: "packages" | "tokens" | "domain" | "winnerpicker";
    }
  | {
      type: "SET_EXPANDED_SECTIONS";
      payload: Partial<UpgradeState["expandedSections"]>;
    }
  | { type: "TOGGLE_YOUR_PLAN" };
type UpgradeSection = "packages" | "tokens" | "domain" | "winnerpicker";
const initialState: UpgradeState = {
  packageExtensions: [],
  tokenPackages: [],
  domainPackages: [],
  winnerPickerPackages: [],
  userPackageInfo: null,
  currentUserPlan: null,
  loading: true,
  activeTab: "packages",
  expandedSections: {
    packages: false,
    tokens: false,
    domain: false,
    winnerpicker: false,
  },
  yourPlanExpanded: typeof window !== "undefined" && window.innerWidth >= 1024,
};
// A null remaining value means unlimited; 0 means exhausted.
const getSliderPercentage = (
  pkg: { sliderRemainingValue: number | null; sliderTotalValue: number } | null | undefined,
): number => {
  if (!pkg) return 0;
  if (pkg.sliderRemainingValue === null) return 100;
  if (!pkg.sliderTotalValue) return 0;
  return Math.max(0, Math.min(100, (pkg.sliderRemainingValue / pkg.sliderTotalValue) * 100));
};
const upgradeReducer = (state: UpgradeState, action: UpgradeAction): UpgradeState => {
  switch (action.type) {
    case "SET_PACKAGE_EXTENSIONS":
      return { ...state, packageExtensions: action.payload };
    case "SET_TOKEN_PACKAGES":
      return { ...state, tokenPackages: action.payload };
    case "SET_DOMAIN_PACKAGES":
      return { ...state, domainPackages: action.payload };
    case "SET_WINNER_PICKER_PACKAGES":
      return { ...state, winnerPickerPackages: action.payload };
    case "SET_USER_PACKAGE_INFO":
      return { ...state, userPackageInfo: action.payload };
    case "SET_CURRENT_USER_PLAN":
      return { ...state, currentUserPlan: action.payload };
    case "SET_LOADING":
      return { ...state, loading: action.payload };
    case "SET_ACTIVE_TAB":
      return { ...state, activeTab: action.payload };
    case "TOGGLE_SECTION":
      return {
        ...state,
        expandedSections: {
          ...state.expandedSections,
          [action.payload]: !state.expandedSections[action.payload],
        },
      };
    case "SET_EXPANDED_SECTIONS":
      return {
        ...state,
        expandedSections: { ...state.expandedSections, ...action.payload },
      };
    case "TOGGLE_YOUR_PLAN":
      return {
        ...state,
        yourPlanExpanded: !state.yourPlanExpanded,
      };
    default:
      return state;
  }
};
const Upgrade = memo(function Upgrade() {
  const { t } = useTranslation();
  const router = useRouter();
  const { data: session } = useSession();
  const abortControllerRef = useRef<AbortController | null>(null);
  const sectionRefs = useRef<Record<UpgradeSection, HTMLElement | null>>({
    packages: null,
    tokens: null,
    domain: null,
    winnerpicker: null,
  });
  const pendingSectionFocusRef = useRef<UpgradeSection | null>(null);
  const [highlightedSection, setHighlightedSection] = useState<UpgradeSection | null>(null);
  const skipNextSessionLoadRef = useRef(false);
  const isClosingRef = useRef(false);
  const [isPending, startTransition] = useTransition();
  const componentId = useId();
  const [state, dispatch] = useReducer(upgradeReducer, initialState);
  const deferredLoading = useDeferredValue(state.loading || isPending);

  const handleSignOut = useCallback(async () => {
    try {
      await performClientSignOut("/");
    } catch (error) {
      console.error("Sign out error:", error);
    }
  }, []);

  const handleClose = useCallback(() => {
    if (isClosingRef.current || router.pathname === "/home") return;
    isClosingRef.current = true;
    void router.replace("/home").catch(() => {
      isClosingRef.current = false;
    });
  }, [router]);

  const getUserPackageInfo = useCallback(async () => {
    try {
      const res = await clientFetchApi<boolean, IPsgFeatureInfo>("/api/psg/GetPackageFeatureDetails", {
        methodType: MethodType.get,
        session: session,
        data: undefined,
        queries: undefined,
        onUploadProgress: undefined,
      });
      const currentPlan = getMockCurrentUserPlan(t, res.value.followerCount);
      dispatch({ type: "SET_CURRENT_USER_PLAN", payload: currentPlan });
      const userPackageInfo: UserPackageInfo = generateMockUserPackageInfo(t, res.value);

      dispatch({ type: "SET_USER_PACKAGE_INFO", payload: userPackageInfo });
    } catch (error) {
      notify(ResponseType.Unexpected, NotifType.Error);
    }
  }, [t, session]);

  const getTokenPackages = useCallback(async () => {
    try {
      if (!session) return;
      const res = await clientFetchApi<boolean, IReserveFeaturePrices[]>("/api/psg/GetReserveFeaturePrices", {
        methodType: MethodType.get,
        session: session,
        data: undefined,
        queries: undefined,
        onUploadProgress: undefined,
      });
      if (res.succeeded) {
        const aiPackages = res.value.filter((x) => x.featureId === PsgFeatureType.AI);
        const customPackage = res.value.filter((x) => x.featureId === PsgFeatureType.CustomDomain);
        const lotteryPackage = res.value.filter((x) => x.featureId === PsgFeatureType.Lottery);
        dispatch({ type: "SET_TOKEN_PACKAGES", payload: aiPackages });
        dispatch({ type: "SET_DOMAIN_PACKAGES", payload: customPackage });
        dispatch({
          type: "SET_WINNER_PICKER_PACKAGES",
          payload: lotteryPackage,
        });
      } else notify(res.info.responseType, NotifType.Warning);
    } catch (error) {
      notify(ResponseType.Unexpected, NotifType.Error);
    }
  }, [session]);
  const getPackageExtensions = useCallback(async () => {
    if (!session) return;
    try {
      console.log("Fetching package prices111...");
      const res = await clientFetchApi<boolean, IBasePackagePrice[]>("/api/psg/GetPackagePrices", {
        methodType: MethodType.get,
        session: session,
        data: undefined,
        queries: undefined,
        onUploadProgress: undefined,
      });
      if (res.succeeded) {
        dispatch({ type: "SET_PACKAGE_EXTENSIONS", payload: res.value });
      } else notify(res.info.responseType, NotifType.Warning);
    } catch (error) {
      notify(ResponseType.Unexpected, NotifType.Error);
    }
  }, [session]);
  const handleTokenPurchase = useCallback(
    async (tokenPackageId: number) => {
      if ((state.userPackageInfo?.packageRemainingTime ?? 0) <= 0) return;
      try {
        const res = await clientFetchApi<boolean, string>("/api/psg/GetRedirectReserveFeaturePrice", {
          methodType: MethodType.get,
          session: session,
          data: null,
          queries: [{ key: "reserveFeatureId", value: tokenPackageId.toString() }],
          onUploadProgress: undefined,
        });
        if (res.succeeded) {
          if (host.includes(redirectHostUrl())) {
            router.push(res.value);
          } else {
            window.location.href = `https://${redirectHostUrl()}/redirectInterface?redirectUrl=${encodeURIComponent(res.value)}`;
          }
        }
      } catch (error) {
        notify(ResponseType.Unexpected, NotifType.Error);
      }
    },
    [session, router, host, state.userPackageInfo],
  );
  const handlePackageExtension = useCallback(
    async (monthCount: number) => {
      try {
        const res = await clientFetchApi<boolean, string>(`/api/psg/GetPackageRedirectUrl`, {
          methodType: MethodType.get,
          session: session,
          data: null,
          queries: [{ key: "monthCount", value: monthCount.toString() }],
          onUploadProgress: undefined,
        });
        if (res.succeeded) {
          if (host.includes(redirectHostUrl())) {
            router.push(res.value);
          } else {
            window.location.href = `https://${redirectHostUrl()}/redirectInterface?redirectUrl=${encodeURIComponent(res.value)}`;
          }
        } else notify(res.info.responseType, NotifType.Warning);
      } catch (error) {
        notify(ResponseType.Unexpected, NotifType.Error);
      }
    },
    [session, router, host],
  );

  const formatTimeRemaining = useCallback(
    (timestamp: number | null) => {
      if (timestamp === null) return "";
      const days = Math.max(0, Math.round(timestamp / (24 * 60 * 60 * 1000)));
      return `${days.toLocaleString()} ${t(LanguageKey.countdown_Days)} ${t(LanguageKey.remainingTime)} `;
    },
    [t],
  );
  const formatTokenRemaining = useCallback(
    (tokens: number | null) => {
      if (tokens === null) return "";
      const safeTokens = Math.max(0, tokens);
      return `${safeTokens.toLocaleString()} ${t(LanguageKey.Tokens)} `;
    },
    [t],
  );
  const formatNumberRemaining = useCallback(
    (tokens: number | null) => {
      if (tokens === null) return "";
      const safeNumber = Math.max(0, tokens);
      return `${safeNumber} `;
    },
    [t],
  );
  const aiTokenProgressPercentage = useMemo(
    () => getSliderPercentage(state.userPackageInfo?.aiPackage),
    [state.userPackageInfo],
  );
  const aiReserveTokenProgressPercentage = useMemo(
    () => getSliderPercentage(state.userPackageInfo?.aiReservePackage),
    [state.userPackageInfo],
  );
  const customDomainTokenProgressPercentage = useMemo(
    () => getSliderPercentage(state.userPackageInfo?.customDomainPackage),
    [state.userPackageInfo],
  );
  const reverseCustomDomainTokenProgressPercentage = useMemo(
    () => getSliderPercentage(state.userPackageInfo?.customDomainReservePackage),
    [state.userPackageInfo],
  );
  const lotteryTokenProgressPercentage = useMemo(
    () => getSliderPercentage(state.userPackageInfo?.lotteryPackage),
    [state.userPackageInfo],
  );
  const reverseLotteryTokenProgressPercentage = useMemo(
    () => getSliderPercentage(state.userPackageInfo?.lotteryReservePackage),
    [state.userPackageInfo],
  );
  const packageTimeProgressPercentage = useMemo(() => {
    if (!state.userPackageInfo) return 0;
    if (state.userPackageInfo.packageRemainingTime <= 0) return 0;
    return Math.max(
      0,
      Math.min(100, (state.userPackageInfo.packageRemainingTime / state.userPackageInfo.packageTotalDuration) * 100),
    );
  }, [state.userPackageInfo]);
  const isMainPackageActive = (state.userPackageInfo?.packageRemainingTime ?? 0) > 0;
  const toggleSection = useCallback(
    (section: "packages" | "tokens" | "domain" | "winnerpicker") => {
      if (!isMainPackageActive) return;
      dispatch({ type: "TOGGLE_SECTION", payload: section });
    },
    [isMainPackageActive],
  );
  const toggleYourPlan = useCallback(() => {
    dispatch({ type: "TOGGLE_YOUR_PLAN" });
  }, []);

  // Helper function to get effective percentage (checks main first, then reserve)
  const getEffectivePercentage = useCallback(
    (mainPercentage: number, reservePercentage: number | null = null): number => {
      // If main package exists and has value, use it
      if (mainPercentage > 0) {
        return mainPercentage;
      }
      // If main is empty/null and reserve exists, use reserve
      if (reservePercentage !== null && reservePercentage > 0) {
        return reservePercentage;
      }
      // If both are empty/null, return 0 (which triggers percentage < 1)
      return 0;
    },
    [],
  );

  // Effective percentages for each section (main + reserve fallback)
  const effectiveAiPercentage = useMemo(
    () => getEffectivePercentage(aiTokenProgressPercentage, aiReserveTokenProgressPercentage),
    [aiTokenProgressPercentage, aiReserveTokenProgressPercentage],
  );

  const effectiveDomainPercentage = useMemo(
    () => getEffectivePercentage(customDomainTokenProgressPercentage, reverseCustomDomainTokenProgressPercentage),
    [customDomainTokenProgressPercentage, reverseCustomDomainTokenProgressPercentage],
  );

  const effectiveLotteryPercentage = useMemo(() => {
    return getEffectivePercentage(lotteryTokenProgressPercentage, reverseLotteryTokenProgressPercentage);
  }, [lotteryTokenProgressPercentage, reverseLotteryTokenProgressPercentage]);

  const getProgressBarColor = useCallback((percentage: number) => {
    if (percentage < 5) return "red";
    if (percentage < 20) return "orange";
    return "default";
  }, []);
  const getWarningMessage = useCallback(
    (percentage: number, sectionType?: "package" | "ai" | "domain" | "winnerpicker") => {
      const svgIcon = (
        <svg fill="none" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" width="16" height="16">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M10.8 13.7a.8.8 0 0 1-1.5 0V9.4a.8.8 0 0 1 1.5 0zM9 6q0-.9 1-1 1 .1 1 1-.1.9-1 1a1 1 0 0 1-1-1m1-5.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19"
            fill="currentColor"
          />
        </svg>
      );

      // Warn only when neither the main nor the reserve package has anything left.
      if (percentage <= 0) {
        let message = t(LanguageKey.subscriptionExpired);
        if (sectionType === "winnerpicker") {
          message = t(LanguageKey.winnerpickerexpired);
        } else if (sectionType === "ai") {
          message = t(LanguageKey.Aiexpired);
        }
        return (
          <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            {svgIcon}
            {message}
          </span>
        );
      }
      return null;
    },
    [t],
  );
  const getWarningStyle = useCallback((percentage: number) => {
    return percentage <= 0 ? styles.danger : "";
  }, []);
  const getSectionIconClass = useCallback((percentage: number) => {
    return percentage <= 0 ? `${styles.sectionIcon} ${styles.danger}` : styles.sectionIcon;
  }, []);
  const calculateOriginalPrice = useCallback((currentPrice: number, discount: number) => {
    const originalPrice = Math.round(currentPrice / (1 - discount / 100));
    return originalPrice;
  }, []);
  const getExpandIconClass = useCallback((isExpanded: boolean) => {
    return isExpanded ? styles.expandicon : `${styles.expandicon} ${styles.collapsed}`;
  }, []);
  const handleKeyDown = useCallback((event: KeyboardEvent<HTMLElement>, action: () => void) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      action();
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        router.push("/home");
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [router]);
  useEffect(() => {
    if (!session || !RoleAccess(session)) return;
    if (skipNextSessionLoadRef.current) {
      skipNextSessionLoadRef.current = false;
      return;
    }
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const loadData = async () => {
      if (controller.signal.aborted) return;
      dispatch({ type: "SET_LOADING", payload: true });
      try {
        await Promise.all([getUserPackageInfo(), getPackageExtensions(), getTokenPackages()]);
      } catch (error) {
        if (!controller.signal.aborted) {
          notify(ResponseType.Unexpected, NotifType.Error);
        }
      } finally {
        if (!controller.signal.aborted) {
          dispatch({ type: "SET_LOADING", payload: false });
        }
      }
    };
    startTransition(async () => {
      await loadData();
    });
    return () => {
      controller.abort();
      abortControllerRef.current = null;
    };
  }, [session, getUserPackageInfo, getTokenPackages, getPackageExtensions, startTransition]);

  useEffect(() => {
    if (!state.userPackageInfo) return;
    if (!isMainPackageActive) {
      dispatch({
        type: "SET_EXPANDED_SECTIONS",
        payload: { packages: true, tokens: false, domain: false, winnerpicker: false },
      });
      return;
    }

    const packageProgress = packageTimeProgressPercentage;
    const tokenProgress = effectiveAiPercentage;
    const domainProgress = effectiveDomainPercentage;
    const winnerPickerProgress = effectiveLotteryPercentage;

    dispatch({
      type: "SET_EXPANDED_SECTIONS",
      payload: {
        packages: packageProgress < 20,
        tokens: tokenProgress < 20,
        domain: domainProgress < 20,
        winnerpicker: winnerPickerProgress < 20,
      },
    });
  }, [
    state.userPackageInfo,
    isMainPackageActive,
    packageTimeProgressPercentage,
    effectiveAiPercentage,
    effectiveDomainPercentage,
    effectiveLotteryPercentage,
  ]);

  useEffect(() => {
    if (!router.isReady) return;
    const querySection = router.query.section;
    if (!state.userPackageInfo || typeof querySection !== "string") {
      pendingSectionFocusRef.current = null;
      setHighlightedSection(null);
      return;
    }
    const requestedSection =
      querySection === "ai"
        ? "tokens"
        : querySection === "domain" || querySection === "winnerpicker"
          ? querySection
          : null;
    if (!requestedSection) {
      pendingSectionFocusRef.current = null;
      setHighlightedSection(null);
      return;
    }

    const targetSection = isMainPackageActive ? requestedSection : "packages";
    pendingSectionFocusRef.current = targetSection;
    dispatch({
      type: "SET_EXPANDED_SECTIONS",
      payload: {
        packages: targetSection === "packages",
        tokens: targetSection === "tokens",
        domain: targetSection === "domain",
        winnerpicker: targetSection === "winnerpicker",
      },
    });
  }, [router.isReady, router.query.section, state.userPackageInfo, isMainPackageActive]);

  useEffect(() => {
    const targetSection = pendingSectionFocusRef.current;
    if (!targetSection || !state.expandedSections[targetSection]) return;
    pendingSectionFocusRef.current = null;

    requestAnimationFrame(() => {
      sectionRefs.current[targetSection]?.scrollIntoView({ behavior: "smooth", block: "center" });
      setHighlightedSection(targetSection);
    });
  }, [state.expandedSections]);

  // مدیریت وضعیت yourPlanExpanded بر اساس عرض صفحه
  useEffect(() => {
    const handleResize = () => {
      const isMobile = window.innerWidth < 1024;
      // اگر در موبایل هستیم، فقط در بار اول بسته می‌شود
      // بعد از آن کاربر کنترل دارد
      if (isMobile && state.yourPlanExpanded && state.userPackageInfo === null) {
        dispatch({ type: "TOGGLE_YOUR_PLAN" });
      }
      // اگر به دسکتاپ برگشتیم، همیشه باز می‌شود
      else if (!isMobile && !state.yourPlanExpanded) {
        dispatch({ type: "TOGGLE_YOUR_PLAN" });
      }
    };

    handleResize(); // بررسی اولیه
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);
  const [showSwitchAccount, setShowSwitchAccount] = useState(false);
  const [showInvalidIp, setShowInvalidIp] = useState(false);
  const [invalidIpExpireTime, setInvalidIpExpireTime] = useState(0);
  const invalidIpContinueRef = useRef<(() => Promise<void>) | null>(null);

  const handleInvalidIp = useCallback((continueAction: () => Promise<void>) => {
    invalidIpContinueRef.current = continueAction;
    setInvalidIpExpireTime(Date.now() + 10000);
    setShowInvalidIp(true);
  }, []);

  const handleInvalidIpContinue = useCallback(() => {
    const continueAction = invalidIpContinueRef.current;
    invalidIpContinueRef.current = null;
    setShowInvalidIp(false);
    if (continueAction) void continueAction();
  }, []);

  const handleInvalidIpClose = useCallback(() => {
    invalidIpContinueRef.current = null;
    setShowInvalidIp(false);
  }, []);

  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
        <title>{`Bran.cy ▸ ${t(LanguageKey.subscriptionManagement)}`}</title>
        <meta
          name="description"
          content={`${t(
            LanguageKey.subscriptionManagement,
          )} - Manage your Instagram business subscription, AI tokens, custom domain, and winner picker packages`}
        />
        <meta name="theme-color" content="#2977ff" />
        <meta
          name="keywords"
          content="instagram, subscription, upgrade, AI tokens, custom domain, winner picker, package management, business tools, social media management"
        />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://www.Brancy.app/upgrade" />
        <meta property="og:title" content={`Bran.cy ▸ ${t(LanguageKey.subscriptionManagement)}`} />
        <meta
          property="og:description"
          content={`${t(
            LanguageKey.subscriptionManagement,
          )} - Manage your Instagram business subscription and premium features`}
        />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.Brancy.app/upgrade" />
        <meta property="og:site_name" content="Brancy" />
        <meta property="og:image" content="https://www.Brancy.app/og-upgrade.png" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@BrancyApp" />
        <meta name="twitter:title" content={`Bran.cy ▸ ${t(LanguageKey.subscriptionManagement)}`} />
        <meta
          name="twitter:description"
          content={`${t(LanguageKey.subscriptionManagement)} - Manage your subscription`}
        />
      </Head>
      <div className="fullScreenPupup_bg">
        <div className="fullScreenPupup_header">
          <div className={styles.titleContainer}>{t(LanguageKey.subscriptionManagement)}</div>
          <div className={styles.buttonContainer}>
            <button
              className={styles.closeButton}
              onClick={handleClose}
              aria-label={t(LanguageKey.close)}
              title={t(LanguageKey.close)}
              aria-describedby={`${componentId}-close-description`}>
              <img alt="" src="/close.svg" role="presentation" />
              <span id={`${componentId}-close-description`} className="sr-only"></span>
            </button>
            <button
              className={styles.switchAccount}
              onClick={() => setShowSwitchAccount(true)}
              onKeyDown={(e) => setShowSwitchAccount(true)}
              title={"switchaccount"}
              aria-label={"switchaccount"}>
              <svg
                aria-hidden="true"
                className={styles.icon}
                fill="var(--color-gray)"
                width="20"
                height="20"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 17 17">
                <path d="M1.97 3.76a.7.7 0 0 1 0-.96.7.7 0 0 1 .96 0l.52.52v-1.8a.68.68 0 0 1 1.36 0v1.8l.52-.52a.7.7 0 0 1 .96 0 .7.7 0 0 1 0 .96L4.61 5.44a.7.7 0 0 1-.96 0zm11.05 7.92a.7.7 0 0 0-.96 0l-1.68 1.68a.7.7 0 0 0 0 .96.7.7 0 0 0 .96 0l.52-.52v1.8a.68.68 0 0 0 1.36 0v-1.8l.52.52a.7.7 0 0 0 .96 0 .7.7 0 0 0 0-.96z" />
                <path
                  opacity=".6"
                  d="M16.2 8.52a2 2 0 0 1-.63 1.57c-.42.39-.99.6-1.57.58H8.94q-.67 0-1.24-.34l-.06.2q.38.15.68.4.4.34.62.8.22.43.33.9.1.41.15.82v.08q.04.4.04.82a2 2 0 0 1-.63 1.57c-.42.39-.99.6-1.57.57H2.2a2.2 2.2 0 0 1-1.57-.57A2 2 0 0 1 0 14.35q0-.43.03-.82a6 6 0 0 1 .49-1.8q.23-.45.62-.8.3-.25.68-.4A3.13 3.13 0 0 1 3.49 6.6a3.1 3.1 0 0 1 3.36.58 6 6 0 0 1 .4-1.26q.24-.45.62-.8.31-.25.68-.4a3.12 3.12 0 0 1 2.92-4.2 3.1 3.1 0 0 1 2.9 4.2q.38.15.68.4.4.35.62.8.23.43.33.9.1.4.15.82v.08q.05.39.05.8M13.28 3.6a1.8 1.8 0 0 0-3.06-1.3l-.03.02a1.8 1.8 0 0 0 .12 2.66l.06.05A2 2 0 0 0 12.6 5l.04-.03.1-.09a1.7 1.7 0 0 0 .54-1.28m1.6 4.21a5 5 0 0 0-.36-1.33 1 1 0 0 0-.31-.4 1 1 0 0 0-.4-.2h-.07a.4.4 0 0 0-.2.06l-.23.17A3.1 3.1 0 0 1 9.5 6l-.03-.02-.08-.05-.17-.05H9.1a1 1 0 0 0-.37.2q-.2.18-.32.4-.15.3-.22.64a5 5 0 0 0-.15 1.4.8.8 0 0 0 .22.63q.3.25.68.22H14q.4.03.68-.22a.8.8 0 0 0 .22-.63q0-.39-.03-.72M6.53 9.43a1.8 1.8 0 1 0-2.96 1.39l.05.04a2 2 0 0 0 2.23-.02l.04-.04.1-.09a1.7 1.7 0 0 0 .54-1.28m-3.79 2.4-.03-.02-.08-.05-.17-.05h-.1a1 1 0 0 0-.38.2q-.2.18-.32.4-.15.3-.22.63a5 5 0 0 0-.15 1.4.8.8 0 0 0 .22.63q.3.24.68.23h5.06q.4.01.68-.23a.8.8 0 0 0 .22-.63q0-.36-.03-.7a5 5 0 0 0-.35-1.33 1 1 0 0 0-.31-.4 1 1 0 0 0-.41-.2H7a.4.4 0 0 0-.2.06l-.22.17a3.1 3.1 0 0 1-3.83-.1z"
                />
              </svg>
            </button>
            <button
              className={styles.exitButton}
              onClick={handleSignOut}
              onKeyDown={(e) => handleKeyDown(e, handleSignOut)}
              title={t(LanguageKey.signout)}
              aria-label={t(LanguageKey.signout)}>
              <svg fill="none" width="24" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                <path
                  d="m19.786 12.84-3.1 3.1a.728.728 0 1 1-1.03-1.03l1.856-1.856h-6.285a.727.727 0 0 1 0-1.454h6.285l-1.856-1.855a.728.728 0 1 1 1.03-1.03l3.1 3.1a.73.73 0 0 1 0 1.024 M15.759 17.877a.767.767 0 0 1 1.308.547c0 2.177-1.73 3.226-4.208 3.226H8.208A4.213 4.213 0 0 1 4 17.441V7.208A4.213 4.213 0 0 1 8.208 3h4.651c2.46 0 4.179.694 4.179 2.913a.767.767 0 0 1-1.533 0c0-1.65-1.425-1.38-2.646-1.38H8.208a2.68 2.68 0 0 0-2.676 2.675v10.23a2.68 2.68 0 0 0 2.676 2.676h4.651c1.234 0 2.675-.095 2.675-1.695 0-.203.08-.398.225-.542"
                  fill="#fff"
                />
              </svg>
            </button>
          </div>
        </div>

        <div
          className={`${styles.fullScreenPupup_content} fullScreenPupup_content`}
          style={{
            flexDirection: "column",
            gap: "0px",
            overflow: "hidden",
            justifyContent: "flex-start",
          }}>
          {deferredLoading && <Loading />}

          {!deferredLoading && state.userPackageInfo && (
            <>
              <div className={styles.sidebar}>
                <div className="headerparent translate">
                  <div className="instagramprofile">
                    <img
                      className="instagramimage"
                      src={basePictureUrl! + session?.user.profileUrl}
                      alt={`${session?.user.username} profile`}
                      width="40"
                      height="40"
                      loading="lazy"
                    />
                    <div className="instagramprofiledetail">
                      <div className="instagramusername">{"@" + session?.user.username || ""}</div>
                      <div className="instagramid">{session?.user.fullName || ""}</div>
                    </div>
                  </div>
                  <div className="instagramprofiledetail" style={{ alignItems: "center", gap: "5px" }}>
                    <div className="title">{state.userPackageInfo.followerCount.toLocaleString()}</div>
                    <div className="instagramid">{t(LanguageKey.followercount)}</div>
                  </div>
                </div>
                <div className={styles.sidebarcontent}>
                  <div className={styles.yourplan}>
                    <div className={styles.yourplanheadertoggle} onClick={toggleYourPlan}>
                      <div className={styles.yourplanheader}>{t(LanguageKey.yourCurrentSubscription)}</div>
                      <svg
                        className={`${styles.yourplanexpandicon} ${!state.yourPlanExpanded ? styles.collapsed : ""}`}
                        width="24"
                        height="24"
                        viewBox="0 0 22 22"
                        fill="none"
                        aria-hidden="true">
                        <path stroke="var(--color-ffffff)" d="M11 21a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z" opacity=".5" />
                        <path
                          fill="var(--color-ffffff)"
                          d="m12.2 7 .6.2q.3.6 0 1l-2.2 2.2-.1.4.1.4 2.2 2.1q.3.6 0 1-.6.5-1 0l-2.2-2a2 2 0 0 1 0-2.9l2.1-2.2z"
                        />
                      </svg>
                    </div>
                    <br />
                    {state.currentUserPlan && (
                      <>
                        <div className={styles.yourplanlevel}>
                          {t(LanguageKey.level)} {state.currentUserPlan.level} -{" "}
                          {state.currentUserPlan.model.toLowerCase()}
                        </div>
                        {/* <div className={styles.yourplanduration}>
                          {Math.round(
                            state.userPackageInfo.packageTotalDuration / 30
                          )}{" "}
                          {Math.round(
                            state.userPackageInfo.packageTotalDuration / 30
                          ) === 1
                            ? t(LanguageKey.pageTools_Month)
                            : t(LanguageKey.pageTools_Months)}
                        </div> */}
                        <div className={styles.yourplanfollowerlevel}>
                          {t(LanguageKey.followercount)} {state.currentUserPlan?.followerRange}
                        </div>

                        <div
                          className={`${styles.yourplanfeatureslist} ${!state.yourPlanExpanded ? styles.hidden : ""}`}>
                          <br />
                          {generateMockFeaturesList(t).map((feature) => {
                            const featureKey = feature.key as keyof typeof state.currentUserPlan.features;
                            const featureValue = state.currentUserPlan?.features[featureKey];

                            const isActive =
                              (typeof featureValue === "boolean" && featureValue) ||
                              (typeof featureValue === "number" && featureValue > 0);

                            return (
                              <div key={feature.key} className={styles.yourplanfeature}>
                                {isActive ? (
                                  <svg
                                    fill="none"
                                    width="14"
                                    height="14"
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 14 14"
                                    aria-hidden="true">
                                    <path
                                      fillRule="evenodd"
                                      clipRule="evenodd"
                                      d="M7 .7a6.3 6.3 0 1 1 0 12.6A6.3 6.3 0 0 1 7 .7M9.7 5H9L6.2 7.8 5 6.6a.5.5 0 1 0-.7.8L6 8.9h.7l3-3q.5-.5 0-.8"
                                      fill="#fff"
                                    />
                                  </svg>
                                ) : (
                                  <svg
                                    width="14"
                                    height="14"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 13 14"
                                    aria-hidden="true">
                                    <path
                                      opacity="0.5"
                                      fillRule="evenodd"
                                      clipRule="evenodd"
                                      d="M6.5.5a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13M4.9 4.8a.4.4 0 1 0-.6.6L5.9 7 4.3 8.6a.4.4 0 1 0 .6.6l1.6-1.6L8 9.2a.4.4 0 0 0 .6-.6L7.1 7l1.6-1.6a.4.4 0 0 0-.6-.6L6.5 6.4z"
                                      fill="#fff"
                                    />
                                  </svg>
                                )}
                                <span>
                                  {feature.label}
                                  {typeof featureValue === "number" && featureValue > 0 && `: ${featureValue}`}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div className={styles.contentArea}>
                {/* Section 1: Main Package */}
                <section
                  ref={(element) => {
                    sectionRefs.current.packages = element;
                  }}
                  className={`${styles.section} ${highlightedSection === "packages" ? styles.sectionHighlighted : ""}`}>
                  <div
                    className={styles.sectionHeader}
                    tabIndex={0}
                    aria-expanded={state.expandedSections.packages}
                    aria-controls={`${componentId}-packages-content`}
                    aria-labelledby={`${componentId}-packages-title`}>
                    <div
                      className="headerparent"
                      onClick={() => toggleSection("packages")}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          toggleSection("packages");
                        } else if (e.key === "ArrowDown") {
                          e.preventDefault();
                          const nextElement = e.currentTarget.nextElementSibling as HTMLElement;
                          nextElement?.focus();
                        } else if (e.key === "ArrowUp") {
                          e.preventDefault();
                          const prevElement = e.currentTarget.previousElementSibling as HTMLElement;
                          prevElement?.focus();
                        }
                      }}
                      role="button">
                      <div className={styles.titlebody}>
                        <div className="headerandinput">
                          <div className="title" id={`${componentId}-packages-title`}>
                            <div className={getSectionIconClass(packageTimeProgressPercentage)} />
                            {state.userPackageInfo.packageType}
                          </div>
                          {getWarningMessage(packageTimeProgressPercentage) && (
                            <span className={getWarningStyle(packageTimeProgressPercentage)}>
                              {getWarningMessage(packageTimeProgressPercentage)}
                            </span>
                          )}
                        </div>
                      </div>
                      <svg
                        className={getExpandIconClass(state.expandedSections.packages)}
                        width="28"
                        height="28"
                        viewBox="0 0 22 22"
                        fill="none"
                        aria-hidden="true">
                        <path stroke="var(--text-h2)" d="M11 21a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z" opacity=".5" />
                        <path
                          fill="var(--text-h1)"
                          d="m12.2 7 .6.2q.3.6 0 1l-2.2 2.2-.1.4.1.4 2.2 2.1q.3.6 0 1-.6.5-1 0l-2.2-2a2 2 0 0 1 0-2.9l2.1-2.2z"
                        />
                      </svg>
                    </div>
                    <div className={styles.progressbody}>
                      <span className={styles.progressLabel}>{t(LanguageKey.timeperiod)} </span>
                      <div className={styles.progressContainer}>
                        <ProgressBar
                          width={packageTimeProgressPercentage}
                          color={getProgressBarColor(packageTimeProgressPercentage)}
                          aria-label="Package Time Progress"
                        />
                        <div className={styles.progressHeader}>
                          <span className={styles.progressValue}>
                            {formatTimeRemaining(state.userPackageInfo.packageRemainingTime)}
                          </span>
                          <span className={styles.progressValue}>
                            {convertMillisecondsToDays(state.userPackageInfo!.packageTotalDuration)}
                            {t(LanguageKey.countdown_Days)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div
                    className={`${styles.packageShop} ${!state.expandedSections.packages ? styles.hidden : ""}`}
                    id={`${componentId}-packages-content`}
                    role="region"
                    aria-labelledby={`${componentId}-packages-title`}>
                    {state.packageExtensions.length > 0 ? (
                      state.packageExtensions.map((pkg: IBasePackagePrice) => {
                        return (
                          <button
                            className={`${styles.packageOption}`}
                            key={pkg.id}
                            // disabled={pkg.disabled}
                            onClick={() => handlePackageExtension(pkg.packageMonthDuration)}
                            onKeyDown={(e) => handleKeyDown(e, () => handlePackageExtension(pkg.id))}
                            aria-label={`${pkg.packageMonthDuration} package extension`}>
                            <div className={styles.packagePrice}>
                              {pkg.discount ? (
                                <>
                                  <div className={styles.originalPrice}>
                                    <PriceFormater
                                      pricetype={pkg.priceType}
                                      fee={Math.round((pkg.price * pkg.discount) / 100)}
                                      className={PriceFormaterClassName.PostPrice}
                                    />
                                  </div>
                                  <div className={styles.discountedPrice}>
                                    <PriceFormater
                                      pricetype={pkg.priceType}
                                      fee={pkg.price}
                                      className={PriceFormaterClassName.PostPrice}
                                    />
                                  </div>
                                </>
                              ) : (
                                <>
                                  <div className={styles.originalPrice}> </div>
                                  <div className={styles.discountedPrice}>
                                    <PriceFormater
                                      pricetype={pkg.priceType}
                                      fee={pkg.price}
                                      className={PriceFormaterClassName.PostPrice}
                                    />
                                  </div>
                                </>
                              )}
                            </div>
                            <div className={styles.packageDuration}>
                              {pkg.packageMonthDuration}{" "}
                              {pkg.packageMonthDuration > 1
                                ? t(LanguageKey.pageTools_Months)
                                : t(LanguageKey.pageTools_Month)}
                              {pkg.discount && <div className={styles.discountBadge}>{pkg.discount}%</div>}
                            </div>
                            {pkg.features.map((f) => (
                              <div key={f.id} className={styles.packageTokens}>
                                {f.count} {t(LanguageKey.Tokens)} {t(LanguageKey.page9_monthly)} (
                                {t(LanguageKey.page9_freeplan)})
                              </div>
                            ))}
                          </button>
                        );
                      })
                    ) : (
                      <div className={styles.emptyStateMessage}>
                        <img
                          style={{
                            width: "38px",
                            height: "38px",
                            padding: "5px",
                          }}
                          src="/attention.svg"
                        />
                        {t(LanguageKey.noItemsAvailableContactSupport)}
                      </div>
                    )}
                  </div>
                </section>

                {/* Section 2: AI Services */}
                <section
                  ref={(element) => {
                    sectionRefs.current.tokens = element;
                  }}
                  className={`${styles.section} ${highlightedSection === "tokens" ? styles.sectionHighlighted : ""}`}>
                  <div
                    className={styles.sectionHeader}
                    tabIndex={0}
                    aria-expanded={state.expandedSections.tokens}
                    aria-controls={`${componentId}-tokens-content`}
                    aria-labelledby={`${componentId}-tokens-title`}>
                    <div
                      className="headerparent"
                      role="button"
                      aria-disabled={!isMainPackageActive}
                      onClick={() => toggleSection("tokens")}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          toggleSection("tokens");
                        } else if (e.key === "ArrowDown") {
                          e.preventDefault();
                          const nextElement = e.currentTarget.nextElementSibling as HTMLElement;
                          nextElement?.focus();
                        } else if (e.key === "ArrowUp") {
                          e.preventDefault();
                          const prevElement = e.currentTarget.previousElementSibling as HTMLElement;
                          prevElement?.focus();
                        }
                      }}>
                      <div className={styles.titlebody}>
                        <div className="headerandinput">
                          <div className="title" id={`${componentId}-tokens-title`}>
                            <div className={getSectionIconClass(effectiveAiPercentage)} />
                            {t(LanguageKey.AIAssisment)}
                            <Tooltip
                              triggerType="tooltip"
                              tooltipValue={t(LanguageKey.tokenExplain)}
                              onClick={true}
                              position="bottom"
                            />
                          </div>
                          {getWarningMessage(effectiveAiPercentage, "ai") && (
                            <span className={getWarningStyle(effectiveAiPercentage)}>
                              {getWarningMessage(effectiveAiPercentage, "ai")}
                            </span>
                          )}
                        </div>
                      </div>

                      <svg
                        className={getExpandIconClass(state.expandedSections.tokens)}
                        width="28"
                        height="28"
                        viewBox="0 0 22 22"
                        fill="none"
                        aria-hidden="true">
                        <path stroke="var(--text-h2)" d="M11 21a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z" opacity=".5" />
                        <path
                          fill="var(--text-h1)"
                          d="m12.2 7 .6.2q.3.6 0 1l-2.2 2.2-.1.4.1.4 2.2 2.1q.3.6 0 1-.6.5-1 0l-2.2-2a2 2 0 0 1 0-2.9l2.1-2.2z"
                        />
                      </svg>
                    </div>
                    {state.userPackageInfo!.aiPackage || state.userPackageInfo!.aiReservePackage ? (
                      <>
                        {state.userPackageInfo!.aiPackage && (
                          <div className={styles.progressbody}>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                              }}>
                              <span className={styles.progressLabel}>{t(LanguageKey.Tokens)} </span>
                              <Tooltip
                                triggerType="tooltip"
                                tooltipValue={t(LanguageKey.packageTokenExplain)}
                                position="top"
                                onClick={true}
                              />
                            </div>
                            <div className={styles.progressContainer}>
                              <ProgressBar
                                width={aiTokenProgressPercentage}
                                color={getProgressBarColor(aiTokenProgressPercentage)}
                                aria-label="AI Time Progress"
                              />
                              {state.userPackageInfo!.aiPackage && (
                                <div className={styles.progressHeader}>
                                  <span className={styles.progressValue}>
                                    {formatTokenRemaining(state.userPackageInfo!.aiPackage!.sliderRemainingValue!)} -{" "}
                                    {formatTimeRemaining(state.userPackageInfo!.aiPackage!.remainingTime!)}
                                  </span>

                                  <span className={styles.progressValue}>
                                    {state.userPackageInfo!.aiPackage!.sliderTotalValue.toLocaleString()}{" "}
                                    {t(LanguageKey.Tokens)}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                        {state.userPackageInfo!.aiReservePackage && (
                          <div className={styles.progressbody}>
                            <div style={{ display: "flex", alignItems: "center" }}>
                              <span className={styles.progressLabel}>{t(LanguageKey.ReserveToken)} </span>
                              <Tooltip
                                triggerType="tooltip"
                                tooltipValue={t(LanguageKey.ReserveTokenExplain)}
                                position="top"
                                onClick={true}
                              />
                            </div>
                            <div className={styles.progressContainer}>
                              <ProgressBar
                                width={aiReserveTokenProgressPercentage}
                                color={getProgressBarColor(aiReserveTokenProgressPercentage)}
                                aria-label="AI Tokens Progress"
                              />
                              {state.userPackageInfo!.aiReservePackage && (
                                <div className={styles.progressHeader}>
                                  <span className={styles.progressValue}>
                                    {formatTokenRemaining(state.userPackageInfo.aiReservePackage.sliderRemainingValue)}
                                  </span>
                                  <span className={styles.progressValue}>
                                    {formatTimeRemaining(state.userPackageInfo!.aiReservePackage!.remainingTime!)}
                                  </span>
                                  <span className={styles.progressValue}>
                                    {state.userPackageInfo!.aiReservePackage!.sliderTotalValue!.toLocaleString()}{" "}
                                    {t(LanguageKey.Tokens)}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className={styles.progressbody}>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            position: "relative",
                          }}>
                          <span className={styles.progressLabel}>{t(LanguageKey.Tokens)} </span>
                        </div>
                        <div className={styles.progressContainer}>
                          <ProgressBar width={0} color="default" aria-label="AI Tokens Progress" />
                          <div className={styles.progressHeader}>
                            <span className={styles.progressValue}>0 {t(LanguageKey.Tokens)}</span>
                            <span className={styles.progressValue}>0 {t(LanguageKey.countdown_Days)}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div
                    className={`${styles.tokenShop} ${!state.expandedSections.tokens ? styles.hidden : ""}`}
                    id={`${componentId}-tokens-content`}
                    role="region"
                    aria-labelledby={`${componentId}-tokens-title`}>
                    {state.tokenPackages.length > 0 ? (
                      state.tokenPackages.map((pkg: IReserveFeaturePrices) => {
                        return (
                          <button
                            key={pkg.reserveFeatureId}
                            className={styles.packageOption}
                            disabled={!isMainPackageActive}
                            onClick={() => handleTokenPurchase(pkg.reserveFeatureId)}
                            onKeyDown={(e) => handleKeyDown(e, () => handleTokenPurchase(pkg.reserveFeatureId))}
                            aria-label={`${pkg.count ? pkg.count.toLocaleString() : ""} tokens package`}>
                            <div className={styles.packagePrice}>
                              {pkg.discount ? (
                                <>
                                  <div className={styles.originalPrice}>
                                    <PriceFormater
                                      pricetype={pkg.priceType}
                                      fee={Math.round(pkg.price * (pkg.discount / 100))}
                                      className={PriceFormaterClassName.PostPrice}
                                    />
                                  </div>
                                  <div className={styles.discountedPrice}>
                                    <PriceFormater
                                      pricetype={pkg.priceType}
                                      fee={pkg.price}
                                      className={PriceFormaterClassName.PostPrice}
                                    />
                                  </div>
                                </>
                              ) : (
                                <>
                                  <div className={styles.originalPrice}> </div>
                                  <div className={styles.discountedPrice}>
                                    <PriceFormater
                                      pricetype={pkg.priceType}
                                      fee={pkg.price}
                                      className={PriceFormaterClassName.PostPrice}
                                    />
                                  </div>
                                </>
                              )}
                            </div>

                            <div className={styles.packageDuration}>
                              {pkg.count && pkg.count.toLocaleString()}
                              {pkg.seconds && convertMillisecondsToDays(convertToMilliseconds(pkg.seconds))}{" "}
                              {t(LanguageKey.Tokens)}
                              {pkg.discount && <div className={styles.discountBadge}>{pkg.discount}</div>}
                            </div>
                            <div className={styles.packageTokens}>{t(LanguageKey.notimelimit)}</div>
                          </button>
                        );
                      })
                    ) : (
                      <div className={styles.emptyStateMessage}>
                        <img
                          src="/attention.svg"
                          alt="No token packages available"
                          width="38"
                          height="38"
                          style={{ padding: "5px" }}
                        />
                        {t(LanguageKey.noItemsAvailableContactSupport)}
                      </div>
                    )}
                  </div>
                </section>

                <section
                  ref={(element) => {
                    sectionRefs.current.domain = element;
                  }}
                  className={`${styles.section} ${highlightedSection === "domain" ? styles.sectionHighlighted : ""}`}>
                  <div
                    className={styles.sectionHeader}
                    tabIndex={0}
                    aria-expanded={state.expandedSections.domain}
                    aria-controls={`${componentId}-domain-content`}
                    aria-labelledby={`${componentId}-domain-title`}>
                    <div
                      className="headerparent"
                      role="button"
                      aria-disabled={!isMainPackageActive}
                      onClick={() => toggleSection("domain")}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          toggleSection("domain");
                        } else if (e.key === "ArrowDown") {
                          e.preventDefault();
                          const nextElement = e.currentTarget.nextElementSibling as HTMLElement;
                          nextElement?.focus();
                        } else if (e.key === "ArrowUp") {
                          e.preventDefault();
                          const prevElement = e.currentTarget.previousElementSibling as HTMLElement;
                          prevElement?.focus();
                        }
                      }}>
                      <div className={styles.titlebody}>
                        <div className="headerandinput">
                          <div className="title" id={`${componentId}-domain-title`}>
                            <div className={getSectionIconClass(effectiveDomainPercentage)} />

                            {t(LanguageKey.CustomDomain)}
                          </div>
                          {getWarningMessage(effectiveDomainPercentage) && (
                            <span className={getWarningStyle(effectiveDomainPercentage)}>
                              {getWarningMessage(effectiveDomainPercentage)}
                            </span>
                          )}
                        </div>
                      </div>

                      <svg
                        className={getExpandIconClass(state.expandedSections.domain)}
                        width="28"
                        height="28"
                        viewBox="0 0 22 22"
                        fill="none"
                        aria-hidden="true">
                        <path stroke="var(--text-h2)" d="M11 21a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z" opacity=".5" />
                        <path
                          fill="var(--text-h1)"
                          d="m12.2 7 .6.2q.3.6 0 1l-2.2 2.2-.1.4.1.4 2.2 2.1q.3.6 0 1-.6.5-1 0l-2.2-2a2 2 0 0 1 0-2.9l2.1-2.2z"
                        />
                      </svg>
                    </div>
                    {state.userPackageInfo.customDomainPackage || state.userPackageInfo.customDomainReservePackage ? (
                      <>
                        {state.userPackageInfo.customDomainPackage && (
                          <div className={styles.progressbody}>
                            <span className={styles.progressLabel}>{t(LanguageKey.domain)}</span>
                            <div className={styles.progressContainer}>
                              <ProgressBar
                                width={customDomainTokenProgressPercentage}
                                color={getProgressBarColor(customDomainTokenProgressPercentage)}
                                aria-label="Domain Time Progress"
                              />
                              <div className={styles.progressHeader}>
                                <span className={styles.progressValue}>
                                  {formatTokenRemaining(
                                    state.userPackageInfo!.customDomainPackage!.sliderRemainingValue,
                                  )}
                                </span>
                                <span className={styles.progressValue}>
                                  {convertMillisecondsToDays(
                                    state.userPackageInfo!.customDomainPackage!.sliderTotalValue,
                                  )}
                                  {t(LanguageKey.remainingTime)}
                                </span>
                              </div>
                            </div>
                          </div>
                        )}
                        {state.userPackageInfo.customDomainReservePackage && (
                          <div className={styles.progressbody}>
                            <span className={styles.progressLabel}>{t(LanguageKey.domain)}</span>
                            <div className={styles.progressContainer}>
                              <ProgressBar
                                width={reverseCustomDomainTokenProgressPercentage}
                                color={getProgressBarColor(reverseCustomDomainTokenProgressPercentage)}
                                aria-label="Domain Time Progress"
                              />
                              <div className={styles.progressHeader}>
                                <span className={styles.progressValue}>
                                  {formatTimeRemaining(
                                    state.userPackageInfo!.customDomainReservePackage!.sliderRemainingValue,
                                  )}
                                </span>
                                <span className={styles.progressValue}>
                                  {convertMillisecondsToDays(
                                    state.userPackageInfo!.customDomainReservePackage!.sliderTotalValue,
                                  )}
                                  {t(LanguageKey.countdown_Days)}
                                </span>
                              </div>
                            </div>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className={styles.progressbody}>
                        <span className={styles.progressLabel}>{t(LanguageKey.domain)}</span>
                        <div className={styles.progressContainer}>
                          <ProgressBar width={0} color="default" aria-label="Domain Time Progress" />
                          <div className={styles.progressHeader}>
                            <span className={styles.progressValue}>
                              0 {t(LanguageKey.countdown_Days)} {t(LanguageKey.Remaining)}
                            </span>
                            <span className={styles.progressValue}>0 {t(LanguageKey.countdown_Days)}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div
                    className={`${styles.domainShop} ${!state.expandedSections.domain ? styles.hidden : ""}`}
                    id={`${componentId}-domain-content`}
                    role="region"
                    aria-labelledby={`${componentId}-domain-title`}>
                    {state.domainPackages.length > 0 ? (
                      state.domainPackages.map((pkg: IReserveFeaturePrices) => {
                        return (
                          <button
                            key={pkg.reserveFeatureId}
                            className={styles.packageOption}
                            disabled={!isMainPackageActive}
                            onClick={() => handleTokenPurchase(pkg.reserveFeatureId)}
                            onKeyDown={(e) => handleKeyDown(e, () => handleTokenPurchase(pkg.reserveFeatureId))}
                            aria-label={`${pkg.seconds} domain package`}>
                            <div className={styles.packagePrice}>
                              {pkg.discount ? (
                                <>
                                  <div className={styles.originalPrice}>
                                    <PriceFormater
                                      pricetype={pkg.priceType}
                                      fee={Math.round(pkg.price * (pkg.discount / 100))}
                                      className={PriceFormaterClassName.PostPrice}
                                    />
                                  </div>
                                  <div className={styles.discountedPrice}>
                                    <PriceFormater
                                      pricetype={pkg.priceType}
                                      fee={pkg.price}
                                      className={PriceFormaterClassName.PostPrice}
                                    />
                                  </div>
                                </>
                              ) : (
                                <>
                                  <div className={styles.originalPrice}> </div>
                                  <div className={styles.discountedPrice}>
                                    <PriceFormater
                                      pricetype={pkg.priceType}
                                      fee={pkg.price}
                                      className={PriceFormaterClassName.PostPrice}
                                    />
                                  </div>
                                </>
                              )}
                            </div>
                            <div className={styles.packageDuration}>
                              {pkg.discount && <div className={styles.discountBadge}>{pkg.discount}</div>}
                            </div>
                            <div className={styles.packageTokens}> + {t(LanguageKey.CustomSupport)}</div>
                          </button>
                        );
                      })
                    ) : (
                      <div className={styles.emptyStateMessage}>
                        <img
                          src="/attention.svg"
                          alt="No domain packages available"
                          width="38"
                          height="38"
                          style={{ padding: "5px" }}
                        />
                        {t(LanguageKey.noItemsAvailableContactSupport)}
                      </div>
                    )}
                  </div>
                </section>
                {/* Section 4: Winner Picker */}
                <section
                  ref={(element) => {
                    sectionRefs.current.winnerpicker = element;
                  }}
                  className={`${styles.section} ${highlightedSection === "winnerpicker" ? styles.sectionHighlighted : ""}`}>
                  <div
                    className={styles.sectionHeader}
                    tabIndex={0}
                    aria-expanded={state.expandedSections.winnerpicker}
                    aria-controls={`${componentId}-winnerpicker-content`}
                    aria-labelledby={`${componentId}-winnerpicker-title`}>
                    <div
                      className="headerparent"
                      onClick={() => toggleSection("winnerpicker")}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          toggleSection("winnerpicker");
                        } else if (e.key === "ArrowDown") {
                          e.preventDefault();
                          const nextElement = e.currentTarget.nextElementSibling as HTMLElement;
                          nextElement?.focus();
                        } else if (e.key === "ArrowUp") {
                          e.preventDefault();
                          const prevElement = e.currentTarget.previousElementSibling as HTMLElement;
                          prevElement?.focus();
                        }
                      }}
                      role="button"
                      aria-disabled={!isMainPackageActive}>
                      <div className={styles.titlebody}>
                        <div className="headerandinput">
                          <div className="title" id={`${componentId}-winnerpicker-title`}>
                            <div className={getSectionIconClass(effectiveLotteryPercentage)} />

                            {t(LanguageKey.WinnerPicker)}
                          </div>
                          {getWarningMessage(effectiveLotteryPercentage, "winnerpicker") && (
                            <span className={getWarningStyle(effectiveLotteryPercentage)}>
                              {getWarningMessage(effectiveLotteryPercentage, "winnerpicker")}
                            </span>
                          )}
                        </div>
                      </div>

                      <svg
                        className={getExpandIconClass(state.expandedSections.winnerpicker)}
                        width="28"
                        height="28"
                        viewBox="0 0 22 22"
                        fill="none"
                        aria-hidden="true">
                        <path stroke="var(--text-h2)" d="M11 21a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z" opacity=".5" />
                        <path
                          fill="var(--text-h1)"
                          d="m12.2 7 .6.2q.3.6 0 1l-2.2 2.2-.1.4.1.4 2.2 2.1q.3.6 0 1-.6.5-1 0l-2.2-2a2 2 0 0 1 0-2.9l2.1-2.2z"
                        />
                      </svg>
                    </div>
                    {state.userPackageInfo.lotteryPackage || state.userPackageInfo.lotteryReservePackage ? (
                      <>
                        {state.userPackageInfo.lotteryPackage && (
                          <div className={styles.progressbody}>
                            <span className={styles.progressLabel}>{t(LanguageKey.WinnerPicker)}</span>
                            <div className={styles.progressContainer}>
                              <ProgressBar
                                width={lotteryTokenProgressPercentage}
                                color={getProgressBarColor(lotteryTokenProgressPercentage)}
                                aria-label="Winner Picker Progress"
                              />
                              <div className={styles.progressHeader}>
                                <span className={styles.progressValue}>
                                  {state.userPackageInfo.lotteryPackage?.sliderRemainingValue ?? 0}{" "}
                                  {t(LanguageKey.quantity)}
                                </span>
                                <span className={styles.progressValue}>
                                  {state.userPackageInfo.lotteryPackage?.sliderTotalValue ?? 0}
                                </span>
                              </div>
                            </div>
                          </div>
                        )}
                        {state.userPackageInfo.lotteryReservePackage && (
                          <div className={styles.progressbody}>
                            <span className={styles.progressLabel}>{t(LanguageKey.WinnerPickerReserve)}</span>
                            <div className={styles.progressContainer}>
                              <ProgressBar
                                width={reverseLotteryTokenProgressPercentage}
                                color={getProgressBarColor(reverseLotteryTokenProgressPercentage)}
                                aria-label="Winner Picker Progress"
                              />
                              <div className={styles.progressHeader}>
                                <span className={styles.progressValue}>
                                  {state.userPackageInfo.lotteryReservePackage?.sliderRemainingValue ?? 0}{" "}
                                  {t(LanguageKey.remainingquantity)}
                                </span>
                                {state.userPackageInfo.lotteryReservePackage?.remainingTime !== null && (
                                  <span className={styles.progressValue}>
                                    {formatTimeRemaining(state.userPackageInfo!.lotteryReservePackage!.remainingTime)}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className={styles.progressbody}>
                        <span className={styles.progressLabel}>{t(LanguageKey.WinnerPicker)}</span>
                        <div className={styles.progressContainer}>
                          <ProgressBar width={0} color="default" aria-label="Winner Picker Progress" />
                          <div className={styles.progressHeader}>
                            <span className={styles.progressValue}>
                              0 {t(LanguageKey.quantity)} {t(LanguageKey.Remaining)}
                            </span>
                            <span className={styles.progressValue}>0 {t(LanguageKey.quantity)}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div
                    className={`${styles.winnerPickerShop} ${
                      !state.expandedSections.winnerpicker ? styles.hidden : ""
                    }`}
                    id={`${componentId}-winnerpicker-content`}
                    role="region"
                    aria-labelledby={`${componentId}-winnerpicker-title`}>
                    {state.winnerPickerPackages.length > 0 ? (
                      state.winnerPickerPackages.map((pkg: IReserveFeaturePrices) => {
                        return (
                          <button
                            key={pkg.reserveFeatureId}
                            className={styles.packageOption}
                            disabled={!isMainPackageActive}
                            onClick={() => handleTokenPurchase(pkg.reserveFeatureId)}
                            onKeyDown={(e) => handleKeyDown(e, () => handleTokenPurchase(pkg.reserveFeatureId))}
                            aria-label={`${pkg.count} winner picker package`}>
                            <div className={styles.packagePrice}>
                              <div className="headerparent">
                                <PriceFormater
                                  pricetype={pkg.priceType}
                                  fee={pkg.price}
                                  className={PriceFormaterClassName.PostPrice}
                                />
                              </div>
                            </div>
                            <div className={styles.packageDuration}>
                              {pkg.count} {t(LanguageKey.WinnerPicker)}
                            </div>
                            <div className={styles.packageTokens}>{t(LanguageKey.notimelimit)}</div>
                          </button>
                        );
                      })
                    ) : (
                      <div className={styles.emptyStateMessage}>
                        <img
                          style={{
                            width: "38px",
                            height: "38px",
                            padding: "5px",
                          }}
                          src="/attention.svg"
                        />
                        {t(LanguageKey.noItemsAvailableContactSupport)}
                      </div>
                    )}
                  </div>
                </section>
              </div>
            </>
          )}
        </div>
      </div>
      {showSwitchAccount && (
        <SwitchAccount
          removeMask={() => setShowSwitchAccount(false)}
          onSwitchStart={() => {
            skipNextSessionLoadRef.current = true;
          }}
          onInvalidIp={handleInvalidIp}
        />
      )}
      <Modal
        closePopup={handleInvalidIpClose}
        classNamePopup="popupMini"
        showContent={showInvalidIp}
        style={{
          aspectRatio: "auto",
          gap: "16px",
          justifyContent: "flex-start",
          maxHeight: "none",
          padding: "28px",
        }}>
        <InvalidIpModalContent
          expireTime={invalidIpExpireTime}
          onContinue={handleInvalidIpContinue}
          onClose={handleInvalidIpClose}
        />
      </Modal>
    </>
  );
});

export default Upgrade;
