import Modal from "brancy/components/design/modal";
import {
  internalNotify,
  InternalResponseType,
  NotifType,
  notify,
  ResponseType,
} from "brancy/components/notifications/notificationBox";
import Loading from "brancy/components/notOk/loading";
import NotFeature from "brancy/components/notOk/notFeature";
import MediaLibrary from "brancy/components/ai/MediaLibrary";
import MediaCreator, { type MediaTab } from "brancy/components/ai/mediaCreator";
import CharacterSheet from "brancy/components/ai/CharacterSheet";
import { MethodType } from "brancy/helper/api";
import { clientFetchApi } from "brancy/helper/clientFetchApi";
import convertFirstLetterToLowerCase from "brancy/helper/convertFirstLetterToLowerCase";
import { LoginStatus } from "brancy/helper/loadingStatus";
import { handleDecompress } from "brancy/helper/pako";
import { getHubConnection } from "brancy/helper/pushNotif";
import { useInfiniteScroll } from "brancy/helper/useInfiniteScroll";
import { LanguageKey } from "brancy/i18n";
import { CharacterType, PsgFeatureType, PushResponseType } from "brancy/models/enums";
import {
  IGetImageUsageRequest,
  IGetMedia,
  IGetMedias,
  IImagePrompt,
  IMediaCreator,
  PendingGeneration,
  PendingMediaType,
  PushNotif,
} from "brancy/models/interfaces";
import { t } from "i18next";
import { useSession } from "next-auth/react";
import Head from "next/head";
import router from "next/router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import styles from "./pageAI.module.css";
import GeneratedImageModal from "brancy/components/ai/popup/GeneratedImageModal";
import GeneratedVideoModal from "brancy/components/ai/popup/GeneratedVideoModal";
import GeneratedAudioModal from "brancy/components/ai/popup/GeneratedAudioModal";
import ImagePromptSuggestions, { ImagePromptDetail } from "brancy/components/ai/popup/imagePromptSuggestions";
import { AiModelListContent } from "brancy/components/ai/popup/AiModelList";
type AiQueryType = "1" | "2" | "3" | "4";
const mediaTypeByQuery: Record<AiQueryType, PendingGeneration["mediaType"]> = {
  "1": "image",
  "2": "video",
  "3": "audio",
  "4": "charactersheet",
};
const creatorTabByMediaType: Record<PendingGeneration["mediaType"], MediaTab> = {
  image: "createimage",
  video: "createvideo",
  audio: "createaudio",
  charactersheet: "createcharactersheet",
};
const createEndpointByMediaType: Record<PendingGeneration["mediaType"], string> = {
  image: "CreateImage",
  video: "CreateVideo",
  audio: "CreateAudio",
  charactersheet: "CreateImage",
};
const requestSentMessage: Record<PendingGeneration["mediaType"], string> = {
  image: "Image generation request sent.",
  video: "Video generation request sent.",
  audio: "Voice generation request sent.",
  charactersheet: "Character sheet generation request sent.",
};
const SUCCESS_MEDIA_STATUS = 2;
const VIDEO_THUMBNAIL_DELAY_MS = 1000;
export default function PageAI({
  initialType,
  characterSheet = false,
}: {
  initialType?: AiQueryType;
  characterSheet?: boolean;
}) {
  const { data: session } = useSession({
    required: true,
    onUnauthenticated() {
      router.push("/");
    },
  });
  const initialLibrary: PendingGeneration["mediaType"] = characterSheet
    ? "charactersheet"
    : initialType
      ? mediaTypeByQuery[initialType]
      : "image";
  const [activeTab, setActiveTab] = useState<MediaTab>(initialLibrary);
  const [creatorTab, setCreatorTab] = useState<MediaTab>(creatorTabByMediaType[initialLibrary]);
  const [images, setImages] = useState<IGetMedia[]>([]);
  const [nextMaxId, setNextMaxId] = useState<string | null>(null);
  const [videos, setVideos] = useState<IGetMedia[]>([]);
  const [nextVideoMaxId, setNextVideoMaxId] = useState<string | null>(null);
  const [audios, setAudios] = useState<IGetMedia[]>([]);
  const [nextAudioMaxId, setNextAudioMaxId] = useState<string | null>(null);
  const [characterSheets, setCharacterSheets] = useState<IGetMedia[]>([]);
  const [nextCharacterSheetMaxId, setNextCharacterSheetMaxId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [createMediaLoading, setCreateMediaLoading] = useState(false);
  const [loadedImages, setLoadedImages] = useState(false);
  const [loadedVideos, setLoadedVideos] = useState(false);
  const [loadedAudios, setLoadedAudios] = useState(false);
  const [loadedCharacterSheets, setLoadedCharacterSheets] = useState(false);
  const [imageHistoryLoading, setImageHistoryLoading] = useState(true);
  const [videoHistoryLoading, setVideoHistoryLoading] = useState(true);
  const [audioHistoryLoading, setAudioHistoryLoading] = useState(true);
  const [characterSheetHistoryLoading, setCharacterSheetHistoryLoading] = useState(true);
  const [showFeaturePopup, setShowFeaturePopup] = useState(false);
  const [selectedImage, setSelectedImage] = useState<IGetMedia | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<IGetMedia | null>(null);
  const [selectedAudio, setSelectedAudio] = useState<IGetMedia | null>(null);
  const [imageCreators, setImageCreators] = useState<IMediaCreator[]>([]);
  const [videoCreators, setVideoCreators] = useState<IMediaCreator[]>([]);
  const [audioCreators, setAudioCreators] = useState<IMediaCreator[]>([]);
  const [loadedImageCreators, setLoadedImageCreators] = useState(false);
  const [loadedVideoCreators, setLoadedVideoCreators] = useState(false);
  const [loadedAudioCreators, setLoadedAudioCreators] = useState(false);
  const [error, setError] = useState("");
  const [pendingGenerations, setPendingGenerations] = useState<PendingGeneration[]>([]);
  const pendingGenerationsRef = useRef<PendingGeneration[]>([]);
  const [libraryTab, setLibraryTab] = useState<PendingGeneration["mediaType"]>(initialLibrary);
  const [initialLibraryLoading, setInitialLibraryLoading] = useState(true);
  const [showImagePrompts, setShowImagePrompts] = useState(false);
  const [selectedImagePrompt, setSelectedImagePrompt] = useState<IImagePrompt | null>(null);
  const [promptToUse, setPromptToUse] = useState<{ key: string; text: string } | null>(null);
  const [imageModelSelection, setImageModelSelection] = useState({ creatorKey: "", modelName: "" });
  const [videoModelSelection, setVideoModelSelection] = useState({ creatorKey: "", modelName: "" });
  const [audioModelSelection, setAudioModelSelection] = useState({ creatorKey: "", modelName: "" });
  const [characterSheetModelSelection, setCharacterSheetModelSelection] = useState({ creatorKey: "", modelName: "" });
  const [showModelList, setShowModelList] = useState(false);
  const fetchImages = useCallback(
    async (cursor: string | null): Promise<IGetMedia[]> => {
      console.log("Fetching images...");
      if (!session) return [];
      const response = await clientFetchApi<null, IGetMedias>("/api/mediaai/GetImages", {
        session,
        methodType: MethodType.get,
        queries: [
          { key: "mediaCreationStatus", value: SUCCESS_MEDIA_STATUS.toString() },
          { key: "nextMaxId", value: cursor ?? "" },
        ],
      });
      if (!response.succeeded) {
        notify(response.info?.responseType ?? ResponseType.Unexpected, NotifType.Error, response.errorMessage);
        return [];
      }
      const items = Array.isArray(response.value?.items) ? response.value.items : [];
      setNextMaxId(response.value?.nextMaxId || null);
      return items;
    },
    [session],
  );
  const fetchCharacterSheets = useCallback(
    async (cursor: string | null): Promise<IGetMedia[]> => {
      if (!session) return [];
      const response = await clientFetchApi<null, IGetMedias>("/api/mediaai/GetImages", {
        session,
        methodType: MethodType.get,
        queries: [
          { key: "mediaCreationStatus", value: SUCCESS_MEDIA_STATUS.toString() },
          { key: "nextMaxId", value: cursor ?? "" },
          { key: "characterType", value: CharacterType.All.toString() },
        ],
      });
      if (!response.succeeded) {
        notify(response.info?.responseType ?? ResponseType.Unexpected, NotifType.Error, response.errorMessage);
        return [];
      }
      const items = Array.isArray(response.value?.items) ? response.value.items : [];
      setNextCharacterSheetMaxId(response.value?.nextMaxId || null);
      return items;
    },
    [session],
  );
  const fetchVideos = useCallback(
    async (cursor: string | null): Promise<IGetMedia[]> => {
      console.log("Fetching videos...");
      if (!session) return [];
      const response = await clientFetchApi<null, IGetMedias>("/api/mediaai/GetVideos", {
        session,
        methodType: MethodType.get,
        queries: [
          { key: "mediaCreationStatus", value: SUCCESS_MEDIA_STATUS.toString() },
          { key: "nextMaxId", value: cursor ?? "" },
        ],
      });
      if (!response.succeeded) {
        notify(response.info?.responseType ?? ResponseType.Unexpected, NotifType.Error, response.errorMessage);
        return [];
      }
      const items = Array.isArray(response.value?.items) ? response.value.items : [];
      setNextVideoMaxId(response.value?.nextMaxId || null);
      return items;
    },
    [session],
  );
  const fetchAudios = useCallback(
    async (cursor: string | null): Promise<IGetMedia[]> => {
      if (!session) return [];
      const response = await clientFetchApi<null, IGetMedias>("/api/mediaai/GetAudios", {
        session,
        methodType: MethodType.get,
        queries: [
          { key: "mediaCreationStatus", value: SUCCESS_MEDIA_STATUS.toString() },
          { key: "nextMaxId", value: cursor ?? "" },
        ],
      });
      if (!response.succeeded) {
        notify(response.info?.responseType ?? ResponseType.Unexpected, NotifType.Error, response.errorMessage);
        return [];
      }
      const items = Array.isArray(response.value?.items) ? response.value.items : [];
      setNextAudioMaxId(response.value?.nextMaxId || null);
      return items;
    },
    [session],
  );
  const onCreateMedia = async (request: IGetImageUsageRequest, count: number): Promise<boolean> => {
    if (createMediaLoading) return false;
    setCreateMediaLoading(true);
    const checkFeatureResponse = await clientFetchApi<boolean, boolean>("/api/feature/hasFeatureCount", {
      session,
      methodType: MethodType.get,
      queries: [
        { key: "featureId", value: PsgFeatureType.AI.toString() },
        { key: "count", value: count.toString() },
      ],
    });
    if (!checkFeatureResponse.succeeded) {
      notify(checkFeatureResponse.info?.responseType, NotifType.Warning);
      setCreateMediaLoading(false);
      return false;
    }
    if (!checkFeatureResponse.value) {
      setShowFeaturePopup(true);
      setCreateMediaLoading(false);
      return false;
    }
    const requestClientContext = crypto.randomUUID();
    const mediaType: PendingGeneration["mediaType"] =
      creatorTab === "createvideo"
        ? "video"
        : creatorTab === "createaudio"
          ? "audio"
          : creatorTab === "createcharactersheet"
            ? "charactersheet"
            : "image";
    const createEndpoint = createEndpointByMediaType[mediaType];
    const pendingGeneration = { clientContext: requestClientContext, mediaType, prompt: request.prompt };
    pendingGenerationsRef.current = [...pendingGenerationsRef.current, pendingGeneration];
    setPendingGenerations(pendingGenerationsRef.current);
    setActiveTab(mediaType);
    setLibraryTab(mediaType);
    const response = await clientFetchApi<IGetImageUsageRequest, number>(`/api/mediaai/${createEndpoint}`, {
      session,
      methodType: MethodType.post,
      data: request,
      queries: [{ key: "clientContext", value: requestClientContext }],
    });
    if (!response.succeeded) {
      pendingGenerationsRef.current = pendingGenerationsRef.current.filter(
        (item) => item.clientContext !== requestClientContext,
      );
      setPendingGenerations(pendingGenerationsRef.current);
      notify(response.info?.responseType, NotifType.Warning);
      setCreateMediaLoading(false);
      return false;
    }
    internalNotify(InternalResponseType.Success, NotifType.Success, t(requestSentMessage[mediaType]));
    setCreateMediaLoading(false);
    return true;
  };
  const loadCreators = async () => {
    if (!session) return;
    console.log("loadCreators called");
    setLoading(true);
    setError("");
    const response = await clientFetchApi<boolean, IMediaCreator[]>("/api/mediaai/GetImageCreators", { session });
    if (response.succeeded && Array.isArray(response.value)) {
      setImageCreators(response.value);
      setLoadedImageCreators(true);
    } else {
      notify(response.info?.responseType, NotifType.Warning);
    }
    setLoading(false);
  };
  const loadVideoCreators = async () => {
    if (!session) return;
    console.log("loadVideoCreators called");
    setLoading(true);
    setError("");
    const response = await clientFetchApi<boolean, IMediaCreator[]>("/api/mediaai/GetVideoCreators", { session });
    if (response.succeeded && Array.isArray(response.value)) {
      setVideoCreators(response.value);
      setLoadedVideoCreators(true);
    } else {
      notify(response.info?.responseType, NotifType.Warning);
    }
    setLoading(false);
  };
  const loadAudioCreators = async () => {
    if (!session) return;
    setLoading(true);
    setError("");
    const response = await clientFetchApi<boolean, IMediaCreator[]>("/api/mediaai/GetAudioCreators", { session });
    if (response.succeeded && Array.isArray(response.value)) {
      setAudioCreators(response.value);
      setLoadedAudioCreators(true);
    } else {
      notify(response.info?.responseType, NotifType.Warning);
    }
    setLoading(false);
  };
  useEffect(() => {
    if (initialType) {
      setActiveTab(initialLibrary);
      setLibraryTab(initialLibrary);
      return;
    }
    if (!router.isReady) return;
    const queryType = router.query?.type;
    const type = Array.isArray(queryType) ? queryType[0] : queryType;
    if (type === "1" || type === "2" || type === "3" || type === "4") {
      setActiveTab(mediaTypeByQuery[type]);
      setLibraryTab(mediaTypeByQuery[type]);
    }
  }, [initialLibrary, initialType, router.isReady, router.query?.type]);
  useEffect(() => {
    if (!session) return;
    if (session.user.currentIndex === -1) {
      router.push("/user");
      return;
    }
    if (!LoginStatus(session)) {
      router.push("/");
      return;
    }
    if (libraryTab !== "image" || loadedImages) return;
    setLoadedImages(true);
    setImageHistoryLoading(true);
    fetchImages(null)
      .then(setImages)
      .finally(() => {
        setImageHistoryLoading(false);
      });
  }, [fetchImages, libraryTab, loadedImages, session]);
  useEffect(() => {
    if (!session || libraryTab !== "video" || loadedVideos) return;
    setLoadedVideos(true);
    setVideoHistoryLoading(true);
    fetchVideos(null)
      .then(setVideos)
      .finally(() => {
        setVideoHistoryLoading(false);
      });
  }, [fetchVideos, libraryTab, loadedVideos, session]);
  useEffect(() => {
    if (!session || libraryTab !== "audio" || loadedAudios) return;
    setLoadedAudios(true);
    setAudioHistoryLoading(true);
    fetchAudios(null)
      .then(setAudios)
      .finally(() => {
        setAudioHistoryLoading(false);
      });
  }, [fetchAudios, libraryTab, loadedAudios, session]);
  useEffect(() => {
    if (!session || libraryTab !== "charactersheet" || loadedCharacterSheets) return;
    setLoadedCharacterSheets(true);
    setCharacterSheetHistoryLoading(true);
    fetchCharacterSheets(null)
      .then(setCharacterSheets)
      .finally(() => {
        setCharacterSheetHistoryLoading(false);
      });
  }, [fetchCharacterSheets, libraryTab, loadedCharacterSheets, session]);
  const libraryHistoryLoading = {
    image: imageHistoryLoading,
    video: videoHistoryLoading,
    audio: audioHistoryLoading,
    charactersheet: characterSheetHistoryLoading,
  }[libraryTab];
  useEffect(() => {
    if (!libraryHistoryLoading) setInitialLibraryLoading(false);
  }, [libraryHistoryLoading]);
  const fetchMoreImages = useCallback(() => fetchImages(nextMaxId), [fetchImages, nextMaxId]);
  const handleImagesFetched = useCallback((newImages: IGetMedia[]) => {
    setImages((current) => [...current, ...newImages]);
  }, []);
  const { containerRef, isLoadingMore } = useInfiniteScroll<IGetMedia>({
    hasMore: Boolean(nextMaxId),
    fetchMore: fetchMoreImages,
    onDataFetched: handleImagesFetched,
    getItemId: (image) => image.id,
    currentData: images,
    isLoading: imageHistoryLoading,
    enabled: libraryTab === "image",
    useContainerScroll: true,
    fetchDelay: 0,
  });
  const fetchMoreVideos = useCallback(() => {
    console.log("Fetching more videos...");
    return fetchVideos(nextVideoMaxId);
  }, [fetchVideos, nextVideoMaxId]);
  const handleVideosFetched = useCallback((newVideos: IGetMedia[]) => {
    setVideos((current) => [...current, ...newVideos]);
  }, []);
  const { isLoadingMore: isLoadingMoreVideos } = useInfiniteScroll<IGetMedia>({
    hasMore: Boolean(nextVideoMaxId),
    fetchMore: fetchMoreVideos,
    onDataFetched: handleVideosFetched,
    getItemId: (video) => video.id,
    currentData: videos,
    isLoading: videoHistoryLoading,
    enabled: libraryTab === "video",
    useContainerScroll: true,
    containerRef,
    fetchDelay: 0,
  });
  const fetchMoreAudios = useCallback(() => fetchAudios(nextAudioMaxId), [fetchAudios, nextAudioMaxId]);
  const handleAudiosFetched = useCallback((newAudios: IGetMedia[]) => {
    setAudios((current) => [...current, ...newAudios]);
  }, []);
  const { isLoadingMore: isLoadingMoreAudios } = useInfiniteScroll<IGetMedia>({
    hasMore: Boolean(nextAudioMaxId),
    fetchMore: fetchMoreAudios,
    onDataFetched: handleAudiosFetched,
    getItemId: (audio) => audio.id,
    currentData: audios,
    isLoading: audioHistoryLoading,
    enabled: libraryTab === "audio",
    useContainerScroll: true,
    containerRef,
    fetchDelay: 0,
  });
  const fetchMoreCharacterSheets = useCallback(
    () => fetchCharacterSheets(nextCharacterSheetMaxId),
    [fetchCharacterSheets, nextCharacterSheetMaxId],
  );
  const handleCharacterSheetsFetched = useCallback((newItems: IGetMedia[]) => {
    setCharacterSheets((current) => [...current, ...newItems]);
  }, []);
  const { isLoadingMore: isLoadingMoreCharacterSheets } = useInfiniteScroll<IGetMedia>({
    hasMore: Boolean(nextCharacterSheetMaxId),
    fetchMore: fetchMoreCharacterSheets,
    onDataFetched: handleCharacterSheetsFetched,
    getItemId: (item) => item.id,
    currentData: characterSheets,
    isLoading: characterSheetHistoryLoading,
    enabled: libraryTab === "charactersheet",
    useContainerScroll: true,
    containerRef,
    fetchDelay: 0,
  });
  const openImageCreator = async () => {
    await loadCreators();
  };
  const openVideoCreator = async () => {
    await loadVideoCreators();
  };
  useEffect(() => {
    if (!session) return;
    if (activeTab === "image") {
      setCreatorTab("createimage");
      if (!loadedImageCreators) openImageCreator();
    } else if (activeTab === "video") {
      setCreatorTab("createvideo");
      if (!loadedVideoCreators) openVideoCreator();
    } else if (activeTab === "audio") {
      setCreatorTab("createaudio");
      if (!loadedAudioCreators) loadAudioCreators();
    } else if (activeTab === "charactersheet") {
      setCreatorTab("createcharactersheet");
      if (!loadedImageCreators) openImageCreator();
    }
  }, [activeTab, loadedImageCreators, loadedVideoCreators, loadedAudioCreators, session]);
  const handleGetNotif = useCallback((notif: string) => {
    try {
      const decombNotif = handleDecompress(notif);
      if (!decombNotif) return;
      const notifObj = JSON.parse(decombNotif) as PushNotif;
      if (!notifObj.Message) return;
      console.log("notifObj", notifObj);
      const rawGeneratedMedia = JSON.parse(notifObj.Message) as Record<string, unknown>;
      const newPostPush = convertFirstLetterToLowerCase(rawGeneratedMedia) as IGetMedia & {
        ClientContext?: string;
        client_context?: string;
      };
      const generatedClientContext =
        newPostPush.clientContext || newPostPush.ClientContext || newPostPush.client_context;
      if (!generatedClientContext) return;
      const generatedImage = { ...newPostPush, clientContext: generatedClientContext } as IGetMedia;
      const pendingGeneration = pendingGenerationsRef.current.find(
        (item) => item.clientContext.toLowerCase() === generatedClientContext.toLowerCase(),
      );
      console.log("TEMP signalR result", notifObj.ResponseType, generatedImage);
      if (notifObj.ResponseType === PushResponseType.AIImageSuccess) {
        console.log("generatedImage", generatedImage);
        setCreateMediaLoading(false);
        const setTargetList = generatedImage.characterType != null ? setCharacterSheets : setImages;
        setTargetList((current) => {
          const alreadyAdded = current.some(
            (item) =>
              item.id === generatedImage.id ||
              item.clientContext?.toLowerCase() === generatedClientContext.toLowerCase(),
          );
          return alreadyAdded ? current : [generatedImage, ...current];
        });
        pendingGenerationsRef.current = pendingGenerationsRef.current.filter(
          (item) => item.clientContext !== generatedClientContext,
        );
        setPendingGenerations(pendingGenerationsRef.current);
      } else if (notifObj.ResponseType === PushResponseType.AIVideoSuccess) {
        console.log("generatedVideo", generatedImage);
        setCreateMediaLoading(false);
        setTimeout(() => {
          setVideos((current) => {
            const alreadyAdded = current.some(
              (item) =>
                item.id === generatedImage.id ||
                item.clientContext?.toLowerCase() === generatedClientContext.toLowerCase(),
            );
            return alreadyAdded ? current : [generatedImage, ...current];
          });
          pendingGenerationsRef.current = pendingGenerationsRef.current.filter(
            (item) => item.clientContext !== generatedClientContext,
          );
          setPendingGenerations(pendingGenerationsRef.current);
        }, VIDEO_THUMBNAIL_DELAY_MS);
      } else if (notifObj.ResponseType === PushResponseType.AIAudioSuccess) {
        setCreateMediaLoading(false);
        setAudios((current) => {
          const alreadyAdded = current.some(
            (item) =>
              item.id === generatedImage.id ||
              item.clientContext?.toLowerCase() === generatedClientContext.toLowerCase(),
          );
          return alreadyAdded ? current : [generatedImage, ...current];
        });
        pendingGenerationsRef.current = pendingGenerationsRef.current.filter(
          (item) => item.clientContext !== generatedClientContext,
        );
        setPendingGenerations(pendingGenerationsRef.current);
      } else if (
        notifObj.ResponseType === PushResponseType.AIImageFailed ||
        notifObj.ResponseType === PushResponseType.AIVideoFailed ||
        notifObj.ResponseType === PushResponseType.AIAudioFailed
      ) {
        if (!pendingGeneration) return;
        console.log("generatedImagefailed", generatedImage);
        setCreateMediaLoading(false);
        pendingGenerationsRef.current = pendingGenerationsRef.current.filter(
          (item) => item.clientContext !== generatedClientContext,
        );
        setPendingGenerations(pendingGenerationsRef.current);
        const failedMetaData = (generatedImage as IGetMedia & { metaData?: { Error?: string | null } }).metaData;
        internalNotify(
          InternalResponseType.InvalidMetaData,
          NotifType.Warning,
          failedMetaData?.Error || generatedImage.metadata || t(", Media generation failed."),
        );
      }
    } catch (error) {
      notify(ResponseType.Unexpected, NotifType.Error);
    }
  }, []);
  useEffect(() => {
    let intervalId: NodeJS.Timeout;
    const setupSignalR = () => {
      const hubConnection = getHubConnection();
      if (hubConnection) {
        hubConnection.off("Instagramer", handleGetNotif);
        hubConnection.on("Instagramer", handleGetNotif);
        return true;
      }
      return false;
    };
    // Try to setup SignalR connection
    if (!setupSignalR()) {
      intervalId = setInterval(() => {
        if (setupSignalR()) {
          clearInterval(intervalId);
        }
      }, 500);
    }
    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [handleGetNotif]);
  const characterSheetCreators = useMemo(
    () =>
      imageCreators
        .map((creator) => ({
          ...creator,
          inputModels: creator.inputModels.filter(
            (model) =>
              !(model.displayName ?? model.name)
                .toLowerCase()
                .replace(/[^a-z0-9]/g, "")
                .includes("texttoimage"),
          ),
        }))
        .filter((creator) => creator.inputModels.length > 0),
    [imageCreators],
  );
  const modelCreators =
    activeTab === "charactersheet"
      ? characterSheetCreators
      : activeTab === "video"
        ? videoCreators
        : activeTab === "audio"
          ? audioCreators
          : imageCreators;
  const modelSelection =
    activeTab === "charactersheet"
      ? characterSheetModelSelection
      : activeTab === "video"
        ? videoModelSelection
        : activeTab === "audio"
          ? audioModelSelection
          : imageModelSelection;
  const handleModelSelectionChange = useCallback(
    (selection: { creatorKey: string; modelName: string }) => {
      if (activeTab === "charactersheet") setCharacterSheetModelSelection(selection);
      else if (activeTab === "video") setVideoModelSelection(selection);
      else if (activeTab === "audio") setAudioModelSelection(selection);
      else setImageModelSelection(selection);
    },
    [activeTab],
  );
  const handleMediaTypeChange = (mediaType: PendingMediaType) => {
    setActiveTab(mediaType);
    setLibraryTab(mediaType);
  };
  const openModelList = useCallback(() => setShowModelList(true), []);
  if (initialLibraryLoading) {
    return <Loading />;
  }
  return (
    <>
      <Head>
        <title>Bran.cy ▸ {t(LanguageKey.navbar_AI)}</title>
        <meta name="description" content={t("Create and manage AI-generated images, videos, and visual identities.")} />
      </Head>
      <main className={styles.aiWorkspace}>
        <div className={styles.left}>
          <MediaLibrary
            filter={libraryTab}
            onFilterChange={setLibraryTab}
            images={images}
            videos={videos}
            audios={audios}
            characterSheets={characterSheets}
            loading={libraryHistoryLoading}
            isLoadingMore={isLoadingMore}
            isLoadingMoreVideos={isLoadingMoreVideos}
            isLoadingMoreAudios={isLoadingMoreAudios}
            isLoadingMoreCharacterSheets={isLoadingMoreCharacterSheets}
            setSelectedImage={setSelectedImage}
            setSelectedVideo={setSelectedVideo}
            setSelectedAudio={setSelectedAudio}
            pendingGenerations={pendingGenerations}
            containerRef={containerRef}
            hideFilters={characterSheet}
          />
        </div>

        {activeTab === "charactersheet" ? (
          <CharacterSheet
            creators={characterSheetCreators}
            onCreateMedia={onCreateMedia}
            createMediaLoading={createMediaLoading}
            modelSelection={characterSheetModelSelection}
            onModelSelectionChange={setCharacterSheetModelSelection}
            onOpenModelList={openModelList}
            setActiveTab={characterSheet ? undefined : handleMediaTypeChange}
          />
        ) : (
          (activeTab === "image" || activeTab === "video" || activeTab === "audio") && (
            <MediaCreator
              creators={modelCreators}
              error={error}
              onRetry={
                activeTab === "video" ? loadVideoCreators : activeTab === "audio" ? loadAudioCreators : loadCreators
              }
              onCreateMedia={onCreateMedia}
              createMediaLoading={createMediaLoading}
              setActiveTab={handleMediaTypeChange}
              activeTab={creatorTab}
              modelSelection={modelSelection}
              onModelSelectionChange={handleModelSelectionChange}
              onOpenModelList={openModelList}
              onOpenImagePrompts={() => setShowImagePrompts(true)}
              promptToUse={promptToUse}
            />
          )
        )}
      </main>
      <Modal
        closePopup={() => setShowFeaturePopup(false)}
        classNamePopup="popupSendFile"
        showContent={showFeaturePopup}>
        <NotFeature onClose={() => setShowFeaturePopup(false)} upgradeQuery={{ section: "ai" }} />
      </Modal>
      <Modal closePopup={() => setShowModelList(false)} classNamePopup="popupLarge" showContent={showModelList}>
        <AiModelListContent
          creators={modelCreators}
          selectedCreatorKey={modelSelection.creatorKey}
          selectedModelName={modelSelection.modelName}
          onSelect={(creatorKey, modelName) => handleModelSelectionChange({ creatorKey, modelName })}
          onClose={() => setShowModelList(false)}
        />
      </Modal>
      <Modal
        closePopup={() => {
          setSelectedImagePrompt(null);
          setShowImagePrompts(false);
        }}
        classNamePopup="popupLarge"
        showContent={showImagePrompts}>
        {selectedImagePrompt ? (
          <ImagePromptDetail
            prompt={selectedImagePrompt}
            onBack={() => setSelectedImagePrompt(null)}
            onUsePrompt={() => {
              setPromptToUse({ key: String(selectedImagePrompt.id), text: selectedImagePrompt.promptBody });
              setSelectedImagePrompt(null);
            }}
          />
        ) : (
          <ImagePromptSuggestions
            session={session}
            isOpen={showImagePrompts}
            onClose={() => setShowImagePrompts(false)}
            onSelect={setSelectedImagePrompt}
          />
        )}
      </Modal>
      <Modal closePopup={() => setSelectedImage(null)} classNamePopup="popupLarge" showContent={selectedImage !== null}>
        {selectedImage && <GeneratedImageModal image={selectedImage} />}
      </Modal>
      <Modal closePopup={() => setSelectedVideo(null)} classNamePopup="popupLarge" showContent={selectedVideo !== null}>
        {selectedVideo && <GeneratedVideoModal video={selectedVideo} />}
      </Modal>
      <Modal closePopup={() => setSelectedAudio(null)} classNamePopup="popupLarge" showContent={selectedAudio !== null}>
        {selectedAudio && <GeneratedAudioModal audio={selectedAudio} />}
      </Modal>
    </>
  );
}
