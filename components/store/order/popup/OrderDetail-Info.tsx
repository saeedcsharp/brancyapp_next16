import { useSession } from "next-auth/react";
import { FC, ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { DateObject } from "react-multi-date-picker";
import { internalNotify, InternalResponseType, NotifType } from "brancy/components/notifications/notificationBox";
import PriceFormater, { PriceFormaterClassName } from "brancy/components/priceFormater";
import { getClientMediaBaseUrl } from "brancy/helper/apiBaseUrl";
import initialzedTime from "brancy/helper/manageTimer";
import { LanguageKey } from "brancy/i18n";
import { InvoiceStatus, SubInvoiceItemType } from "brancy/models/enums";
import { IOrderFullProduct } from "brancy/models/interfaces";
import styles from "./OrderDetail-Info.module.css";

const basePictureUrl = getClientMediaBaseUrl();

function formatDate(seconds: number) {
  const timer = initialzedTime();
  return new DateObject({ date: seconds * 1000, calendar: timer.calendar, locale: timer.locale }).format(
    "YYYY/MM/DD - hh:mm A",
  );
}

function copyValue(value: string) {
  void navigator.clipboard.writeText(value).then(() => {
    internalNotify(InternalResponseType.Success, NotifType.Success, "Your data is copied successfully");
  });
}

const CopyButton: FC<{ value: string }> = ({ value }) => (
  <button type="button" className={styles.copyButton} onClick={() => copyValue(value)} aria-label="copy">
    <img src="/copy.svg" alt="" width={14} height={14} />
  </button>
);

const InfoSection: FC<{
  title: string;
  icon: ReactNode;
  badge?: ReactNode;
  defaultOpen?: boolean;
  children: ReactNode;
}> = ({ title, icon, badge, defaultOpen, children }) => (
  <details className={styles.section} open={defaultOpen}>
    <summary className={styles.sectionHeader}>
      <span className={styles.sectionIcon}>{icon}</span>
      <span className={styles.sectionTitle}>{title}</span>
      {badge}
      <svg className={styles.chevron} width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </summary>
    <div className={styles.sectionBody}>{children}</div>
  </details>
);

const InfoItem: FC<{ label: string; wide?: boolean; copy?: string; children: ReactNode }> = ({
  label,
  wide,
  copy,
  children,
}) => (
  <div className={wide ? `${styles.tag} ${styles.tagWide}` : styles.tag}>
    <span className={styles.tagLabel}>{label}:</span>
    <strong className={styles.tagValue}>{children}</strong>
    {copy && <CopyButton value={copy} />}
  </div>
);

const icons = {
  address: (
    <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.6 9.3c1.6-7 11.2-7 12.8 0 .9 4-1.5 7.4-3.6 9.5a3.9 3.9 0 0 1-5.6 0c-2.1-2.1-4.5-5.5-3.6-9.5ZM11 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
    </svg>
  ),
  coupon: (
    <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a3 3 0 0 0 0 6v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a3 3 0 0 0 0-6Zm11-4v14m-5-9.5h.01M9 14.5h.01" />
    </svg>
  ),
  invoice: (
    <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2V3Zm4 5h6m-6 4h6m-6 4h3" />
    </svg>
  ),
  box: (
    <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm0 0v0m8 4.5-8 4.5m0 0L4 7.5m8 4.5V21" />
    </svg>
  ),
};

interface OrderDetailInfoProps {
  ordersProductInfo: IOrderFullProduct;
}

const OrderDetailInfo: FC<OrderDetailInfoProps> = ({ ordersProductInfo }) => {
  const { t } = useTranslation();
  const { data: session } = useSession();
  const { order, address, invoice, box, productCoupon } = ordersProductInfo;
  const isShopperView = !!session && session.user.currentIndex !== -1;
  const couponCode = typeof productCoupon === "string" && productCoupon ? productCoupon : null;

  const invoiceStatusLabels: Record<InvoiceStatus, { label: string; className: string }> = {
    [InvoiceStatus.Pending]: { label: t(LanguageKey.Pending), className: "IDblue" },
    [InvoiceStatus.Paid]: { label: t(LanguageKey.Paid), className: "IDgreen" },
    [InvoiceStatus.Success]: { label: t(LanguageKey.Success), className: "IDgreen" },
    [InvoiceStatus.WaitingForRefundRequest]: { label: t(LanguageKey.RefundRequest), className: "IDpurple" },
    [InvoiceStatus.FastRefunding]: { label: t(LanguageKey.Refunding), className: "IDpurple" },
    [InvoiceStatus.Refunded]: { label: t(LanguageKey.Refunded), className: "IDpurple" },
    [InvoiceStatus.FailedRefaund]: { label: t(LanguageKey.RefundFailed), className: "IDred" },
    [InvoiceStatus.Failed]: { label: t(LanguageKey.Failed), className: "IDred" },
  };
  const subInvoiceTypeLabels: Record<SubInvoiceItemType, string> = {
    [SubInvoiceItemType.InstagramerLogestic]: t(LanguageKey.LogesticPayment),
    [SubInvoiceItemType.InstagramerProduct]: t(LanguageKey.ProductIncome),
    [SubInvoiceItemType.PlatformFeature]: t(LanguageKey.BrancyFeatureIncome),
    [SubInvoiceItemType.PlatformLogestic]: t(LanguageKey.BrancyLogesticPayment),
    [SubInvoiceItemType.PlatformPackage]: t(LanguageKey.BrancyPackageIncome),
    [SubInvoiceItemType.PlatformProductFee]: t(LanguageKey.BrancyProductIncome),
    [SubInvoiceItemType.PlatformTransferFee]: t(LanguageKey.BrancyTransferPayment),
  };
  const invoiceStatus = invoice ? invoiceStatusLabels[invoice.status] : undefined;
  const hasLocation = !!address && (address.latitude !== 0 || address.longitude !== 0);
  const party = order.userInfo
    ? {
        image: order.userInfo.profileUrl || "/no-profile.svg",
        name: order.userInfo.fullName || order.userInfo.phoneNumber,
        username: order.userInfo.username,
        phone: order.userInfo.phoneNumber,
      }
    : order.shortShop
      ? {
          image: basePictureUrl + order.shortShop.profileUrl,
          name: order.shortShop.fullName || "",
          username: order.shortShop.username,
          phone: null,
        }
      : null;

  return (
    <div className={`headerandinput ${styles.root}`}>
      <div className="headertext" style={{ fontSize: "var(--font-14)" }}>
        {t(LanguageKey.Storeorder_DETAILS)}
      </div>

      {party && (
        <div className={styles.partyCard}>
          <div className="instagramprofile translate">
            <img
              loading="lazy"
              decoding="async"
              className="instagramimage"
              alt="profile image"
              src={party.image}
              onError={(e) => {
                (e.target as HTMLImageElement).src = "/no-profile.svg";
              }}
            />
            <div className="instagramprofiledetail" style={{ maxWidth: "100%" }}>
              <div className="instagramusername">{party.name}</div>
              <div className="instagramid">{"@" + (party.username || "")}</div>
            </div>
          </div>
          {party.phone && (
            <div className={styles.partyPhone}>
              <span dir="ltr">{"+" + party.phone}</span>
              <CopyButton value={party.phone} />
            </div>
          )}
        </div>
      )}

      <div className={styles.sections}>
        {address && (
          <InfoSection
            title={t(LanguageKey.Address)}
            icon={icons.address}
            badge={address.subject ? <span className={styles.chip}>{address.subject}</span> : undefined}
            defaultOpen>
            <div className={styles.tagList}>
              <InfoItem label={t(LanguageKey.Storeorder_receiver)}>{address.receiver}</InfoItem>
              {address.postalCode && (
                <InfoItem label={t(LanguageKey.userpanel_ZipCode)} copy={address.postalCode}>
                  <span dir="ltr">{address.postalCode}</span>
                </InfoItem>
              )}
              {address.countryCode && <InfoItem label={t(LanguageKey.country)}>{address.countryCode}</InfoItem>}
              <InfoItem label={t(LanguageKey.Storeorder_Destination)}>
                {[address.state, address.city].filter(Boolean).join(" - ")}
              </InfoItem>
              <InfoItem label={t(LanguageKey.Address)} wide copy={address.address}>
                {address.address}
              </InfoItem>
              {address.note && (
                <InfoItem label={t(LanguageKey.note)} wide>
                  {address.note}
                </InfoItem>
              )}
            </div>
            {hasLocation && (
              <a
                className={styles.mapLink}
                href={`https://www.google.com/maps?q=${address.latitude},${address.longitude}`}
                target="_blank"
                rel="noopener noreferrer">
                {icons.address}
                {t(LanguageKey.Showmap)}
              </a>
            )}
          </InfoSection>
        )}

        {couponCode && (
          <InfoSection title={t(LanguageKey.Storeorder_Coupon)} icon={icons.coupon}>
            <div className={styles.coupon}>
              <strong dir="ltr">{couponCode}</strong>
              <CopyButton value={couponCode} />
            </div>
          </InfoSection>
        )}

        {invoice && (
          <InfoSection
            title={t(LanguageKey.InvoiceDetails)}
            icon={icons.invoice}
            defaultOpen
            badge={invoiceStatus && <span className={invoiceStatus.className}>{invoiceStatus.label}</span>}>
            <div className={styles.tagList}>
              <InfoItem label={t(LanguageKey.navbar_PaymentNumber)} copy={invoice.id}>
                {invoice.id}
              </InfoItem>
              <InfoItem label={t(LanguageKey.Time)}>{formatDate(invoice.createdTime)}</InfoItem>
              {invoice.successTransactionId != null && (
                <InfoItem
                  label={t(LanguageKey.TransactiontrackingNumber).replace(/\s*:\s*$/, "")}
                  copy={invoice.successTransactionId.toString()}>
                  {invoice.successTransactionId}
                </InfoItem>
              )}
              {invoice.phoneNumber && (
                <InfoItem label={t(LanguageKey.phonenumber)}>
                  <span dir="ltr">{invoice.phoneNumber}</span>
                </InfoItem>
              )}
            </div>
            <div className={styles.bill}>
              {isShopperView &&
                invoice.subInvoices?.map((subInvoice) => (
                  <div key={subInvoice.id} className={styles.billRow}>
                    <div className={styles.subInvoiceInfo}>
                      <strong>{subInvoiceTypeLabels[subInvoice.itemType] ?? "-"}</strong>
                    </div>
                    <PriceFormater
                      pricetype={subInvoice.priceType}
                      fee={subInvoice.price}
                      className={PriceFormaterClassName.PostPrice}
                    />
                  </div>
                ))}
              <div className={styles.billTotal}>
                <strong>{t(LanguageKey.Amount)}</strong>
                <PriceFormater
                  pricetype={invoice.priceType}
                  fee={invoice.amount}
                  className={PriceFormaterClassName.PostPrice}
                />
              </div>
            </div>
          </InfoSection>
        )}

        {box && (
          <InfoSection
            title={t(LanguageKey.product_box)}
            icon={icons.box}
            badge={
              box.boxId ? (
                <span className={styles.chip}>{t(LanguageKey.Storeorder_BoxNumber, { number: box.boxId })}</span>
              ) : undefined
            }>
            <div className={styles.tagList}>
              <InfoItem label={t(LanguageKey.length)}>{box.length}</InfoItem>
              <InfoItem label={t(LanguageKey.width)}>{box.width}</InfoItem>
              <InfoItem label={t(LanguageKey.height)}>{box.height}</InfoItem>
              <InfoItem label={t(LanguageKey.Storeproduct_weight)}>
                {box.weight} {t(LanguageKey.Storeproduct_gram)}
              </InfoItem>
            </div>
          </InfoSection>
        )}
      </div>
    </div>
  );
};

export default OrderDetailInfo;
