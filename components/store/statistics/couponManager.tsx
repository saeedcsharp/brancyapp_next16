import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { DateObject } from "react-multi-date-picker";
import InputBox from "brancy/components/design/inputBox/inputBox";
import RingLoader from "brancy/components/design/loader/ringLoder";
import Slider, { SliderSlide } from "brancy/components/design/slider/slider";
import SwitchButton from "brancy/components/design/switchButton/switchButton";
import { handleCopyLink } from "brancy/helper/copyLink";
import initialzedTime from "brancy/helper/manageTimer";
import useHideDiv from "brancy/hook/useHide";
import { LanguageKey } from "brancy/i18n";
import IUserCoupon from "brancy/models/interfaces";
import styles from "./couponManager.module.css";

interface CouponManagerProps {
  coupons: IUserCoupon[];
  isLoading: boolean;
  isLoadingMore: boolean;
  onReachEnd: () => void;
  isActive: boolean;
  isPrivate: boolean;
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  onActiveFilterChange: (value: boolean) => void;
  onPrivateFilterChange: (value: boolean) => void;
  updatingCouponId: number | null;
  onCreateClick: () => void;
  onEditClick: (coupon: IUserCoupon) => void;
  onVisibilityChange: (coupon: IUserCoupon, showInBio: boolean) => void;
}

const CouponManager = ({
  coupons,
  isLoading,
  isLoadingMore,
  onReachEnd,
  searchQuery,
  onSearchQueryChange,
  updatingCouponId,
  onCreateClick,
  onEditClick,
  onVisibilityChange,
}: CouponManagerProps) => {
  const { t } = useTranslation();
  const { hidePage, gridSpan, toggle } = useHideDiv(true, 57);
  const [searchInput, setSearchInput] = useState(searchQuery);
  const [copiedCouponId, setCopiedCouponId] = useState<number | null>(null);

  useEffect(() => {
    setSearchInput(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    const debounceTimer = window.setTimeout(() => {
      if (searchInput !== searchQuery) onSearchQueryChange(searchInput);
    }, 400);

    return () => window.clearTimeout(debounceTimer);
  }, [onSearchQueryChange, searchInput, searchQuery]);

  useEffect(() => {
    if (copiedCouponId === null) return;
    const timer = window.setTimeout(() => setCopiedCouponId(null), 1600);
    return () => window.clearTimeout(timer);
  }, [copiedCouponId]);

  const handleCopyCode = (coupon: IUserCoupon) => {
    handleCopyLink(coupon.code);
    setCopiedCouponId(coupon.couponId);
  };

  return (
    <section style={gridSpan} className={styles.container} aria-labelledby="coupon-manager-title">
      <div onClick={toggle} className={styles.header} title="↕ Resize the Card">
        <div className={styles.headerTitle}>
          <div className="circle" />
          <h2 id="coupon-manager-title" className="Title">
            {t(LanguageKey.storestatistics_couponTitle)}
          </h2>
        </div>
        {hidePage && (
          <div className={styles.actions}>
            <button
              className={`saveButton ${styles.addButton}`}
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onCreateClick();
              }}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M7 2.25V11.75M2.25 7H11.75" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              <span>{t(LanguageKey.storestatistics_addCoupon)}</span>
            </button>
          </div>
        )}
      </div>

      {hidePage && (
        <div className={styles.body}>
          <div className={styles.filterToolbar} onClick={(event) => event.stopPropagation()}>
            <InputBox
              className="search"
              variant="search"
              value={searchInput}
              placeholder={t(LanguageKey.search)}
              ariaLabel={t(LanguageKey.search)}
              handleInputChange={(event) => setSearchInput(event.target.value)}
            />
          </div>

          {isLoading ? (
            <div className={styles.loading}>
              <RingLoader />
            </div>
          ) : coupons.length === 0 ? (
            <div className={styles.empty}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M4 7.5A2.5 2.5 0 0 1 6.5 5h11A2.5 2.5 0 0 1 20 7.5v2.1a2.4 2.4 0 0 0 0 4.8v2.1a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5v-2.1a2.4 2.4 0 0 0 0-4.8V7.5Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <path
                  d="M9.5 14.5 14.5 9.5M9.75 9.75h.01M14.25 14.25h.01"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
              <p>{t(LanguageKey.storestatistics_noCoupons)}</p>
            </div>
          ) : (
            <Slider
              className={styles.slider}
              itemsPerSlide={1}
              onReachEnd={searchQuery.trim() ? undefined : onReachEnd}
              isLoading={isLoadingMore}>
              {coupons.map((coupon) => {
                const exhausted = coupon.maxCount > 0 && coupon.useCount >= coupon.maxCount;
                const expired = coupon.expireTime > 0 && coupon.expireTime < Date.now();
                const isPrivateCoupon =
                  coupon.phoneNumber !== null && coupon.phoneNumber !== undefined && coupon.phoneNumber !== "";
                const isUnavailable = coupon.isDeleted || expired || exhausted;
                const usagePercent =
                  coupon.maxCount > 0 ? Math.min(100, Math.round((coupon.useCount / coupon.maxCount) * 100)) : 0;

                const statusVariant = coupon.isDeleted
                  ? "deleted"
                  : expired
                    ? "expired"
                    : exhausted
                      ? "exhausted"
                      : "active";

                const statusLabel = coupon.isDeleted
                  ? t(LanguageKey.storestatistics_couponDeleted)
                  : expired
                    ? t(LanguageKey.storestatistics_couponExpired)
                    : exhausted
                      ? t(LanguageKey.storestatistics_couponExhausted)
                      : t(LanguageKey.storestatistics_couponActive);

                const formattedExpiry = coupon.expireTime
                  ? new DateObject({
                      date: coupon.expireTime,
                      calendar: initialzedTime().calendar,
                      locale: initialzedTime().locale,
                    }).format("YYYY/MM/DD")
                  : "-";

                const isCopied = copiedCouponId === coupon.couponId;

                return (
                  <SliderSlide key={coupon.couponId} className={styles.slide}>
                    <article className={`${styles.coupon} ${isUnavailable ? styles.couponMuted : ""}`}>
                      <div className={styles.cardTop}>
                        <div className={styles.heroGroup}>
                          <div className={`${styles.discountBadge} ${isUnavailable ? styles.discountBadgeMuted : ""}`}>
                            <span className={styles.discountValue}>{coupon.discount}%</span>
                          </div>

                          <div className={styles.codeBlock}>
                            <div className={styles.codePill}>
                              <strong className={styles.codeText}>{coupon.code}</strong>
                              <button
                                type="button"
                                className={`${styles.iconButton} ${isCopied ? styles.iconButtonCopied : ""}`}
                                onClick={(event) => {
                                  event.stopPropagation();
                                  handleCopyCode(coupon);
                                }}
                                title={coupon.code}
                                aria-label={coupon.code}>
                                {isCopied ? (
                                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                                    <path
                                      d="M3.5 8.5 6.5 11.5 12.5 4.5"
                                      stroke="currentColor"
                                      strokeWidth="1.8"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    />
                                  </svg>
                                ) : (
                                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                                    <rect
                                      x="5.5"
                                      y="5.5"
                                      width="8"
                                      height="8"
                                      rx="1.8"
                                      stroke="currentColor"
                                      strokeWidth="1.4"
                                    />
                                    <path
                                      d="M10.5 5.5V4.3A1.8 1.8 0 0 0 8.7 2.5H4.3A1.8 1.8 0 0 0 2.5 4.3v4.4a1.8 1.8 0 0 0 1.8 1.8h1.2"
                                      stroke="currentColor"
                                      strokeWidth="1.4"
                                      strokeLinecap="round"
                                    />
                                  </svg>
                                )}
                              </button>
                            </div>
                            <span className={styles.discountSubtext}>
                              {t(LanguageKey.storestatistics_discountValue, { discount: coupon.discount })}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          title={t(LanguageKey.edit)}
                          onClick={(event) => {
                            event.stopPropagation();
                            onEditClick(coupon);
                          }}
                          className={styles.editButton}
                          aria-label={t(LanguageKey.edit)}>
                          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                            <circle cx="4.5" cy="8" r="1.4" fill="currentColor" />
                            <circle cx="11.5" cy="8" r="1.4" fill="currentColor" />
                          </svg>
                        </button>
                      </div>

                      <div className={styles.divider} aria-hidden="true" />

                      <div className={styles.metaGrid}>
                        <div className={styles.metaItem}>
                          <span className={styles.metaIcon} aria-hidden="true">
                            {isPrivateCoupon ? (
                              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                                <rect
                                  x="3.25"
                                  y="7"
                                  width="9.5"
                                  height="6.5"
                                  rx="1.8"
                                  stroke="currentColor"
                                  strokeWidth="1.35"
                                />
                                <path
                                  d="M5.5 7V5.25a2.5 2.5 0 0 1 5 0V7"
                                  stroke="currentColor"
                                  strokeWidth="1.35"
                                  strokeLinecap="round"
                                />
                              </svg>
                            ) : (
                              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                                <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.35" />
                                <path
                                  d="M2.75 8h10.5M8 2.5c1.5 1.5 2.25 3.35 2.25 5.5S9.5 12 8 13.5M8 2.5C6.5 4 5.75 5.85 5.75 8S6.5 12 8 13.5"
                                  stroke="currentColor"
                                  strokeWidth="1.2"
                                />
                              </svg>
                            )}
                          </span>
                          <span className={styles.metaText}>
                            {isPrivateCoupon
                              ? `${coupon.phoneNumber} (${t(LanguageKey.storestatistics_private)})`
                              : t(LanguageKey.storestatistics_public)}
                          </span>
                        </div>

                        <div className={`${styles.metaItem} ${expired ? styles.metaItemDanger : ""}`}>
                          <span className={styles.metaIcon} aria-hidden="true">
                            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                              <rect
                                x="2.5"
                                y="3.5"
                                width="11"
                                height="10"
                                rx="2"
                                stroke="currentColor"
                                strokeWidth="1.35"
                              />
                              <path
                                d="M5.25 2.25v2.25M10.75 2.25v2.25M2.5 6.75h11"
                                stroke="currentColor"
                                strokeWidth="1.35"
                                strokeLinecap="round"
                              />
                            </svg>
                          </span>
                          <span className={styles.metaText}>
                            {t(LanguageKey.storestatistics_expiryValue, { date: formattedExpiry })}
                          </span>
                        </div>

                        {coupon.maxDiscount !== null && (
                          <div className={styles.metaItem}>
                            <span className={styles.metaIcon} aria-hidden="true">
                              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                                <path
                                  d="M3 8.2V4.5A1.5 1.5 0 0 1 4.5 3h3.7a1.5 1.5 0 0 1 1.06.44l3.3 3.3a1.5 1.5 0 0 1 0 2.12l-3.7 3.7a1.5 1.5 0 0 1-2.12 0l-3.3-3.3A1.5 1.5 0 0 1 3 8.2Z"
                                  stroke="currentColor"
                                  strokeWidth="1.35"
                                  strokeLinejoin="round"
                                />
                                <circle cx="6" cy="6" r="0.9" fill="currentColor" />
                              </svg>
                            </span>
                            <span className={styles.metaText}>
                              {t(LanguageKey.storestatistics_maxDiscountValue, {
                                value: coupon.maxDiscount.toLocaleString(),
                              })}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className={styles.usageSection}>
                        <div className={styles.usageHeader}>
                          <span className={styles.usageLabel}>
                            {t(LanguageKey.storestatistics_couponUsage, {
                              used: coupon.useCount,
                              max: coupon.maxCount || t(LanguageKey.storestatistics_unlimited),
                            })}
                          </span>
                          {coupon.maxCount > 0 && <span className={styles.usagePercent}>{usagePercent}%</span>}
                        </div>
                        <div className={styles.progressTrack} aria-hidden="true">
                          <div
                            className={`${styles.progressFill} ${
                              exhausted
                                ? styles.progressFillDanger
                                : usagePercent >= 80
                                  ? styles.progressFillWarning
                                  : ""
                            }`}
                            style={{ width: coupon.maxCount > 0 ? `${usagePercent}%` : "100%" }}
                          />
                        </div>
                      </div>

                      <div className={styles.footer}>
                        <span className={`${styles.status} ${styles[`status_${statusVariant}`]}`}>
                          <span className={styles.statusDot} aria-hidden="true" />
                          {statusLabel}
                        </span>

                        <label className={styles.activationControl} onClick={(event) => event.stopPropagation()}>
                          <span>{t(LanguageKey.active)}</span>
                          <SwitchButton
                            name={`coupon-${coupon.couponId}-show-in-bio`}
                            checked={!coupon.isDeleted}
                            handleToggle={(event) => onVisibilityChange(coupon, !event.target.checked)}
                            disabled={updatingCouponId === coupon.couponId}
                            role="switch"
                          />
                        </label>
                      </div>
                    </article>
                  </SliderSlide>
                );
              })}
            </Slider>
          )}
        </div>
      )}
    </section>
  );
};

export default CouponManager;
