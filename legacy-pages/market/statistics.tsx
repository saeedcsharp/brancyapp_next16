import { useSession } from "next-auth/react";
import Head from "next/head";
import { useRouter } from "next/router";
import { Dispatch, KeyboardEvent, SetStateAction, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import MultiChart from "brancy/components/design/chart/Chart_month";
import RadarChart, { IPlatformData } from "brancy/components/design/chart/radarChart";
import { NotifType, notify, ResponseType } from "brancy/components/notifications/notificationBox";
import Loading from "brancy/components/notOk/loading";
import NotAllowed from "brancy/components/notOk/notAllowed";
import { LoginStatus, packageStatus, RoleAccess } from "brancy/helper/loadingStatus";
import { LanguageKey } from "brancy/i18n";
import { MethodType } from "brancy/helper/api";
import styles from "./statistics.module.css";
import { clientFetchApi } from "brancy/helper/clientFetchApi";
import { InsightPeriod, PartnerRole } from "brancy/models/enums";
import { ILinkInsight, ITotalInsight, ITotalInsightFigures, IVideoInsight } from "brancy/models/interfaces";
const Statistics = () => {
  //  return <Soon />;
  const { t } = useTranslation();
  const router = useRouter();
  const { data: session } = useSession({
    required: true,
    onUnauthenticated() {
      router.push("/");
    },
  });
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [activeVisitSlide, setActiveVisitSlide] = useState(0);
  const [activeInteractionSlide, setActiveInteractionSlide] = useState(0);
  const [totalInsight, setTotalInsight] = useState<ITotalInsight>({
    avgTimeOnSite: 0,
    bounceCount: 0,
    bounceRate: "0",
    maxActions: 0,
    nbActions: 0,
    nbActionsPerVisit: 0,
    nbVisits: 0,
    nbVisitsConverted: 0,
    sumVisitLength: 0,
  });
  const [totalInsightFigures, setTotalInsightFigures] = useState<ITotalInsightFigures>({ nbVisit: [] });
  const [allLinkInsight, setAllLinkInsight] = useState<ILinkInsight[]>([]);
  const [lastVideo, setLastVideo] = useState<IVideoInsight>({
    lastPlayAparat: null,
    lastPlayTwitch: null,
    lastPlayYoutube: null,
    lastRedirectAparat: null,
    lastRedirectTwitch: null,
    lastRedirectYoutube: null,
  });

  // آماده‌سازی دیتا برای RadarChart
  const radarChartData = useMemo<IPlatformData[]>(() => {
    const youtubeData = [
      lastVideo.lastRedirectYoutube?.nbVisits || 0,
      lastVideo.lastRedirectYoutube?.nbEvents || 0,
      lastVideo.lastPlayYoutube?.nbVisits || 0,
      lastVideo.lastPlayYoutube?.nbEvents || 0,
      lastVideo.lastRedirectYoutube?.sumDailyNbUniqVisitors || 0,
    ];

    const aparatData = [
      lastVideo.lastRedirectAparat && !Array.isArray(lastVideo.lastRedirectAparat)
        ? lastVideo.lastRedirectAparat.nbVisits
        : 0,
      lastVideo.lastRedirectAparat && !Array.isArray(lastVideo.lastRedirectAparat)
        ? lastVideo.lastRedirectAparat.nbEvents
        : 0,
      lastVideo.lastPlayAparat && !Array.isArray(lastVideo.lastPlayAparat) ? lastVideo.lastPlayAparat.nbVisits : 0,
      lastVideo.lastPlayAparat && !Array.isArray(lastVideo.lastPlayAparat) ? lastVideo.lastPlayAparat.nbEvents : 0,
      lastVideo.lastRedirectAparat && !Array.isArray(lastVideo.lastRedirectAparat)
        ? lastVideo.lastRedirectAparat.sumDailyNbUniqVisitors
        : 0,
    ];

    const twitchData = [
      lastVideo.lastRedirectTwitch?.nbVisits || 0,
      lastVideo.lastRedirectTwitch?.nbEvents || 0,
      lastVideo.lastPlayTwitch?.nbVisits || 0,
      lastVideo.lastPlayTwitch?.nbEvents || 0,
      lastVideo.lastRedirectTwitch?.sumDailyNbUniqVisitors || 0,
    ];

    return [
      { name: t(LanguageKey.biolinkStatisticsYoutube), color: "#FF0000", data: youtubeData },
      { name: t(LanguageKey.biolinkStatisticsAparat), color: "#00A8E8", data: aparatData },
      { name: t(LanguageKey.biolinkStatisticsTwitch), color: "#9146FF", data: twitchData },
    ];
  }, [lastVideo, t]);

  const radarCategories = [
    t(LanguageKey.biolinkStatisticsPlatformEntry),
    t(LanguageKey.biolinkStatisticsRedirectEvent),
    t(LanguageKey.biolinkStatisticsPlayVideo),
    t(LanguageKey.biolinkStatisticsPlayEvent),
    t(LanguageKey.biolinkStatisticsUniqueVisit),
  ];

  // فرمت ثانیه به HH:MM:SS
  const formatSeconds = (seconds?: number | null) => {
    if (seconds === null || seconds === undefined) return "00:00:00";
    const s = Math.max(0, Math.floor(seconds));
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const secs = s % 60;
    const pad = (n: number) => n.toString().padStart(2, "0");
    return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  };

  const visitSlides = [
    {
      title: t(LanguageKey.biolinkStatisticsVisitsConverted),
      value: totalInsight.nbVisitsConverted,
      style: styles.newlikes,
    },
    {
      title: t(LanguageKey.biolinkStatisticsQuickUserExitAfterEntry),
      value: totalInsight.bounceCount,
      style: styles.newCommnet,
    },
    {
      title: t(LanguageKey.biolinkStatisticsNoInteractionExit),
      value: totalInsight.bounceRate,
      style: styles.postrequest,
    },
  ];
  const interactionSlides = [
    { title: t(LanguageKey.biolinkStatisticsMaxClicksPerVisit), value: totalInsight.maxActions },
    { title: t(LanguageKey.biolinkStatisticsAvgClicksAndInteractionsPerVisitor), value: totalInsight.nbActionsPerVisit },
    { title: t(LanguageKey.biolinkStatisticsTotalVisitTime), value: formatSeconds(totalInsight.sumVisitLength) },
    { title: t(LanguageKey.biolinkStatisticsAvgVisitTime), value: formatSeconds(totalInsight.avgTimeOnSite) },
  ];
  useEffect(() => {
    if (loadingStatus) return;
    const timer = window.setInterval(() => {
      setActiveVisitSlide((index) => (index + 1) % visitSlides.length);
      setActiveInteractionSlide((index) => (index + 1) % interactionSlides.length);
    }, 10000);
    return () => window.clearInterval(timer);
  }, [loadingStatus, visitSlides.length, interactionSlides.length]);

  const handleSlideKeyDown = (
    event: KeyboardEvent<HTMLDivElement>,
    count: number,
    setSlide: Dispatch<SetStateAction<number>>,
  ) => {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      setSlide((index) => (index + 1) % count);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      setSlide((index) => (index - 1 + count) % count);
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      setSlide(event.key === "Home" ? 0 : count - 1);
    }
  };

  async function fetchData() {
    try {
      const [tiRes, tiFiguresRes, allLinkRes, lastVideoRes] = await Promise.all([
        clientFetchApi<boolean, ITotalInsight>("/api/bio/GetTotalInsight", {
          methodType: MethodType.get,
          session: session,
          data: null,
          queries: [{ key: "period", value: InsightPeriod.Daily.toString() }],
          onUploadProgress: undefined,
        }),
        clientFetchApi<boolean, ITotalInsightFigures>("/api/bio/GetTotalInsightFigures", {
          methodType: MethodType.get,
          session: session,
          data: undefined,
          queries: undefined,
          onUploadProgress: undefined,
        }),
        clientFetchApi<boolean, ILinkInsight[]>("/api/link/GetAllLinkInsight", {
          methodType: MethodType.get,
          session: session,
          data: undefined,
          queries: undefined,
          onUploadProgress: undefined,
        }),
        clientFetchApi<boolean, IVideoInsight>("/api/bio/GetVideoInsight", {
          methodType: MethodType.get,
          session: session,
          data: undefined,
          queries: undefined,
          onUploadProgress: undefined,
        }),
      ]);
      if (tiRes.succeeded) setTotalInsight(tiRes.value);
      else notify(tiRes.info.responseType, NotifType.Warning);
      if (tiFiguresRes.succeeded) setTotalInsightFigures(tiFiguresRes.value);
      if (allLinkRes.succeeded) setAllLinkInsight(allLinkRes.value);
      if (lastVideoRes.succeeded) setLastVideo(lastVideoRes.value);
    } catch (error) {
      notify(ResponseType.Unexpected, NotifType.Error);
    } finally {
      setLoadingStatus(false);
    }
  }
  useEffect(() => {
    if (!session) return;
    if (session && !packageStatus(session)) router.push("/upgrade");
    if (!LoginStatus(session)) router.push("/");
    fetchData();
  }, [session]);
  if (session?.user.currentIndex === -1) router.push("/user");
  return (
    session &&
    session!.user.currentIndex !== -1 && (
      <>
        {/* head for SEO */}
        <Head>
          {" "}
          <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
          <title>Bran.cy ▸ {t(LanguageKey.navbar_Statistics)}</title>
          <meta name="description" content="Advanced Instagram post management tool" />
          <meta name="theme-color"></meta>
          <meta
            name="keywords"
            content="instagram, manage, tools, Brancy,post create , story create , Lottery , insight , Graph , like , share, comment , view , tag , hashtag , "
          />
          <meta name="robots" content="index, follow" />
          <link rel="canonical" href="https://www.Brancy.app/page/posts" />
          {/* Add other meta tags as needed */}
        </Head>
        {/* head for SEO */}
        {/* <Soon /> */}
        <main>
          {loadingStatus && <Loading />}
          {!loadingStatus && (
            <>
              <div className={styles.inboxContainer}>
                <div className={styles.followers}>
                  <div className={styles.animation1}>
                    <div className={styles.gooli1}></div>
                    <div className={styles.gooli2}></div>
                    <div className={styles.gooli3}></div>
                    <div className={styles.gooli4}></div>
                  </div>
                  <div className="title" style={{ textAlign: "center" }}>
                    {t(LanguageKey.biolinkStatisticsVisits)}
                  </div>
                  <div className={styles.div}>{totalInsight!.nbVisits}</div>
                </div>

                <div className={styles.followers}>
                  <div className={styles.animation2}>
                    <div className={styles.gooli5}></div>
                    <div className={styles.gooli6}></div>
                    <div className={styles.gooli7}></div>
                    <div className={styles.gooli8}></div>
                  </div>
                  <div className="title" style={{ textAlign: "center" }}>
                    {t(LanguageKey.biolinkStatisticsClicksAndInteractions)}
                  </div>
                  <div className={styles.div}>{totalInsight!.nbActions}</div>
                </div>

                {[
                  {
                    slides: visitSlides,
                    active: activeVisitSlide,
                    setActive: setActiveVisitSlide,
                    label: t(LanguageKey.biolinkStatisticsVisits),
                  },
                  {
                    slides: interactionSlides.map((slide) => ({ ...slide, style: styles.postrequest })),
                    active: activeInteractionSlide,
                    setActive: setActiveInteractionSlide,
                    label: t(LanguageKey.biolinkStatisticsClicksAndInteractions),
                  },
                ].map(({ slides, active, setActive, label }) => (
                  <section key={label} className={`${slides[active].style} ${styles.statisticsStack}`} aria-label={label}>
                    <div key={active} className={styles.stackContent}>
                      <div className="title" style={{ textAlign: "center" }}>
                        {slides[active].title}
                      </div>
                      <div className={styles.div}>{slides[active].value}</div>
                    </div>
                    <div
                      className={styles.pagination}
                      onKeyDown={(event) => handleSlideKeyDown(event, slides.length, setActive)}>
                      {slides.map((slide, index) => (
                        <button
                          key={slide.title}
                          type="button"
                          className={`${styles.paginationDot} ${index === active ? styles.paginationDotActive : ""}`}
                          aria-label={slide.title}
                          aria-current={index === active ? "true" : undefined}
                          onClick={() => setActive(index)}
                        />
                      ))}
                    </div>
                  </section>
                ))}
              </div>
              <div className="pinContainer">
                {/* نمودار Radar برای مقایسه پلتفرم‌های ویدیویی */}
                <div className="bigcard">
                  <div className="frameParent">
                    <div className="headerChild">
                      <div className="circle"></div>
                      <div className="Title">{t(LanguageKey.biolinkStatisticsVideoPlatformsComparison)}</div>
                    </div>
                  </div>
                  {/* مقایسه عملکرد یوتیوب، آپارات و توییچ در یک نمودار */}
                  <RadarChart
                    chartId="video-platforms-comparison"
                    categories={radarCategories}
                    platformsData={radarChartData}
                    height="450px"
                  />
                </div>

                {totalInsightFigures.nbVisit?.length > 0 && (
                  <div className="bigcard">
                    <div className="frameParent">
                      <div className="headerChild">
                        <div className="circle"></div>
                        <div className="Title">{t(LanguageKey.biolinkStatisticsDedicatedLinkVisits)}</div>
                      </div>
                    </div>
                    {/* نمودار تعداد بازدیدها در طول زمان */}
                    <MultiChart
                      showAverage={true}
                      seriesData={[
                        {
                          id: "nbVisit",
                          name: t(LanguageKey.biolinkStatisticsVisits),
                          data: totalInsightFigures.nbVisit,
                        },
                      ]}
                      id={"nbVisit-chart"}
                      name={t(LanguageKey.biolinkStatisticsVisits)}
                    />
                  </div>
                )}
                {/* نمودار ترکیبی تمام لینک‌ها */}
                {allLinkInsight?.length > 0 && (
                  <div className="bigcard">
                    <div className="frameParent">
                      <div className="headerChild">
                        <div className="circle"></div>
                        <div className="Title">{t(LanguageKey.biolinkStatisticsCombinedLinkVisits)}</div>
                      </div>
                    </div>
                    <MultiChart
                      seriesData={allLinkInsight.map((link) => ({
                        id: link.id,
                        name: link.title,
                        data: link.insight,
                      }))}
                      id={"allLinks-chart"}
                      name={t(LanguageKey.biolinkStatisticsCombinedLinkVisits)}
                    />
                  </div>
                )}
              </div>
            </>
          )}
        </main>
      </>
    )
  );
};

export default Statistics;
