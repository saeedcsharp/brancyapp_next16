import { useSession } from "next-auth/react";
import Head from "next/head";
import { useRouter } from "next/router";
import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ResponseType } from "brancy/components/notifications/notificationBox";
import { LoginStatus, packageStatus, RoleAccess } from "brancy/helper/loadingStatus";
import AccountSummary from "brancy/components/homeIndex/accountSummary";
import IngageInfo from "brancy/components/homeIndex/ingageInfo";
import Modal from "brancy/components/design/modal";
import InstagramerUpgrade from "brancy/components/homeIndex/instagramerupgrade";
import LastMessage from "brancy/components/homeIndex/lastMessage";
import LastOrder from "brancy/components/homeIndex/lastOrder";
import PageDetail from "brancy/components/homeIndex/pageDetail";
import PostSummary from "brancy/components/homeIndex/postSummary";
import styles from "./homeIndex.module.css";
import { clientFetchApi } from "brancy/helper/clientFetchApi";
import { OrderStep, PartnerRole } from "brancy/models/enums";
import {
  IDemographicInsight,
  IError,
  IInstagramerHomeTiles,
  ILastFollower,
  ILastLike,
  ILastMessage,
  ILastTransaction,
  IOrderByStatus,
  IPageSummary,
  IPostContent,
  IStoryContent,
} from "brancy/models/interfaces";
import { MethodType } from "brancy/helper/api";

const HOME_ORDER_STATUSES: number[] = [OrderStep.Paid, OrderStep.InstagramerAccepted, OrderStep.ShippingRequest];

const initialState = {
  error: { message: null } as IError,
  lastMessages: null as ILastMessage[] | null,
  lastReplies: null as ILastMessage[] | null,
  lastOrder: null as IOrderByStatus | null,
  lastTransaction: null as ILastTransaction[] | null,
  lastLikes: null as ILastLike[] | null,
  lastFollowers: null as ILastFollower[] | null,
  hometiles: null as IInstagramerHomeTiles | null,
  demographic: {} as IDemographicInsight,
  activeStories: [] as IStoryContent[],
  posts: null as IPostContent[] | null,
  pageSummary: null as IPageSummary | null,
};

type State = typeof initialState;
type Action =
  | { type: "SET_LAST_MESSAGES"; payload: ILastMessage[] | null }
  | { type: "SET_LAST_REPLIES"; payload: ILastMessage[] | null }
  | { type: "SET_LAST_ORDER"; payload: IOrderByStatus | null }
  | { type: "SET_LAST_TRANSACTION"; payload: ILastTransaction[] | null }
  | { type: "SET_LAST_LIKES"; payload: ILastLike[] | null }
  | { type: "SET_LAST_FOLLOWERS"; payload: ILastFollower[] | null }
  | { type: "SET_HOMETILES"; payload: IInstagramerHomeTiles | null }
  | { type: "SET_ERROR"; payload: IError }
  | { type: "SET_DEMOGRAPHIC_INSIGHT"; payload: IDemographicInsight }
  | { type: "SET_ACTIVE_STORIES"; payload: IStoryContent[] }
  | { type: "SET_POSTS"; payload: IPostContent[] | null }
  | { type: "SET_PAGE_SUMMARY"; payload: IPageSummary | null };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "SET_LAST_MESSAGES":
      return { ...state, lastMessages: action.payload };
    case "SET_LAST_REPLIES":
      return { ...state, lastReplies: action.payload };
    case "SET_LAST_ORDER":
      return { ...state, lastOrder: action.payload };
    case "SET_LAST_TRANSACTION":
      return { ...state, lastTransaction: action.payload };
    case "SET_LAST_LIKES":
      return { ...state, lastLikes: action.payload };
    case "SET_LAST_FOLLOWERS":
      return { ...state, lastFollowers: action.payload };
    case "SET_HOMETILES":
      return { ...state, hometiles: action.payload };
    case "SET_ERROR":
      return { ...state, error: action.payload };
    case "SET_DEMOGRAPHIC_INSIGHT":
      return { ...state, demographic: action.payload };
    case "SET_ACTIVE_STORIES":
      return { ...state, activeStories: action.payload };
    case "SET_POSTS":
      return { ...state, posts: action.payload };
    case "SET_PAGE_SUMMARY":
      return { ...state, pageSummary: action.payload };
    default:
      return state;
  }
}

const Home = () => {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { data: session, status } = useSession();
  const [state, dispatch] = useReducer(reducer, initialState);

  // Add loading and data states
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false);
  const isFetchingRef = useRef(false);

  // Handle authentication check
  useEffect(() => {
    if (status === "loading") return; // Still loading
    if (status === "unauthenticated") {
      router.push("/");
      return;
    }
  }, [status, router]);
  const fetchData = useCallback(async () => {
    if (isFetchingRef.current || !session) return;

    isFetchingRef.current = true;
    try {
      const canViewOrders = Boolean(session.user.isShopper && RoleAccess(session, PartnerRole.Orders));
      const [
        lastMessages,
        // lastReplies,
        hometiles,
        demographic,
        activeStories,
        posts,
        pageSummary,
        lastOrders,
      ] = await Promise.all([
        session.user.messagePermission
          ? clientFetchApi<boolean, ILastMessage[]>("/api/home/GetLastMessages", {
              methodType: MethodType.get,
              session: session,
              data: null,
              queries: undefined,
              onUploadProgress: undefined,
            })
          : {
              succeeded: false,
              value: [],
              info: {
                exception: null,
                message: "",
                needsChallenge: false,
                actionBlockEnd: null,
                responseType: 0,
              },
              statusCode: 200,
              errorMessage: "",
            },
        // GetServerResult<boolean, ILastMessage[]>(
        //   MethodType.get,
        //   session,
        //   "Instagramer/Home/GetLastReplies",
        //   null
        // ),
        clientFetchApi<boolean, IInstagramerHomeTiles>("/api/home/GetTiles", {
          methodType: MethodType.get,
          session: session,
          data: null,
          queries: undefined,
          onUploadProgress: undefined,
        }),
        session.user.insightPermission
          ? clientFetchApi<boolean, IDemographicInsight>("/api/statistics/GetDemographicInsight", {
              methodType: MethodType.get,
              session: session,
              data: null,
              queries: undefined,
              onUploadProgress: undefined,
            })
          : {
              succeeded: false,
              value: {
                followerAge: [],
                followerGender: [],
                followerCountry: [],
                followerCity: [],
              },
              info: {
                exception: null,
                message: "",
                needsChallenge: false,
                actionBlockEnd: null,
                responseType: 0,
              },
              statusCode: 200,
              errorMessage: "",
            },
        clientFetchApi<boolean, IStoryContent[]>("/api/story/GetLastActiveStories", {
          methodType: MethodType.get,
          session: session,
          data: null,
          queries: undefined,
          onUploadProgress: undefined,
        }),
        clientFetchApi<boolean, IPostContent[]>("/api/post/GetPostCards", {
          methodType: MethodType.get,
          session: session,
          data: null,
          queries: undefined,
          onUploadProgress: undefined,
        }),
        clientFetchApi<boolean, IPageSummary>("/api/home/GetPageSummary", {
          methodType: MethodType.get,
          session: session,
          data: null,
          queries: undefined,
          onUploadProgress: undefined,
        }),
        canViewOrders
          ? clientFetchApi<number[], IOrderByStatus>("/api/order/GetOrdersByStatuses", {
              methodType: MethodType.post,
              session: session,
              data: HOME_ORDER_STATUSES,
              queries: undefined,
              onUploadProgress: undefined,
            })
          : {
              succeeded: false,
              value: { items: [], nextMaxId: null },
              info: {
                exception: null,
                message: "",
                needsChallenge: false,
                actionBlockEnd: null,
                responseType: 0,
              },
              statusCode: 200,
              errorMessage: "",
            },
      ]);
      if (session.user.messagePermission)
        dispatch({ type: "SET_LAST_MESSAGES", payload: lastMessages.succeeded ? (lastMessages.value ?? []) : [] });
      // dispatch({ type: "SET_LAST_REPLIES", payload: lastReplies.value });
      // Failed responses may carry an undefined/partial value; never store it as valid data.
      dispatch({
        type: "SET_HOMETILES",
        payload:
          hometiles.succeeded && hometiles.value ? { ...hometiles.value, items: hometiles.value.items ?? [] } : null,
      });
      if (session.user.insightPermission && demographic.succeeded && demographic.value)
        dispatch({
          type: "SET_DEMOGRAPHIC_INSIGHT",
          payload: demographic.value,
        });
      dispatch({ type: "SET_ACTIVE_STORIES", payload: activeStories.succeeded ? (activeStories.value ?? []) : [] });
      dispatch({ type: "SET_POSTS", payload: posts.succeeded ? (posts.value ?? []) : [] });
      if (canViewOrders) {
        dispatch({
          type: "SET_LAST_ORDER",
          payload:
            lastOrders.succeeded && lastOrders.value
              ? {
                  items: lastOrders.value.items ?? [],
                  nextMaxId: lastOrders.value.nextMaxId ?? null,
                }
              : { items: [], nextMaxId: null },
        });
      }
      if (!pageSummary.succeeded && pageSummary.info?.responseType === ResponseType.PageSummaryNotGenerated) {
        dispatch({
          type: "SET_PAGE_SUMMARY",
          payload: {
            createdTime: Date.now() / 1000,
            instagramerId: session.user.Id,
            summary: t("Notify_PageSummaryNotGenerated"),
          },
        });
      } else if (pageSummary.succeeded && pageSummary.value)
        dispatch({ type: "SET_PAGE_SUMMARY", payload: pageSummary.value });
      setIsDataLoaded(true);
    } catch (error: any) {
      dispatch({ type: "SET_ERROR", payload: { message: error.message } });
    } finally {
      isFetchingRef.current = false;
    }
  }, [session]);

  useEffect(() => {
    // Only fetch data if not already loaded and session is authenticated
    if (!session) return;

    // Wait until session is fully loaded with packageExpireTime (set after GetAccountInfo completes)
    // Also guard against lastUpdate === 0 which means GetAccountInfo hasn't run yet
    if (session.user.packageExpireTime === undefined || session.user.lastUpdate === 0) {
      console.log("Waiting for session to be fully loaded...");
      return;
    }
    if (!packageStatus(session) && session?.user?.loginByInsta) {
      router.push("/upgrade");
      return;
    }

    // Wait for GetAccountInfo() to complete (lastUpdate is set to 0 on sign-in and updated after GetAccountInfo)

    if (!isDataLoaded && LoginStatus(session) && status === "authenticated") {
      fetchData();
    }
  }, [session, status, isDataLoaded, fetchData, router]);

  if (session?.user.currentIndex === -1) {
    router.push("/user");
    return null;
  }

  return (
    session &&
    session.user.currentIndex !== -1 && (
      <>
        <Head>
          {" "}
          <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
          <title>Bran.cy - Advanced Instagram Management</title>
          <meta name="theme-color" />
          <meta
            name="description"
            content="Bran.cy offers advanced tools for managing Instagram posts, stories, insights, and more. Enhance your Instagram experience with our comprehensive suite of features."
          />
          <meta name="robots" content="noindex, nofollow, noarchive" />
        </Head>
        <main
          id="mainContent"
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}>
          {!session.user.isShopper && !session.user.isInfluencer && <InstagramerUpgrade />}
          <div id="hometiles" className={styles.inboxContainer}>
            <IngageInfo
              data={state.hometiles}
              activeStories={state.activeStories}
              onSummaryClick={() => setIsSummaryModalOpen(true)}
              onUpgradeClick={() => router.push("/upgrade")}
            />
          </div>

          <div
            className="pinContainer"
            // style={{  maxWidth: "calc(3 * 395px + 2 * var(--gap-20))",}}
          >
            {/* {state.pageSummary && <AccountSummary data={state.pageSummary} />} */}

            {session.user.messagePermission && state.hometiles && (
              <LastMessage
                data={state.lastMessages}
                repliesData={state.lastReplies}
                unreadComments={state.hometiles.items?.find((x) => x.title === "Total Unseen Comment")?.value}
              />
            )}

            {state.hometiles?.followerCount &&
              state.hometiles?.followerCount > 100 &&
              session.user.insightPermission && (
                <PageDetail data={state.demographic} items={state.hometiles?.items ?? []} />
              )}
            {!session.user.isShopper && !session.user.isInfluencer && state.posts && (
              <PostSummary data={state.hometiles} posts={state.posts} />
            )}

            {session.user.isShopper && RoleAccess(session, PartnerRole.Orders) && <LastOrder data={state.lastOrder} />}
            {/* {session.user.isShopper && (
              <LastTransaction data={state.lastTransaction} />
            )} */}
            {/* <LastFollower data={state.lastFollowers} /> */}
          </div>
        </main>
        <Modal closePopup={() => setIsSummaryModalOpen(false)} classNamePopup="popup" showContent={isSummaryModalOpen}>
          {/* <div>
            <div id="modal-title" className="title2">
              آنالیز هوشمند پیج شما
            </div>
            <button
              type="button"
              onClick={() => setIsSummaryModalOpen(false)}
              aria-label="بستن مودال"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 0,
                border: 0,
                background: "transparent",
                cursor: "pointer",
              }}>
              <img src="/close-box.svg" alt="" style={{ width: "28px", height: "28px" }} />
            </button>
          </div> */}
          <AccountSummary data={state.pageSummary} />
        </Modal>
      </>
    )
  );
};

export default Home;
