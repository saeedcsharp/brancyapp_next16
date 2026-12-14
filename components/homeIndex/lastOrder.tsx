import Loading from "brancy/components/notOk/loading";
import PriceFormater, { PriceFormaterClassName } from "brancy/components/priceFormater";
import { getClientMediaBaseUrl } from "brancy/helper/apiBaseUrl";
import { LanguageKey } from "brancy/i18n";
import { OrderStep } from "brancy/models/enums";
import { IOrderByStatus, IOrderByStatusItem } from "brancy/models/interfaces";
import Link from "next/link";
import { memo, useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import styles from "./lastOrder.module.css";

const basePictureUrl = getClientMediaBaseUrl();

const getOrderStatusMeta = (status: OrderStep, t: (key: string) => string): { label: string; className: string } => {
  switch (status) {
    case OrderStep.Paid:
      return { label: t(LanguageKey.Storeproduct_inQueue), className: "IDblue" };
    case OrderStep.InstagramerAccepted:
      return { label: t(LanguageKey.Storeproduct_inprogress), className: "IDpurple" };
    case OrderStep.ShippingRequest:
      return { label: t(LanguageKey.Storeproduct_pickingup), className: "IDpurple" };
    case OrderStep.InShipping:
      return { label: t(LanguageKey.Storeproduct_sent), className: "IDblue" };
    case OrderStep.Delivered:
      return { label: t(LanguageKey.Storeproduct_delivered), className: "IDgreen" };
    case OrderStep.UserCanceled:
    case OrderStep.InstagramerCanceled:
    case OrderStep.ShippingFailed:
    case OrderStep.Failed:
      return { label: t(LanguageKey.Storeproduct_failed), className: "IDred" };
    default:
      return { label: "---", className: "IDgray" };
  }
};

const formatRelativeOrderTime = (createdTimeSec: number, t: (key: string) => string): string => {
  const diffInMs = Math.max(0, Date.now() - createdTimeSec * 1000);
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
  const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
  const diffInMinutes = Math.floor(diffInMs / (1000 * 60));

  if (diffInDays > 0) {
    return `${diffInDays} ${t(LanguageKey.daysAgo)}`;
  }
  if (diffInHours > 0) {
    return `${diffInHours} ${t(LanguageKey.hoursAgo)}`;
  }
  if (diffInMinutes > 0) {
    return `${diffInMinutes} ${t(LanguageKey.minutesAgo)}`;
  }
  return t(LanguageKey.justNow);
};

const getCustomerDisplay = (
  item: IOrderByStatusItem,
  t: (key: string) => string,
): { primary: string; secondary: string } => {
  const profile = item.userProfile;
  if (profile?.fullName) {
    const secondary = profile.username ? `@${profile.username}` : profile.phoneNumber ? `+${profile.phoneNumber}` : "";
    return { primary: profile.fullName, secondary };
  }
  if (profile?.username) {
    return {
      primary: `@${profile.username}`,
      secondary: profile.phoneNumber ? `+${profile.phoneNumber}` : "",
    };
  }
  return {
    primary: t(LanguageKey.userpanel_MobileNumber),
    secondary: profile?.phoneNumber ? `+${profile.phoneNumber}` : "--",
  };
};

const LastOrder = memo((props: { data: IOrderByStatus | null }) => {
  const { t } = useTranslation();
  const [isHidden, setIsHidden] = useState(false);

  const handleCircleClick = useCallback(() => {
    setIsHidden((prev) => !prev);
  }, []);

  const isLoading = props.data === null;

  const sortedOrders = useMemo(() => {
    if (!props.data?.items?.length) return [];
    return [...props.data.items].sort((a, b) => b.order.createdTime - a.order.createdTime);
  }, [props.data]);

  const orderCounts = useMemo(() => {
    if (!props.data) {
      return { total: "---", inQueue: "---", inProgress: "---" };
    }
    const items = props.data.items ?? [];
    let inQueue = 0;
    let inProgress = 0;

    for (const item of items) {
      if (item.order.status === OrderStep.Paid) {
        inQueue++;
      } else if (
        item.order.status === OrderStep.InstagramerAccepted ||
        item.order.status === OrderStep.ShippingRequest ||
        item.order.status === OrderStep.InShipping
      ) {
        inProgress++;
      }
    }

    const total = items.length > 0 && props.data.nextMaxId ? `${items.length}+` : `${items.length}`;
    return {
      total,
      inQueue: `${inQueue}`,
      inProgress: `${inProgress}`,
    };
  }, [props.data]);

  return (
    <section
      className={`${styles.tooBigCard} ${isHidden ? styles.toobigcardclose : ""} tooBigCard`}
      role="region"
      aria-label={t(LanguageKey.navbar_Orders)}>
      <div className={styles.contactBox}>
        <header
          className={styles.headersection}
          onClick={handleCircleClick}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleCircleClick();
            }
          }}
          aria-expanded={!isHidden}
          style={{ cursor: "pointer" }}>
          <div className={styles.backdropfade} />
          <img style={{ height: "50px" }} src="/home-lastorder.svg" alt="" title="↕ Resize the Card" />
          <div className={styles.headerandinput} style={{ width: "auto" }}>
            <span className="title">{orderCounts.total}</span>
            <span className="explain" style={{ textAlign: "center" }}>
              {t(LanguageKey.navbar_Orders)}
            </span>
          </div>
          <div className={styles.headerandinput} style={{ width: "auto" }}>
            <span className="title">{orderCounts.inQueue}</span>
            <span className="explain" style={{ textAlign: "center" }}>
              {t(LanguageKey.Storeproduct_inQueue)}
            </span>
          </div>
          <div className={styles.headerandinput} style={{ width: "auto" }}>
            <span className="title">{orderCounts.inProgress}</span>
            <span className="explain" style={{ textAlign: "center" }}>
              {t(LanguageKey.Storeproduct_inprogress)}
            </span>
          </div>
        </header>
        {isLoading && <Loading />}
        {!isLoading && (
          <div className={`${styles.frameContainer} ${isHidden ? "" : styles.show}`}>
            {sortedOrders.length === 0 ? (
              <div className={styles.emptyState}>
                <p>{t(LanguageKey.pageStatistics_EmptyList)}</p>
              </div>
            ) : (
              sortedOrders.map((item) => {
                const statusMeta = getOrderStatusMeta(item.order.status, t);
                const customer = getCustomerDisplay(item, t);
                const profileSrc = item.userProfile?.profileUrl
                  ? `${basePictureUrl}${item.userProfile.profileUrl}`
                  : "/no-profile.svg";

                return (
                  <div key={item.order.id} className={`${styles.groupWrapper} translate`}>
                    <div className={styles.orderinfo}>
                      <div className={styles.section}>
                        <div className={styles.orderHeaderLeft}>
                          <Link href="/store/orders" className={styles.orderid}>
                            #{item.order.id}
                          </Link>
                          <span className={statusMeta.className}>{statusMeta.label}</span>
                        </div>
                        <div className={styles.date}>{formatRelativeOrderTime(item.order.createdTime, t)}</div>
                      </div>
                      <div className={styles.section}>
                        <div className="instagramprofile">
                          <img
                            className="instagramimage"
                            loading="lazy"
                            decoding="async"
                            alt={customer.primary}
                            src={profileSrc}
                            onError={(e) => {
                              const target = e.currentTarget;
                              if (!target.src.endsWith("/no-profile.svg")) {
                                target.src = "/no-profile.svg";
                              }
                            }}
                          />
                          <div className="instagramprofiledetail">
                            <div className="instagramusername" title={customer.primary}>
                              {customer.primary}
                            </div>
                            {customer.secondary && (
                              <div className="instagramid" title={customer.secondary}>
                                {customer.secondary}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className={styles.orderMeta}>
                          <div className={styles.itemCount}>
                            {item.order.itemCount}{" "}
                            {t(item.order.itemCount === 1 ? LanguageKey.Storeorder_ITEM : LanguageKey.Storeorder_ITEMS)}
                          </div>
                          <PriceFormater
                            fee={item.order.totalPrice}
                            pricetype={item.order.priceType}
                            className={PriceFormaterClassName.PostPrice}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </section>
  );
});

LastOrder.displayName = "LastOrder";

export default LastOrder;
