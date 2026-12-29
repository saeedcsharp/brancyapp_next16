import SetTimeAndDate from "brancy/components/dateAndTime/setTimeAndDate";
import AIWithPrompt from "brancy/components/design/ai/AIWithPrompt";
import ConstantCounterDown from "brancy/components/design/counterDown/constantCounterDown";
import DragComponent from "brancy/components/design/dragComponent/dragComponent";
import InputBox from "brancy/components/design/inputBox/inputBox";
import RingLoader from "brancy/components/design/loader/ringLoder";
import Modal from "brancy/components/design/modal";
import ProgressBar from "brancy/components/design/progressBar/progressBar";
import ToggleCheckBoxButton from "brancy/components/design/switchButton/switchButton";
import TextArea from "brancy/components/design/textArea/textArea";
import SelectProduct from "brancy/components/messages/popups/selectProduct";
import {
  internalNotify,
  InternalResponseType,
  NotifType,
  notify,
  ResponseType,
} from "brancy/components/notifications/notificationBox";
import NotAllowed from "brancy/components/notOk/notAllowed";
import DeleteDraft from "brancy/components/page/popup/deleteDraft";
import ErrorDraft from "brancy/components/page/popup/errorDraft";
import QuickStoryReplyPopup from "brancy/components/page/popup/quickStoryReply";
import SaveDraft from "brancy/components/page/popup/saveDraft";
import DeletePrePost from "brancy/components/page/scheduledPost/deletePrePost";
import { MethodType, UploadFile } from "brancy/helper/api";
import { getClientMediaBaseUrl } from "brancy/helper/apiBaseUrl";
import { clientFetchApi } from "brancy/helper/clientFetchApi";
import { convertHeicToJpeg } from "brancy/helper/convertHeicToJPEG";
import { LoginStatus, packageStatus } from "brancy/helper/loadingStatus";
import initialzedTime from "brancy/helper/manageTimer";
import { LanguageKey } from "brancy/i18n";
import { AutoReplyPayLoadType, MediaProductType, MediaType } from "brancy/models/enums";
import {
  IAutomaticReply,
  IErrorPrePostInfo,
  IMediaUpdateAutoReply,
  IPageInfo,
  IPreStory,
  IPreStoryInfo,
  IProduct_ShortProduct,
  IPublishLimit,
  IStoryDraftInfo,
  IStoryImageInfo,
  IStoryVideoInfo,
} from "brancy/models/interfaces";
import { useSession } from "next-auth/react";
import Head from "next/head";
import { useRouter } from "next/router";
import { ChangeEvent, KeyboardEvent, MouseEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { DateObject } from "react-multi-date-picker";
import styles from "./createStory.module.css";

const CreateStory = ({ showNotAllowed = false }: { showNotAllowed?: boolean }) => {
  const router = useRouter();
  const { data: session } = useSession();
  const { t } = useTranslation();
  const basePictureUrl = getClientMediaBaseUrl();
  const { query } = router;
  const [loadedQueryKey, setLoadedQueryKey] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const isFetchingRef = useRef(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const inputCoverRef = useRef<HTMLInputElement | null>(null);
  const inputReplaceRef = useRef<HTMLInputElement | null>(null);
  const mediaPreviewRef = useRef<HTMLDivElement | null>(null);
  const blobUrlRef = useRef<string | null>(null);
  const [renderSize, setRenderSize] = useState<{ width: number; height: number }>({ width: 390, height: 693 });
  const [searchTagPeaple, setSearchTagPeaple] = useState("");
  const [tagPeaple, setTagPeaple] = useState<IPageInfo[]>([]);
  const [selectedTagPeaple, setSelectedTagPeaple] = useState<IPageInfo | null>(null);
  const [showAddTagPeapleBox, setShowAddTagPeapleBox] = useState({
    active: false,
    loading: false,
    noresult: false,
  });
  const [peopleTimeOutId, setPeopleTimeOutId] = useState<NodeJS.Timeout | undefined>(undefined);
  const [peopleLocked, setPeopleLocked] = useState(false);
  const [recommendedTime, setRecommendedTime] = useState<number[]>([
    Date.now() / 1000 + 172800,
    Date.now() / 1000 + 172800,
    Date.now() / 1000 + 172800,
    Date.now() / 1000 + 172800,
  ]);
  const [autoReply, setAutoReply] = useState<IAutomaticReply>({
    items: [],
    response: null,
    shouldFollower: false,
    automaticType: AutoReplyPayLoadType.KeyWord,
    masterFlow: null,
    masterFlowId: null,
    mediaId: "",
    pauseTime: Date.now(),
    productType: MediaProductType.Live,
    prompt: null,
    promptId: null,
    sendCount: 0,
    sendPr: false,
    replySuccessfullyDirected: false,
    productId: null,
    customRepliesSuccessfullyDirected: [],
  });
  const [selectedProduct, setSelectedProduct] = useState<IProduct_ShortProduct | null>(null);
  const [showProductPopup, setShowProductPopup] = useState(false);
  const [tempId, setTempId] = useState(0);
  const [draftId, setDraftId] = useState(0);
  const [preStoryId, setpreStoryId] = useState(0);
  const [initialPublishTime, setInitialPublishTime] = useState<number | null>(null);
  const [updatingPublishTime, setUpdatingPublishTime] = useState(false);
  const [automaticPost, setAutomaticPost] = useState(query.newschedulestory === "true");
  const [showSetDateAndTime, setShowSetDateAndTime] = useState(false);
  const [dateAndTime, setDateAndTime] = useState<number>(Date.now() + 86400000);
  const [activeLimitTime, setActiveLimitTime] = useState(false);
  const [recTimeSelect, setRecTimeSelect] = useState(-1);
  const [showMedias, setShowMedias] = useState<IPreStory | null>(null);
  const [showDraft, setShowDraft] = useState<boolean>(false);
  const [showDeleteDraft, setShowDeleteDraft] = useState<boolean>(false);
  const [analizeProcessing, setAnalizeProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [loadingUpload, setLoadingUpload] = useState(false);
  const [QuickReply, setQuickReply] = useState(false);
  const [isAiGenerated, setIsAiGenerated] = useState(false);
  const [showQuickReplyPopup, setShowQuickReplyPopup] = useState(false);
  const [showDeletePreStory, setShowDeletePreStory] = useState(false);
  const [showDraftError, setshowDraftError] = useState<IErrorPrePostInfo | null>(null);
  const [captionTextArea, setCaptionTextArea] = useState("");
  const [hashtagsWord, setHashtagsWord] = useState<string[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const defaultTags = useMemo(
    () => [
      t(LanguageKey.WithStrongCallToAction),
      t(LanguageKey.WithProsAndCons),
      t(LanguageKey.ForComparison),
      t(LanguageKey.WithKeyPoints),
      t(LanguageKey.ForPromotionalPost),
      t(LanguageKey.WithDetailedExplanation),
      t(LanguageKey.PersuasiveStyle),
      t(LanguageKey.ForProductIntroduction),
      t(LanguageKey.LongText),
    ],
    [t],
  );

  const closeCreateStory = useCallback(() => {
    router.push("/page/stories");
  }, [router]);

  const getCaptionPrompt = useCallback(async () => {
    if (!session) return;
    try {
      const res = await clientFetchApi<boolean, string[]>("/api/post/GetCaptionPromptExamples", {
        methodType: MethodType.get,
        session: session,
        data: undefined,
        queries: undefined,
        onUploadProgress: undefined,
      });

      if (res.succeeded) setTags(res.value);
      else setTags(defaultTags);
    } catch (error) {
      console.error("Error fetching caption prompt examples:", error);
      setTags(defaultTags);
    }
  }, [session, defaultTags]);

  const handleChangeCaptionTextarea = useCallback((e: ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    const hashtagMatches = value.match(/#(\w+|[\u0600-\u06FF]+)/g);
    setHashtagsWord(hashtagMatches ?? []);
    setCaptionTextArea(value);
  }, []);

  const handleKeyDownCaptionTextarea = useCallback(
    (e: KeyboardEvent<HTMLTextAreaElement>) => {
      if (hashtagsWord.length > 31 && e.key === "#") {
        internalNotify(InternalResponseType.ExceedSelectedMaxHashtags, NotifType.Info);
        e.preventDefault();
      }
    },
    [hashtagsWord],
  );

  const handleAIPromptSubmit = useCallback(
    async (aiPrompt: string) => {
      if (preStoryId > 0 || !aiPrompt.trim() || aiLoading) return;

      setAiLoading(true);
      try {
        const response = await clientFetchApi<boolean, string>("/api/post/GenerateCaptionWithAI", {
          methodType: MethodType.get,
          session: session,
          data: undefined,
          queries: [{ key: "prompt", value: aiPrompt }],
          onUploadProgress: undefined,
        });
        if (response.succeeded) {
          const hashtagMatches = response.value.match(/#(\w+|[\u0600-\u06FF]+)/g);
          setHashtagsWord(hashtagMatches ?? []);
          setCaptionTextArea(response.value);
        } else {
          notify(response.info.responseType, NotifType.Warning);
        }
      } catch {
        notify(ResponseType.Unexpected, NotifType.Error);
      } finally {
        setAiLoading(false);
      }
    },
    [preStoryId, aiLoading, session],
  );

  const GetNextBestTimes = useCallback(async () => {
    var res = await clientFetchApi<boolean, number[]>("/api/post/GetBestPublishTime", {
      methodType: MethodType.get,
      session: session,
      data: null,
      queries: undefined,
      onUploadProgress: undefined,
    });
    if (res.succeeded) {
      setRecommendedTime(res.value);
    }
  }, [session]);

  const getMediaBounds = useCallback(
    (media: IPreStory | null) => {
      const rw = renderSize.width || 390;
      const rh = renderSize.height || Math.round((rw * 16) / 9);
      const w = media?.width ?? 0;
      const h = media?.height ?? 0;
      if (w > 0 && h > 0 && rw > 0 && rh > 0) {
        const containerRatio = rw / rh;
        const mediaRatio = w / h;
        if (mediaRatio < containerRatio) {
          const renderedW = rh * mediaRatio;
          const minX = (rw - renderedW) / 2;
          return { minX, maxX: minX + renderedW, minY: 0, maxY: rh };
        } else {
          const renderedH = rw / mediaRatio;
          const minY = (rh - renderedH) / 2;
          return { minX: 0, maxX: rw, minY, maxY: minY + renderedH };
        }
      }
      return { minX: 0, maxX: rw, minY: 0, maxY: rh };
    },
    [renderSize],
  );

  const mediaBounds = useMemo(() => getMediaBounds(showMedias), [getMediaBounds, showMedias]);

  useEffect(() => {
    const el = mediaPreviewRef.current;
    if (!el) return;
    const updateSize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w > 0 && h > 0) {
        setRenderSize((prev) => (prev.width === w && prev.height === h ? prev : { width: w, height: h }));
      }
    };
    updateSize();
    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(updateSize);
      observer.observe(el);
      return () => observer.disconnect();
    }
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, [showMedias]);

  useEffect(() => {
    return () => {
      if (peopleTimeOutId) clearTimeout(peopleTimeOutId);
    };
  }, [peopleTimeOutId]);

  const handleApiPeopleSearch = useCallback(
    async (searchQuery: string) => {
      if (!session) return;
      try {
        const res = await clientFetchApi<boolean, IPageInfo[]>("api/Users/searchPeople", {
          methodType: MethodType.get,
          session: session,
          data: undefined,
          queries: [{ key: "query", value: searchQuery }],
          onUploadProgress: undefined,
        });
        if (res.succeeded) {
          setTagPeaple(res.value.filter((x) => x.username !== session?.user.username));
          setShowAddTagPeapleBox({
            active: true,
            loading: false,
            noresult: res.value.length === 0,
          });
        } else {
          setShowAddTagPeapleBox({ active: false, loading: false, noresult: false });
          notify(res.info.responseType, NotifType.Error);
        }
      } catch (error) {
        console.error("Error searching people:", error);
      }
    },
    [session],
  );

  const handleSearchPeopleInputChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      if (preStoryId > 0) return;
      const searchQuery = e.currentTarget.value;
      setSearchTagPeaple(searchQuery);
      setTagPeaple([]);
      setSelectedTagPeaple(null);
      if (peopleTimeOutId) clearTimeout(peopleTimeOutId);
      if (searchQuery.length > 0) {
        setShowAddTagPeapleBox({ active: true, loading: true, noresult: false });
        const timeOutId = setTimeout(() => {
          if (searchQuery && searchQuery.length > 0) {
            if (peopleLocked) return;
            setPeopleLocked(true);
            handleApiPeopleSearch(searchQuery);
            setTimeout(() => {
              setPeopleLocked(false);
            }, 2000);
          }
        }, 1000);
        setPeopleTimeOutId(timeOutId);
      } else {
        setShowAddTagPeapleBox({ active: false, loading: false, noresult: false });
      }
    },
    [preStoryId, peopleTimeOutId, peopleLocked, handleApiPeopleSearch],
  );

  const handleSelectTag = useCallback(
    (e: MouseEvent<HTMLDivElement>, page: IPageInfo) => {
      if (preStoryId > 0) return;
      if ((showMedias?.tagPeaple?.length ?? 0) > 30) {
        internalNotify(InternalResponseType.ExceedSelectedMaxTaggedPeople, NotifType.Warning);
        return;
      }
      e.stopPropagation();
      setSelectedTagPeaple(page);
      setSearchTagPeaple(page.username);
      setShowAddTagPeapleBox({ active: false, loading: false, noresult: false });
    },
    [preStoryId, showMedias],
  );

  const handleTagPeaple = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      e.stopPropagation();
      if (preStoryId > 0 || !showMedias || !selectedTagPeaple) return;
      if ((showMedias.tagPeaple?.length ?? 0) > 30) {
        internalNotify(InternalResponseType.ExceedSelectedMaxTaggedPeople, NotifType.Warning);
        return;
      }
      setSearchTagPeaple("");
      setSelectedTagPeaple(null);
      setShowMedias((prev) => {
        if (!prev) return prev;
        const existing = prev.tagPeaple ?? [];
        if (existing.find((z) => z.username === selectedTagPeaple.username)) {
          return prev;
        }
        return {
          ...prev,
          tagPeaple: [...existing, { username: selectedTagPeaple.username, x: 0.5, y: 0.5 }],
        };
      });
    },
    [preStoryId, showMedias, selectedTagPeaple],
  );

  const handleStopDrag = useCallback(
    (username: string, position: { x: number; y: number }, deltaX: number, deltaY: number) => {
      if (preStoryId > 0) return;
      setShowMedias((prev) => {
        if (!prev) return prev;
        const bounds = getMediaBounds(prev);
        const spanX = bounds.maxX - bounds.minX || 1;
        const spanY = bounds.maxY - bounds.minY || 1;
        let _x = (position.x + deltaX - bounds.minX) / spanX;
        let _y = (position.y + deltaY - bounds.minY) / spanY;
        if (_x < 0) _x = 0;
        if (_x > 1) _x = 1;
        if (_y < 0) _y = 0;
        if (_y > 1) _y = 1;
        return {
          ...prev,
          tagPeaple: (prev.tagPeaple ?? []).map((tag) =>
            tag.username === username ? { ...tag, x: _x, y: _y } : tag,
          ),
        };
      });
    },
    [preStoryId, getMediaBounds],
  );

  const handleDeleteTag = useCallback(
    (username: string) => {
      if (preStoryId > 0) return;
      setShowMedias((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          tagPeaple: (prev.tagPeaple ?? []).filter((x) => x.username !== username),
        };
      });
    },
    [preStoryId],
  );

  const handleMainContentClick = useCallback(() => {
    setShowAddTagPeapleBox({ active: false, loading: false, noresult: false });
    setSearchTagPeaple(selectedTagPeaple ? selectedTagPeaple.username : "");
  }, [selectedTagPeaple]);

  const HandleUpload = useCallback(
    async (isDraft: boolean) => {
      console.log("upload entry");
      console.log("showMedias:", showMedias);
      console.log("timeUnix", dateAndTime);
      console.log("QuickReply", QuickReply);
      setAnalizeProcessing(true);
      if (showMedias) {
        if (showMedias.mediaType === MediaType.Image) {
          var data: IStoryImageInfo = {
            draftId: draftId,
            caption: captionTextArea,
            uploadImage: {
              imageUri: showMedias.mediaUri ? showMedias.mediaUploadId : null,
              uploadImageUrl: !showMedias.mediaUri ? showMedias.mediaUploadId : null,
              userTags: showMedias.tagPeaple ?? [],
            },
            automaticMediaReply: handleActiveAutoComment
              ? {
                  automaticType: autoReply.automaticType,
                  keys: autoReply.items.map((x) => x.text),
                  masterFlowId: autoReply.masterFlowId,
                  promptId: autoReply.promptId,
                  response: autoReply.response,
                  sendPr: autoReply.sendPr,
                  shouldFollower: autoReply.shouldFollower,
                  replySuccessfullyDirected: autoReply.replySuccessfullyDirected,
                  productId: autoReply.productId,
                  customRepliesSuccessfullyDirected: autoReply.customRepliesSuccessfullyDirected,
                  isContain: autoReply.isContain ?? true,
                }
              : null,
            mediaUploadOptions: {
              trialGraduationStrategy: null,
              isAiGenerated,
            },
            preStoryId: preStoryId,
            uiParameters: null,
          };
          console.log("dataImage", data);
          var res = await clientFetchApi<IStoryImageInfo, number>("/api/Story/PublishImage", {
            methodType: MethodType.post,
            session: session,
            data: data,
            queries: [
              { key: "isDraft", value: isDraft ? "true" : "false" },
              {
                key: "timeUnix",
                value: !automaticPost ? "0" : Math.floor(dateAndTime / 1e3).toString(),
              },
            ],
            onUploadProgress: undefined,
          });
          console.log("PublishImage response:", res);
          if (res.succeeded && res.value > 0) {
            setDraftId(res.value);
            console.log("PublishImage succeeded, draftId:", res.value);
          } else {
            console.log("PublishImage failed:", res);
          }
        } else {
          var vData: IStoryVideoInfo = {
            draftId: draftId,
            caption: captionTextArea,
            preStoryId: preStoryId,
            uploadVideo: {
              videoUri: showMedias.mediaUri ? showMedias.mediaUploadId! : null, //it might be changed//
              uploadVideoUrl: !showMedias.mediaUri ? showMedias.mediaUploadId : null,
              userTags: showMedias.tagPeaple ?? [],
            },
            uploadCover:
              showMedias.coverId.length > 0
                ? {
                    imageUri: showMedias.coverUri ? showMedias.coverId : null,
                    uploadImageUrl: !showMedias.coverUri ? showMedias.coverId : null,
                  }
                : null,
            automaticMediaReply: handleActiveAutoComment
              ? {
                  automaticType: autoReply.automaticType,
                  keys: autoReply.items.map((x) => x.text),
                  masterFlowId: autoReply.masterFlowId,
                  promptId: autoReply.promptId,
                  response: autoReply.response,
                  sendPr: autoReply.sendPr,
                  shouldFollower: autoReply.shouldFollower,
                  replySuccessfullyDirected: autoReply.replySuccessfullyDirected,
                  productId: autoReply.productId,
                  customRepliesSuccessfullyDirected: autoReply.customRepliesSuccessfullyDirected,
                  isContain: autoReply.isContain ?? true,
                }
              : null,
            mediaUploadOptions: {
              trialGraduationStrategy: null,
              isAiGenerated,
            },
            uiParameters: null,
          };

          console.log("dataVideo", vData);
          var res = await clientFetchApi<IStoryVideoInfo, number>("/api/Story/PublishVideo", {
            methodType: MethodType.post,
            session: session,
            data: vData,
            queries: [
              { key: "isDraft", value: isDraft ? "true" : "false" },
              {
                key: "timeUnix",
                value: !automaticPost ? "0" : Math.floor(dateAndTime / 1e3).toString(),
              },
            ],
            onUploadProgress: undefined,
          });
          console.log("PublishVideo response:", res);
          if (res.succeeded && res.value > 0) {
            setDraftId(res.value);
            console.log("PublishVideo succeeded, draftId:", res.value);
          } else {
            console.log("PublishVideo failed:", res);
          }
        }
      }
      setAnalizeProcessing(false);
      closeCreateStory();
    },
    [
      session,
      showMedias,
      QuickReply,
      isAiGenerated,
      autoReply,
      draftId,
      preStoryId,
      captionTextArea,
      automaticPost,
      dateAndTime,
      closeCreateStory,
    ],
  );
  const HandleDelete = useCallback(async () => {
    try {
      console.log("HandleDelete called", { draftId, preStoryId });
      if (draftId > 0) {
        var res = await clientFetchApi<boolean, boolean>("/api/story/deleteDraft", {
          methodType: MethodType.get,
          session: session,
          data: null,
          queries: [{ key: "id", value: draftId.toString() }],
          onUploadProgress: undefined,
        });
        console.log("deleteDraft response:", res);
        if (res.succeeded) {
          console.log("deleteDraft succeeded for id", draftId);
          closeCreateStory();
        } else {
          console.log("deleteDraft failed:", res);
          notify(res.info.responseType, NotifType.Warning);
        }
      } else if (preStoryId > 0) {
        var res = await clientFetchApi<boolean, boolean>("/api/Story/DeletePreStory", {
          methodType: MethodType.get,
          session: session,
          data: null,
          queries: [{ key: "preStoryId", value: preStoryId.toString() }],
          onUploadProgress: undefined,
        });
        console.log("deletePreStory response:", res);
        if (res.succeeded) closeCreateStory();
        else notify(res.info.responseType, NotifType.Warning);
      }
    } catch (error) {
      notify(ResponseType.Unexpected, NotifType.Error);
    }
  }, [session, draftId, preStoryId, closeCreateStory]);
  const handleDeletePreStory = useCallback(async () => {
    try {
      const res = await clientFetchApi<boolean, boolean>("/api/Story/DeletePreStory", {
        methodType: MethodType.get,
        session: session,
        data: null,
        queries: [{ key: "preStoryId", value: preStoryId.toString() }],
        onUploadProgress: undefined,
      });
      if (res.succeeded) {
        closeCreateStory();
      } else notify(res.info.responseType, NotifType.Warning);
    } catch (error) {
      notify(ResponseType.Unexpected, NotifType.Error);
    }
  }, [session, preStoryId, closeCreateStory]);
  const revokeTrackedBlobUrl = useCallback(() => {
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      revokeTrackedBlobUrl();
    };
  }, [revokeTrackedBlobUrl]);

  const checkSpecImage = useCallback((width: number, height: number, size: number): boolean => {
    if (size > 8192000) {
      internalNotify(InternalResponseType.ExceedPermittedSizeOfImage, NotifType.Warning);
      return false;
    }
    // const aspectRatio = width / height;
    // if (!width || !height || aspectRatio < 0.8 || aspectRatio > 1.91) {
    //   internalNotify(InternalResponseType.ExceedPermittedAspectRatioStory, NotifType.Warning);
    //   return false;
    // }
    return true;
  }, []);

  const checkSpecVideo = useCallback((width: number, height: number, duration: number, size: number): boolean => {
    const SINGLE_CONSTRAINTS = {
      aspectRatioMin: 0.1,
      aspectRatioMax: 10,
      durationMin: 3,
      durationMax: 60,
      maxSizeBytes: 99 * 1024 * 1000, // 99MB
    };
    const checkAspectRatio = (w: number, h: number, min: number, max: number) => {
      const ratio = w / h;
      return ratio >= min && ratio <= max;
    };
    if (!width || !height || !duration || isNaN(duration)) {
      internalNotify(InternalResponseType.InvalidMetaData, NotifType.Warning);
      return false;
    }
    const checkDuration = (d: number, min: number, max: number) => {
      return d >= min && d <= max;
    };
    const checkSize = (s: number, maxSize: number) => {
      return s <= maxSize;
    };
    const constraints = SINGLE_CONSTRAINTS;
    if (!checkAspectRatio(width, height, constraints.aspectRatioMin, constraints.aspectRatioMax)) {
      internalNotify(InternalResponseType.ExceedPermittedAspectRatioStory, NotifType.Warning);
      return false;
    }
    if (!checkDuration(duration, constraints.durationMin, constraints.durationMax)) {
      internalNotify(
        duration < constraints.durationMin
          ? InternalResponseType.BelowMinimumDurationOfVideoStory
          : InternalResponseType.ExceedPermittedDurationOfVideoStory,
        NotifType.Warning,
      );
      return false;
    }
    if (!checkSize(size, constraints.maxSizeBytes)) {
      internalNotify(InternalResponseType.ExceedPermittedSizeOfVideoStory, NotifType.Warning);
      return false;
    }
    if (width > 1920) {
      internalNotify(InternalResponseType.ExceedPermittedWidthOfVideo, NotifType.Warning);
      return false;
    }

    return true;
  }, []);

  const isPermittedVideoFile = useCallback((file: File) => {
    const extension = file.name.split(".").pop()?.toLowerCase();
    return file.type === "video/mp4" || file.type === "video/quicktime" || extension === "mp4" || extension === "mov";
  }, []);

  const createVideoPreviewUrl = useCallback((file: File) => {
    const extension = file.name.split(".").pop()?.toLowerCase();
    if (file.type === "video/quicktime" || file.type === "" || extension === "mov") {
      return URL.createObjectURL(new Blob([file], { type: "video/mp4" }));
    }
    return URL.createObjectURL(file);
  }, []);

  const withVideoPreviewFragment = useCallback((src?: string) => {
    if (!src) return undefined;
    return src.includes("#") ? src : `${src}#t=0.001`;
  }, []);

  const captureVideoPoster = useCallback((videoUrl: string, duration: number): Promise<string> => {
    return new Promise((resolve) => {
      const video = document.createElement("video");
      video.preload = "auto";
      video.muted = true;
      video.playsInline = true;
      video.setAttribute("playsinline", "");
      video.setAttribute("webkit-playsinline", "");

      let settled = false;
      const finish = (poster: string) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timeoutId);
        video.onloadeddata = null;
        video.onseeked = null;
        video.onerror = null;
        video.removeAttribute("src");
        video.load();
        resolve(poster);
      };

      const drawFrame = () => {
        try {
          const vw = video.videoWidth;
          const vh = video.videoHeight;
          if (!vw || !vh) {
            finish("");
            return;
          }
          const maxDim = 720;
          const scale = Math.min(1, maxDim / Math.max(vw, vh));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(vw * scale));
          canvas.height = Math.max(1, Math.round(vh * scale));
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            finish("");
            return;
          }
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          finish(canvas.toDataURL("image/jpeg", 0.8));
        } catch {
          finish("");
        }
      };

      const timeoutId = window.setTimeout(() => finish(""), 3000);

      video.onloadeddata = () => {
        if (duration > 0.1 && video.currentTime === 0) {
          video.onseeked = drawFrame;
          try {
            video.currentTime = Math.min(0.1, duration / 2);
          } catch {
            drawFrame();
          }
        } else {
          drawFrame();
        }
      };
      video.onerror = () => finish("");
      video.src = videoUrl;
      video.load();
    });
  }, []);

  const processSelectedMedia = useCallback(
    async (rawFile: File | undefined) => {
      if (!rawFile) return;

      // Check permitted videos BEFORE empty-MIME image fallback and without calling convertHeicToJpeg
      if (isPermittedVideoFile(rawFile)) {
        const videoPreviewUrl = createVideoPreviewUrl(rawFile);
        const video = document.createElement("video");
        video.preload = "metadata";
        video.muted = true;
        video.playsInline = true;

        let settled = false;
        const cleanupVideo = () => {
          video.onloadedmetadata = null;
          video.onerror = null;
        };

        video.onloadedmetadata = async () => {
          if (settled) return;
          settled = true;
          cleanupVideo();
          const width = video.videoWidth;
          const height = video.videoHeight;
          const duration = video.duration;
          if (!checkSpecVideo(width, height, duration, rawFile.size)) {
            URL.revokeObjectURL(videoPreviewUrl);
            setProgress(0);
            setLoadingUpload(false);
            return;
          }
          setLoadingUpload(true);
          setProgress(0);
          let res: { showUrl: string; fileName: string } | null = null;
          let videoPoster = "";
          try {
            const [uploadRes, poster] = await Promise.all([
              UploadFile(session, rawFile, (progress) => setProgress(progress)),
              captureVideoPoster(videoPreviewUrl, duration),
            ]);
            res = uploadRes;
            videoPoster = poster;
          } catch {
            res = null;
          } finally {
            setLoadingUpload(false);
          }
          if (!res || !res.fileName) {
            URL.revokeObjectURL(videoPreviewUrl);
            setProgress(0);
            return;
          }
          revokeTrackedBlobUrl();
          blobUrlRef.current = videoPreviewUrl;
          setShowMedias({
            mediaUri: null,
            error: "",
            mediaType: MediaType.Video,
            media: videoPreviewUrl,
            videoPoster: videoPoster || undefined,
            cover: "",
            tagPeaple: [],
            width,
            height,
            mediaUploadId: res.fileName,
            coverId: "",
            coverUri: null,
          });
        };

        video.onerror = () => {
          if (settled) return;
          settled = true;
          cleanupVideo();
          URL.revokeObjectURL(videoPreviewUrl);
          setProgress(0);
          setLoadingUpload(false);
          internalNotify(InternalResponseType.NotPermittedMediaType, NotifType.Warning);
        };

        video.src = videoPreviewUrl;
        video.load();
        return;
      }

      if (rawFile.type.startsWith("image/") || rawFile.type.length === 0) {
        let file: File;
        try {
          file = await convertHeicToJpeg(rawFile);
        } catch {
          setProgress(0);
          setLoadingUpload(false);
          internalNotify(InternalResponseType.NotPermittedMediaType, NotifType.Warning);
          return;
        }
        const reader = new FileReader();
        reader.onerror = () => {
          setProgress(0);
          setLoadingUpload(false);
          internalNotify(InternalResponseType.NotPermittedMediaType, NotifType.Warning);
        };
        reader.onload = () => {
          const selectedMedia1 = reader.result as string;
          const img = new Image();
          img.onerror = () => {
            setProgress(0);
            setLoadingUpload(false);
            internalNotify(InternalResponseType.NotPermittedMediaType, NotifType.Warning);
          };
          img.onload = async () => {
            if (!checkSpecImage(img.width, img.height, file.size)) {
              setProgress(0);
              setLoadingUpload(false);
              return;
            }
            setLoadingUpload(true);
            setProgress(0);
            let res: { showUrl: string; fileName: string } | null = null;
            try {
              res = await UploadFile(session, file, (progress) => setProgress(progress));
            } catch {
              res = null;
            } finally {
              setLoadingUpload(false);
            }
            if (!res || !res.fileName) {
              setProgress(0);
              return;
            }
            revokeTrackedBlobUrl();
            setShowMedias({
              mediaUri: null,
              error: "",
              mediaType: MediaType.Image,
              media: selectedMedia1,
              cover: "",
              tagPeaple: [],
              width: img.width,
              height: img.height,
              mediaUploadId: res.fileName,
              coverId: "",
              coverUri: null,
            });
          };
          img.src = selectedMedia1;
        };
        reader.readAsDataURL(file);
        return;
      }

      setProgress(0);
      setLoadingUpload(false);
      internalNotify(InternalResponseType.NotPermittedMediaType, NotifType.Warning);
    },
    [
      session,
      isPermittedVideoFile,
      createVideoPreviewUrl,
      checkSpecVideo,
      checkSpecImage,
      captureVideoPoster,
      revokeTrackedBlobUrl,
    ],
  );

  const handleSelectAlbumMedia = useCallback(
    async (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (inputRef.current) {
        inputRef.current.value = "";
      }
      await processSelectedMedia(file);
    },
    [processSelectedMedia],
  );

  const handleReplaceMedia = useCallback(
    async (e: ChangeEvent<HTMLInputElement>) => {
      if (preStoryId > 0) return;
      const file = e.target.files?.[0];
      if (inputReplaceRef.current) {
        inputReplaceRef.current.value = "";
      }
      await processSelectedMedia(file);
    },
    [preStoryId, processSelectedMedia],
  );

  const handleUploadImage = useCallback(() => {
    const uploadElement = document.getElementById("AddMedia");
    if (uploadElement) {
      uploadElement.click();
    }
  }, []);
  // const handleUploadCoverImage = () => {
  //   if (
  //     (showMedias.length > 0 &&
  //       showMediaIndex !== 0 &&
  //       showMedias[showMediaIndex].mediaType === MediaType.Video) ||
  //     (showMedias.length > 0 &&
  //       showMedias[showMediaIndex].mediaType === MediaType.Image)
  //   )
  //     return;
  //   // var medias = showMedias;
  //   // if (medias[showMediaIndex].mediaType !== MediaType.Video) return;
  //   if (inputCoverRef.current) {
  //     inputCoverRef.current.click();
  //   }
  // };
  const handleUploadRepalceMedia = useCallback(() => {
    if (preStoryId > 0) return;
    if (inputReplaceRef.current) {
      inputReplaceRef.current.click();
    }
  }, [preStoryId]);
  const removeMask = useCallback(() => {
    setShowSetDateAndTime(false);
    setShowDraft(false);
    setshowDraftError(null);
    setShowDeleteDraft(false);
  }, []);
  const saveDateAndTime = useCallback(
    (date: string | undefined) => {
      setRecTimeSelect(-1);
      if (date !== undefined) {
        let dateInt = parseInt(date);
        setDateAndTime(dateInt);
        removeMask();
      }
    },
    [removeMask],
  );
  const handleShowDraft = useCallback(() => {
    if (showMedias && preStoryId <= 0) setShowDraft(true);
    else closeCreateStory();
  }, [showMedias, preStoryId, closeCreateStory]);
  const handleShowDeleteDraft = useCallback(() => {
    console.log("drafttttttttt", draftId);
    if (draftId > 0) setShowDeleteDraft(true);
    else if (preStoryId > 0) setShowDeletePreStory(true);
    else closeCreateStory();
  }, [draftId, preStoryId, closeCreateStory]);
  const handleGetDraftStory = useCallback(
    async (draftId: string) => {
      try {
        console.log("draftId", draftId);
        let res = await clientFetchApi<boolean, IStoryDraftInfo>("/api/Story/GetDraft", {
          methodType: MethodType.get,
          session: session,
          data: null,
          queries: [{ key: "id", value: draftId }],
          onUploadProgress: undefined,
        });
        if (res.succeeded) {
          const draft = res.value;
          setDraftId(Number(draftId));
          if (draft.errorMessage) {
            const errorMsg: IErrorPrePostInfo = JSON.parse(draft.errorMessage);
            setshowDraftError(errorMsg);
          }
          const restoredCaption = draft.caption ?? "";
          setCaptionTextArea(restoredCaption);
          setHashtagsWord(restoredCaption.match(/#(\w+|[\u0600-\u06FF]+)/g) ?? []);
          setIsAiGenerated(draft.mediaUploadOptions?.isAiGenerated ?? false);
          setQuickReply(draft.automaticReplyInfo ? true : false);
          setAutoReply(
            draft.automaticReplyInfo
              ? {
                  items: draft.automaticReplyInfo.keys.map((x) => ({
                    id: "",
                    sendCount: 0,
                    text: x,
                  })),
                  response: draft.automaticReplyInfo.response,
                  shouldFollower: draft.automaticReplyInfo.shouldFollower,
                  automaticType: draft.automaticReplyInfo.automaticType,
                  masterFlow: null,
                  masterFlowId: draft.automaticReplyInfo.masterFlowId,
                  mediaId: "",
                  pauseTime: null,
                  productType: MediaProductType.Live,
                  prompt: null,
                  promptId: draft.automaticReplyInfo.promptId,
                  sendCount: 0,
                  sendPr: draft.automaticReplyInfo.sendPr,
                  replySuccessfullyDirected: draft.automaticReplyInfo.replySuccessfullyDirected,
                  productId: draft.automaticReplyInfo.productId,
                  isContain: draft.automaticReplyInfo.isContain ?? true,
                  customRepliesSuccessfullyDirected: draft.automaticReplyInfo.customRepliesSuccessfullyDirected || [],
                }
              : {
                  items: [],
                  response: "",
                  shouldFollower: false,
                  automaticType: AutoReplyPayLoadType.KeyWord,
                  masterFlow: null,
                  masterFlowId: null,
                  mediaId: "",
                  pauseTime: null,
                  productType: MediaProductType.Live,
                  prompt: null,
                  promptId: null,
                  sendCount: 0,
                  sendPr: false,
                  replySuccessfullyDirected: false,
                  productId: null,
                  customRepliesSuccessfullyDirected: [],
                },
          );
          console.log("mediaType", draft.mediaType);
          if (draft.mediaType == MediaType.Image) {
            let media: IPreStory = {
              cover: "",
              error: "",
              mediaUri: basePictureUrl + draft.mediaUrl!,
              media: basePictureUrl + draft.mediaUrl!,
              mediaType: MediaType.Image,
              tagPeaple: draft.userTags ?? [],
              mediaUploadId: draft.mediaUrl!,
              coverId: "",
              coverUri: null,
            };

            console.log("media image", media);
            setShowMedias(media);
          } else if (draft.mediaType == MediaType.Video) {
            // setSharePreviewToFeed(draft.sendPreviewToFeed);
            let media: IPreStory = {
              coverUri: basePictureUrl + draft.thumbnailMediaUrl,
              error: "",
              mediaUri: basePictureUrl + draft.mediaUrl!,
              media: basePictureUrl + draft.mediaUrl!,
              cover: basePictureUrl + draft.thumbnailMediaUrl,
              mediaType: MediaType.Video,
              tagPeaple: draft.userTags ?? [],
              mediaUploadId: draft.mediaUrl!,
              coverId: draft.thumbnailMediaUrl,
            };

            setShowMedias(media);
            console.log("videoMedia", media);
          }
          console.log("draftId", draftId);
          console.log("draft from server", res.value);
        } else notify(res.info.responseType, NotifType.Warning);
      } catch (error) {
        notify(ResponseType.Unexpected, NotifType.Error);
      }
    },
    [session, basePictureUrl],
  );

  const handleGetPreStory = useCallback(
    async (preStoryId: string) => {
      try {
        console.log("preStoryId", preStoryId);
        let res = await clientFetchApi<boolean, IPreStoryInfo>("/api/story/GetPreStory", {
          methodType: MethodType.get,
          session: session,
          data: null,
          queries: [{ key: "id", value: preStoryId }],
          onUploadProgress: undefined,
        });
        if (res.succeeded) {
          const preStory = res.value;
          setpreStoryId(preStory.preStoryId);
          setDraftId(Number(draftId));
          const restoredCaption = preStory.caption ?? "";
          setCaptionTextArea(restoredCaption);
          setHashtagsWord(restoredCaption.match(/#(\w+|[\u0600-\u06FF]+)/g) ?? []);
          setIsAiGenerated(preStory.mediaUploadOptions?.isAiGenerated ?? false);
          setQuickReply(preStory.automaticMediaReply ? true : false);
          setAutoReply(
            preStory.automaticMediaReply
              ? {
                  items: preStory.automaticMediaReply.keys.map((x) => ({
                    id: "",
                    sendCount: 0,
                    text: x,
                  })),
                  response: preStory.automaticMediaReply.response,
                  shouldFollower: preStory.automaticMediaReply.shouldFollower,
                  automaticType: preStory.automaticMediaReply.automaticType,
                  masterFlow: null,
                  masterFlowId: preStory.automaticMediaReply.masterFlowId,
                  mediaId: "",
                  pauseTime: null,
                  productType: MediaProductType.Live,
                  prompt: null,
                  promptId: preStory.automaticMediaReply.promptId,
                  sendCount: 0,
                  sendPr: preStory.automaticMediaReply.sendPr,
                  replySuccessfullyDirected: preStory.automaticMediaReply.replySuccessfullyDirected,
                  productId: preStory.automaticMediaReply.productId,
                  isContain: preStory.automaticMediaReply.isContain ?? true,
                  customRepliesSuccessfullyDirected:
                    preStory.automaticMediaReply.customRepliesSuccessfullyDirected || [],
                }
              : {
                  items: [],
                  response: "",
                  shouldFollower: false,
                  automaticType: AutoReplyPayLoadType.KeyWord,
                  masterFlow: null,
                  masterFlowId: null,
                  mediaId: "",
                  pauseTime: null,
                  productType: MediaProductType.Live,
                  prompt: null,
                  promptId: null,
                  sendCount: 0,
                  sendPr: false,
                  replySuccessfullyDirected: false,
                  productId: null,
                  customRepliesSuccessfullyDirected: [],
                },
          );
          const scheduledTimeMs = preStory.upingTime * 1e3;
          setAutomaticPost(true);
          setDateAndTime(scheduledTimeMs);
          setInitialPublishTime(scheduledTimeMs);
          console.log("mediaType", preStory.mediaType);
          if (preStory.mediaType == MediaType.Image) {
            let media: IPreStory = {
              cover: "",
              error: "",
              mediaUri: basePictureUrl + preStory.mediaUrl!,
              media: basePictureUrl + preStory.mediaUrl!,
              mediaType: MediaType.Image,
              tagPeaple: preStory.userTags ?? [],
              mediaUploadId: preStory.mediaUrl!,
              coverId: "",
              coverUri: null,
            };

            console.log("media image", media);
            setShowMedias(media);
          } else if (preStory.mediaType == MediaType.Video) {
            // setSharePreviewToFeed(draft.sendPreviewToFeed);
            let media: IPreStory = {
              coverUri: basePictureUrl + preStory.thumbnailMediaUrl,
              error: "",
              mediaUri: basePictureUrl + preStory.mediaUrl!,
              media: basePictureUrl + preStory.mediaUrl!,
              cover: basePictureUrl + preStory.thumbnailMediaUrl,
              mediaType: MediaType.Video,
              tagPeaple: preStory.userTags ?? [],
              mediaUploadId: preStory.mediaUrl!,
              coverId: preStory.thumbnailMediaUrl,
            };

            setShowMedias(media);
            console.log("videoMedia", media);
          }
          console.log("draftId", draftId);
          console.log("draft from server", res.value);
        } else notify(res.info.responseType, NotifType.Warning);
      } catch (error) {
        notify(ResponseType.Unexpected, NotifType.Error);
      }
    },
    [session, basePictureUrl],
  );

  const getPublishLimitContent = useCallback(async () => {
    try {
      var res = await clientFetchApi<boolean, IPublishLimit>("/api/post/GetPublishLimitContent", {
        methodType: MethodType.get,
        session: session,
        data: null,
        queries: undefined,
        onUploadProgress: undefined,
      });
      if (res.succeeded) {
        if (res.value.total === res.value.usage) {
          setAutomaticPost(true);
          setActiveLimitTime(true);
        }
      } else notify(res.info.responseType, NotifType.Warning);
    } catch (error) {
      notify(ResponseType.Unexpected, NotifType.Error);
    }
  }, [session]);

  function handleSaveAutoReply(sendAutoReply: IMediaUpdateAutoReply) {
    // setCreateAutoReply(sendAutoReply);
    console.log("handleSaveAutoReply called with:", sendAutoReply);
    setAutoReply({
      automaticType: sendAutoReply.automaticType,
      items: sendAutoReply.keys.map((x) => ({ id: "", sendCount: 0, text: x })),
      response: sendAutoReply.response,
      sendPr: sendAutoReply.sendPr,
      shouldFollower: sendAutoReply.shouldFollower,
      mediaId: "",
      pauseTime: Date.now(),
      productType: MediaProductType.Feed,
      prompt: null,
      promptId: sendAutoReply.promptId,
      masterFlow: null,
      masterFlowId: sendAutoReply.masterFlowId,
      sendCount: 0,
      replySuccessfullyDirected: sendAutoReply.replySuccessfullyDirected,
      productId: sendAutoReply.productId,
      isContain: sendAutoReply.isContain ?? true,
      customRepliesSuccessfullyDirected: sendAutoReply.customRepliesSuccessfullyDirected || [],
    });
    setShowQuickReplyPopup(false);
    if (!QuickReply) setQuickReply(true);
  }
  // Authentication check
  useEffect(() => {
    if (session === null || (session && !LoginStatus(session))) {
      router.push("/");
    }
  }, [session, router]);

  // Data fetching
  useEffect(() => {
    const queryKey = `${query.draftId ?? ""}:${query.preStoryId ?? ""}`;
    if (!showNotAllowed && loadedQueryKey !== queryKey && session && LoginStatus(session) && router.isReady) {
      console.log("Fetching data for Create Story", { draftId: query.draftId, preStoryId: query.preStoryId });
      if (query.draftId !== undefined) {
        handleGetDraftStory(query.draftId as string);
      } else if (query.preStoryId !== undefined) {
        handleGetPreStory(query.preStoryId as string);
      }
      if (query.preStoryId === undefined) {
        getCaptionPrompt();
      }
      GetNextBestTimes();
      getPublishLimitContent();
      setLoadedQueryKey(queryKey);
    }
  }, [
    session,
    router.isReady,
    query.draftId,
    query.preStoryId,
    loadedQueryKey,
    getCaptionPrompt,
    GetNextBestTimes,
    handleGetDraftStory,
    handleGetPreStory,
    getPublishLimitContent,
    showNotAllowed,
  ]);

  // Ensure we react to route query changes (e.g., client-side Link navigation)
  useEffect(() => {
    if (
      !showNotAllowed &&
      router.isReady &&
      session &&
      LoginStatus(session) &&
      query.draftId !== undefined &&
      draftId <= 0
    ) {
      console.log("Detected draftId in query (effect):", query.draftId);
      handleGetDraftStory(query.draftId as string);
    }
  }, [router.isReady, query.draftId, session, handleGetDraftStory, draftId, showNotAllowed]);
  const handleActiveAutoComment = useMemo(() => {
    return (
      QuickReply &&
      (autoReply.promptId !== null ||
        autoReply.masterFlowId !== null ||
        autoReply.response !== null ||
        autoReply.productId !== null)
    );
  }, [QuickReply, autoReply.promptId, autoReply.masterFlowId, autoReply.response, autoReply.productId]);
  const handlePermissionShowQuickReply = useMemo(() => {
    return autoReply.promptId === null && autoReply.masterFlowId === null && autoReply.response === null;
  }, [QuickReply, autoReply.promptId, autoReply.masterFlowId, autoReply.response]);

  const isPublishTimeChanged = useMemo(
    () => initialPublishTime !== null && Math.floor(dateAndTime / 1e3) !== Math.floor(initialPublishTime / 1e3),
    [dateAndTime, initialPublishTime],
  );

  const handleUpdatePreStoryPublishTime = useCallback(async () => {
    if (preStoryId <= 0 || updatingPublishTime || !isPublishTimeChanged) return;
    setUpdatingPublishTime(true);
    try {
      const publishTimeUnix = Math.floor(dateAndTime / 1e3);
      const res = await clientFetchApi<boolean, boolean>("/api/story/UpdatePreStoryPublishTime", {
        methodType: MethodType.post,
        session: session,
        data: undefined,
        queries: [
          { key: "preStoryId", value: preStoryId.toString() },
          { key: "publishTime", value: publishTimeUnix.toString() },
        ],
        onUploadProgress: undefined,
      });
      if (res.succeeded) {
        setInitialPublishTime(dateAndTime);
        internalNotify(InternalResponseType.Ok, NotifType.Success);
        closeCreateStory();
      } else {
        notify(res.info.responseType, NotifType.Warning);
      }
    } catch {
      notify(ResponseType.Unexpected, NotifType.Error);
    } finally {
      setUpdatingPublishTime(false);
    }
  }, [preStoryId, updatingPublishTime, isPublishTimeChanged, dateAndTime, session, closeCreateStory]);

  if (session?.user.currentIndex === -1) router.push("/user");
  if (session && !packageStatus(session)) router.push("/upgrade");
  return (
    session &&
    session.user.currentIndex !== -1 &&
    query.newschedulestory && (
      <>
        {/* head for SEO */}
        <Head>
          {" "}
          <meta name="theme-color" content="#2977ff"></meta>
          <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
          <title>{`Bran.cy ▸ Create Story #${tempId}`}</title>
          {/* Primary meta tags */}
          <meta
            name="description"
            content="Professional Instagram story creator and scheduler with advanced media management tools"
          />
          <meta
            name="keywords"
            content="instagram story creator, story scheduler, social media management, Brancy, hashtag manager, instagram tools"
          />
          {/* OpenGraph meta tags */}
          <meta property="og:title" content={`Bran.cy - Create story #${tempId}`} />
          <meta property="og:description" content="Professional Instagram story creator and scheduler" />
          <meta property="og:type" content="website" />
          <meta property="og:url" content="https://www.brancy.app/page/posts" />
          {/* Twitter meta tags */}
          <meta name="twitter:card" content="summary" />
          <meta name="twitter:title" content="Bran.cy story Creator" />
          <meta name="twitter:description" content="Create and schedule Instagram stories professionally" />
          {/* Other meta tags */}
          <meta name="robots" content="index, follow" />
          <link rel="canonical" href="https://www.brancy.app/page/stories" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        </Head>
        {/* head for SEO */}
        <main className="fullScreenPupup_bg" onClick={handleMainContentClick}>
          <div className="fullScreenPupup_header">
            <div className={styles.titlecontainer} title={`ℹ️ Story no. ${tempId}`}>
              {t(LanguageKey.CreateNewStrory)}
              {/* <span style={{ fontSize: "--font-12" }}>({tempId})</span> */}
            </div>

            <div className={styles.titleCard}>
              {draftId > 0 || preStoryId ? (
                <div title="ℹ️ Delete" onClick={handleShowDeleteDraft} className={styles.headerIconcontainer}>
                  <svg xmlns="http://www.w3.org/2000/svg" fill="var(--text-h1)" viewBox="0 0 36 36">
                    <path
                      opacity=".4"
                      d="M29.4 23.5 29 28a7 7 0 0 1-1.1 3 7 7 0 0 1-2.2 2.1q-1.3.8-3.1 1h-9.2a7 7 0 0 1-3.2-1 7 7 0 0 1-2-2A7 7 0 0 1 7 28l-.4-4.5L5.6 7h24.8z"
                    />
                    <path
                      fillRule="evenodd"
                      d="M14.3 27a1 1 0 0 1-1.2-1.2v-9a1.1 1.1 0 0 1 2.3 0v9q0 1-1.2 1.1m7.6-11.2q1 .1 1 1.1v9a1.1 1.1 0 0 1-2.2 0v-9a1 1 0 0 1 1.1-1.1M20 1.9a5 5 0 0 1 2.3.9q.8.6 1.2 1.3l.9 1.7.6 1.3h6.5a1.5 1.5 0 0 1 0 3h-27a1.5 1.5 0 1 1 0-3h6.6l.6-1.1.8-1.8q.4-.8 1.2-1.4 1-.8 2.3-.9zm-5.6 5.2h7.3l-.8-1.4a1.4 1.4 0 0 0-1.2-.8h-3.4q-.8 0-1.2.8z"
                    />
                  </svg>
                </div>
              ) : (
                <></>
              )}
              <div title="ℹ️ Close" onClick={handleShowDraft} className={styles.headerIconcontainer}>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 170 180">
                  <path
                    d="m100 85 66-67c2-2 3-5 3-8 0-5-5-10-10-10a10 10 0 0 0-8 3L84 70 18 3a10 10 0 0 0-8-3A10 10 0 0 0 0 10c0 3 1 6 3 8l67 67-4 3-63 65a10 10 0 0 0 7 17c3 0 6-1 8-3l12-13 54-54 67 67c4 5 10 5 15 0 4-4 4-10 0-15L99 85z"
                    fill="var(--text-h1)"
                  />
                </svg>
              </div>
            </div>
          </div>
          <div className="fullScreenPupup_content">
            {showNotAllowed && <NotAllowed />}
            {!showNotAllowed && (
              <>
                <div className={`${styles.container} ${loadingUpload && "fadeDiv"}`}>
                  <div className={styles.cardPost}>
                    {!showMedias && (
                      <div
                        title="ℹ️ Click for add media"
                        className={`${styles.picturenopost} ${isDragging ? styles.dragover : ""}`}
                        onClick={handleUploadImage}
                        onDragOver={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setIsDragging(true);
                        }}
                        onDragEnter={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setIsDragging(true);
                        }}
                        onDragLeave={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setIsDragging(false);
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setIsDragging(false);
                          if (preStoryId > 0) return;

                          const files = e.dataTransfer.files;
                          if (files && files.length > 0) {
                            void processSelectedMedia(files[0]);
                          }
                        }}>
                        <input
                          id="AddMedia"
                          type="file"
                          accept="image/* ,video/* "
                          onChange={handleSelectAlbumMedia}
                          ref={inputRef}
                          style={{ display: "none" }}
                        />
                        {!loadingUpload ? (
                          <>
                            <img style={{ width: "80px" }} alt="Add new media button" src="/icon-plus2.svg" />

                            <div className="explain" style={{ textAlign: "center" }}>
                              {t(LanguageKey.supportedformat)}
                              <br />
                              <strong>Video (MP4), Image (JPG)</strong>
                              <br />
                              <br />
                              {t(LanguageKey.limitsize)}
                              <br />
                              8MB per image
                              <br />
                              100MB per video
                              <br />
                              <br />
                              <strong>Aspect Ratio 9/16</strong>
                            </div>
                          </>
                        ) : (
                          <>
                            <div
                              style={{
                                position: "relative",
                                width: "120px",
                                height: "120px",
                              }}>
                              <svg
                                style={{ transform: "rotate(-90deg)" }}
                                width="120"
                                height="120"
                                viewBox="0 0 120 120">
                                {/* Background circle */}
                                <circle
                                  cx="60"
                                  cy="60"
                                  r="50"
                                  fill="none"
                                  stroke="var(--content-box)"
                                  strokeWidth="8"
                                />
                                {/* Progress circle */}
                                <circle
                                  cx="60"
                                  cy="60"
                                  r="50"
                                  fill="none"
                                  stroke="var(--color-dark-blue)"
                                  strokeWidth="8"
                                  strokeDasharray={`${2 * Math.PI * 50}`}
                                  strokeDashoffset={`${2 * Math.PI * 50 * (1 - progress / 100)}`}
                                  strokeLinecap="round"
                                  style={{
                                    transition: "stroke-dashoffset 0.3s ease",
                                  }}
                                />
                              </svg>
                              <div
                                style={{
                                  position: "absolute",
                                  top: "50%",
                                  left: "50%",
                                  transform: "translate(-50%, -50%)",
                                  fontSize: "24px",
                                  fontWeight: "bold",
                                  color: "var(--color-dark-blue)",
                                }}>
                                {Math.round(progress)}%
                              </div>
                            </div>
                            <div
                              className="explain"
                              style={{
                                textAlign: "center",
                                marginTop: "20px",
                              }}>
                              {t(LanguageKey.loading) || "Uploading..."}
                            </div>
                          </>
                        )}
                      </div>
                    )}
                    {showMedias && (
                      <div ref={mediaPreviewRef} className={`${styles.mediaPreviewWrapper} translate`}>
                        {showMedias.mediaType == MediaType.Image ||
                        showMedias.coverUri ||
                        showMedias.cover.length != 0 ? (
                          <img
                            className={styles.pictureMaskIcon}
                            alt="added media"
                            onLoad={(e) => {
                              const nw = e.currentTarget.naturalWidth;
                              const nh = e.currentTarget.naturalHeight;
                              if (nw > 0 && nh > 0 && (!showMedias.width || !showMedias.height)) {
                                setShowMedias((prev) => (prev ? { ...prev, width: nw, height: nh } : prev));
                              }
                            }}
                            src={
                              showMedias.mediaType == MediaType.Image
                                ? (showMedias.mediaUri ?? showMedias.media)
                                : (showMedias.coverUri ?? showMedias.cover)
                            }
                          />
                        ) : (
                          <video
                            className={styles.pictureMaskIcon}
                            muted
                            playsInline
                            preload="metadata"
                            poster={showMedias.videoPoster || undefined}
                            onLoadedMetadata={(e) => {
                              const vw = e.currentTarget.videoWidth;
                              const vh = e.currentTarget.videoHeight;
                              if (vw > 0 && vh > 0 && (!showMedias.width || !showMedias.height)) {
                                setShowMedias((prev) => (prev ? { ...prev, width: vw, height: vh } : prev));
                              }
                            }}
                            src={withVideoPreviewFragment(showMedias.media)}
                          />
                        )}
                        <div className={styles.filter} />
                        {(showMedias.tagPeaple || []).map((v, i) => (
                          <div key={`${i}_${v.username}`}>
                            <DragComponent
                              key={`${i}_${v.username}_${Math.round(mediaBounds.minX)}_${Math.round(mediaBounds.maxX)}_${Math.round(mediaBounds.minY)}_${Math.round(mediaBounds.maxY)}`}
                              handleStopDrag={handleStopDrag}
                              handleDeleteTag={handleDeleteTag}
                              username={v.username}
                              x={mediaBounds.minX + v.x * (mediaBounds.maxX - mediaBounds.minX)}
                              y={mediaBounds.minY + v.y * (mediaBounds.maxY - mediaBounds.minY)}
                              minX={mediaBounds.minX}
                              maxX={mediaBounds.maxX}
                              minY={mediaBounds.minY}
                              maxY={mediaBounds.maxY}
                            />
                          </div>
                        ))}
                        {loadingUpload && (
                          <div
                            style={{
                              position: "absolute",
                              top: 0,
                              left: 0,
                              right: 0,
                              bottom: 0,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              background: "rgba(255,255,255,0.6)",
                              zIndex: 40,
                            }}>
                            <div style={{ textAlign: "center" }}>
                              <svg
                                style={{ transform: "rotate(-90deg)" }}
                                width="120"
                                height="120"
                                viewBox="0 0 120 120">
                                <circle
                                  cx="60"
                                  cy="60"
                                  r="50"
                                  fill="none"
                                  stroke="var(--content-box)"
                                  strokeWidth="8"
                                />
                                <circle
                                  cx="60"
                                  cy="60"
                                  r="50"
                                  fill="none"
                                  stroke="var(--color-dark-blue)"
                                  strokeWidth="8"
                                  strokeDasharray={`${2 * Math.PI * 50}`}
                                  strokeDashoffset={`${2 * Math.PI * 50 * (1 - progress / 100)}`}
                                  strokeLinecap="round"
                                  style={{ transition: "stroke-dashoffset 0.3s ease" }}
                                />
                              </svg>
                              <div
                                style={{
                                  marginTop: 8,
                                  fontSize: 18,
                                  fontWeight: 700,
                                  color: "var(--color-dark-blue)",
                                }}>
                                {Math.round(progress)}%
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                    {automaticPost && (
                      <div className={styles.postdetail}>
                        <div className={styles.postTimer}>
                          <ConstantCounterDown
                            unixTime={dateAndTime}
                            // classNameSvg="var(--color-ffffff)"
                            // classNameTime="timeValue"
                            //  clssNameTitle="timeTitle"
                            colorSvg="var(--color-ffffff)"
                            colorTimeTitle="var(--color-ffffff)"
                            classNamewrapper={"countdownWrapperWinnerPicker"}
                          />
                          {/* <div className={styles.div}>[ 0 / {totalPrePostCount + 1} ]</div> */}
                        </div>
                      </div>
                    )}
                    <div className={`${styles.optionCard} ${preStoryId > 0 && "fadeDiv"}`}>
                      <div className={showMedias ? styles.cardPostChild : styles.disableCardPostChild}>
                        <div
                          title="ℹ️ Delete this media"
                          onClick={() => {
                            if (preStoryId > 0) return;
                            revokeTrackedBlobUrl();
                            setShowMedias(null);
                            setSearchTagPeaple("");
                            setSelectedTagPeaple(null);
                            setTagPeaple([]);
                            setShowAddTagPeapleBox({ active: false, loading: false, noresult: false });
                          }}
                          className={styles.postoption}>
                          <img className={styles.postoptionicon} alt="Delete media button" src="/delete.svg" />
                          <div className={styles.postoptionicontext}>{t(LanguageKey.delete)}</div>
                        </div>
                        <div
                          title="ℹ️ replace this media"
                          onClick={handleUploadRepalceMedia}
                          className={styles.postoption}>
                          <input
                            type="file"
                            accept="image/* ,video/* "
                            onChange={handleReplaceMedia}
                            ref={inputReplaceRef}
                            style={{ display: "none" }}
                          />
                          <img className={styles.postoptionicon} alt="Replace media button" src="/replace.svg" />
                          <div className={styles.postoptionicontext}>{t(LanguageKey.replace)}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className={styles.Section}>
                    <div className={`headerandinput ${!showMedias ? "fadeDiv" : ""}`}>
                      <div className="headerparent" style={{ height: "40px", padding: "3px" }}>
                        <InputBox
                          name="search-people"
                          className={"serachMenuBar"}
                          placeHolder={t(LanguageKey.searchPeople)}
                          handleInputChange={handleSearchPeopleInputChange}
                          value={searchTagPeaple}
                          fadeTextArea={preStoryId > 0}
                        />
                        {searchTagPeaple.length > 0 && showAddTagPeapleBox.active && (
                          <div className={styles.resultSearchmention}>
                            {showAddTagPeapleBox.loading && <RingLoader />}
                            {showAddTagPeapleBox.noresult && <h1 className="title2"> {t(LanguageKey.noresult)}</h1>}
                            {!showAddTagPeapleBox.noresult &&
                              tagPeaple?.map((v) => (
                                <div
                                  onClick={(e) => handleSelectTag(e, v)}
                                  key={v.username}
                                  className={styles.searchContent}>
                                  <img
                                    className={styles.userProfile}
                                    alt={`${v.username}'s profile picture`}
                                    src={basePictureUrl + v.profileUrl}
                                  />
                                  <div className={styles.username}>{v.username}</div>
                                </div>
                              ))}
                          </div>
                        )}
                        <div
                          style={{ height: "40px", maxWidth: "max-content", padding: "0 20px" }}
                          onClick={handleTagPeaple}
                          className={
                            showMedias && selectedTagPeaple && preStoryId <= 0 ? "cancelButton" : "disableButton"
                          }>
                          {t(LanguageKey.add)}
                        </div>
                      </div>
                      <div className="explain">{t(LanguageKey.Addpeopleexplain)}</div>
                    </div>
                  </div>
                </div>
                <div className={styles.container}>
                  <div className="headerandinput" style={{ minHeight: "220px" }}>
                    <div className="headerparent">
                      <div className="title" role="heading" aria-level={2}>
                        {t(LanguageKey.caption)}
                      </div>
                      <div className={styles.titleCard}>
                        <div className="counter" role="status" aria-label="Caption character count">
                          <div className={styles.icon}>
                            {" "}
                            <img className={styles.hashtagicon} alt="Character Count" src={"/T.svg"} />
                          </div>
                          (<strong>{captionTextArea.length}</strong> /<strong>2200</strong>)
                        </div>
                        <div className="counter" role="status" aria-label="Hashtag count">
                          <img
                            className={styles.icon}
                            alt="Hashtag indicator"
                            src="/icon-hashtag.svg"
                            width="16"
                            height="16"
                          />
                          (<strong>{hashtagsWord.length}</strong> /<strong>30</strong>)
                        </div>
                        <AIWithPrompt
                          aiLoading={aiLoading}
                          handleAIPromptSubmit={handleAIPromptSubmit}
                          tags={tags}
                          disabled={preStoryId > 0}
                        />
                      </div>
                    </div>

                    <TextArea
                      className="TextArea"
                      placeHolder={""}
                      fadeTextArea={preStoryId > 0 || aiLoading}
                      handleInputChange={(e) => {
                        if (preStoryId > 0) return;
                        handleChangeCaptionTextarea(e);
                      }}
                      handleKeyDown={(e) => {
                        if (preStoryId > 0) return;
                        handleKeyDownCaptionTextarea(e);
                      }}
                      value={captionTextArea}
                      maxLength={2200}
                      name="caption-textarea"
                      title="Enter your story caption"
                      role="textbox"
                      aria-label="Story caption input area"
                      aria-multiline="true"
                      aria-describedby="caption-counter"
                    />
                  </div>
                  <div className={styles.Section}>
                    <div className="title">{t(LanguageKey.AdvanceSettings)}</div>
                    <div className="headerandinput">
                      <div className="headerparent" role="group" aria-label="Product settings">
                        <div className="title2" role="heading" aria-level={3}>
                          {t(LanguageKey.autocommentReply)}

                          <div className="explain" role="note">
                            ({t(LanguageKey.new)})
                          </div>
                        </div>
                        <ToggleCheckBoxButton
                          name="quick-reply"
                          handleToggle={() => {
                            if (preStoryId > 0) return;
                            setQuickReply(!QuickReply);
                            if (handlePermissionShowQuickReply) {
                              setShowQuickReplyPopup(true);
                            }
                          }}
                          checked={handleActiveAutoComment}
                          title="Toggle quick reply"
                          role="switch"
                          aria-checked={handleActiveAutoComment}
                          aria-label="Quick reply toggle"
                        />
                      </div>
                      <div className="explain">{t(LanguageKey.QuickReplyexplain)}</div>
                      <button
                        className={`cancelButton ${handleActiveAutoComment ? "" : "fadeDiv"}`}
                        onClick={() => {
                          if (handleActiveAutoComment) {
                            setShowQuickReplyPopup(true);
                          }
                        }}
                        disabled={!handleActiveAutoComment}>
                        {t(LanguageKey.biolinkStatisticsfeatures)}
                      </button>
                    <div className="headerandinput" style={{ paddingTop: "12px" }}>
                      <div className="headerparent" role="group" aria-label={t(LanguageKey.aiGeneratedLabel)}>
                        <div className="title2" role="heading" aria-level={3}>
                          {t(LanguageKey.aiGeneratedLabel)}
                        </div>
                        <ToggleCheckBoxButton
                          name="ai-generated-media"
                          handleToggle={() => {
                            if (preStoryId > 0) return;
                            setIsAiGenerated((prev) => !prev);
                          }}
                          checked={isAiGenerated}
                          title={t(LanguageKey.aiGeneratedLabel)}
                          role="switch"
                          aria-checked={isAiGenerated}
                          aria-label={t(LanguageKey.aiGeneratedLabel)}
                        />
                      </div>
                      <div className="explain">{t(LanguageKey.aiGeneratedLabelexplain)}</div>
                    </div>
                    </div>
                  </div>
                  <div className={styles.Section}>
                    {/* Set Scheduled story Section */}
                    <div className="headerandinput" role="region">
                      <div className="headerparent" role="group" aria-label="Schedule settings">
                        <div className="title2" role="heading" aria-level={3}>
                          {t(LanguageKey.pageStory_ScheduledStories)}
                          <div className="counter" role="note">
                            (max 30)
                          </div>
                        </div>

                        <ToggleCheckBoxButton
                          name="automatic-post"
                          handleToggle={() => {
                            if (preStoryId > 0) return;
                            let value = !automaticPost;
                            setRecTimeSelect(-1);
                            setAutomaticPost(value);
                          }}
                          checked={automaticPost}
                          title="Toggle scheduled posting"
                          role="switch"
                          aria-checked={automaticPost}
                          aria-label="Set scheduled post toggle"
                        />
                      </div>
                      <div className="explain">{t(LanguageKey.SetScheduledStoryexplain)}</div>
                    </div>
                    <div
                      className={automaticPost ? styles.dateTime : styles.disableDateTime}
                      role="group"
                      aria-label="Date and time selection">
                      <div className={styles.input} style={{ width: "35%" }} role="presentation">
                        <div className={styles.instagramer} role="textbox" aria-label="Selected date">
                          <span>
                            {new DateObject({
                              date: dateAndTime,
                              calendar: initialzedTime().calendar,
                              locale: initialzedTime().locale,
                            }).format("MM/DD/YYYY")}
                          </span>
                        </div>
                      </div>
                      <div className={styles.input} style={{ width: "20%" }} role="presentation">
                        <div className={styles.instagramer} role="textbox" aria-label="Selected time">
                          {new DateObject({
                            date: dateAndTime,
                            calendar: initialzedTime().calendar,
                            locale: initialzedTime().locale,
                          }).format("hh:mm")}
                        </div>
                      </div>
                      <div className={styles.input} style={{ width: "20%" }} role="presentation">
                        <div className={styles.instagramer} role="textbox" aria-label="AM/PM indicator">
                          {new DateObject({
                            date: dateAndTime,
                            calendar: initialzedTime().calendar,
                            locale: initialzedTime().locale,
                          }).format("A")}
                        </div>
                      </div>
                      <div
                        onClick={() => setShowSetDateAndTime(true)}
                        className="saveButton"
                        role="button"
                        aria-label="Open date and time picker"
                        title="Select date and time"
                        style={{
                          position: "relative",
                          height: "40px",
                          width: "40px",
                          maxWidth: "40px",
                          minWidth: "40px",
                          maxHeight: "40px",
                          minHeight: "40px",
                          borderRadius: "var(--br10)",
                          padding: "var(--padding-10)",
                        }}>
                        <img
                          className={styles.Calendaricon}
                          alt="Calendar icon for date/time selection"
                          src="/selectDate-item.svg"
                          width="15"
                          height="15"
                        />
                      </div>
                    </div>
                  </div>
                  <div className={styles.Section}>
                    {recommendedTime.length > 0 && (
                      <div
                        className={`${styles.setting} ${!automaticPost && "fadeDiv"}`}
                        role="region"
                        aria-label="Recommended posting times">
                        <div className="headerandinput">
                          <div className="title" role="heading" aria-level={3}>
                            {t(LanguageKey.RecommendedDateTime)}
                          </div>
                          <div className="explain" role="note">
                            {t(LanguageKey.RecommendedDateTimeexplain)}
                          </div>
                        </div>
                        <div
                          className={`${styles.timeButtonsparent} translate`}
                          role="group"
                          aria-label="Recommended time slots">
                          {recommendedTime.slice(0, 4).map(
                            (time, index) =>
                              time && (
                                <div
                                  key={`time-${index}`}
                                  onClick={() => {
                                    setRecTimeSelect(index);
                                    setDateAndTime(time * 1000);
                                  }}
                                  className={styles.timeButtons}
                                  role="button"
                                  aria-pressed={recTimeSelect === index}
                                  title={`Select recommended time slot ${index + 1}`}>
                                  <div className={recTimeSelect === index ? styles.selectedTime : styles.time}>
                                    {[
                                      new DateObject({
                                        date: time * 1000,
                                        calendar: initialzedTime().calendar,
                                        locale: initialzedTime().locale,
                                      }).format("YYYY/MM/DD"),
                                      new DateObject({
                                        date: time * 1000,
                                        calendar: initialzedTime().calendar,
                                        locale: initialzedTime().locale,
                                      }).format("hh:mm A"),
                                    ].join(" | ")}
                                  </div>
                                </div>
                              ),
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                  {preStoryId > 0 && (
                    <button
                      type="button"
                      style={{ marginBottom: "30px" }}
                      className={isPublishTimeChanged && !updatingPublishTime ? "saveButton" : "disableButton"}
                      disabled={!isPublishTimeChanged || updatingPublishTime}
                      onClick={handleUpdatePreStoryPublishTime}
                      aria-label={t(LanguageKey.save)}>
                      {updatingPublishTime ? <RingLoader color="white" width={20} height={20} /> : t(LanguageKey.save)}
                    </button>
                  )}
                  {preStoryId === 0 && (
                    <>
                      {showMedias ? (
                        <>
                          {!analizeProcessing && (
                            <div
                              style={{ marginBottom: "30px" }}
                              className="saveButton"
                              onClick={() => {
                                HandleUpload(false);
                              }}
                              role="button"
                              aria-label="Publish post"
                              title="Click to publish post">
                              {t(LanguageKey.publish)}
                            </div>
                          )}
                          {analizeProcessing && (
                            <ProgressBar
                              width={progress}
                              role="progressbar"
                              aria-valuenow={progress}
                              aria-valuemin={0}
                              aria-valuemax={100}
                              aria-label="Upload progress"
                            />
                          )}
                        </>
                      ) : (
                        <div
                          className="saveButton"
                          style={{
                            marginBottom: "30px",
                            pointerEvents: "none",
                            opacity: "0.3",
                          }}
                          role="button"
                          aria-disabled="true"
                          aria-label="Publish button (disabled)"
                          title="Add media to enable publishing">
                          {t(LanguageKey.publish)}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        </main>
        <Modal closePopup={removeMask} classNamePopup={"popup"} showContent={showSetDateAndTime}>
          <SetTimeAndDate
            removeMask={removeMask}
            saveDateAndTime={saveDateAndTime}
            backToNormalPicker={removeMask}
            startDay={dateAndTime}
            fromUnix={activeLimitTime ? Date.now() + 90000000 : undefined}
          />
        </Modal>
        <Modal closePopup={removeMask} classNamePopup={"popupSendFile"} showContent={showDraft}>
          <SaveDraft
            removeMask={removeMask}
            saveDraft={async () => HandleUpload(true)}
            cancelDraft={closeCreateStory}
          />
        </Modal>
        <Modal closePopup={removeMask} classNamePopup={"popupSendFile"} showContent={showDeleteDraft}>
          <DeleteDraft removeMask={removeMask} deleteDraft={() => HandleDelete()} cancelDraft={closeCreateStory} />
        </Modal>
        <Modal
          closePopup={() => setShowQuickReplyPopup(false)}
          classNamePopup={"popup"}
          showContent={showQuickReplyPopup}>
          <QuickStoryReplyPopup
            setShowQuickReplyPopup={setShowQuickReplyPopup}
            handleSaveAutoReply={handleSaveAutoReply}
            handleActiveAutoReply={(e) => {
              if (preStoryId > 0) return;
            }}
            autoReply={autoReply}
            setShowProductPopup={() => setShowProductPopup(true)}
            selectedProduct={selectedProduct}
          />
        </Modal>
        <Modal closePopup={() => setshowDraftError(null)} classNamePopup={"popupSendFile"} showContent={false}>
          <ErrorDraft data={showDraftError!} removeMask={removeMask} />
        </Modal>
        <Modal
          closePopup={() => setShowDeletePreStory(false)}
          classNamePopup={"popupSendFile"}
          showContent={showDeletePreStory}>
          <DeletePrePost removeMask={() => setShowDeletePreStory(false)} deletePrePost={handleDeletePreStory} />
        </Modal>
        <Modal closePopup={() => setShowProductPopup(false)} classNamePopup={"popup"} showContent={showProductPopup}>
          <SelectProduct
            backToAutoreply={() => {
              setShowProductPopup(false);
              setShowQuickReplyPopup(true);
            }}
            removeMask={() => setShowProductPopup(false)}
            saveSelectProduct={(product) => {
              setShowProductPopup(false);
              setSelectedProduct(product);
            }}
          />
        </Modal>
      </>
    )
  );
};

export default CreateStory;
